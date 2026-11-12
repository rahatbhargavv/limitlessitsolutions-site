/* Motion layer: fog page transitions, line-by-line headings, full-screen menu,
   inertial scroll, chapter marker, back-to-top. No dependencies.
   Everything here is progressive: without this file the site works as before. */
(function(){
'use strict';
var D=document,de=D.documentElement,W=window;
var reduce=!!(W.matchMedia&&W.matchMedia('(prefers-reduced-motion: reduce)').matches);
de.classList.add('mo');

/* ---------- 1. "ready" gate: hold entrance animations until the preloader lifts ---------- */
var pre=D.querySelector('.pre');
function ready(){de.classList.add('ready')}
if(!pre||reduce||pre.classList.contains('done'))ready();
else{
  var po=new MutationObserver(function(){if(pre.classList.contains('done')||!pre.parentNode){ready();po.disconnect()}});
  po.observe(pre,{attributes:true,attributeFilter:['class']});
  setTimeout(ready,5200); // failsafe, matches the CSS preloader failsafe
}

/* ---------- 2. split headings into words, stagger them line by line ---------- */
var splits=[];
function split(el){
  if(el.__sl)return;el.__sl=1;
  (function walk(n){
    [].slice.call(n.childNodes).forEach(function(c){
      if(c.nodeType===3){
        var f=D.createDocumentFragment();
        c.nodeValue.split(/(\s+)/).forEach(function(p){
          if(!p)return;
          if(/^\s+$/.test(p)){f.appendChild(D.createTextNode(' '));return}
          var s=D.createElement('span');s.className='wi';s.textContent=p;f.appendChild(s);
        });
        n.replaceChild(f,c);
      }else if(c.nodeType===1&&c.tagName!=='BR')walk(c);
    });
  })(el);
  el.classList.add('sl');splits.push(el);
}
function lines(el){
  var ws=el.querySelectorAll('.wi'),li=-1,bottom=-1e9;
  for(var i=0;i<ws.length;i++){
    var r=ws[i].getBoundingClientRect();
    if(r.top>bottom-r.height*.45){li++;bottom=r.bottom}else if(r.bottom>bottom)bottom=r.bottom;
    ws[i].style.setProperty('--i',Math.min(li,7));
  }
}
function relines(){splits.forEach(function(el){if(!el.classList.contains('in'))lines(el)})}
if(!reduce){
  var heads=D.querySelectorAll('.title,.h-thin,.thin,body.inner .hero h1');
  var own=[];
  [].forEach.call(heads,function(h){split(h);if(!h.classList.contains('rv'))own.push(h)});
  relines();
  if(D.fonts&&D.fonts.ready)D.fonts.ready.then(relines);
  var rt;W.addEventListener('resize',function(){clearTimeout(rt);rt=setTimeout(relines,150)});
  if(own.length){
    if('IntersectionObserver' in W){
      var so=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');so.unobserve(x.target)}})},{threshold:.12});
      own.forEach(function(h){so.observe(h)});
    }else own.forEach(function(h){h.classList.add('in')});
  }
}

/* ---------- 3. fog between pages: fade to paper, then the next page's preloader fades out ---------- */
var fog=D.createElement('div');fog.className='fog';fog.setAttribute('aria-hidden','true');D.body.appendChild(fog);
function leave(url){
  if(reduce){location.href=url;return}
  fog.classList.add('on');setTimeout(function(){location.href=url},420);
}
D.addEventListener('click',function(e){
  if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  var a=e.target.closest&&e.target.closest('a[href]');
  if(!a||a.target||a.hasAttribute('download'))return;
  var u;try{u=new URL(a.href,location.href)}catch(x){return}
  if(u.origin!==location.origin||!/^https?:$/.test(u.protocol))return;
  if(u.pathname===location.pathname&&u.search===location.search){if(menuOpen)closeMenu();return} // same-page anchor
  if(/\.[a-z0-9]{2,5}$/i.test(u.pathname)&&!/\.html?$/i.test(u.pathname))return;                  // files
  e.preventDefault();leave(u.href);
});
W.addEventListener('pageshow',function(e){if(e.persisted){fog.classList.remove('on');if(menuOpen)closeMenu(true)}});

/* ---------- 4. full-screen menu ---------- */
var menuOpen=false,mnu=null,mbtn=null,lastFocus=null;
var navEl=D.querySelector('nav.main'),S=W.SITE||{};
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function others(){return [].filter.call(D.body.children,function(n){return n!==mnu&&n!==fog&&n.tagName!=='SCRIPT'})}
function openMenu(){
  if(menuOpen)return;menuOpen=true;lastFocus=D.activeElement;
  mnu.hidden=false;void mnu.offsetWidth;mnu.classList.add('on');
  de.classList.add('mnu-open');mbtn.setAttribute('aria-expanded','true');
  others().forEach(function(n){n.inert=true});
  var f=mnu.querySelector('.mnu-x');if(f)f.focus();
}
function closeMenu(instant){
  if(!menuOpen)return;menuOpen=false;
  mnu.classList.remove('on');de.classList.remove('mnu-open');mbtn.setAttribute('aria-expanded','false');
  others().forEach(function(n){n.inert=false});
  setTimeout(function(){if(!menuOpen)mnu.hidden=true},instant?0:420);
  if(lastFocus&&lastFocus.focus)lastFocus.focus();
}
if(navEl){
  var links=[].slice.call(navEl.querySelectorAll('ul a'));
  var here=location.pathname;
  var items=[['/','Home']].concat(links.map(function(a){return [a.getAttribute('href'),a.textContent]}));
  mnu=D.createElement('div');mnu.className='mnu';mnu.id='mnu';mnu.hidden=true;
  mnu.setAttribute('role','dialog');mnu.setAttribute('aria-modal','true');mnu.setAttribute('aria-label','Menu');
  mnu.innerHTML='<div class="mnu-top"><a class="mnu-brand" href="/">Limitless <span>IT Solutions</span></a><button type="button" class="mnu-x">Close <i aria-hidden="true"></i></button></div>'+
    '<ul>'+items.map(function(it,i){return '<li style="--n:'+i+'"><a href="'+esc(it[0])+'"'+(it[0]===here?' aria-current="page"':'')+'>'+esc(it[1])+'</a></li>'}).join('')+'</ul>'+
    '<div class="mnu-foot">'+(S.phone?'<a href="tel:'+esc(S.phoneTel)+'">'+esc(S.phone)+'</a>':'')+(S.email?'<a href="mailto:'+esc(S.email)+'">Email</a>':'')+
    '<a href="/contact/#quote">Get a quote</a><a href="/privacy/">Privacy</a><a href="/terms/">Terms</a></div>';
  D.body.appendChild(mnu);
  mbtn=D.createElement('button');mbtn.type='button';mbtn.className='mbtn';
  mbtn.setAttribute('aria-haspopup','dialog');mbtn.setAttribute('aria-controls','mnu');mbtn.setAttribute('aria-expanded','false');
  mbtn.innerHTML='Menu <i aria-hidden="true"></i>';
  navEl.appendChild(mbtn);
  mbtn.addEventListener('click',openMenu);
  mnu.querySelector('.mnu-x').addEventListener('click',function(){closeMenu()});
  D.addEventListener('keydown',function(e){if(e.key==='Escape'&&menuOpen)closeMenu()});
}

/* ---------- 5. inertial wheel scroll (mouse / trackpad only) ---------- */
var smooth=null;
if(!reduce&&W.matchMedia&&W.matchMedia('(pointer:fine)').matches){
  var cur=W.scrollY,tgt=cur,run=false;
  var maxY=function(){return Math.max(0,de.scrollHeight-W.innerHeight)};
  var step=function(){
    if(!run)return;
    cur+=(tgt-cur)*.11;
    if(Math.abs(tgt-cur)<.4){cur=tgt;run=false}
    W.scrollTo({top:cur,left:0,behavior:'instant'});
    if(run)requestAnimationFrame(step);
  };
  var go=function(y){if(!run){cur=W.scrollY}tgt=Math.max(0,Math.min(maxY(),y));if(!run){run=true;requestAnimationFrame(step)}};
  var stop=function(){run=false};
  W.addEventListener('wheel',function(e){
    if(e.ctrlKey||e.defaultPrevented||menuOpen)return;
    if(Math.abs(e.deltaX)>Math.abs(e.deltaY))return;
    for(var n=e.target;n&&n!==D.body&&n!==de;n=n.parentNode){
      if(n.nodeType!==1)continue;
      if(n.tagName==='TEXTAREA'||n.tagName==='SELECT')return;
      var oy=getComputedStyle(n).overflowY;
      if((oy==='auto'||oy==='scroll')&&n.scrollHeight>n.clientHeight+1)return;
    }
    e.preventDefault();
    var d=e.deltaY*(e.deltaMode===1?32:e.deltaMode===2?W.innerHeight:1);
    go((run?tgt:W.scrollY)+d);
  },{passive:false});
  // anything else that scrolls (keys, scrollbar drag, anchor jumps, touch) takes over at once
  ['keydown','mousedown','touchstart'].forEach(function(t){W.addEventListener(t,stop,{passive:true})});
  smooth={to:go};
}

/* ---------- 6. back to top ---------- */
var top=D.createElement('button');top.type='button';top.className='totop';top.setAttribute('aria-label','Back to top');
top.innerHTML='<i aria-hidden="true"></i>';D.body.appendChild(top);
top.addEventListener('click',function(){
  if(smooth){setTimeout(function(){smooth.to(0)},0)}else W.scrollTo({top:0,behavior:reduce?'auto':'smooth'});
});
var tick=false;
function onScroll(){tick=false;top.classList.toggle('on',W.scrollY>W.innerHeight*.9)}
W.addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(onScroll)}},{passive:true});
onScroll();

/* ---------- 7. chapter marker + numbered diamonds (home) ---------- */
if(D.body.classList.contains('home')){
  var st=[].slice.call(D.querySelectorAll('.stage[id]'));
  if(st.length>=3){
    var names={top:'Welcome',manifesto:'Our standard',services:'Services',wifi:'Wi-Fi',cameras:'Cameras',computers:'Computers',process:'How it works',cta:'Contact'};
    var pad=function(n){return n<10?'0'+n:''+n};
    st.forEach(function(s,i){var e=s.querySelector('.eyebrow.rv');if(e){e.classList.add('dia');e.setAttribute('data-n',pad(i+1))}});
    var chap=D.createElement('div');chap.className='chap';chap.setAttribute('aria-hidden','true');
    chap.innerHTML='<b></b><i></i><span></span><em>/ '+pad(st.length)+'</em>';
    D.body.appendChild(chap);
    var cb=chap.querySelector('b'),cs=chap.querySelector('span'),ci=-1,ct;
    var setChap=function(i){
      if(i===ci)return;ci=i;
      chap.classList.toggle('on',i>0);
      chap.classList.add('sw');clearTimeout(ct);
      ct=setTimeout(function(){cb.textContent=pad(i+1);cs.textContent=names[st[i].id]||st[i].id;chap.classList.remove('sw')},reduce?0:220);
    };
    if('IntersectionObserver' in W){
      var co=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting)setChap(st.indexOf(x.target))})},{rootMargin:'-45% 0px -45% 0px'});
      st.forEach(function(s){co.observe(s)});
    }
    setChap(0);
  }
}
})();
