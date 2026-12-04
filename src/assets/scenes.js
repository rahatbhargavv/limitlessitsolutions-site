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
var reduce=!!(W.matchMedia&&W.matchMedia('(prefers-reduced-motion: reduce)').matches);
var fine=!!(W.matchMedia&&W.matchMedia('(pointer:fine)').matches);
var AR=16/9;

/* ---------- scene config: file prefix, night amount (tints the mist), optional foreground, living details ---------- */
var SCENES={
  city:  {f:'toronto-dusk',night:.6,  det:[{t:'beacon',x:48,y:9.5,p:2.4},{t:'win',x:71.7,y:60.6},{t:'win',x:93.4,y:58.1},{t:'win',x:84.5,y:62.8},{t:'win',x:82.7,y:71.9},{t:'win',x:70.9,y:70.6},{t:'win',x:79.1,y:61.7},{t:'win',x:98.6,y:55.6},{t:'win',x:72.3,y:52.2},{t:'win',x:56.3,y:71.9},{t:'shim',x:0,y:78,w:100,h:20}]},
  cam:   {f:'camera-wall', night:.3,  det:[{t:'cam',x:38.2,y:39.8,c:'#ffcf5a'}]},
  desk:  {f:'desk-night',  night:.7,  det:[{t:'win',x:18.8,y:43.3},{t:'win',x:28.7,y:41.4},{t:'win',x:61.9,y:47.8},{t:'win',x:89.7,y:42.8}]},
  rack:  {f:'patch-panel', night:.8,  det:[{t:'led',x:32.8,y:29.4,c:'#e8ff3a',p:1.7},{t:'led',x:49.1,y:28.9,c:'#e8ff3a',p:2.6},{t:'led',x:23.6,y:48.6,c:'#e8ff3a',p:3.1},{t:'led',x:41.4,y:3.3,c:'#e8ff3a',p:2.2},{t:'led',x:55,y:3.3,c:'#e8ff3a',p:1.4},{t:'led',x:60.2,y:3.9,c:'#e8ff3a',p:2.9},{t:'led',x:75,y:3.6,c:'#e8ff3a',p:1.9},{t:'led',x:23.9,y:3.6,c:'#e8ff3a',p:2.4}]},
  web:   {f:'web-code',    night:.5,  det:[]},
  night: {f:'night-lake',  night:1,   det:[{t:'star',x:38,y:24.4},{t:'star',x:49.1,y:16.1},{t:'star',x:58.8,y:30.6},{t:'star',x:13,y:8.1},{t:'star',x:74.2,y:37.8},{t:'star',x:23.3,y:32.8},{t:'star',x:66.9,y:31.7},{t:'star',x:29.4,y:15.6},{t:'shim',x:0,y:70,w:100,h:28}]}
};
var HOME_MAP={top:'city',manifesto:'city',services:'rack',wifi:'rack',cameras:'cam',computers:'desk',process:'rack',cta:'night'};
function pageScene(){var p=location.pathname;
  if(/website/.test(p))return 'web';if(/wifi|network/.test(p))return 'rack';if(/camera|security/.test(p))return 'cam';
  if(/cabl/.test(p))return 'rack';if(/business-it/.test(p))return 'desk';if(/computer|support|checkup/.test(p))return 'desk';if(/contact|faq|blog/.test(p))return 'night';return 'city'}

/* ---------- DOM ---------- */
var host=D.createElement('div');host.className='scenes';host.setAttribute('aria-hidden','true');
D.body.insertBefore(host,D.body.firstChild);
var els={},first=home?'city':pageScene();

function make(key,eager){
  if(els[key])return els[key];
  var S=SCENES[key],f='/assets/scenes/'+S.f,div=D.createElement('div');div.className='scn';
  var src=function(ext,suf){return f+(suf||'')+'-1280.'+ext+' 1280w, '+f+(suf||'')+'-2560.'+ext+' 2560w'};
  var det=(S.det||[]).map(function(d,i){
    var st='left:'+d.x+'%;top:'+d.y+'%;'+(d.w?'width:'+d.w+'%;':'')+(d.h?'height:'+d.h+'%;':'')+(d.c?'--c:'+d.c+';':'')+
      '--dl:'+(-(i*0.73%3)).toFixed(2)+'s;--p:'+(d.p||(2+((i*1.37)%2))).toFixed(2)+'s';
    return '<i class="dt dt-'+d.t+'" style="'+st+'"></i>'}).join('');
  div.innerHTML='<div class="scn-in"><div class="scn-art"><picture><source type="image/avif" srcset="'+src('avif')+'" sizes="100vw">'+
    '<source type="image/webp" srcset="'+src('webp')+'" sizes="100vw">'+
    '<img src="'+f+'-1280.webp" alt="" decoding="async"'+(eager?' fetchpriority="high"':'')+'></picture>'+det+'</div></div>'+
    (S.fg?'<div class="scn-fg"><picture><source type="image/webp" srcset="'+src('webp','-fg')+'" sizes="100vw"><img src="'+f+'-fg-1280.webp" alt="" decoding="async"></picture></div>':'');
  host.appendChild(div);
  var img=div.querySelector('.scn-in img'),o={key:key,el:div,inner:div.querySelector('.scn-in'),fg:div.querySelector('.scn-fg'),loaded:false};
  o.ready=new Promise(function(res){function ok(){o.loaded=true;res()}if(img.complete&&img.naturalWidth)ok();else{img.onload=ok;img.onerror=ok}});
  o.ready.then(function(){layoutOne(o);dirty=true;wake()});
  els[key]=o;return o}

/* cover box with 6% overscan so zoom and parallax never show an edge */
var VW=innerWidth,VH=innerHeight,box={w:0,h:0,l:0,t:0};
function calcBox(){VW=innerWidth;VH=innerHeight;var w=Math.max(VW,VH*AR)*1.06,h=w/AR;box={w:w,h:h,l:(VW-w)/2,t:(VH-h)/2}}
function layoutOne(o){[o.inner,o.fg].forEach(function(n){if(!n)return;n.style.width=box.w+'px';n.style.height=box.h+'px';n.style.left=box.l+'px';n.style.top=box.t+'px'})}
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
    if(B&&!(els[B]&&els[B].loaded)){make(B,false);t=0}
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

/* ---------- mist + dust (WebGL, optional) ---------- */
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
  gl=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,powerPreference:'low-power'});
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

/* ---------- optional ambient sound (off by default) ---------- */
var snd=D.getElementById('snd'),ac=null,g1=null,on=false;
function build(){var AC=W.AudioContext||W.webkitAudioContext;if(!AC)return false;ac=new AC();
 var len=ac.sampleRate*2,bf=ac.createBuffer(1,len,ac.sampleRate),d=bf.getChannelData(0),l=0;
 for(var i=0;i<len;i++){var w=Math.random()*2-1;l=(l+.02*w)/1.02;d[i]=l*3.5}
 var src=ac.createBufferSource();src.buffer=bf;src.loop=true;
 var lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.value=520;
 g1=ac.createGain();g1.gain.value=0;
 var lfo=ac.createOscillator(),lg=ac.createGain();lfo.frequency.value=.08;lg.gain.value=180;lfo.connect(lg);lg.connect(lp.frequency);lfo.start();
 src.connect(lp);lp.connect(g1);
 [110,164.81,220.5].forEach(function(f,i){var o=ac.createOscillator(),og=ac.createGain();o.type='sine';o.frequency.value=f*(1+i*.002);og.gain.value=.012/(i+1);o.connect(og);og.connect(g1);o.start()});
 g1.connect(ac.destination);src.start();return true}
if(snd)snd.addEventListener('click',function(){
 try{if(!ac&&!build())return;on=!on;snd.setAttribute('aria-pressed',on);
  if(on){ac.resume();g1.gain.cancelScheduledValues(ac.currentTime);g1.gain.linearRampToValueAtTime(.35,ac.currentTime+1.5)}
  else{g1.gain.cancelScheduledValues(ac.currentTime);g1.gain.linearRampToValueAtTime(0,ac.currentTime+.8)}}catch(e){console.error('audio: '+e.message)}});
})();
