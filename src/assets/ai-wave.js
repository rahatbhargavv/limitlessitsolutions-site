/* AI Consulting page: the light-wave background gently flows.
   A small WebGL canvas shows the approved picture itself, at full brightness, and bends it slightly so the
   ribbon rises and falls as one piece. The whole ribbon, the teal threads and the bright point rise and fall together;
   the text side (left of the threads) stays still. Nothing new is drawn.
   The still picture stays as the first paint and the fallback (no WebGL, reduced motion, or the site's
   "Stop motion" setting). Drawing pauses while the tab is hidden or the background is off screen. */
(function(){
var W=window,D=document;
if((W.matchMedia&&W.matchMedia('(prefers-reduced-motion: reduce)').matches)||D.documentElement.classList.contains('a11y-still'))return;
var LOOP=14; /* seconds for one full swell: slow and calm */
var VS='attribute vec2 a;varying vec2 q;void main(){q=a*.5+.5;q.y=1.-q.y;gl_Position=vec4(a,0.,1.);}';
var FS='precision mediump float;varying vec2 q;uniform sampler2D t;uniform float p,k;uniform vec2 s,o;'+
  'void main(){vec2 uv=q*s+o;float u=uv.x,v=uv.y;float on=smoothstep(.28,.44,u)*k;float amp=on*(.040+.015*smoothstep(.60,.90,u));'+
  'float dy=amp*(sin(7.5*u-p+1.2*v)+.40*sin(14.*u-2.*p-1.8*v));'+
  'float dx=on*.010*sin(6.*u-p+3.*v);'+
  'gl_FragColor=texture2D(t,clamp(vec2(u+dx,v+dy),vec2(.001),vec2(.999)));}';

function start(art,img){
  var cv=D.createElement('canvas');cv.className='ai-wave-cv';cv.setAttribute('aria-hidden','true');
  var gl=cv.getContext('webgl',{alpha:false,antialias:false,premultipliedAlpha:false,preserveDrawingBuffer:false});
  if(!gl)return;
  function sh(type,src){var x=gl.createShader(type);gl.shaderSource(x,src);gl.compileShader(x);return gl.getShaderParameter(x,gl.COMPILE_STATUS)?x:null}
  var vs=sh(gl.VERTEX_SHADER,VS),fs=sh(gl.FRAGMENT_SHADER,FS);if(!vs||!fs)return;
  var pr=gl.createProgram();gl.attachShader(pr,vs);gl.attachShader(pr,fs);gl.linkProgram(pr);
  if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return;
  gl.useProgram(pr);
  var b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  var al=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(al);gl.vertexAttribPointer(al,2,gl.FLOAT,false,0,0);
  var tx=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tx);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  try{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,img)}catch(x){return}
  var uP=gl.getUniformLocation(pr,'p'),uK=gl.getUniformLocation(pr,'k'),uS=gl.getUniformLocation(pr,'s'),uO=gl.getUniformLocation(pr,'o');
  art.appendChild(cv);
  var iw=img.naturalWidth||2560,ih=img.naturalHeight||1440;
  function size(){
    var r=art.getBoundingClientRect(),dpr=Math.min(W.devicePixelRatio||1,1.5);
    var w=Math.max(1,Math.round(r.width*dpr)),h=Math.max(1,Math.round(r.height*dpr));
    if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;gl.viewport(0,0,w,h)}
    /* same cover-crop as the still picture (object-fit: cover, centred), so u and v stay picture coordinates */
    var ca=r.width/Math.max(1,r.height),ia=iw/ih,sx=1,sy=1;
    if(ca>ia)sy=ia/ca;else sx=ca/ia;
    gl.uniform2f(uS,sx,sy);gl.uniform2f(uO,(1-sx)/2,(1-sy)/2);
  }
  size();W.addEventListener('resize',size);
  var raf=0,last=0,t=0,run=false,shown=false;
  function frame(now){
    raf=0;if(!run)return;raf=requestAnimationFrame(frame);
    if(now-last<33)return;
    var dt=last?Math.min(.1,(now-last)/1000):0;last=now;t+=dt;
    var k=Math.min(1,t/2.2);k=k*k*(3-2*k); /* ease the bend in over about 2 seconds */
    gl.uniform1f(uP,6.28318*t/LOOP);gl.uniform1f(uK,k);
    gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    if(!shown){shown=true;art.parentNode.parentNode.classList.add('ai-wave-on')}
  }
  function go(){if(run||D.hidden)return;run=true;last=0;raf=requestAnimationFrame(frame)}
  function stop(){run=false;if(raf)cancelAnimationFrame(raf);raf=0}
  D.addEventListener('visibilitychange',function(){D.hidden?stop():go()});
  cv.addEventListener('webglcontextlost',function(e){e.preventDefault();stop();art.parentNode.parentNode.classList.remove('ai-wave-on');cv.remove()});
  if('IntersectionObserver' in W)new IntersectionObserver(function(es){es[0].isIntersecting?go():stop()}).observe(art);
  go();
}
var tries=0;(function find(){
  var a=D.querySelector('.scn-ai .scn-art'),im=a&&a.querySelector('img');
  if(a&&im){if(im.complete&&im.naturalWidth)return start(a,im);im.addEventListener('load',function(){start(a,im)},{once:true});return}
  if(++tries<60)setTimeout(find,100)})();
})();
