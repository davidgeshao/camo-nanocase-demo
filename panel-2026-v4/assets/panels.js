/* Two review articles. Keep every paragraph readable with JavaScript disabled. */
(() => {
  const root=document.querySelector('.event');
  const header=document.querySelector('.site-header');
  const bar=root.querySelector('.event-switch');
  const tabs=Array.from(bar.querySelectorAll('[role=tab]'));
  const articles=tabs.map(t=>document.getElementById(t.getAttribute('aria-controls')));
  const compact=matchMedia('(max-width:960px)');
  const controls=articles.map(a=>a.querySelector('.recap-toc'));
  const chapters=articles.map(a=>Array.from(a.querySelectorAll('.recap-copy [data-speaker]')));
  const links=articles.map(a=>Array.from(a.querySelectorAll('.recap-toc a')));
  let active=0,queued=false;
  function measure(){
    root.style.setProperty('--head',header.offsetHeight+'px');
    root.style.setProperty('--switch',(getComputedStyle(bar).position==='sticky'?bar.offsetHeight:0)+'px');
  }
  function update(){
    queued=false;
    const line=header.offsetHeight+bar.offsetHeight+60;
    let k=-1;
    for(const h of chapters[active]){
      if(h.getBoundingClientRect().top>line)break;
      k++;
    }
    const list=controls[active].querySelector('nav');
    links[active].forEach((link,i)=>{
      if(i!==k){ link.removeAttribute('aria-current');return; }
      if(link.hasAttribute('aria-current'))return;
      link.setAttribute('aria-current','location');
      if(compact.matches ||list.matches(':hover, :focus-within')||!controls[active].open)return;
      const bounds=list.getBoundingClientRect(),box=link.getBoundingClientRect();
      if(box.top<bounds.top)list.scrollTop-=bounds.top-box.top+12;
      if(box.bottom>bounds.bottom)list.scrollTop+=box.bottom-bounds.bottom+12;
    });
  }
  function track(){
    if(!queued)requestAnimationFrame(update);
    queued=true;
  }
  function place(target) {
    if(target===articles[active])window.scrollTo({top:0,behavior:'instant'});
    else target.scrollIntoView({block:'start',behavior:'instant'});
    track();
  }
  function show(index){
    active=index;
    tabs.forEach((tab,i)=>{
      tab.setAttribute('aria-selected',String(i===index));
      tab.tabIndex=i===index?0:-1;
      articles[i].hidden=i!==index;
    });
    measure();track();
  }
  function restore(){
    const id=location.hash.slice(1);
    const target=document.getElementById(id);
    const index=articles.findIndex(a=>target && a.contains(target));
    if(index<0){show(0);return;}
    show(index);
    requestAnimationFrame(()=>place(target));
  }
  function change(i){
    show(i);
    const hash='#'+articles[i].id;
    if(location.hash!==hash)history.pushState(null,'',hash);
    if (window.scrollY > bar.offsetTop || bar.getBoundingClientRect().top <= header.offsetHeight + 1) {
      articles[i].scrollIntoView({block:'start',behavior:'instant'});
    } else window.scrollTo({top:0,behavior:'instant'});
  }
  function layout(){controls.forEach(c=>c.open=!compact.matches);measure();}
  tabs.forEach((tab,i)=>{
    tab.addEventListener('click',()=>change(i));
    tab.addEventListener('keydown',e=>{
      const next={ArrowLeft:(i+tabs.length-1)%tabs.length,ArrowRight:(i+1)%tabs.length,Home:0,End:tabs.length-1};
      if(!Object.hasOwn(next,e.key))return;
      e.preventDefault();
      tabs[next[e.key]].focus({preventScroll:true});
      change(next[e.key]);
    });
    Array.from(articles[i].querySelectorAll('.recap-toc a,.people a')).forEach(a=>a.addEventListener('click',e=>{
      if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;
      e.preventDefault();
      if(compact.matches)controls[i].open=false;
      if(location.hash!==a.hash)history.pushState(null,'',a.hash);
      const h=document.getElementById(a.hash.slice(1));
      place(h);h.focus({preventScroll:true});
    }));
  });
  root.classList.add('event-ready');
  compact.addEventListener('change',layout);
  window.addEventListener('resize',()=>{measure();track()});
  window.addEventListener('scroll',track,{passive:true});
  window.addEventListener('hashchange',restore);
  window.addEventListener('popstate',restore);
  window.addEventListener('load',()=>{measure();track()});
  if(window.ResizeObserver){const ob=new ResizeObserver(measure);ob.observe(header);ob.observe(bar);}
  layout();restore();
})();
