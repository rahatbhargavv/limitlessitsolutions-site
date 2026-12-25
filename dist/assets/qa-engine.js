/* Q&A matcher for the website assistant. Runs in the browser (window.TXQA) and in Node tests (globalThis.TXQA).
   Weighted keyword matching over each entry's example questions, with synonyms, light stemming,
   typo correction and topic memory for follow-ups. No network access, no libraries. */
(function (g) {
  'use strict';
  var STOP = {};
  ('a an the i im me my mine you your yours u ur is are am was were be been being do does did doing done can could would will ' +
   'shall should to of for in on at it its this that these those and or but with we us our ours have has had having what which ' +
   'who whom whose please pls plz just about any some there here get got gets so if then than also really very want wanna need ' +
   'needs like know tell let give how ok okay yes yeah guys guy kind sort thing things ones much many lot lots stuff ' +
   'by from into up as are am every all way ways make makes there their them they he she him her his hers yall someone something ' +
   'anything etc would could might may must still now under over quick question ask whats wheres hows whos thats theres lets heres').split(' ').forEach(function (w) { STOP[w] = 1; });
  // Words that matter even though they look small.
  ['not', 'no', 'new', 'old', 'own', 'off', 'out'].forEach(function (w) { delete STOP[w]; });

  var PHRASES = [
    [/\bhow many (security |cctv )?cameras?\b/g, ' cameracount cameras '],
    [/\bhow long (have|has) (you|triidenx|the company|your company)\b|\bhow long in business\b/g, ' experience years '],
    [/\bwi[\s-]?fi\b/g, ' wifi '],
    [/\bi\.?t\.? (services?|support|help|company|companies|firm|consult\w*|department|dept|guy|person|people|provider|team|budget|plan\w*|audit|assessment|checkup|health|needs|work|issues?|problems?|security|setup|infrastructure|staff|solutions?|contract)\b/g, ' itx $1 '],
    [/\b(business|office|managed|small business|company|corporate|our|your) i\.?t\.?\b/g, ' $1 itx '],
    [/\baccess control\w*\b/g, ' accesscontrol '],
    [/\b(turn|power|switch|boot)s? on\b|\bwont start\b|\bwill not start\b|\bno power\b|\bdead laptop\b/g, ' power broken '],
    [/\b(second|extra|another|external|dual|two) (screens?|monitors?|displays?)\b/g, ' monitor '],
    [/\b(meeting|conference|board) ?rooms?\b|\bboardroom\b/g, ' meetingroom '],
    [/\b(key ?cards?|key ?fobs?|fobs?|badge readers?|door access|buzzer system)\b/g, ' accesscontrol '],
    [/\b(lock|locking) down\b|\bmake (it )?secure\b|\bharden\b/g, ' secure '],
    [/\b(can|to|will|does) (it )?store\b|\bstore (footage|video|recordings?)\b/g, ' storage '],
    [/\b(corner|convenience|grocery|retail|liquor|variety) store\b/g, ' store business '],
    [/\bsend (someone|a tech|a technician|somebody)\b|\bcome (to|over to) (my|the) (house|home|place|office)\b/g, ' onsite '],
    [/\bwalk me through\b|\bhow (do )?you work\b|\bwhat do you do first\b/g, ' process '],
    [/\bput (it )?back on\b|\bwipe and reinstall\b|\bfresh copy of windows\b/g, ' reinstall windows '],
    [/\b(no|not enough|running out of|out of|low on) (space|storage|room)\b|\bdisk (is )?full\b/g, ' storage full '],
    [/\bmanaged (it|services|it services)\b/g, ' managed ongoing business '],
    [/\bover the (internet|phone)\b|\bfrom a distance\b/g, ' remote '],
    [/\bmoving (trees|branches|leaves|shadows|headlights)\b/g, ' falsealert '], [/\bhow much\b/g, ' cost '], [/\bhow long\b/g, ' duration '],
    [/\be-?mail\b/g, ' email '], [/\bset[\s-]?up\b/g, ' setup '], [/\blog[\s-]?in\b/g, ' login '],
    [/\bback[\s-]?up\b/g, ' backup '], [/\b24\s*\/\s*7\b|\b24-7\b|\baround the clock\b|\bround[\s-]the[\s-]clock\b/g, ' 247 '],
    [/\bcat\s*6\s*a\b/g, ' cat6a '], [/\bcat\s*6\b/g, ' cat6 '], [/\bdead[\s-]?(zone|zones|spot|spots)\b/g, ' deadzone '],
    [/\bfiber\b/g, ' fibre '], [/\bpower over ethernet\b/g, ' poe '], [/\b(two|2)[\s-]?(factor|step)\b|\b2fa\b|\bmulti[\s-]?factor\b/g, ' mfa '],
    [/\bnot working\b|\bdoes ?n[o']?t work\b|\bwo ?n[o']?t work\b|\bstopped working\b|\bisn'?t working\b/g, ' broken '],
    [/\bcuts? out\b|\bcutting out\b/g, ' drop '], [/\bcall back\b/g, ' callback '], [/\bon[\s-]?site\b/g, ' onsite '],
    [/\bsmart\s?tv\b/g, ' smarttv '], [/\bvideo door ?bell\b/g, ' doorbell '], [/\bdoor ?bell\b/g, ' doorbell '],
    [/\bphone number\b/g, ' contactnumber '], [/\bnear me\b/g, ' '], [/\bgood (morning|afternoon|evening)\b/g, ' hello '],
    [/\$\s?\d[\d,.]*|\b\d[\d,.]*\s?(dollars|bucks|cad)\b/g, ' cost '], [/\b\d+\s?(minutes?|mins?|hours?|hrs?|days?|weeks?)\b/g, ' duration '],
    [/\bget in touch\b|\breach you\b|\bcontact you\b/g, ' contact '], [/\btakes? (ages|forever)\b/g, ' slow '], [/\bboot(s|ing)? up\b|\bstart(s|ing)? up\b/g, ' startup '],
    [/\b(real|actual) (person|human)\b/g, ' human '], [/\bnew york\b|\bunited states\b/g, ' abroad '],
    [/\b(isnt|is not|arent|are not|dont|do not|doesnt|does not|wont|will not|cant|cannot|can not|didnt|aint|not)\b/g, ' not '], [/\bcall ?back\b/g, ' human callback ']
  ];
  var SYN = {
    wireless: 'wifi', wlan: 'wifi', cctv: 'camera cctv', cam: 'camera', cams: 'camera', surveillance: 'camera', webcam: 'webcam',
    pc: 'computer', laptop: 'computer laptop', laptops: 'computer laptop', desktop: 'computer', notebook: 'computer', macbook: 'computer mac',
    imac: 'computer mac', macos: 'mac', computers: 'computer', chromebook: 'computer',
    price: 'cost', prices: 'cost', pricing: 'cost', priced: 'cost', charge: 'cost', charges: 'cost', fee: 'cost', fees: 'cost',
    rate: 'cost', rates: 'cost', expensive: 'cost', cheap: 'cost', cheaper: 'cost', affordable: 'cost', budget: 'cost', costs: 'cost', pay: 'payment',
    estimate: 'quote', estimates: 'quote', quotation: 'quote', quotes: 'quote', quoting: 'quote',
    lan: 'ethernet', cabling: 'cable', cables: 'cable', wiring: 'cable', wire: 'cable', wires: 'cable', wired: 'cable', rewire: 'cable',
    isp: 'provider', rogers: 'provider rogers', bell: 'provider bell', telus: 'provider telus', teksavvy: 'provider', fido: 'provider',
    virgin: 'provider', cogeco: 'provider', freedom: 'provider',
    repair: 'fix', repairs: 'fix', repairing: 'fix', fixing: 'fix', fixed: 'fix', troubleshoot: 'fix', troubleshooting: 'fix', sort: 'fix',
    sluggish: 'slow', laggy: 'slow lag', lagging: 'slow lag', buffering: 'slow buffer', crawling: 'slow',
    disconnect: 'drop', disconnects: 'drop', disconnecting: 'drop', drops: 'drop', dropping: 'drop', dropout: 'drop', dropouts: 'drop', unstable: 'drop',
    installation: 'install', installing: 'install', installed: 'install', setup: 'install', mounting: 'mount', mounted: 'mount',
    hacked: 'hack', hacker: 'hack', hackers: 'hack', hacking: 'hack', compromised: 'hack',
    viruses: 'virus', malware: 'virus', adware: 'virus', spyware: 'virus', trojan: 'virus', infected: 'virus',
    mobile: 'phone', cell: 'phone', cellphone: 'phone', iphone: 'phone iphone', android: 'phone android', smartphone: 'phone',
    television: 'tv', tvs: 'tv', house: 'home', homes: 'home', residential: 'home',
    company: 'business company', companies: 'business company', store: 'store business', shop: 'store business', clinic: 'clinic business',
    restaurant: 'restaurant business', commercial: 'business', workplace: 'business', employees: 'staff business', employee: 'staff business',
    staff: 'staff business', businesses: 'business', offices: 'office',
    footage: 'recording', recordings: 'recording', record: 'recording', recorded: 'recording', recorder: 'recording nvr',
    hrs: 'hours', open: 'hours', opening: 'hours', closed: 'hours', close: 'hours',
    asap: 'urgent', urgently: 'urgent', emergency: 'urgent', immediately: 'urgent',
    appointment: 'book', appointments: 'book', booking: 'book', schedule: 'book', scheduling: 'book', reserve: 'book',
    guarantee: 'warranty', guaranteed: 'warranty', warranties: 'warranty',
    licensed: 'certified', license: 'certified', licence: 'certified', insured: 'certified', insurance: 'certified', certification: 'certified',
    certifications: 'certified', accredited: 'certified', qualified: 'certified', credentials: 'certified',
    files: 'file', photos: 'photo', pictures: 'photo', picture: 'photo', pics: 'photo', images: 'photo',
    transfer: 'transfer', migrate: 'transfer', migration: 'transfer', move: 'move', moving: 'move', relocate: 'move', relocation: 'move', relocating: 'move',
    upstairs: 'upstairs room', downstairs: 'room', bedroom: 'room bedroom', basement: 'basement room', rooms: 'room',
    weak: 'weak signal', signal: 'signal', coverage: 'coverage signal', reach: 'reach signal',
    thanks: 'thank', thx: 'thank', ty: 'thank', cheers: 'thank', thankyou: 'thank',
    hello: 'hello', hiya: 'hello', yo: 'hello', greetings: 'hello', hi: 'hello', hey: 'hello', morning: 'hello', howdy: 'hello',
    speak: 'talk', speaking: 'talk', person: 'human', someone: 'human', people: 'human', agent: 'human',
    dark: 'night', nighttime: 'night', overnight: 'night',
    monday: 'when', tuesday: 'when', wednesday: 'when', thursday: 'when', friday: 'when', saturday: 'when', sunday: 'when',
    weekend: 'when', weekends: 'when', tomorrow: 'when', today: 'when', tonight: 'when urgent', soon: 'when', availability: 'when',
    spy: 'privacy recording', spying: 'privacy recording', snoop: 'privacy',
    reboot: 'restart', rebooting: 'restart', restarts: 'restart', restarting: 'restart', reset: 'restart',
    cost: 'cost', duration: 'duration', startup: 'startup slow',
    toronto: 'city', mississauga: 'city', brampton: 'city', ottawa: 'city', hamilton: 'city', london: 'city', kitchener: 'city', waterloo: 'city',
    oakville: 'city', markham: 'city', vaughan: 'city', scarborough: 'city', etobicoke: 'city', pickering: 'city', ajax: 'city', oshawa: 'city',
    whitby: 'city', barrie: 'city', guelph: 'city', burlington: 'city', milton: 'city', niagara: 'city', windsor: 'city', kingston: 'city',
    sudbury: 'city', peterborough: 'city', cambridge: 'city', brantford: 'city', newmarket: 'city', aurora: 'city', thornhill: 'city', stouffville: 'city',
    bradford: 'city', orangeville: 'city', bolton: 'city', caledon: 'city', halton: 'city', durham: 'city', peel: 'city', gta: 'city', york: 'city',
    vancouver: 'province', montreal: 'province', calgary: 'province', edmonton: 'province', winnipeg: 'province', halifax: 'province', quebec: 'province',
    alberta: 'province', manitoba: 'province', saskatchewan: 'province', bc: 'province', columbia: 'province', scotia: 'province', regina: 'province', saskatoon: 'province', victoria: 'province',
    usa: 'abroad', us: 'abroad', america: 'abroad', states: 'abroad', buffalo: 'abroad', detroit: 'abroad', michigan: 'abroad', uk: 'abroad', india: 'abroad', international: 'abroad', internationally: 'abroad',
    fan: 'fan noise', noisy: 'noise', loud: 'noise', overheat: 'heat', overheating: 'heat', hot: 'heat',
    spill: 'liquid', spilled: 'liquid', spilt: 'liquid', coffee: 'liquid', water: 'liquid', wet: 'liquid', juice: 'liquid',
    outage: 'outage', blackout: 'outage', hire: 'newhire', hires: 'newhire', onboarding: 'newhire', onboard: 'newhire',
    pricey: 'cost', costly: 'cost', overpriced: 'cost', invoice: 'payment', bill: 'payment', billing: 'payment',
    kid: 'kid', kids: 'kid', child: 'kid', children: 'kid', son: 'kid', daughter: 'kid', teen: 'kid', teenager: 'kid', teens: 'kid', parental: 'parental kid',
    class: 'training', classes: 'training', course: 'training', courses: 'training', lesson: 'training', lessons: 'training', tutor: 'training',
    tutoring: 'training', teach: 'training', learn: 'training', learning: 'training', beginner: 'training', beginners: 'training',
    attack: 'hack', attacks: 'hack', cyberattack: 'hack', breach: 'hack', breached: 'hack', protect: 'secure', protection: 'secure', secure: 'secure', safe: 'secure', safety: 'secure',
    screen: 'screen', display: 'monitor', monitors: 'monitor',
    pet: 'pet', pets: 'pet', cat: 'pet', cats: 'pet', dog: 'pet', dogs: 'pet', puppy: 'pet', nanny: 'indoor', baby: 'indoor',
    popup: 'popup', popups: 'popup', pop: 'popup',
    instagram: 'social account', facebook: 'social account', tiktok: 'social account', snapchat: 'social account', gmail: 'email', hotmail: 'email', outlook: 'email',
    accounts: 'account', login: 'account', logins: 'account', signin: 'account',
    dell: 'computer brandpc', hp: 'computer brandpc', lenovo: 'computer brandpc', asus: 'brand', acer: 'computer brandpc', surface: 'computer brandpc',
    deco: 'brand mesh', eero: 'brand mesh', orbi: 'brand mesh', nest: 'brand', ring: 'brand', arlo: 'brand', eufy: 'brand', reolink: 'brand', hikvision: 'brand', lorex: 'brand',
    ipad: 'tablet', tablets: 'tablet', galaxy: 'phone',
    gigs: 'job', projects: 'job', project: 'job',
    garage: 'garage', shed: 'garage', barn: 'garage', workshop: 'garage', pool: 'outdoor', patio: 'outdoor', deck: 'outdoor', yard: 'outdoor', backyard: 'outdoor', outside: 'outdoor', outdoors: 'outdoor',
    hidden: 'hide', hide: 'hide', hiding: 'hide', conceal: 'hide', concealed: 'hide', invisible: 'hide',
    desk: 'desk', desks: 'desk', workstation: 'desk',
    florida: 'abroad', california: 'abroad', texas: 'abroad', mexico: 'abroad', england: 'abroad', europe: 'abroad', australia: 'abroad', pakistan: 'abroad', china: 'abroad',
    rid: 'dispose', recycle: 'dispose', recycling: 'dispose', donate: 'dispose',
    better: 'upgrade', upgrade: 'upgrade', upgrading: 'upgrade', newer: 'upgrade', replace: 'upgrade', replacing: 'upgrade', replacement: 'upgrade'
  };

  function stem(w) {
    if (w.length > 5 && /ies$/.test(w)) return w.slice(0, -3) + 'y';
    if (w.length > 5 && /ing$/.test(w)) return w.slice(0, -3);
    if (w.length > 5 && /ed$/.test(w)) return w.slice(0, -2);
    if (w.length > 4 && /(ches|shes|xes|sses)$/.test(w)) return w.slice(0, -2);
    if (w.length > 3 && /s$/.test(w) && !/(ss|us|is|ys)$/.test(w)) return w.slice(0, -1);
    return w;
  }
  function normalize(text) {
    var t = ' ' + String(text || '').toLowerCase().replace(/[‘’']/g, '') + ' ';
    for (var i = 0; i < PHRASES.length; i++) t = t.replace(PHRASES[i][0], PHRASES[i][1]);
    return t.replace(/[^a-z0-9\s]/g, ' ');
  }
  function words(text) {
    var out = [], raw = normalize(text).split(/\s+/);
    for (var i = 0; i < raw.length; i++) {
      var w = raw[i];
      if (!w || STOP[w]) continue;
      var s = SYN[w] || SYN[stem(w)];
      if (s) { s.split(' ').forEach(function (x) { out.push(x); }); continue; }
      out.push(stem(w));
    }
    return out;
  }
  function editDist(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    var prev = [], cur, i, j;
    for (j = 0; j <= b.length; j++) prev[j] = j;
    for (i = 1; i <= a.length; i++) {
      cur = [i]; var best = i;
      for (j = 1; j <= b.length; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) cur[j] = Math.min(cur[j], prev[j - 2] + 1);
        if (cur[j] < best) best = cur[j];
      }
      if (best > max) return max + 1;
      prev = cur;
    }
    return prev[b.length];
  }

  var MUST = ['cost', 'duration'];
  var TOPIC_WORDS = {
    wifi: ['wifi', 'router', 'mesh', 'network', 'internet', 'modem', 'deadzone'],
    cameras: ['camera', 'cctv', 'doorbell', 'nvr', 'dvr', 'recording'],
    computers: ['computer', 'laptop', 'mac', 'virus', 'printer', 'windows'],
    cabling: ['cable', 'ethernet', 'cat6', 'cat6a', 'rack', 'drop', 'nas'],
    business: ['business', 'office', 'staff'],
    checkup: ['checkup'],
    ai: ['ai', 'automation', 'chatbot']
  };

  function create(data) {
    var entries = data.entries, docs = [], df = {}, vocab = {}, byId = {};
    var w = data.w || [0.35, 0.35, 0.3], W1 = w[0], W2 = w[1], W3 = w[2], TB = data.tb == null ? 0.1 : data.tb;
    entries.forEach(function (e, ei) {
      byId[e.id] = e;
      e.p.forEach(function (p) {
        var toks = uniq(words(p));
        if (!toks.length) return;
        docs.push({ ei: ei, toks: toks });
        toks.forEach(function (t) { df[t] = (df[t] || 0) + 1; vocab[t] = 1; });
      });
    });
    var N = docs.length, idf = {}, maxIdf = 0;
    Object.keys(df).forEach(function (t) { idf[t] = Math.log(1 + (N - df[t] + 0.5) / (df[t] + 0.5)); if (idf[t] > maxIdf) maxIdf = idf[t]; });
    // A word in more than 1.5% of example questions is 'common' (wifi, camera, computer, install...).
    var genericIdf = Math.log(1 + (N - N * 0.015 + 0.5) / (N * 0.015 + 0.5));
    var vlist = Object.keys(vocab).concat(Object.keys(SYN).filter(function (k) { return !/_$/.test(k); }));
    var fixCache = {};

    var gcache = {};
    function grams(w) { if (gcache[w]) return gcache[w]; var g = {}, x = '^' + w + '$'; for (var i = 0; i < x.length - 2; i++) g[x.substr(i, 3)] = 1; return (gcache[w] = g); }
    function jaccard(a, b) { var i = 0, n = 0, k; for (k in a) { n++; if (b[k]) i++; } for (k in b) if (!a[k]) n++; return n ? i / n : 0; }
    function uniq(a) { var s = {}, o = []; a.forEach(function (x) { if (!s[x]) { s[x] = 1; o.push(x); } }); return o; }
    function correct(t) {
      if (vocab[t] || t.length < 4) return vocab[t] ? t : null;
      if (t in fixCache) return fixCache[t];
      var max = t.length >= 9 ? 2 : 1, best = null, bd = max + 1, bdf = 0;
      for (var i = 0; i < vlist.length; i++) {
        var v = vlist[i]; if (v.length < 3 || v[0] !== t[0] && max < 2) continue;
        var d = editDist(t, v, max);
        if (d < bd || (d === bd && df[v] > bdf)) { bd = d; best = v; bdf = df[v]; }
      }
      if (bd > max) { // second chance: shared three-letter pieces ("pricey" ~ "price")
        var tg = grams(t), bj = 0;
        for (var j = 0; j < vlist.length; j++) { var u = vlist[j]; if (u.length < 4 || u[0] !== t[0]) continue; var jac = jaccard(tg, grams(u)); if (jac > bj) { bj = jac; best = u; } }
        if (bj < 0.5) best = null; else bd = 0;
      }
      if (best && SYN[best]) best = SYN[best].split(' ')[0];
      return (fixCache[t] = bd <= max && best && vocab[best] ? best : null);
    }
    function queryTokens(text) {
      var q = [], unknown = 0;
      uniq(words(text)).forEach(function (t) { var c = correct(t); if (c) q.push(c); else unknown++; });
      return { toks: uniq(q), unknown: unknown };
    }
    var entryVocab = entries.map(function () { return {}; });
    docs.forEach(function (d) { d.toks.forEach(function (t) { entryVocab[d.ei][t] = 1; }); });
    // Words from the answer itself count half: they describe the topic even when no example question uses them.
    entries.forEach(function (e, ei) { uniq(words(e.a)).forEach(function (t) { if (!entryVocab[ei][t] && idf[t]) entryVocab[ei][t] = 0.5; }); });
    function coverEntry(ei, qt) { var m = 0, v = entryVocab[ei]; for (var i = 0; i < qt.length; i++) if (v[qt[i]]) m += idf[qt[i]] * v[qt[i]]; return m; }
    function hasTopicWord(toks) {
      for (var k in TOPIC_WORDS) for (var i = 0; i < TOPIC_WORDS[k].length; i++) if (toks.indexOf(TOPIC_WORDS[k][i]) >= 0) return true;
      return false;
    }

    function rank(text, ctx) {
      var q = queryTokens(text), qt = q.toks;
      if (!qt.length) return { q: q, list: [] };
      var qMass = 0, entryCov = {}, support = {}; qt.forEach(function (t) { qMass += idf[t]; });
      qMass += q.unknown * maxIdf * 0.6;
      var best = {}; // entry index -> score
      for (var d = 0; d < docs.length; d++) {
        var doc = docs[d], hit = 0, pMass = 0, matched = 0;
        for (var i = 0; i < doc.toks.length; i++) {
          var w = idf[doc.toks[i]]; pMass += w;
          if (qt.indexOf(doc.toks[i]) >= 0) { hit += w; matched++; }
        }
        if (!matched) continue;
        var qcov = hit / qMass, pcov = hit / pMass;
        var s = W1 * qcov + W2 * pcov + W3 * (entryCov[doc.ei] || (entryCov[doc.ei] = coverEntry(doc.ei, qt) / qMass));
        if (s > (best[doc.ei] || 0)) best[doc.ei] = s;
        support[doc.ei] = (support[doc.ei] || 0) + qcov;
      }
      var topicBoost = ctx && ctx.topic && ctx.topic !== 'general' && !hasTopicWord(qt);
      var qStrong = qt.filter(function (t) { return idf[t] >= genericIdf; });
      var must = MUST.filter(function (t) { return qt.indexOf(t) >= 0; });
      var list = Object.keys(best).map(function (ei) {
        var e = entries[ei], s = best[ei] + 0.03 * Math.min(support[ei], 4) / 4;
        if (topicBoost && (e.t || e.topic) === ctx.topic) s += 0.1;
        // A question about cost or time is answered only by an answer about cost or time.
        for (var mi = 0; mi < must.length; mi++) if (!entryVocab[ei][must[mi]] || entryVocab[ei][must[mi]] < 1) { s -= 0.25; break; }
        // The question has a distinctive word but this answer matched none of them: offer choices instead of answering.
        if (qStrong.length) { var v = entryVocab[ei], hitStrong = false; for (var i = 0; i < qStrong.length; i++) if (v[qStrong[i]]) { hitStrong = true; break; } if (!hitStrong) s = Math.min(s, data.high - 0.01); }
        return { e: e, s: Math.min(s, 1) };
      }).sort(function (a, b) { return b.s - a.s; });
      return { q: q, list: list };
    }

    var CARD = /\b(?:\d[ -]?){13,19}\b/, SIN = /\b\d{3}[ -]?\d{3}[ -]?\d{3}\b(?![ -]?\d)/, PW = /\b(password|passcode|pin)\s*(is|=|:)/i;
    function ask(text, ctx) {
      text = String(text || '').slice(0, 600);
      if (CARD.test(text) || PW.test(text) || (SIN.test(text) && !/\d{3}[ -]?\d{3}[ -]?\d{4}/.test(text))) return result('answer', byId.sensitive, 1, []);
      var letters = text.replace(/[\s\d\p{P}\p{S}]/gu, '');
      var latin = letters.replace(/[^a-zA-ZÀ-ɏ]/g, '');
      if (letters.length >= 3 && latin.length / letters.length < 0.5) return result('answer', byId.language, 1, []);
      var r = rank(text, ctx), L = r.list;
      // Follow-up without a topic word ("how much would that cost?"): try again with the topic of the last answer added.
      if (ctx && ctx.topic && TOPIC_WORDS[ctx.topic] && !hasTopicWord(r.q.toks)) {
        var r2 = rank(text + ' ' + TOPIC_WORDS[ctx.topic][0], null), t2 = r2.list[0];
        if (t2 && (t2.e.t || t2.e.topic) === ctx.topic && t2.s >= data.high && (!L[0] || t2.s >= L[0].s - 0.1)) {
          // In a follow-up, the conversation's topic decides close calls.
          L = r2.list.map(function (x) { return { e: x.e, s: Math.min(1, x.s + ((x.e.t || x.e.topic) === ctx.topic ? 0.08 : 0)) }; }).sort(function (a, b) { return b.s - a.s; });
          r = { q: r2.q, list: L };
        }
      }
      if (!L.length) return result('fallback', null, 0, []);
      var top = L[0], second = L[1];
      var alts = L.slice(0, 4).filter(function (x) { return x.s >= Math.max(0.28, top.s - 0.2); }).map(function (x) { return x.e; });
      if (top.s >= data.high && (!second || top.s - second.s >= data.margin || (second.e.t || second.e.topic) === (top.e.t || top.e.topic) && top.s >= data.high + 0.12)) return result('answer', top.e, top.s, alts.slice(1));
      if (top.s >= data.low) return result('suggest', top.e, top.s, alts.slice(0, 3));
      return result('fallback', null, top.s, alts.slice(0, 2));
    }
    function result(type, e, conf, alts) { return { type: type, entry: e, conf: Math.round(conf * 100) / 100, alts: alts || [] }; }
    return { ask: ask, rank: rank, words: words, byId: byId, entries: entries };
  }

  g.TXQA = { create: create, words: words };
})(typeof window !== 'undefined' ? window : globalThis);
