/* Accessibility options: text size, high contrast, readable font, underlined links. (Moving effects still calm down automatically for people whose device asks for reduced motion.)
   Settings live in localStorage("tx-a11y"); an inline script in <head> applies them before first paint. */
(function(){
var D=document,de=D.documentElement,btn=D.getElementById('a11y-btn'),panel=D.getElementById('a11y-panel');
if(!btn||!panel)return;
var KEY='tx-a11y',CLS={c:'a11y-contrast',f:'a11y-font',l:'a11y-links',s:'a11y-still'};
function load(){try{return JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){return {}}}
function save(a){try{localStorage.setItem(KEY,JSON.stringify(a))}catch(e){}}
var st=load();
if(st.s){delete st.s;save(st)} /* the stop-animations option was removed; clear it for anyone who had it on */

function apply(){
  de.classList.remove('a11y-t1','a11y-t2');if(st.t)de.classList.add('a11y-t'+st.t);
  for(var k in CLS)de.classList.toggle(CLS[k],!!st[k]);
  panel.querySelectorAll('[data-a11y-t]').forEach(function(b){b.setAttribute('aria-pressed',String((+b.getAttribute('data-a11y-t'))===(st.t||0)))});
  panel.querySelectorAll('[data-a11y]').forEach(function(b){b.setAttribute('aria-pressed',String(!!st[b.getAttribute('data-a11y')]))});
}
apply();

function open(){panel.hidden=false;btn.setAttribute('aria-expanded','true');de.classList.add('a11y-open');
  var f=panel.querySelector('[data-a11y-t][aria-pressed=true]')||panel.querySelector('button');if(f)f.focus()}
function close(back){panel.hidden=true;btn.setAttribute('aria-expanded','false');de.classList.remove('a11y-open');if(back)btn.focus()}
btn.addEventListener('click',function(){panel.hidden?open():close(true)});
panel.querySelector('[data-a11y-close]').addEventListener('click',function(){close(true)});
D.addEventListener('keydown',function(e){if(e.key==='Escape'&&!panel.hidden)close(true)});
D.addEventListener('click',function(e){if(!panel.hidden&&!panel.contains(e.target)&&!btn.contains(e.target))close(false)});

panel.querySelectorAll('[data-a11y-t]').forEach(function(b){b.addEventListener('click',function(){
  st.t=+b.getAttribute('data-a11y-t');save(st);apply();dispatchEvent(new Event('resize'))})});
panel.querySelectorAll('[data-a11y]').forEach(function(b){b.addEventListener('click',function(){
  var k=b.getAttribute('data-a11y');st[k]=!st[k];save(st);
  /* the moving scenes start when the page loads, so stopping or restarting them needs a reload */
  if(k==='s'){apply();location.reload();return}
  apply()})});
panel.querySelector('[data-a11y-reset]').addEventListener('click',function(){
  var wasStill=!!st.s;st={};save(st);apply();if(wasStill){location.reload();return}dispatchEvent(new Event('resize'))});
})();
