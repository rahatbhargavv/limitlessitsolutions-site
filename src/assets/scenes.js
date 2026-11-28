/* Photo-real scene layer (replaces the old live 3D world).
   Real photographs as full-screen scenes with a slow drift; a light WebGL layer on top adds
   drifting mist and faint dust; scrolling the home page cross-fades between scenes while the
   mist briefly thickens. Photos: docs/photo-credits.md. No dependencies. */
(function(){
'use strict';
var D=document,de=D.documentElement,W=window,home=D.body.classList.contains('home');
var reduce=!!(W.matchMedia&&W.matchMedia('(prefers-reduced-motion: reduce)').matches);

/* ---------- scenes ---------- */
var FILES={dawn:'dawn-lake',forest:'forest-light',bay:'georgian-bay',city:'toronto-dusk',night:'night-lake'};
var NIGHT={dawn:0,forest:0,bay:.15,city:.6,night:1};
var HOME_MAP={top:'dawn',manifesto:'dawn',services:'forest',wifi:'forest',cameras:'bay',computers:'bay',process:'city',cta:'night'};
function pageScene(){var p=location.pathname;
  if(/wifi|network/.test(p))return 'forest';if(/camera|security/.test(p))return 'city';
  if(/computer|support|checkup/.test(p))return 'bay';if(/contact|faq|blog/.test(p))return 'night';return 'dawn'}

var host=D.createElement('div');host.className='scenes';host.setAttribute('aria-hidden','true');
D.body.insertBefore(host,D.body.firstChild);
var els={},cur=null,first=home?'dawn':pageScene();

function make(key,eager){
  if(els[key])return els[key];
  var f='/assets/scenes/'+FILES[key],div=D.createElement('div');div.className='scn';
  div.innerHTML='<picture><source type="image/avif" srcset="'+f+'-1280.avif 1280w, '+f+'-2560.avif 2560w" sizes="100vw">'+
    '<source type="image/webp" srcset="'+f+'-1280.webp 1280w, '+f+'-2560.webp 2560w" sizes="100vw">'+
    '<img src="'+f+'-1280.webp" alt="" decoding="async"'+(eager?' fetchpriority="high"':'')+'></picture>';
  host.appendChild(div);
  var img=div.querySelector('img');
  div.ready=new Promise(function(res){if(img.complete&&img.naturalWidth)res();else{img.onload=res;img.onerror=res}});
  els[key]=div;return div}

function show(key){
  if(!FILES[key]||key===cur)return;
  var el=make(key,false),prev=cur?els[cur]:null;cur=key;
  el.ready.then(function(){if(cur!==key)return;
    el.classList.add('on');if(prev&&prev!==el)prev.classList.remove('on');
    nightTarget=NIGHT[key]||0;pulse()})}

/* ---------- preloader (first visit only) ---------- */
var pre=D.querySelector('.pre'),preN=pre&&pre.querySelector('.pre-n'),preDone=false,seen=false;
try{seen=sessionStorage.getItem('lis-pre')==='1';sessionStorage.setItem('lis-pre','1')}catch(e){}
function hidePre(){if(preDone||!pre)return;preDone=true;pre.classList.add('done');setTimeout(function(){if(pre.parentNode)pre.parentNode.removeChild(pre)},1000)}
var firstEl=make(first,true),firstLoaded=false;cur=first;
firstEl.ready.then(function(){firstLoaded=true;firstEl.classList.add('on');de.classList.add('glready')});
if(pre){if(seen||reduce)hidePre();else{var t0=performance.now();
  (function tick(){if(preDone)return;var p=Math.min(1,(performance.now()-t0)/1100);if(preN)preN.textContent=Math.round(p*100);
   if(p>=1&&firstLoaded)return hidePre();requestAnimationFrame(tick)})();
  setTimeout(hidePre,4500)}}

/* ---------- home: scene follows the section in view ---------- */
if(home&&'IntersectionObserver' in W){
  var stages=[].slice.call(D.querySelectorAll('.stage[id]'));
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting&&HOME_MAP[e.target.id])show(HOME_MAP[e.target.id])})},{rootMargin:'-45% 0px -45% 0px'});
  stages.forEach(function(s){io.observe(s)});
  // fetch the other scenes once the page has settled, so the first load stays light
  W.addEventListener('load',function(){setTimeout(function(){Object.keys(FILES).forEach(function(k){make(k,false)})},1200)});
}

/* ---------- mist + dust (WebGL, optional) ---------- */
var cv=D.getElementById('world'),gl=null,prog=null,U={},fogK=0,fogTarget=0,night=NIGHT[first]||0,nightTarget=night,raf=0,last=0,start=performance.now(),active=true;
function pulse(){if(reduce||!gl)return;fogTarget=1;setTimeout(function(){fogTarget=0},380);wake()}
var VS='attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
var FS=['precision mediump float;uniform vec2 R;uniform float T,F,N;',
 'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}',
 'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}',
 'float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return s;}',
 'void main(){vec2 uv=gl_FragCoord.xy/R;vec2 p=uv*vec2(R.x/R.y,1.)*1.8;float t=T*.016;',
 ' float f1=fbm(p+vec2(t,t*.35));float f2=fbm(p*1.6-vec2(t*1.5,-t*.4)+f1*1.2);',
 ' float fog=smoothstep(.42,.95,f2);float low=smoothstep(.8,0.,uv.y);',
 ' float a=fog*(.06+.2*low)*(1.-.45*N)+F*(.28+.55*fog);',
 ' vec3 col=mix(vec3(.94,.95,.95),vec3(.42,.5,.62),N);',
 ' vec2 q=uv*vec2(R.x/R.y,1.)*48.+vec2(T*.15,T*.5);vec2 id=floor(q);vec2 fq=fract(q)-.5;float r=h(id);',
 ' float d=length(fq-(vec2(h(id+3.),h(id+7.))-.5)*.6);float dust=step(.988,r)*smoothstep(.07,0.,d)*(.55+.45*sin(T*1.1+r*50.));',
 ' float da=dust*.04;gl_FragColor=vec4(col*a+vec3(1.,.97,.9)*da,a+da);}'].join('\n');
function sh(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o}
function size(){if(!gl)return;var k=.5,w=Math.max(2,Math.round(cv.clientWidth*k)),h=Math.max(2,Math.round(cv.clientHeight*k));
  if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;gl.viewport(0,0,w,h)}}
function frame(now){raf=0;if(!active)return;
  var busy=Math.abs(fogTarget-fogK)>.002||Math.abs(nightTarget-night)>.002;
  if(!busy&&now-last<33){raf=requestAnimationFrame(frame);return} // ~30 fps when calm
  last=now;fogK+=(fogTarget-fogK)*.12;night+=(nightTarget-night)*.06;
  gl.uniform2f(U.R,cv.width,cv.height);gl.uniform1f(U.T,(now-start)/1000);gl.uniform1f(U.F,fogK);gl.uniform1f(U.N,night);
  gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLES,0,3);
  if(!reduce||busy)raf=requestAnimationFrame(frame)}
function wake(){if(gl&&active&&!raf)raf=requestAnimationFrame(frame)}
function visible(){var lim=home?(function(){var s=D.getElementById('stages');return s?s.offsetTop+s.offsetHeight:Infinity})():(function(){var h=D.querySelector('main .hero');return h?h.offsetTop+h.offsetHeight:innerHeight})();
  return scrollY<lim+60}
if(cv){try{
  gl=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,powerPreference:'low-power'});
  if(gl){prog=gl.createProgram();gl.attachShader(prog,sh(gl.VERTEX_SHADER,VS));gl.attachShader(prog,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(prog);gl.useProgram(prog);
   var b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
   var loc=gl.getAttribLocation(prog,'a');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
   ['R','T','F','N'].forEach(function(k){U[k]=gl.getUniformLocation(prog,k)});
   size();W.addEventListener('resize',function(){size();wake()});
   W.addEventListener('scroll',function(){var v=visible();if(v!==active){active=v;if(v)wake()}},{passive:true});
   D.addEventListener('visibilitychange',function(){active=!D.hidden&&visible();if(active)wake()});
   wake()}else de.classList.add('nogl')}catch(e){console.error('scenes: '+e.message);gl=null;de.classList.add('nogl')}}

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
