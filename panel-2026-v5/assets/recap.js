(() => {
  const main=document.querySelector('.recap'),guide=main.querySelector('.guide');
  const header=document.querySelector('header.site-header');
  const sections=[...main.querySelectorAll('.roundtable')];
  const toggle=guide.querySelector('.people-toggle');
  const compact=matchMedia('(max-width:980px)');
  const buttons=[...guide.querySelectorAll('.jump')];
  const speakers=[...guide.querySelectorAll('.speaker')];
  const lists=[...guide.querySelectorAll('[data-panel]')];
  const names=[...main.querySelectorAll('[data-speaker]')];
  const close=()=>{guide.classList.remove('open');toggle.setAttribute('aria-expanded','false')};
  const mark=(el,on)=>{if(on)el.setAttribute('aria-current','location');else el.removeAttribute('aria-current')};
  const top=()=>header.offsetHeight+(compact.matches?guide.querySelector('.sessions').offsetHeight:0);
  let selected=-1,last='',pending=false;
  function track(){
    pending=false;
    const limit=top()+57;
    const visible=sections[1].getBoundingClientRect().top<=limit?1:0;
    if(visible!==selected){
      selected=visible;
      lists.forEach((list,i)=>{list.hidden=i!==selected;mark(buttons[i],i===selected)});
      if(!compact.matches)guide.scrollTop=0;
      toggle.setAttribute('aria-label','Panel 0'+(visible+1)+' speakers');
    }
    const active=names.filter(el=>sections[visible].contains(el)&&el.getBoundingClientRect().top<=limit).pop()?.id||'';
    if(last!==active){
      last=active;
      speakers.forEach(a=>mark(a,a.hash==='#'+active));
    }
  }
  function schedule(){if(!pending){pending=true;requestAnimationFrame(track)}}
  function layout(){
    const height=guide.querySelector('.sessions').offsetHeight;
    main.style.setProperty('--guide-height',height+'px');track();
  }
  toggle.addEventListener('click',()=>{
    const opened=guide.classList.toggle('open');
    toggle.setAttribute('aria-expanded',String(opened));
  });
  document.addEventListener('keydown',ev=>{
    if(ev.key==='Escape'&&guide.classList.contains('open')){close();toggle.focus({preventScroll:true})}
  });
  document.addEventListener('pointerdown',ev=>{if(!guide.contains(ev.target))close()});
  document.addEventListener('focusin',ev=>{if(!guide.contains(ev.target))close()});
  guide.addEventListener('click',ev=>{
    const a=ev.target.closest('a[href^="#"]');
    if(!a||ev.metaKey||ev.ctrlKey||ev.shiftKey||ev.altKey)return;
    const el=document.getElementById(a.hash.slice(1));if(!el)return;
    ev.preventDefault();close();
    if(location.hash!==a.hash)history.pushState(null,'',a.hash);
    el.focus({preventScroll:true});el.scrollIntoView({block:'start'});track();
  });
  function restore(){
    close();layout();
    const el=document.getElementById(location.hash.slice(1));
    if(el?.matches('.roundtable,[data-speaker]'))el.scrollIntoView({block:'start'});
    track();
  }
  main.classList.add('ready');
  layout();
  compact.addEventListener('change',()=>{close();layout()});
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',layout);
  addEventListener('hashchange',restore);
  addEventListener('pageshow',schedule);
  if('ResizeObserver' in window)new ResizeObserver(layout).observe(guide.querySelector('.sessions'));
  const initial=location.hash;
  if(initial)document.fonts.ready.then(()=>{if(location.hash===initial)restore()});
})();
