(function(){const mq=matchMedia('(max-width:600px)');const folds=[...document.querySelectorAll('.mvFooterFold')];function sync(){folds.forEach(d=>{d.open=!mq.matches;});}sync();if(mq.addEventListener)mq.addEventListener('change',sync);else if(mq.addListener)mq.addListener(sync);})();
(function(){
 const footer=document.querySelector('.mvFooter');if(!footer)return;
 function setVisible(on){if(document.body.classList.contains('mvFooterInView')===on)return;document.body.classList.toggle('mvFooterInView',on);document.dispatchEvent(new Event('mvfooterchange'));}
 if('IntersectionObserver'in window){new IntersectionObserver(es=>setVisible(es[0].isIntersecting),{threshold:0}).observe(footer);}
 else{const sync=()=>{const r=footer.getBoundingClientRect();setVisible(r.top<innerHeight&&r.bottom>0);};window.addEventListener('scroll',sync,{passive:true});window.addEventListener('resize',sync);sync();}
})();
