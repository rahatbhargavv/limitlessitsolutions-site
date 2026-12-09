(function(){
 var d=document,h=d.documentElement;h.classList.add('js');
 // header shadow and shrink once the page scrolls
 var hd=d.querySelector('.hd');function sc(){if(hd)hd.classList.toggle('sc',scrollY>10)}addEventListener('scroll',sc,{passive:true});sc();
 // mobile menu
 var b=d.querySelector('.menu-btn'),n=d.getElementById('nav');
 if(b&&n){b.addEventListener('click',function(){var o=n.classList.toggle('open');b.setAttribute('aria-expanded',o);b.querySelector('.sr').textContent=o?'Close menu':'Open menu';d.body.style.overflow=o?'hidden':''});
  d.addEventListener('keydown',function(e){if(e.key==='Escape'&&n.classList.contains('open')){b.click();b.focus()}});
  n.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){if(n.classList.contains('open'))b.click()})})}
 // reveal on scroll
 var els=d.querySelectorAll('.rv');
 if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}})},{threshold:.12,rootMargin:'0px 0px -40px 0px'});els.forEach(function(e,i){e.style.transitionDelay=(e.dataset.d||0)+'ms';io.observe(e)})}
 else els.forEach(function(e){e.classList.add('in')});
 // sample forms and buttons: nothing is sent
 d.querySelectorAll('form[data-sample]').forEach(function(f){f.addEventListener('submit',function(e){e.preventDefault();var s=f.querySelector('.sent');if(s){s.classList.add('on');s.focus()}})});
 d.querySelectorAll('[data-sample-btn]').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();var s=d.getElementById(a.getAttribute('data-sample-btn'));if(s){s.classList.add('on');s.focus()}})});
})();
