(function(){
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.classList.contains('a11y-still');
function $(s){return document.querySelector(s)}
function vis(el,cb){if(!('IntersectionObserver' in window)){cb(true);return}new IntersectionObserver(function(es){cb(es[0].isIntersecting)}).observe(el)}
function fit(cv,W,H){var d=Math.min(window.devicePixelRatio||1,2);cv.width=Math.max(2,Math.round(cv.clientWidth*d));cv.height=Math.round(cv.width*H/W);return cv.width/W}

/* ---------- progress bar, timeline, tabs ---------- */
var bar=$('.prog'),tlEl=$('.tl'),tlFill=$('.tl-fill');
function onScroll(){var h=document.documentElement,m=h.scrollHeight-h.clientHeight;if(bar)bar.style.transform='scaleX('+(m>0?h.scrollTop/m:0)+')';
 if(tlEl&&tlFill){var r=tlEl.getBoundingClientRect(),p=(innerHeight*.7-r.top)/r.height;p=Math.max(0,Math.min(1,p));tlFill.style.transform='scaleY('+(reduce?1:p)+')'}}
addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll);onScroll();
var tabs=document.querySelectorAll('.tab');
function pick(id){tabs.forEach(function(o){o.setAttribute('aria-pressed',o.getAttribute('data-f')===id)});document.querySelectorAll('.cat').forEach(function(c){c.hidden=!(id==='all'||c.id===id)})}
tabs.forEach(function(t){t.addEventListener('click',function(){pick(t.getAttribute('data-f'))})});
if(tabs.length&&location.hash){var hid=location.hash.slice(1);if(document.querySelector('.tab[data-f="'+hid+'"]'))pick(hid)}

/* ---------- Wi-Fi heatmap demo ----------
   In the style of a professional Wi-Fi survey: a neutral floor plan (fits an office or a home),
   signal strength in dBm with the usual colour scale, walls that weaken the signal, and access points
   you can drag. "Before" is one router in a corner, "After" is planned access points. Simple model,
   illustration only. */
(function(){
var cv=$('#wfCv');if(!cv)return;var ctx=cv.getContext('2d');
var MW=24,MH=14,PX=25,MG=1.2,TW=MW+2*MG,TH=MH+2*MG,W=TW*PX,H=TH*PX,GX=132,GY=82,tmp=new Float32Array(GX*GY);
/* walls: x1,y1,x2,y2 in metres, loss in dB, kind (o outer, i inner, c concrete, g glass) */
var WL=[[0,0,24,0,12,'o'],[24,0,24,14,12,'o'],[24,14,0,14,12,'o'],[0,14,0,0,12,'o'],
 [0,5.5,5,5.5,5,'i'],[6,5.5,10,5.5,5,'i'],[11,5.5,14,5.5,15,'c'],[15,5.5,16.5,5.5,15,'c'],[16.5,5.5,19.5,5.5,5,'i'],[20.5,5.5,24,5.5,5,'i'],
 [7,0,7,5.5,5,'i'],[13,0,13,5.5,15,'c'],[16.5,0,16.5,5.5,15,'c'],
 [0,9,2,9,5,'i'],[3.5,9,5,9,5,'i'],[5,9,5,11,5,'i'],[5,12,5,14,5,'i'],
 [18,9.5,18,10.5,4,'g'],[18,11.5,18,14,4,'g'],[18,9.5,24,9.5,4,'g']];
var DOORS=[[5,5.5,1,0],[10,5.5,1,0],[14,5.5,1,0],[19.5,5.5,1,0],[2,9,1.5,0],[5,11,1,1],[18,10.5,1,1]];
var LB=[['Room 1',3.5,2.9],['Room 2',10,2.9],['Utility',14.75,2.9],['Room 3',20.25,2.9],['Entrance',2.5,11.7],['Open area',9.2,12.4],['Room 4',21,11.9]];
var SET={b:[{x:1.2,y:12.8,n:'Router'}],a:[{x:5.6,y:7.4,n:'AP 1'},{x:12.6,y:9.6,n:'AP 2'},{x:20.6,y:7.4,n:'AP 3'}]};
var mode='b',aps=SET.b.map(function(p){return {x:p.x,y:p.y,n:p.n}}),sel=0,grid=new Float32Array(GX*GY),off=document.createElement('canvas');off.width=GX;off.height=GY;
var octx=off.getContext('2d'),img=octx.createImageData(GX,GY),hover=null,dirty=true,run=false,info={pct:0,weak:''};
function crosses(ax,ay,bx,by,w){var d=(bx-ax)*(w[3]-w[1])-(by-ay)*(w[2]-w[0]);if(!d)return false;var t=((w[0]-ax)*(w[3]-w[1])-(w[1]-ay)*(w[2]-w[0]))/d,u=((w[0]-ax)*(by-ay)-(w[1]-ay)*(bx-ax))/d;return t>0&&t<1&&u>=0&&u<=1}
function rssi(x,y){var best=-120;for(var k=0;k<aps.length;k++){var a=aps[k],d=Math.max(1,Math.hypot(x-a.x,y-a.y)),l=0;for(var i=0;i<WL.length;i++)if(crosses(a.x,a.y,x,y,WL[i]))l+=WL[i][4];var v=-36-30*Math.log10(d)-l;if(v>best)best=v}return best}
var ST=[[-42,[18,160,92]],[-55,[104,196,64]],[-62,[196,214,46]],[-67,[246,196,46]],[-72,[244,132,44]],[-80,[222,54,54]],[-88,[150,40,60]]];
function colr(v){if(v>=ST[0][0])return ST[0][1];for(var i=1;i<ST.length;i++)if(v>=ST[i][0]){var a=ST[i-1],b=ST[i],t=(v-b[0])/(a[0]-b[0]);return [b[1][0]+(a[1][0]-b[1][0])*t,b[1][1]+(a[1][1]-b[1][1])*t,b[1][2]+(a[1][2]-b[1][2])*t]}return ST[ST.length-1][1]}
function blur(a,r){for(var p=0;p<2;p++){for(var y=0;y<GY;y++)for(var x=0;x<GX;x++){var s=0,n=0;for(var k=-r;k<=r;k++){var xx=x+k;if(xx>=0&&xx<GX){s+=a[y*GX+xx];n++}}tmp[y*GX+x]=s/n}
  for(var y2=0;y2<GY;y2++)for(var x2=0;x2<GX;x2++){var s2=0,n2=0;for(var k2=-r;k2<=r;k2++){var yy=y2+k2;if(yy>=0&&yy<GY){s2+=tmp[yy*GX+x2];n2++}}a[y2*GX+x2]=s2/n2}}}
function compute(){var ok=0,tot=0,i=0;for(var gy=0;gy<GY;gy++)for(var gx=0;gx<GX;gx++,i++)grid[i]=rssi((gx+.5)*TW/GX-MG,(gy+.5)*TH/GY-MG);blur(grid,2);
 for(i=0;i<GX*GY;i++){var v=grid[i],wx=(i%GX+.5)*TW/GX-MG,wy=((i/GX|0)+.5)*TH/GY-MG,inside=wx>0&&wx<MW&&wy>0&&wy<MH;if(inside){tot++;if(v>=-67)ok++}
  if(!inside)v=-200;var c=colr(v),al=v>-80?.62:Math.max(0,.62*(v+92)/12);img.data[i*4]=c[0];img.data[i*4+1]=c[1];img.data[i*4+2]=c[2];img.data[i*4+3]=al*255}
 octx.putImageData(img,0,0);info.pct=Math.round(ok/tot*100);
 var worst=null;LB.forEach(function(l){var v=rssi(l[1],l[2]);if(!worst||v<worst[1])worst=[l[0],v]});info.weak=worst[0];
 var el=$('#wfRead');if(el)el.innerHTML='<b>'+info.pct+'%</b> of the floor at &minus;67 dBm or better &middot; weakest: '+info.weak;dirty=true}
function say(){var s=$('#wfSr');if(s)s.textContent=(mode==='b'?'One router in a corner. ':'Three planned access points. ')+info.pct+' percent of the floor has good signal. Weakest area: '+info.weak+'.'}
function draw(){var sc=cv.width/W,k=Math.min(1.8,Math.max(1,560/(cv.clientWidth||560)));ctx.setTransform(sc,0,0,sc,0,0);ctx.clearRect(0,0,W,H);
 ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(off,0,0,W,H);ctx.translate(MG*PX,MG*PX);
 ctx.lineCap='round';WL.forEach(function(w){ctx.strokeStyle=w[5]==='g'?'rgba(190,230,240,.75)':'rgba(240,244,242,.92)';ctx.lineWidth=w[5]==='o'?4:w[5]==='c'?3.2:w[5]==='g'?1.6:2.2;ctx.setLineDash(w[5]==='g'?[5,3]:[]);ctx.beginPath();ctx.moveTo(w[0]*PX,w[1]*PX);ctx.lineTo(w[2]*PX,w[3]*PX);ctx.stroke()});ctx.setLineDash([]);
 ctx.strokeStyle='rgba(240,244,242,.45)';ctx.lineWidth=1;DOORS.forEach(function(d){var x=d[0]*PX,y=d[1]*PX,r=d[2]*PX;ctx.beginPath();if(d[3]){ctx.moveTo(x,y);ctx.lineTo(x+r,y);ctx.arc(x,y,r,0,Math.PI/2)}else{ctx.moveTo(x,y);ctx.lineTo(x,y-r);ctx.arc(x,y,r,-Math.PI/2,0)}ctx.stroke()});
 ctx.textAlign='center';ctx.font='600 '+(10*k).toFixed(1)+'px Hanken,system-ui,sans-serif';ctx.fillStyle='#fff';ctx.shadowColor='rgba(0,0,0,.9)';ctx.shadowBlur=5;LB.forEach(function(l){ctx.fillText(l[0].toUpperCase(),l[1]*PX,l[2]*PX)});
 aps.forEach(function(a,i){var x=a.x*PX,y=a.y*PX;ctx.shadowBlur=8;ctx.fillStyle='#f4f7f6';ctx.beginPath();ctx.arc(x,y,10,0,6.283);ctx.fill();ctx.shadowBlur=0;
  if(i===sel){ctx.strokeStyle='#ffd27a';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,13.5,0,6.283);ctx.stroke()}
  ctx.strokeStyle='#0b2a2a';ctx.lineWidth=1.6;[3,6].forEach(function(r){ctx.beginPath();ctx.arc(x,y+3.5,r,-2.4,-.74);ctx.stroke()});ctx.fillStyle='#0b2a2a';ctx.beginPath();ctx.arc(x,y+3.5,1.4,0,6.283);ctx.fill();
  ctx.fillStyle='#fff';ctx.shadowBlur=5;ctx.font='700 '+(10*k).toFixed(1)+'px Hanken,system-ui,sans-serif';ctx.fillText(a.n,x,y-14-3*k);ctx.shadowBlur=0});
 if(hover&&hover.x>0&&hover.x<MW&&hover.y>0&&hover.y<MH){var v=Math.round(rssi(hover.x,hover.y)),hx=hover.x*PX,hy=hover.y*PX;ctx.strokeStyle='rgba(255,255,255,.85)';ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(hx,hy,4,0,6.283);ctx.stroke();
  ctx.font='700 11px ui-monospace,Menlo,monospace';ctx.textAlign=hx>MW*PX-80?'right':'left';ctx.fillStyle='#fff';ctx.shadowBlur=6;ctx.fillText((v<-90?'no signal':'−'+(-v)+' dBm'),hx+(hx>MW*PX-80?-9:9),hy-7);ctx.shadowBlur=0}
 ctx.shadowBlur=0;dirty=false}
function frame(){if(dirty&&run)draw();requestAnimationFrame(frame)}
function pos(e){var r=cv.getBoundingClientRect();return {x:(e.clientX-r.left)/r.width*TW-MG,y:(e.clientY-r.top)/r.height*TH-MG}}
function near(p){var bi=-1,bd=1.4;aps.forEach(function(a,i){var d=Math.hypot(a.x-p.x,a.y-p.y);if(d<bd){bd=d;bi=i}});return bi}
function mv(i,x,y){aps[i].x=Math.max(.6,Math.min(MW-.6,x));aps[i].y=Math.max(.6,Math.min(MH-.6,y));compute()}
var drag=-1,pend=null;
cv.addEventListener('pointerdown',function(e){var p=pos(e),i=near(p);if(i<0)return;drag=sel=i;cv.setPointerCapture(e.pointerId);e.preventDefault();dirty=true});
cv.addEventListener('pointermove',function(e){var p=pos(e);if(drag>=0){pend=p;requestAnimationFrame(function(){if(pend&&drag>=0){mv(drag,pend.x,pend.y);pend=null}});hover=null}else{hover=e.pointerType==='mouse'?p:null;cv.style.cursor=near(p)>=0?'grab':'crosshair';dirty=true}});
cv.addEventListener('pointerleave',function(){hover=null;dirty=true});
function end(){if(drag>=0){drag=-1;say()}}cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
cv.addEventListener('keydown',function(e){if(e.key==='Tab'&&aps.length>1&&!e.shiftKey&&sel<aps.length-1){e.preventDefault();sel++;dirty=true;return}
 var k={ArrowLeft:[-.5,0],ArrowRight:[.5,0],ArrowUp:[0,-.5],ArrowDown:[0,.5]}[e.key];if(!k)return;e.preventDefault();mv(sel,aps[sel].x+k[0],aps[sel].y+k[1]);say()});
document.querySelectorAll('#wfBtns [data-m]').forEach(function(b){b.addEventListener('click',function(){mode=b.getAttribute('data-m');aps=SET[mode].map(function(p){return {x:p.x,y:p.y,n:p.n}});sel=0;
 document.querySelectorAll('#wfBtns [data-m]').forEach(function(o){o.setAttribute('aria-pressed',String(o===b))});compute();say()})});
function size(){fit(cv,W,H);dirty=true}
size();addEventListener('resize',size);
/* the heatmap is only calculated once it scrolls into view, so it adds nothing to page load */
var done=false;vis(cv,function(v){run=v;if(v){if(!done){done=true;compute()}dirty=true}});requestAnimationFrame(frame);
})();

/* ---------- Tech checkup terminal ---------- */
(function(){
var out=$('#termOut');if(!out)return;
var lines=['$ tech-checkup --demo','','> scanning startup programs ....... <b>41 found</b>','> turning off what you never use .. <b>32 off</b>','> free disk space ................ <b>4% \u2192 61%</b>','> backup ......................... <b>set up</b>','> updates ........................ <b>installed</b>','','<span class="ok">\u2714 Done. Starts faster. Runs quieter.</span>'];
var timer=null;
function plain(h){return h.replace(/<[^>]+>/g,'')}
function show(n){out.innerHTML=lines.slice(0,n).join('\n')}
function run(){clearTimeout(timer);if(reduce){show(lines.length);return}
 var li=0,ci=0;out.innerHTML='';
 (function tick(){if(li>=lines.length)return;var L=lines[li],pl=plain(L);
  if(ci>=pl.length){li++;ci=0;show(li);timer=setTimeout(tick,li===1?380:260);return}
  var done=lines.slice(0,li).join('\n')+(li?'\n':'');out.innerHTML=done+pl.slice(0,ci+1);ci++;timer=setTimeout(tick,pl.length>40?9:16)})()}
var started=false;vis(out,function(v){if(v&&!started){started=true;run()}});
var rb=$('#termRun');if(rb)rb.addEventListener('click',run);
})();
})();
