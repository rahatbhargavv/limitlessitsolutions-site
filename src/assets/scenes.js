/* Photo-real scene layer.
   - Scenes are photographs (plus an optional cut-out foreground layer) shown full-screen.
   - Home page: transitions are scrubbed by scroll position ("fly through cloud"): the outgoing
     scene zooms in and fades while the incoming one settles from 104% and the mist peaks.
   - Depth: background, mist and foreground move at different speeds with scroll and mouse.
   - Living details: small lights (router LEDs, camera light, city windows, stars, water shimmer)
     pinned to positions in each photo, set in SCENES below as % of the image.
   Photos: docs/photo-credits.md. No dependencies. */
(function(){
'use strict';
var D=document,de=D.documentElement,W=window,home=D.body.classList.contains('home');
var reduce=!!(W.matchMedia&&W.matchMedia('(prefers-reduced-motion: reduce)').matches)||D.documentElement.classList.contains('a11y-still');
var fine=!!(W.matchMedia&&W.matchMedia('(pointer:fine)').matches);
var AR=16/9;
/* true when WebGL is drawn in software (no graphics acceleration): the WebGL effects are skipped there */
function softGL(g){try{var e=g.getExtension('WEBGL_debug_renderer_info'),r=e?g.getParameter(e.UNMASKED_RENDERER_WEBGL):g.getParameter(g.RENDERER);return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(r||'')}catch(x){return false}}

/* ---------- scene config: file prefix, night amount (tints the mist), optional foreground, living details ---------- */
var SCENES={
  city:  {f:'toronto-dusk-v2',night:.6,  fx:.48,fp:.3,  water:{y:74.6,a:.008},  det:[{t:'beacon',x:48,y:9.5,p:2.4},{t:'beacon',x:48.05,y:15.8},{t:'rlite',x:96.29,y:35.37},{t:'rlite',x:96.22,y:38.73},{t:'rlite',x:94.92,y:41.45},{t:'rlite',x:96.68,y:41.3},{t:'rlite',x:96.89,y:41.54},{t:'rlite',x:97.66,y:42.25},{t:'rlite',x:78.04,y:41.32},{t:'rlite',x:81.21,y:39.58},{t:'rlite',x:82.95,y:39.5},{t:'rlite',x:83.11,y:39.77},{t:'rlite',x:68.77,y:41.79},{t:'rlite',x:70.02,y:41.74},{t:'win',x:71.7,y:60.6},{t:'win',x:93.4,y:58.1},{t:'win',x:84.5,y:62.8},{t:'win',x:82.7,y:71.9},{t:'win',x:70.9,y:70.6},{t:'win',x:79.1,y:61.7},{t:'win',x:98.6,y:55.6},{t:'win',x:72.3,y:52.2},{t:'win',x:56.3,y:71.9}]},
  cam:   {f:'camera-wall', night:.3,  det:[{t:'cam',x:38.2,y:39.8,c:'#ffcf5a'}]},
  desk:  {f:'desk-night',  night:.7,  det:[{t:'win',x:18.8,y:43.3},{t:'win',x:28.7,y:41.4},{t:'win',x:61.9,y:47.8},{t:'win',x:89.7,y:42.8},{t:'type',x:42.7,y:73.3,w:6.2,h:.48},{t:'run',x:37.9,y:70.9,w:17.9,h:1.05},{t:'exec',x:29.9,y:56.6,w:26,h:11.4},{t:'scr',x:36,y:56,w:20,h:24}]},
  rack:  {f:'patch-panel', night:.8,  det:[{t:'act4',x:26.6,y:3.7,p:13.69,s:0.98},{t:'act4',x:27.8,y:3.6,p:8.50,s:1.01},{t:'act2',x:31.9,y:3.8,p:0.56,s:0.97},{t:'act1',x:39.9,y:3.7,p:0.50,s:1.05},{t:'act4',x:41.3,y:3.8,p:13.34,s:1.05,g:1},{t:'act4',x:44.0,y:3.8,p:8.64,s:1.05},{t:'act4',x:45.2,y:3.7,p:10.99,s:1.05},{t:'act4',x:49.3,y:3.7,p:13.39,s:1.04,g:1},{t:'act1',x:50.5,y:3.6,p:0.46,s:1.05},{t:'act4',x:54.7,y:3.7,p:11.58,s:1.05,g:1},{t:'act4',x:55.9,y:3.8,p:10.51,s:1.05,g:1},{t:'act3',x:58.6,y:3.8,p:1.77,s:1.05},{t:'act4',x:60.1,y:3.7,p:13.81,s:1.05},{t:'act2',x:68.0,y:3.8,p:0.67,s:0.97},{t:'act3',x:72.1,y:3.6,p:1.38,s:1.0},{t:'act2',x:73.3,y:3.7,p:0.72,s:0.98},{t:'act4',x:16.2,y:3.9,p:14.59,s:0.94,g:1},{t:'act1',x:20.0,y:3.7,p:0.67,s:0.94},{t:'act4',x:24.0,y:3.8,p:11.98,s:0.98,g:1},{t:'act2',x:25.2,y:3.7,p:0.80,s:0.94},{t:'act2',x:74.7,y:3.7,p:0.85,s:0.94},{t:'act2',x:75.9,y:3.8,p:0.65,s:0.97},{t:'act1',x:79.9,y:3.7,p:0.69,s:0.94},{t:'act4',x:83.7,y:3.9,p:14.57,s:0.94,g:1},{t:'act2',x:12.3,y:5.8,p:0.65,s:0.63},{t:'act4',x:49.2,y:29.0,p:11.56,s:1.0},{t:'act4',x:50.7,y:29.0,p:9.00,s:1.0},{t:'act4',x:42.5,y:29.1,p:8.34,s:0.76},{t:'act1',x:57.4,y:29.1,p:0.44,s:0.76},{t:'act4',x:30.3,y:29.2,p:9.09,s:0.99,g:1},{t:'act4',x:32.9,y:29.2,p:14.18,s:1.0,g:1},{t:'act4',x:67.0,y:29.2,p:15.61,s:1.0,g:1},{t:'act1',x:69.6,y:29.2,p:0.54,s:0.99},{t:'act4',x:22.5,y:29.3,p:10.26,s:0.98},{t:'act4',x:77.5,y:29.3,p:9.53,s:0.96,g:1},{t:'act1',x:12.2,y:31.6,p:0.77,s:0.72},{t:'act2',x:87.7,y:31.7,p:0.47,s:0.71},{t:'act4',x:12.2,y:34.7,p:12.70,s:0.77,g:1},{t:'act4',x:87.7,y:34.7,p:12.81,s:0.75,g:1},{t:'act3',x:23.6,y:48.6,p:1.45,s:0.55},{t:'act1',x:76.3,y:48.6,p:0.59,s:0.55},{t:'act2',x:38.3,y:49.1,p:0.80,s:0.8},{t:'act4',x:61.6,y:49.1,p:12.13,s:0.81},{t:'act1',x:43.6,y:49.3,p:0.65,s:0.99},{t:'act2',x:46.5,y:49.4,p:0.77,s:0.82},{t:'act1',x:56.3,y:49.3,p:0.80,s:0.99}]},
  web:   {f:'web-code',    night:.5,  det:[{t:'code',x:0,y:0,w:100,h:100}]},
  office:{f:'office-desk', night:.6,  det:[{t:'dash',x:44.1,y:52.5,w:16.1,h:39.2},{t:'lap',x:30.1,y:65.4,w:9,h:11.1},{t:'rlite',x:94,y:25.4},{t:'rlite',x:82.8,y:22.9},{t:'rlite',x:10.9,y:25},{t:'win',x:12.9,y:42.4},{t:'win',x:79.7,y:33.3},{t:'win',x:82,y:41.7},{t:'win',x:57,y:29.9},{t:'win',x:4.7,y:70},{t:'win',x:98.4,y:75},{t:'win',x:74.2,y:65.3},{t:'win',x:13.4,y:51.2},{t:'win',x:84.4,y:48.6},{t:'win',x:56.6,y:36.4},{t:'win',x:2.4,y:60.3},{t:'win',x:95.9,y:57.6},{t:'win',x:44.2,y:40.3},{t:'win',x:90.5,y:78.2}]},
  audit:{f:'audit-room',night:.6,fx:.68,fp:.62, det:[{t:'glow',x:72,y:45.3,p:6,c:'#5fd0ff'},{t:'glow',x:80.8,y:61.3,p:7.5,c:'#5fd0ff'},{t:'led',x:98.2,y:51,p:3.2,d:-0.72,c:'#5dffa0'},{t:'led',x:78.8,y:72.1,p:3.2,d:-0.36,c:'#5dffa0'},{t:'led',x:59.3,y:34.7,p:3.2,d:0.00,c:'#5dffa0'},{t:'led',x:96.8,y:56.2,p:3.2,d:-0.60,c:'#5dffa0'},{t:'led',x:72.4,y:58.5,p:3.2,d:-0.24,c:'#5dffa0'},{t:'led',x:94.9,y:32,p:3.2,d:-0.60,c:'#5dffa0'},{t:'led',x:97.4,y:23.1,p:3.2,d:-0.72,c:'#5dffa0'},{t:'led',x:93.7,y:24.4,p:3.2,d:-0.60,c:'#5dffa0'},{t:'led',x:86.4,y:11.4,p:3.2,d:-0.48,c:'#5dffa0'},{t:'led',x:85.7,y:26.9,p:3.2,d:-0.48,c:'#5dffa0'},{t:'led',x:87.4,y:49.3,p:3.2,d:-0.48,c:'#5dffa0'},{t:'led',x:95,y:69.1,p:3.2,d:-0.60,c:'#5dffa0'},{t:'led',x:79.1,y:16.1,p:3.2,d:-0.36,c:'#5dffa0'},{t:'led',x:84.3,y:42.4,p:3.2,d:-0.48,c:'#5dffa0'},{t:'led',x:59.1,y:52,p:3.2,d:0.00,c:'#5dffa0'},{t:'led',x:92.5,y:52.6,p:3.2,d:-0.60,c:'#5dffa0'},{t:'led',x:77.5,y:62.3,p:3.2,d:-0.36,c:'#5dffa0'},{t:'led',x:92.3,y:67.7,p:3.2,d:-0.60,c:'#5dffa0'},{t:'led',x:91.1,y:80.9,p:3.2,d:-0.60,c:'#5dffa0'},{t:'led',x:66.1,y:26.1,p:3.2,d:-0.12,c:'#5dffa0'},{t:'led',x:69.1,y:29.9,p:3.2,d:-0.24,c:'#5dffa0'},{t:'led',x:98.6,y:41.5,p:3.2,d:-0.72,c:'#5dffa0'}]},
  night: {f:'night-lake',  night:1,   det:[{t:'star',x:38,y:24.4},{t:'star',x:49.1,y:16.1},{t:'star',x:58.8,y:30.6},{t:'star',x:13,y:8.1},{t:'star',x:74.2,y:37.8},{t:'star',x:23.3,y:32.8},{t:'star',x:66.9,y:31.7},{t:'star',x:29.4,y:15.6}]}
};
var HOME_MAP={top:'city',manifesto:'city',services:'rack',wifi:'rack',cameras:'cam',computers:'desk',process:'rack',cta:'night'};
function pageScene(){var p=location.pathname;
  if(/website/.test(p))return 'web';if(/wifi|network/.test(p))return 'rack';if(/camera|security/.test(p))return 'cam';
  if(/cabl/.test(p))return 'rack';if(/business-it/.test(p))return 'office';if(/support-plans|checkup|audit/.test(p))return 'audit';if(/computer|support/.test(p))return 'desk';if(/contact|faq|blog/.test(p))return 'night';return 'city'}

/* ---------- DOM ---------- */
var host=D.createElement('div');host.className='scenes';host.setAttribute('aria-hidden','true');
D.body.insertBefore(host,D.body.firstChild);
var els={},first=home?'city':pageScene();

function make(key,eager){
  if(els[key])return els[key];
  var S=SCENES[key],f='/assets/scenes/'+S.f,div=D.createElement('div');div.className='scn scn-'+key;
  var src=function(ext,suf){return f+(suf||'')+'-1280.'+ext+' 1280w, '+f+(suf||'')+'-2560.'+ext+' 2560w'};
  var det=(S.det||[]).map(function(d,i){
    var st='left:'+d.x+'%;top:'+d.y+'%;'+(d.w?'width:'+d.w+'%;':'')+(d.h?'height:'+d.h+'%;':'')+(d.c?'--c:'+d.c+';':'')+
      (d.s?'--s:'+d.s+'%;':'')+'--dl:'+(d.d!=null?d.d:(-((i*0.73+i*i*0.131)%3)).toFixed(2))+'s;--p:'+(d.p||(2+((i*1.37)%2))).toFixed(2)+'s';
    return '<i class="dt dt-'+d.t+(d.g?' dt-g':'')+'" style="'+st+'">'+(INNER[d.t]?INNER[d.t]():'')+'</i>'}).join('');
  div.innerHTML='<div class="scn-in"><div class="scn-art"><picture><source type="image/avif" srcset="'+src('avif')+'" sizes="100vw">'+
    '<source type="image/webp" srcset="'+src('webp')+'" sizes="100vw">'+
    '<img src="'+f+'-1280.webp" alt="" decoding="async"'+(eager?' fetchpriority="high"':'')+'></picture>'+det+'</div></div>'+
    (S.fg?'<div class="scn-fg"><picture><source type="image/webp" srcset="'+src('webp','-fg')+'" sizes="100vw"><img src="'+f+'-fg-1280.webp" alt="" decoding="async"></picture></div>':'');
  host.appendChild(div);
  var img=div.querySelector('.scn-in img'),o={key:key,el:div,inner:div.querySelector('.scn-in'),fg:div.querySelector('.scn-fg'),loaded:false};
  o.ready=new Promise(function(res){function ok(){o.loaded=true;res()}if(img.complete&&img.naturalWidth)ok();else{img.onload=ok;img.onerror=ok}});
  o.ready.then(function(){if(S.water)buildWater(div,div.querySelector('.scn-art'),S.water,img);layoutOne(o);dirty=true;wake()});
  els[key]=o;return o}

/* calm water (WebGL): the lake part of the photo is redrawn on a small canvas with smooth, perspective-correct
   ripples (layered sine waves, finer and smaller toward the shoreline) plus soft shading on the wave slopes.
   Nothing is drawn if WebGL is missing or reduced motion is on: the still photo shows instead. */
/* website-development scene: a whole animated code screen (page structure on the left, styles on the right).
   Each column holds its code twice so the upward scroll loops without a jump. */
var INNER={dash:function(){
  var r=['Backups','Updates','Sign-in protection','Firewall','Wi-Fi','Staff accounts'];
  return '<span class="db"><span class="dbh"><b></b><b></b><b></b><em>IT overview</em></span>'+
    '<span class="dbc"><svg viewBox="0 0 100 30" preserveAspectRatio="none"><polyline points="0,22 10,18 20,20 30,12 40,15 50,8 60,11 70,6 80,9 90,4 100,7"/></svg></span>'+
    r.map(function(t,i){return '<span class="dbr" style="--i:'+i+'"><i></i>'+t+'<u><s></s></u></span>'}).join('')+'</span>'},
  lap:function(){return '<span class="lp"><i></i><i></i><i></i><i></i></span>'},
  code:function(){
  function t(n){return '<b class="t">'+n+'</b>'}function at(k,v){return ' <b class="k">'+k+'</b>=<b class="v">"'+v+'"</b>'}
  var D=[[0,'▾',t('&lt;html')+at('lang','en-CA')+t('&gt;')],[1,'▸',t('&lt;head&gt;')+'…'+t('&lt;/head&gt;')],[1,'▾',t('&lt;body')+at('class','home')+t('&gt;')],
    [2,'▾',t('&lt;header')+at('class','site-header')+t('&gt;')],[3,'',t('&lt;a')+at('class','logo')+at('href','/')+t('&gt;')+'…'+t('&lt;/a&gt;')],
    [3,'▸',t('&lt;nav')+at('class','menu')+at('aria-label','Main')+t('&gt;')+'…'+t('&lt;/nav&gt;')],[3,'',t('&lt;a')+at('class','btn')+at('href','/contact/')+t('&gt;')+'<i>Get a quote</i>'+t('&lt;/a&gt;')],
    [2,'',t('&lt;/header&gt;')],[2,'▾',t('&lt;main')+at('id','content')+t('&gt;')],[3,'▾',t('&lt;section')+at('class','hero')+t('&gt;')],
    [4,'',t('&lt;h1&gt;')+'<i>Websites that bring in customers</i>'+t('&lt;/h1&gt;')],[4,'',t('&lt;p')+at('class','lead')+t('&gt;')+'…'+t('&lt;/p&gt;')],
    [4,'▸',t('&lt;div')+at('class','btns')+t('&gt;')+'…'+t('&lt;/div&gt;')],[3,'',t('&lt;/section&gt;')],[3,'▾',t('&lt;ul')+at('class','services')+at('role','list')+t('&gt;')],
    [4,'▸',t('&lt;li')+at('class','card')+at('data-id','web-design')+t('&gt;')+'…'+t('&lt;/li&gt;')],[4,'▸',t('&lt;li')+at('class','card')+at('data-id','seo-setup')+t('&gt;')+'…'+t('&lt;/li&gt;')],
    [4,'▸',t('&lt;li')+at('class','card')+at('data-id','hosting')+t('&gt;')+'…'+t('&lt;/li&gt;')],[4,'▸',t('&lt;li')+at('class','card')+at('data-id','analytics')+t('&gt;')+'…'+t('&lt;/li&gt;')],
    [3,'',t('&lt;/ul&gt;')],[3,'▾',t('&lt;form')+at('id','quote')+at('method','post')+t('&gt;')],[4,'',t('&lt;input')+at('name','email')+at('type','email')+at('required','')+t('&gt;')],
    [4,'',t('&lt;textarea')+at('name','message')+at('rows','4')+t('&gt;&lt;/textarea&gt;')],[4,'',t('&lt;button')+at('type','submit')+t('&gt;')+'<i>Send</i>'+t('&lt;/button&gt;')],
    [3,'',t('&lt;/form&gt;')],[2,'',t('&lt;/main&gt;')],[2,'▸',t('&lt;footer')+at('class','site-footer')+t('&gt;')+'…'+t('&lt;/footer&gt;')],
    [2,'',t('&lt;script')+at('src','/assets/site.js')+at('defer','')+t('&gt;&lt;/script&gt;')],[1,'',t('&lt;/body&gt;')],[0,'',t('&lt;/html&gt;')]];
  var dom=D.map(function(l){return '<u>'+(l[1]||' ')+'</u>'+'  '.repeat(l[0])+l[2]}).join('\n');
  var C=[['s','.site-header {'],['p','display','flex'],['p','align-items','center'],['p','gap','clamp(12px, 2vw, 24px)'],['e'],['b'],
    ['s','.btn:hover {'],['p','transform','translateY(-2px)'],['p','box-shadow','0 8px 24px #0006'],['e'],['b'],
    ['a','@media (max-width: 720px) {'],['s','  .menu {'],['p','display','none'],['e'],['b'],
    ['s','.hero h1 {'],['p','font-size','clamp(2rem, 6vw, 4rem)'],['p','line-height','1.05'],['e'],['b'],
    ['s','.card {'],['p','padding','24px'],['p','border-radius','16px'],['p','background','var(--panel)'],['e'],['b'],
    ['s','#quote input {'],['p','width','100%'],['p','font','inherit'],['e'],['b']];
  var sty=C.map(function(l){return l[0]==='p'?'  <b class="k">'+l[1]+'</b>: <b>'+l[2]+'</b>;':l[0]==='e'?'}':l[0]==='b'?'':'<b class="'+l[0]+'">'+l[1]+'</b>'}).join('\n');
  return '<span class="pl"><span class="dom"><span class="sc">'+dom+'\n'+dom+'\n</span></span>'+
    '<span class="sty"><span class="sc">'+sty+'\n'+sty+'\n</span></span></span>'}};
function buildWater(sc,art,w,img){
  if(reduce||!art||art.querySelector('.wtr'))return;
  var c=D.createElement('canvas');c.className='wtr';c.style.top=w.y+'%';c.style.height=(100-w.y)+'%';
  var g=null;try{g=c.getContext('webgl',{alpha:false,antialias:false,depth:false,powerPreference:'low-power',failIfMajorPerformanceCaveat:true})}catch(e){}
  if(g&&softGL(g))g=null;
  if(!g)return;
  var vs='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  var fs=['precision mediump float;uniform sampler2D I;uniform vec2 R;uniform float T,Y,A;',
   'vec3 fl(vec2 P,vec2 c,vec3 k,float n){float rx=.05*(.35+c.y);float ry=rx*.34*R.x/R.y;vec2 e=(P-c)/vec2(rx,ry);float r2=dot(e,e);',
   ' float f=.5+.5*sin(T*2.1+c.x*9.7);f=.08+.92*f*f*f;',
   ' float caus=.72+.28*sin(e.x*5.+n*4.)*sin(e.y*7.-n*3.);float pool=exp(-r2*.9)*(.75+.35*n)*caus;',
   ' float core=exp(-r2*40.)*.6;float halo=exp(-r2*.18)*.2;vec3 red=vec3(1.,.12,.08);',
   ' return (red*pool*.75+red*halo+vec3(1.,.55,.45)*core)*f*(.5+.5*c.y);}',
   'void main(){vec2 q=gl_FragCoord.xy/R;float v=1.-q.y;',
   ' float z=1./(v*1.7+.13);float x=(q.x-.5)*z*R.x/R.y*.35;float p=z*5.5;',
   ' float n=sin(p*2.9-T*1.15+sin(x*1.7+T*.35)*1.6)*.5+sin(p*4.7+x*3.3-T*1.7)*.3+sin(p*7.9-x*5.9-T*2.3)*.2;',
   ' float d=cos(p*2.9-T*1.15+sin(x*1.7+T*.35)*1.6)*.5+cos(p*4.7+x*3.3-T*1.7)*.3;',
   ' float a=A*mix(.25,1.,pow(v,1.1))*smoothstep(0.,.05,v);',
   ' vec2 uv=vec2(q.x+a*n,Y+v*(1.-Y)+a*.45*d*(1.-Y));uv=clamp(uv,vec2(.001,Y),vec2(.999,.999));',
   ' vec3 col=texture2D(I,uv).rgb;col*=1.+.085*d*smoothstep(0.,.12,v);col+=vec3(.012,.018,.03)*max(0.,n)*v;',
   ' vec2 P=vec2(q.x+a*n*2.2,v+a*d*1.4*(R.x/R.y));',
   ' col+=fl(P,vec2(.14,.62),vec3(1.,.82,.55),n);col+=fl(P,vec2(.33,.34),vec3(1.,.86,.62),n);col+=fl(P,vec2(.52,.80),vec3(.95,.9,.8),n);',
   ' col+=fl(P,vec2(.69,.46),vec3(1.,.82,.55),n);col+=fl(P,vec2(.86,.70),vec3(1.,.86,.62),n);col+=fl(P,vec2(.95,.30),vec3(.95,.9,.8),n);',
   ' gl_FragColor=vec4(col,1.);}'].join('\n');
  function sh(t,src){var o=g.createShader(t);g.shaderSource(o,src);g.compileShader(o);if(!g.getShaderParameter(o,g.COMPILE_STATUS))throw new Error(g.getShaderInfoLog(o));return o}
  try{var pr=g.createProgram();g.attachShader(pr,sh(g.VERTEX_SHADER,vs));g.attachShader(pr,sh(g.FRAGMENT_SHADER,fs));g.linkProgram(pr);g.useProgram(pr)}catch(e){console.error('water: '+e.message);return}
  var b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);
  var l=g.getAttribLocation(pr,'a');g.enableVertexAttribArray(l);g.vertexAttribPointer(l,2,g.FLOAT,false,0,0);
  var tx=g.createTexture();g.bindTexture(g.TEXTURE_2D,tx);
  g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE);
  g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);
  try{g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,img)}catch(e){console.error('water: '+e.message);return}
  var U={R:g.getUniformLocation(pr,'R'),T:g.getUniformLocation(pr,'T'),Y:g.getUniformLocation(pr,'Y'),A:g.getUniformLocation(pr,'A')};
  art.insertBefore(c,art.querySelector('picture').nextSibling);
  var t0=performance.now(),last=0;
  function size(){var k=Math.min(1.5,W.devicePixelRatio||1),cw=Math.max(2,Math.round(c.clientWidth*k)),ch=Math.max(2,Math.round(c.clientHeight*k));
    if(c.width!==cw||c.height!==ch){c.width=cw;c.height=ch;g.viewport(0,0,cw,ch)}}
  function tick(now){requestAnimationFrame(tick);
    if(sc.style.visibility!=='visible'||D.hidden||de.classList.contains('mnu-open')||now-last<30)return;last=now;
    size();g.uniform2f(U.R,c.width,c.height);g.uniform1f(U.T,(now-t0)/1000);g.uniform1f(U.Y,w.y/100);g.uniform1f(U.A,w.a||.006);
    g.drawArrays(g.TRIANGLES,0,3)}
  requestAnimationFrame(tick)}

/* cover box with 6% overscan so zoom and parallax never show an edge */
var VW=innerWidth,VH=innerHeight,box={w:0,h:0,l:0,t:0};
function calcBox(){VW=innerWidth;VH=innerHeight;var w=Math.max(VW,VH*AR)*1.06,h=w/AR;box={w:w,h:h,l:(VW-w)/2,t:(VH-h)/2}}
function layoutOne(o){var S=SCENES[o.key],l=box.l;
 /* narrow screens: keep the scene's anchor (fx of the image) at fp of the screen, without passing the overscan margin */
 if(S.fx!=null){var m=box.w*.03;l=Math.min(-m,Math.max(VW-box.w+m,VW*S.fp-box.w*S.fx));if(VW>=box.w-2*m)l=box.l}
 o.inner.style.setProperty('--bw',box.w+'px');o.inner.style.setProperty('--bh',box.h+'px');[o.inner,o.fg].forEach(function(n){if(!n)return;n.style.width=box.w+'px';n.style.height=box.h+'px';n.style.left=l+'px';n.style.top=box.t+'px'})}
calcBox();

/* ---------- preloader (first visit only) ---------- */
var pre=D.querySelector('.pre'),preN=pre&&pre.querySelector('.pre-n'),preDone=false,seen=false;
try{seen=sessionStorage.getItem('lis-pre')==='1';sessionStorage.setItem('lis-pre','1')}catch(e){}
function hidePre(){if(preDone||!pre)return;preDone=true;pre.classList.add('done');setTimeout(function(){if(pre.parentNode)pre.parentNode.removeChild(pre)},1000)}
var firstO=make(first,true);
firstO.ready.then(function(){de.classList.add('glready')});
if(pre){if(seen||reduce)hidePre();else{var t0=performance.now();
  (function tick(){if(preDone)return;var p=Math.min(1,(performance.now()-t0)/1100);if(preN)preN.textContent=Math.round(p*100);
   if(p>=1&&firstO.loaded)return hidePre();requestAnimationFrame(tick)})();
  setTimeout(hidePre,4500)}}

/* ---------- scroll + mouse state ---------- */
var stages=home?[].slice.call(D.querySelectorAll('.stage[id]')).filter(function(s){return HOME_MAP[s.id]}):[];
var segs=[];
function measure(){segs=stages.map(function(s){var r=s.getBoundingClientRect();return {key:HOME_MAP[s.id],top:r.top+scrollY,h:r.height}})}
var mx=0,my=0,tmx=0,tmy=0,dirty=true,fogPeak=0,nightNow=SCENES[first].night,mistX=0,mistY=0;
if(fine&&!reduce)W.addEventListener('pointermove',function(e){tmx=e.clientX/VW*2-1;tmy=e.clientY/VH*2-1;wake()},{passive:true});
var heroEl=home?null:D.querySelector('main .hero');
function deepCheck(){if(!heroEl)return;de.classList.toggle('deep',scrollY>heroEl.offsetTop+heroEl.offsetHeight-80)}
W.addEventListener('scroll',function(){dirty=true;deepCheck();wake()},{passive:true});deepCheck();
if(W.MutationObserver)new MutationObserver(function(){if(!de.classList.contains('mnu-open'))wake()}).observe(de,{attributes:true,attributeFilter:['class']});
W.addEventListener('resize',function(){calcBox();Object.keys(els).forEach(function(k){layoutOne(els[k])});measure();sizeGL();dirty=true;wake()});
W.addEventListener('load',function(){measure();dirty=true;wake();
  if(home)setTimeout(function(){Object.keys(SCENES).forEach(function(k){make(k,false)})},1200)});
measure();
var ease=function(t){return t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2};
var shown={};
function setScene(o,op,sc,tx,ty,fx,fy,z){
  var el=o.el;
  if(op<=0.001){if(shown[o.key]){el.style.visibility='hidden';shown[o.key]=false}return}
  if(!shown[o.key]){el.style.visibility='visible';shown[o.key]=true}
  el.style.opacity=op.toFixed(3);el.style.zIndex=z;
  o.inner.style.transform='translate3d('+tx.toFixed(1)+'px,'+ty.toFixed(1)+'px,0) scale('+sc.toFixed(4)+')';
  if(o.fg)o.fg.style.transform='translate3d('+fx.toFixed(1)+'px,'+fy.toFixed(1)+'px,0) scale('+sc.toFixed(4)+')'}

function update(){
  var A=first,B=null,t=0,local=0;
  if(home&&segs.length){
    var ref=scrollY+VH*.5,i=0;
    for(var k=0;k<segs.length;k++){if(ref>=segs[k].top)i=k}
    var s=segs[i];A=s.key;local=Math.max(-.5,Math.min(.5,(ref-s.top)/Math.max(1,s.h)-.5));
    var j=i+1;while(j<segs.length&&segs[j].key===A)j++;
    if(j<segs.length){B=segs[j].key;var Wd=VH*.55,yb=segs[j].top;t=Math.max(0,Math.min(1,(ref-(yb-Wd))/Wd))}
    if(B&&!(els[B]&&els[B].loaded)){if(firstO.loaded)make(B,false);t=0}
  }else{local=Math.max(-.5,Math.min(.5,scrollY/Math.max(1,VH)-.5))}
  var e=reduce?(t<.5?0:1):ease(t);
  var pxS=reduce?0:1, bgY=-local*16*pxS, fgY=-local*40*pxS, bgX=-mx*4*pxS, fgX=-mx*12*pxS, bgMY=-my*3*pxS, fgMY=-my*8*pxS;
  Object.keys(els).forEach(function(k){
    var o=els[k];if(!o.loaded){return}
    if(k===A&&k!==B)setScene(o,B?1-e:1,reduce?1:1+.04*e,bgX,bgY+bgMY,fgX,fgY+fgMY,2);
    else if(k===B)setScene(o,1,reduce?1:1.04-.04*e,bgX,bgY+bgMY,fgX,fgY+fgMY,1);
    else setScene(o,0)});
  fogPeak=reduce?0:Math.sin(Math.PI*t)*.5;
  var nA=SCENES[A].night,nB=B?SCENES[B].night:nA;nightNow=nA+(nB-nA)*e;
  mistX=-mx*.04;mistY=my*.03}

/* ---------- mist + dust (WebGL, optional) ----------
   failIfMajorPerformanceCaveat: skip WebGL effects when the device has no graphics acceleration
   (software rendering would make them slow); the still photo shows instead. */
var cv=D.getElementById('world'),gl=null,U={},raf=0,lastGL=0,start=performance.now(),active=true;
var VS='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
var FS=['precision mediump float;uniform vec2 R,O;uniform float T,F,N;',
 'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
 'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}',
 'float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}',
 'void main(){vec2 uv=gl_FragCoord.xy/R;vec2 p=(uv+O)*vec2(R.x/R.y,1.)*1.8;float t=T*.016;',
 ' float f1=fbm(p+vec2(t,t*.35));float f2=fbm(p*1.6-vec2(t*1.5,-t*.4)+f1*1.2);',
 ' float fog=smoothstep(.42,.95,f2);float low=smoothstep(.8,0.,uv.y);',
 ' float a=fog*(.06+.2*low)*(1.-.45*N)+F*(.3+.6*fog);a=min(a,.92);',
 ' vec3 col=mix(vec3(.94,.95,.95),vec3(.42,.5,.62),N);',
 ' vec2 q=(uv+O*2.5)*vec2(R.x/R.y,1.)*48.+vec2(T*.15,T*.5);vec2 id=floor(q);vec2 fq=fract(q)-.5;float r=h(id);',
 ' float d=length(fq-(vec2(h(id+3.),h(id+7.))-.5)*.6);float dust=step(.988,r)*smoothstep(.07,0.,d)*(.55+.45*sin(T*1.1+r*50.));',
 ' float da=dust*.04;gl_FragColor=vec4(col*a+vec3(1.,.97,.9)*da,a+da);}'].join('\n');
function sh(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o}
function sizeGL(){if(!gl)return;var w=Math.max(2,Math.round(cv.clientWidth*.5)),h=Math.max(2,Math.round(cv.clientHeight*.5));
  if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;gl.viewport(0,0,w,h)}}
function visible(){var lim=home?(function(){var s=D.getElementById('stages');return s?s.offsetTop+s.offsetHeight:Infinity})():(function(){var h=D.querySelector('main .hero');return h?h.offsetTop+h.offsetHeight:innerHeight})();
  return scrollY<lim+60}
if(cv){try{
  gl=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,powerPreference:'low-power',failIfMajorPerformanceCaveat:true});
  if(gl&&softGL(gl))gl=null;
  if(gl){var prog=gl.createProgram();gl.attachShader(prog,sh(gl.VERTEX_SHADER,VS));gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(prog);gl.useProgram(prog);
   var b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
   var loc=gl.getAttribLocation(prog,'a');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
   ['R','O','T','F','N'].forEach(function(k){U[k]=gl.getUniformLocation(prog,k)});sizeGL()}
  else de.classList.add('nogl')}catch(e){console.error('scenes: '+e.message);gl=null;de.classList.add('nogl')}}

/* ---------- one loop for everything ---------- */
function frame(now){raf=0;
  var vis=visible();if(vis!==active)active=vis;
  var moving=Math.abs(tmx-mx)>.001||Math.abs(tmy-my)>.001;
  mx+=(tmx-mx)*.06;my+=(tmy-my)*.06;
  if(dirty||moving){dirty=false;update()}
  var busy=fogPeak>.002||moving;
  var menuOpen=de.classList.contains('mnu-open');
  if(gl&&active&&!menuOpen&&(busy||now-lastGL>33)){lastGL=now;
    gl.uniform2f(U.R,cv.width,cv.height);gl.uniform2f(U.O,mistX,mistY);gl.uniform1f(U.T,(now-start)/1000);gl.uniform1f(U.F,fogPeak);gl.uniform1f(U.N,nightNow);
    gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,3)}
  if(moving||dirty||(gl&&active&&!reduce&&!menuOpen))raf=requestAnimationFrame(frame)}
function wake(){if(!raf)raf=requestAnimationFrame(frame)}
D.addEventListener('visibilitychange',function(){if(!D.hidden)wake()});
wake();

})();
