(function(){var go=function(){
'use strict';
/* home page: one camera comparison on a real photo of a dim parking garage. Drag the handle: the left side is an older
   1080p infrared camera (black and white), the right side a 4K colour night vision camera.
   Zoom in (button or double-tap) on the far end of the garage and both sides zoom together, so the loss of detail shows too.
   Illustration only. */
function homeCam(){
 var wrap=document.getElementById('nvCmp');if(!wrap)return;
 var hd=wrap.querySelector('.nv-h'),tc=wrap.querySelector('.nv-tc'),rg=document.getElementById('nvRange'),zb=document.getElementById('nvZoom'),sr=document.getElementById('nvSr');
 var lefts=wrap.querySelectorAll('.nv-ir,.nv-zl'),split=.5,drag=false,peeked=false,zoom=false;
 function set(v){split=Math.max(0,Math.min(1,v));var p=(split*100).toFixed(2)+'%';[].forEach.call(lefts,function(e){e.style.clipPath='inset(0 calc(100% - '+p+') 0 0)'});hd.style.left=p;rg.value=Math.round(split*100);rg.setAttribute('aria-valuetext',Math.round(split*100)+'% older 1080p infrared camera')}
 function setZoom(z){zoom=z;wrap.classList.toggle('z',z);zb.setAttribute('aria-pressed',String(z));zb.innerHTML=z?'<b>&minus;</b> Zoom out':'<b>+</b> Zoom in';
  if(sr)sr.textContent=z?'Zoomed in on the far end of the garage. Left: 1080p infrared. Right: 4K colour.':'Zoomed out to the whole garage.'}
 function px(e){var r=wrap.getBoundingClientRect();return (e.clientX-r.left)/r.width}
 wrap.addEventListener('pointerdown',function(e){if(e.target.closest('button'))return;drag=peeked=true;try{wrap.setPointerCapture(e.pointerId)}catch(x){}set(px(e))});
 wrap.addEventListener('pointermove',function(e){if(drag)set(px(e))});
 ['pointerup','pointercancel'].forEach(function(n){wrap.addEventListener(n,function(){drag=false})});
 wrap.addEventListener('dblclick',function(e){if(!e.target.closest('button'))setZoom(!zoom)});
 zb.addEventListener('click',function(){peeked=true;setZoom(!zoom)});
 rg.addEventListener('input',function(){peeked=true;set(rg.value/100)});
 /* the first time it scrolls into view, the handle sweeps once so people can see it moves */
 function peek(){if(peeked||reduce)return;peeked=true;var s=performance.now();(function st(n){var k=(n-s)/2400;if(drag)return;if(k>=1){set(.5);return}set(.5+Math.sin(k*Math.PI*2)*.3);requestAnimationFrame(st)})(s)}
 if('IntersectionObserver' in window)new IntersectionObserver(function(e){if(e[0].isIntersecting)setTimeout(peek,400)},{threshold:.6}).observe(wrap);
 function tick(){var d=new Date();tc.textContent=d.toLocaleDateString('en-CA',{month:'short',day:'numeric',year:'numeric'})+'  '+d.toLocaleTimeString('en-CA',{hour:'numeric',minute:'2-digit',second:'2-digit'}).replace(/\./g,'').toUpperCase()}tick();setInterval(tick,1000);
 set(.5);
}
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.classList.contains('a11y-still');
if(document.body.classList.contains('home')){homeCam();return}
var p=location.pathname,theme=/wifi|network/.test(p)?'wifi':/camera|security/.test(p)?'cam':/computer-help|checkup/.test(p)?'code':null;
if(!theme)return;
var hero=document.querySelector('main .hero');if(!hero)return;
var sec=document.querySelector('.dashsec');var fresh=!sec;if(!sec){sec=document.createElement('section');sec.className='dashsec'}
var T={wifi:['Network dashboard','See what we see','A live look at the kind of health view we set up for you.'],cam:['Recorder view','Every camera, recorded','The kind of recorder screen we set up for you.'],code:['Health check','Before and after a checkup','Toggle to see what a tune-up changes.']}[theme];
var inner='';
if(theme==='wifi')inner='<div class="n-health" id="nHealth"></div><div class="n-grid"><div class="n-map"><small class="n-lbl">Network map</small><canvas id="nMap" role="img" aria-label="Network map: internet, firewall, switch, two Wi-Fi access points, a camera, a printer, a desktop PC and wireless devices, with live traffic."></canvas></div><div class="n-wan"><small class="n-lbl">Internet</small><div class="d-stats"><div><small>Download</small><b id="dD">0</b><u>Mbps</u></div><div><small>Upload</small><b id="dU">0</b><u>Mbps</u></div><div><small>Latency</small><b id="dL">0</b><u>ms</u></div></div><canvas id="dC" height="150"></canvas><div class="d-leg" aria-hidden="true"><span class="dn">Download</span><span class="up">Upload</span></div><p class="n-up">Uptime, last 30 days <b>99.98%</b></p></div></div><div class="n-grid2"><div><small class="n-lbl">Switch ports</small><div class="n-ports" id="nPorts"></div></div><div><small class="n-lbl">Events</small><ul class="n-log" id="nLog" aria-live="off"></ul></div></div>';
if(theme==='cam')inner='<div class="c-ch" id="cCh" aria-hidden="true"></div><div class="c-row"><div class="c-tlw"><small class="n-lbl">Today&rsquo;s recordings</small><canvas id="cTl" class="c-tl" role="img" aria-label="24-hour recording timeline for eight cameras, with motion events marked."></canvas><p class="c-last" id="cLast" aria-live="off"></p></div><div class="c-ring" id="cRing" role="img" aria-label="Storage about 61 percent used, 30 days of footage kept, drives healthy."><div><b><span id="cS">61</span>%</b><small>storage used</small><em>30 days kept</em><u>Drives healthy</u></div></div></div>';
if(theme==='code')inner='<div class="d-tog" role="group" aria-label="State"><button type="button" aria-pressed="true" data-s="0">Before</button><button type="button" aria-pressed="false" data-s="1">After checkup</button></div><div class="d-bars" id="dBars"></div>';
sec.innerHTML='<div class="wrap"><div class="dash" role="group" aria-label="Illustration: '+T[0]+'"><div class="d-top"><i></i><i></i><i></i><span>'+T[0].toUpperCase()+' &middot; LIVE DEMO</span><em><b></b> ONLINE</em></div><div class="d-head"><span class="eyebrow">'+T[0]+'</span><h2>'+T[1]+'</h2><p>'+T[2]+'</p></div>'+inner+'<p class="d-note">Illustration only. Numbers are simulated and are not real customer data.</p></div></div>';
sec.removeAttribute('aria-hidden');if(fresh)hero.parentNode.insertBefore(sec,hero.nextSibling);
function $(i){return document.getElementById(i)}
function rnd(a,b){return a+Math.random()*(b-a)}
var vis=true;if('IntersectionObserver' in window)new IntersectionObserver(function(e){vis=e[0].isIntersecting}).observe(sec);
if(theme==='wifi'){
 /* network dashboard in the style of a real network controller: health strip, live network map with moving traffic,
    internet stats and graph, switch ports, and an events log. Works for homes and businesses. Simulated data. */
 var now0=performance.now();
 /* ---- health strip ---- */
 var H=[['Internet','Online','g'],['Firewall','Protected','g'],['Switch','8 ports','g'],['Wi-Fi','2 access points','g'],['Devices','21 online','g'],['Blocked today','3 threats','g']];
 var hs=$('nHealth');H.forEach(function(x,i){var d=document.createElement('div');d.innerHTML='<b class="dot '+x[2]+'"></b><small>'+x[0]+'</small><span id="nH'+i+'">'+x[1]+'</span>';hs.appendChild(d)});
 function setH(i,txt,st){var e=$('nH'+i);if(txt!=null)e.textContent=txt;if(st)e.parentNode.querySelector('.dot').className='dot '+st}
 /* ---- network map ---- */
 var mv=$('nMap'),mc=mv.getContext('2d'),MW=600,MH=360,mdpr=Math.min(devicePixelRatio||1,2);
 var NODES={net:[300,34,'Internet','cloud'],fw:[300,100,'Firewall','shield'],sw:[300,166,'Switch','switch'],
  ap1:[95,244,'AP 1','ap'],ap2:[225,244,'AP 2','ap'],cam:[345,244,'Camera','cam'],prn:[445,244,'Printer','dev'],pc:[540,244,'Desktop PC','dev'],
  c1:[40,326,'Laptop','dot'],c2:[115,326,'Phone','dot'],c3:[195,326,'Tablet','dot'],c4:[265,326,'Laptop','dot']};
 var EDGES=[['net','fw',0],['fw','sw',0],['sw','ap1',0],['sw','ap2',0],['sw','cam',0],['sw','prn',0],['sw','pc',0],['ap1','c1',1],['ap1','c2',1],['ap2','c3',1],['ap2','c4',1]];
 var packets=[];
 function msz(){var w=mv.clientWidth||600;mv.width=w*mdpr;mv.height=w*MH/MW*mdpr}msz();addEventListener('resize',msz);
 function icon(n,x,y,warn){var c=mc;c.lineWidth=1.6;c.strokeStyle=warn?'#ffd27a':'#7df0d6';c.fillStyle='rgba(6,22,28,.9)';
  if(n==='dot'){c.beginPath();c.arc(x,y,6,0,6.283);c.fill();c.stroke();return}
  c.beginPath();c.arc(x,y,17,0,6.283);c.fill();c.stroke();c.fillStyle=c.strokeStyle;c.strokeStyle=c.fillStyle;c.lineWidth=1.5;
  if(n==='cloud'){c.beginPath();c.arc(x-5,y+2,5,Math.PI*.5,Math.PI*1.5);c.arc(x+1,y-3,6,Math.PI,0);c.arc(x+6,y+2,5,Math.PI*1.5,Math.PI*.5);c.closePath();c.stroke()}
  else if(n==='shield'){c.beginPath();c.moveTo(x,y-8);c.lineTo(x+7,y-5);c.lineTo(x+6,y+3);c.lineTo(x,y+8);c.lineTo(x-6,y+3);c.lineTo(x-7,y-5);c.closePath();c.stroke()}
  else if(n==='switch'){c.strokeRect(x-9,y-5,18,10);for(var k=0;k<4;k++)c.fillRect(x-7+k*4.2,y-1,2.4,3)}
  else if(n==='ap'){c.beginPath();c.arc(x,y+4,2.2,0,6.283);c.fill();[6,10].forEach(function(r){c.beginPath();c.arc(x,y+4,r,Math.PI*1.2,Math.PI*1.8);c.stroke()})}
  else if(n==='cam'){c.strokeRect(x-8,y-4,12,8);c.beginPath();c.moveTo(x+4,y-2);c.lineTo(x+9,y-5);c.lineTo(x+9,y+5);c.lineTo(x+4,y+2);c.stroke()}
  else {c.strokeRect(x-8,y-6,16,10);c.beginPath();c.moveTo(x-4,y+7);c.lineTo(x+4,y+7);c.stroke()}}
 var apWarn=false;
 function drawMap(now){var s=mv.width/MW,c=mc;c.setTransform(s,0,0,s,0,0);c.clearRect(0,0,MW,MH);
  EDGES.forEach(function(e){var a=NODES[e[0]],b=NODES[e[1]];c.strokeStyle=e[2]?'rgba(125,240,214,.28)':'rgba(125,240,214,.45)';c.lineWidth=e[2]?1:1.6;c.setLineDash(e[2]?[3,4]:[]);
   c.beginPath();c.moveTo(a[0],a[1]);if(!e[2]&&a[1]!==b[1]){var my=(a[1]+b[1])/2;c.lineTo(a[0],my);c.lineTo(b[0],my)}c.lineTo(b[0],b[1]);c.stroke()});c.setLineDash([]);
  /* Wi-Fi rings around the access points */
  if(!reduce)['ap1','ap2'].forEach(function(k,i){var n=NODES[k],p=((now/1600)+i*.5)%1;c.strokeStyle='rgba(125,240,214,'+(.4*(1-p)).toFixed(2)+')';c.lineWidth=1;c.beginPath();c.arc(n[0],n[1],18+p*30,0,6.283);c.stroke()});
  /* traffic packets travelling along the links */
  packets.forEach(function(p){var e=EDGES[p.e],a=NODES[e[0]],b=NODES[e[1]],t=p.up?1-p.t:p.t,x,y;
   if(!e[2]&&a[1]!==b[1]){var my=(a[1]+b[1])/2,L1=Math.abs(my-a[1]),L2=Math.abs(b[0]-a[0]),L3=Math.abs(b[1]-my),L=L1+L2+L3,d=t*L;
    if(d<L1){x=a[0];y=a[1]+(my-a[1])*(d/L1)}else if(d<L1+L2){x=a[0]+(b[0]-a[0])*((d-L1)/(L2||1));y=my}else{x=b[0];y=my+(b[1]-my)*((d-L1-L2)/L3)}}
   else{x=a[0]+(b[0]-a[0])*t;y=a[1]+(b[1]-a[1])*t}
   c.fillStyle=p.up?'#ffd27a':'#e9fff8';c.beginPath();c.arc(x,y,2.3,0,6.283);c.fill()});
  var SIDE={net:1,fw:1,sw:1,ap1:1,ap2:1};
  var cw=mv.clientWidth||600,fs=Math.max(1,Math.min(1.6,600/cw*.8)),small=cw<480;
  Object.keys(NODES).forEach(function(k){var n=NODES[k];icon(n[3],n[0],n[1],k==='ap2'&&apWarn);if(small&&n[3]==='dot')return;c.font=(n[3]==='dot'?'500 '+(10.5*fs).toFixed(1)+'px':'600 '+(12*fs).toFixed(1)+'px')+' Jost,system-ui,sans-serif';
   var side=SIDE[k],tx=side?n[0]+24:n[0],ty=side?n[1]+4:n[1]+(n[3]==='dot'?20:33);c.textAlign=side?'left':'center';
   c.lineWidth=4;c.strokeStyle='rgba(5,16,19,.85)';c.lineJoin='round';c.strokeText(n[2],tx,ty);c.fillStyle='rgba(233,245,240,.92)';c.fillText(n[2],tx,ty)})}
 function stepPackets(dt){packets.forEach(function(p){p.t+=dt*p.v});packets=packets.filter(function(p){return p.t<1});
  if(packets.length<26&&Math.random()<.5){var e=Math.floor(Math.random()*EDGES.length);packets.push({e:e,t:0,v:rnd(.5,.9),up:Math.random()<.3})}}
 /* ---- internet stats + traffic graph ---- */
 var cv=$('dC'),c=cv.getContext('2d'),dn=[],up=[],dpr=Math.min(devicePixelRatio||1,1.5),w=0,h=150,vd=420,vu=60,N=70,STEP=700,lastPush=0;
 function sz(){w=cv.clientWidth||400;cv.width=w*dpr;cv.height=h*dpr;c.setTransform(dpr,0,0,dpr,0,0)}sz();addEventListener('resize',sz);
 for(var i=0;i<N+1;i++){dn.push(vd=Math.max(260,Math.min(560,vd+rnd(-28,28))));up.push(vu=Math.max(30,Math.min(110,vu+rnd(-8,8))))}
 var show={d:vd,u:vu,l:9},target={d:vd,u:vu,l:9};
 function Y(v){return Math.max(8,Math.min(h-8,h-(v-20)/580*h*.9-6))}
 function line(arr,off,col,width){var step=w*.96/(N-1);c.beginPath();arr.forEach(function(v,i){var x=(i-off)*step,y=Y(v);i?c.lineTo(x,y):c.moveTo(x,y)});c.strokeStyle=col;c.lineWidth=width;c.stroke()}
 function push(){vd=Math.max(260,Math.min(560,vd+rnd(-30,30)));vu=Math.max(30,Math.min(110,vu+rnd(-9,9)));dn.push(vd);up.push(vu);if(dn.length>N+1){dn.shift();up.shift()}
  target.d=vd;target.u=vu;target.l=Math.round(rnd(7,12))}
 function drawGraph(now){var f=reduce?0:Math.min(1,(now-lastPush)/STEP),step=w*.96/(N-1),lx=(dn.length-1-f)*step;c.clearRect(0,0,w,h);
  c.save();c.beginPath();dn.forEach(function(v,i){var x=(i-f)*step,y=Y(v);i?c.lineTo(x,y):c.moveTo(x,y)});c.lineTo(lx,h);c.lineTo(-f*step,h);c.closePath();
  var gr=c.createLinearGradient(0,0,0,h);gr.addColorStop(0,'rgba(125,240,214,.24)');gr.addColorStop(.75,'rgba(125,240,214,.04)');gr.addColorStop(1,'rgba(125,240,214,0)');c.fillStyle=gr;c.fill();
  c.globalCompositeOperation='destination-out';var fx=c.createLinearGradient(lx-w*.12,0,lx,0);fx.addColorStop(0,'rgba(0,0,0,0)');fx.addColorStop(1,'rgba(0,0,0,1)');c.fillStyle=fx;c.fillRect(lx-w*.12,0,w*.12+2,h);c.restore();
  line(up,f,'rgba(255,210,122,.75)',1.4);line(dn,f,'#7df0d6',2);
  var v0=dn[N-1],v1=dn[N]!==undefined?dn[N]:v0,ey=Y(v0+(v1-v0)*f),ex=(N-1-f)*step,pulse=reduce?0:(now/900)%1;
  c.fillStyle='rgba(125,240,214,'+(.35*(1-pulse)).toFixed(2)+')';c.beginPath();c.arc(ex,ey,4+pulse*9,0,6.283);c.fill();c.fillStyle='#e9fff8';c.beginPath();c.arc(ex,ey,3.2,0,6.283);c.fill();
  show.d+=(target.d-show.d)*.12;show.u+=(target.u-show.u)*.12;show.l+=(target.l-show.l)*.2;
  $('dD').textContent=Math.round(show.d);$('dU').textContent=Math.round(show.u);$('dL').textContent=Math.round(show.l)}
 /* ---- switch ports ---- */
 var PORTS=[['1','Uplink','1G',0],['2','AP 1','2.5G',1],['3','AP 2','2.5G',1],['4','Camera','1G',1],['5','Printer','1G',0],['6','Desktop','1G',0],['7','','',0],['8','','',0]];
 var pw=$('nPorts'),leds=[];PORTS.forEach(function(p){var d=document.createElement('div');d.className='pt'+(p[1]?' on':'');d.innerHTML='<i></i><b>'+p[0]+'</b>'+(p[3]?'<em>PoE</em>':'')+'<small>'+(p[1]||'Free')+'</small><u>'+p[2]+'</u>';pw.appendChild(d);leds.push(d.querySelector('i'))});
 function blinkPorts(){leds.forEach(function(l,i){if(PORTS[i][1])l.className=Math.random()<.55?'act':''})}
 /* ---- events log ---- */
 var EV=[['Speed test finished: {d} Mbps down, {u} Mbps up','ok'],['New device joined: Phone (approved)','ok'],['AP 2: channel changed to reduce interference','fix'],
  ['All devices running the latest firmware','ok'],['Blocked a connection to a known harmful website','sec'],['Camera on port 4: power (PoE) normal','ok'],
  ['Laptop moved to AP 1 for a stronger signal','ok'],['Cloud backup traffic finished: 2.1 GB uploaded','ok'],['Daily health check passed','ok'],['Printer back online after sleep','ok']];
 var lg=$('nLog'),ei=0,blocked=3;
 function hhmm(){return new Date().toTimeString().slice(0,8)}
 function addEv(){var e=EV[ei++%EV.length],txt=e[0].replace('{d}',Math.round(vd)).replace('{u}',Math.round(vu));
  var li=document.createElement('li');li.className=e[1];li.innerHTML='<b>'+hhmm()+'</b><span></span>';li.querySelector('span').textContent=txt;lg.insertBefore(li,lg.firstChild);while(lg.children.length>5)lg.removeChild(lg.lastChild);
  if(e[1]==='fix'){apWarn=true;setH(3,'Optimising…','a');setTimeout(function(){apWarn=false;setH(3,'2 access points','g')},2600)}
  if(e[1]==='sec'){blocked++;setH(5,blocked+' threats')}
  if(txt.indexOf('New device')===0){var n=+$('nH4').textContent.split(' ')[0]+1;setH(4,n+' online')}}
 ['Daily health check passed','All devices running the latest firmware','Speed test finished: {d} Mbps down, {u} Mbps up'].forEach(function(t,i){var li=document.createElement('li');li.className='ok';li.innerHTML='<b>'+hhmm()+'</b><span></span>';li.querySelector('span').textContent=t.replace('{d}',Math.round(vd)).replace('{u}',Math.round(vu));lg.appendChild(li)});
 ei=4;
 /* ---- run ---- */
 push();blinkPorts();
 if(reduce){for(var q=0;q<40;q++)stepPackets(.05);drawMap(now0);drawGraph(now0)}
 else{var lastF=performance.now(),lastEv=performance.now(),lastBl=0;
  (function loop(now){if(vis&&!document.hidden){var dt=Math.min(.1,(now-lastF)/1000);if(now-lastPush>=STEP){lastPush=now;push()}
    if(now-lastBl>260){lastBl=now;blinkPorts()}if(now-lastEv>4200){lastEv=now;addEv()}stepPackets(dt);drawMap(now);drawGraph(now)}lastF=now;requestAnimationFrame(loop)})(performance.now())}
}
if(theme==='cam'){
 /* recorder (NVR) view, kept short: channel strip, 24-hour playback timeline with motion marks, storage ring,
    and the latest event on one line. Simulated data. */
 var CAMS=['Front door','Driveway','Back yard','Garage','Lobby','Office','Stock room','Parking'],dpr=Math.min(devicePixelRatio||1,1.5);
 /* ---- channel strip ---- */
 var cs=$('cCh'),chs=[];CAMS.forEach(function(n,i){var d=document.createElement('div');d.className='ch';d.innerHTML='<b>CH'+(i+1)+'</b><span>'+n+'</span><i>REC</i>';cs.appendChild(d);chs.push(d)});
 function hit(i){var d=chs[i];d.classList.remove('mo');void d.offsetWidth;d.classList.add('mo');clearTimeout(d._t);d._t=setTimeout(function(){d.classList.remove('mo')},3200)}
 /* ---- 24-hour timeline ---- */
 var tv=$('cTl'),tc=tv.getContext('2d'),marks=CAMS.map(function(){var m=[];for(var k=0;k<4+Math.random()*7;k++)m.push(Math.random());return m}),RH=13;
 function tsz(){var tw=tv.clientWidth||400;tv.width=tw*dpr;tv.height=(CAMS.length*RH+18)*dpr;tc.setTransform(dpr,0,0,dpr,0,0)}tsz();addEventListener('resize',tsz);
 function dayFrac(){var d=new Date();return (d.getHours()*3600+d.getMinutes()*60+d.getSeconds())/86400}
 function drawTl(){var tw=tv.clientWidth||400,x0=34,x1=tw-4,W=x1-x0,nf=dayFrac(),c=tc,yb=CAMS.length*RH;c.clearRect(0,0,tw,yb+18);
  c.font='600 9.5px Jost,system-ui,sans-serif';c.textBaseline='middle';
  CAMS.forEach(function(n,i){var y=i*RH+6;c.fillStyle='rgba(255,255,255,.5)';c.textAlign='left';c.fillText('CH'+(i+1),0,y);
   c.fillStyle='rgba(125,240,214,.28)';c.fillRect(x0,y-3,W*nf,6);c.fillStyle='rgba(255,255,255,.05)';c.fillRect(x0+W*nf,y-3,W*(1-nf),6);
   c.fillStyle='#ffd27a';marks[i].forEach(function(m){if(m<=nf)c.fillRect(x0+W*m-1,y-3,2,6)})});
  var px=x0+W*nf;c.fillStyle='#fff';c.fillRect(px-.75,0,1.5,yb-2);
  c.fillStyle='rgba(255,255,255,.45)';c.font='500 9.5px Jost,system-ui,sans-serif';c.textAlign='center';['00','06','12','18','24'].forEach(function(t,k){c.fillText(t,Math.min(x1-6,x0+W*k/4),yb+8)})}
 /* ---- storage ring ---- */
 var used=61.0,ring=$('cRing');
 function setRing(){ring.style.setProperty('--p',used.toFixed(1));$('cS').textContent=Math.round(used)}
 /* ---- latest event ---- */
 var EV=[['Person detected',1],['Vehicle detected',7],['Motion',0],['Person detected',4],['Clip saved and sent to phone',0],['Motion',2],['Vehicle detected',1],['Person detected',6],['Motion',3],['Person detected',5]],ei=0,ln=$('cLast');
 function hms(){return new Date().toTimeString().slice(0,8)}
 function addEv(){var e=EV[ei++%EV.length];hit(e[1]);if(/detected|Motion/.test(e[0]))marks[e[1]].push(dayFrac());drawTl();
  ln.classList.remove('in');void ln.offsetWidth;ln.innerHTML='<b>'+hms()+'</b> '+e[0]+' <em>&middot; CH'+(e[1]+1)+' '+CAMS[e[1]]+'</em>';ln.classList.add('in');used+=.01;setRing()}
 setRing();drawTl();setInterval(drawTl,1000);addEv();
 if(!reduce)setInterval(function(){if(vis&&!document.hidden)addEv()},4200);
}
if(theme==='code'){
 var M=[['Startup programs',[34,9],'#'],['Disk space used',[93,61],'%'],['Backups',[0,100],'%'],['Updates installed',[41,100],'%'],['Boot time',[96,28],'s']];
 var bw=$('dBars');M.forEach(function(m){var r=document.createElement('div');r.className='br';r.innerHTML='<span>'+m[0]+'</span><div class="tr"><div class="fl"></div></div><em></em>';bw.appendChild(r)});
 function set(s){[].forEach.call(bw.children,function(r,i){var m=M[i],val=m[1][s],pct=i===0?val/40*100:i===4?val/100*100:val;
  var good=s===1;r.querySelector('.fl').style.width=Math.max(3,pct)+'%';r.querySelector('.fl').className='fl '+(good?'ok':(i===2?'bad':'warn'));r.querySelector('em').textContent=val+(m[2]==='#'?'':m[2])})}
 set(0);
 [].forEach.call(sec.querySelectorAll('.d-tog button'),function(bt){bt.addEventListener('click',function(){[].forEach.call(sec.querySelectorAll('.d-tog button'),function(x){x.setAttribute('aria-pressed',x===bt)});set(+bt.dataset.s)})});
}
};if(document.readyState==='complete')setTimeout(go,700);else addEventListener('load',function(){setTimeout(go,700)});})();
