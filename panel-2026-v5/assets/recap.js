(() => {
  const main=document.querySelector('.recap'), story=main.querySelector('.story');
  const header=document.querySelector('.site-header'), bar=main.querySelector('.switchbar');
  const tabs=[...bar.querySelectorAll('.jump')], panels=[...story.querySelectorAll('.roundtable')];
  const toggle=bar.querySelector('.people-toggle'), drawer=bar.querySelector('#drawer');
  const compact=matchMedia('(max-width:980px)');
  const rails=panels.map(p=>p.querySelector('.guide'));
  const rosters=rails.map(r=>r.querySelector('.rosters'));
  const links=rosters.map(nav=>[...nav.querySelectorAll('.speaker')]);
  const points=panels.map(p=>[...p.querySelectorAll('[data-speaker]')]);
  let active=-1, selected=null, pending=false;
  function measure(){
    story.style.setProperty('--mast',header.offsetHeight+'px');
    story.style.setProperty('--bar',bar.offsetHeight+'px');
  }
  function close(){drawer.hidden=true;toggle.setAttribute('aria-expanded','false')}
  function track(){
    pending=false;
    if(active<0)return;
    const limit=header.offsetHeight+bar.offsetHeight+60;
    const point=points[active].filter(el=>el.getBoundingClientRect().top<=limit).pop();
    if(selected===point)return;
    selected=point;
    links[active].forEach(a=>{
      if(!point||a.hash!=='#'+point.id){a.removeAttribute('aria-current');return}
      a.setAttribute('aria-current','location');
      const rail=rails[active];
      if(compact.matches||rail.matches(':hover,:focus-within'))return;
      const r=rail.getBoundingClientRect(),l=a.getBoundingClientRect();
      if(l.bottom>r.bottom)rail.scrollTop+=l.bottom-r.bottom;
      else if(l.top<r.top)rail.scrollTop-=r.top-l.top;
    });
  }
  function layout(){
    close();
    rosters.forEach((r,i)=>{
      const container=compact.matches?drawer:rails[i];
      if(r.parentElement!==container)container.append(r);
      r.hidden=i!==active;
    });
    measure();track();
  }
  function select(n){
    active=n;selected=null;close();
    tabs.forEach((a,i)=>{
      a.setAttribute('aria-selected',String(i===n));
      a.tabIndex=i===n?0:-1;
      if(i===n)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');
      panels[i].hidden=i!==n;rosters[i].hidden=i!==n;
      links[i].forEach(l=>l.removeAttribute('aria-current'));
    });
    rails[n].scrollTop=0;
    toggle.setAttribute('aria-label','Panel 0'+(n+1)+' speakers');
    measure();
  }
  function place(target,push){
    const n=panels.findIndex(p=>p.contains(target));
    if(n<0)return;
    select(n);
    if(push && location.hash!=='#'+target.id)history.pushState(null,'','#'+target.id);
    if(push&&target!==panels[n])target.focus({preventScroll:true});
    target.scrollIntoView({block:'start',behavior:'instant'});
    track();
  }
  function restore(){
    const target=document.getElementById(location.hash.slice(1));
    if(target?.matches('.roundtable,[data-speaker]'))place(target,false);
    else {select(0);track()}
  }
  bar.querySelector('.choices').setAttribute('role','tablist');
  tabs.forEach((a,i)=>{
    a.setAttribute('role','tab');panels[i].setAttribute('role','tabpanel');
    a.addEventListener('keydown',e=>{
      const k={ArrowLeft:1-i,ArrowRight:1-i,Home:0,End:1}[e.key];
      if(k!=null){e.preventDefault();tabs[k].focus({preventScroll:true});place(panels[k],true)}
      if(e.key===' '){e.preventDefault();place(panels[i],true)}
    });
  });
  story.addEventListener('click',e=>{
    const a=e.target.closest('.jump,.speaker,.portrait-link');
    if(!a||e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
    const target=document.getElementById(a.hash.slice(1));if(!target)return;
    e.preventDefault();place(target,true);
  });
  toggle.addEventListener('click',()=>{
    if(!drawer.hidden){close();return}
    drawer.hidden=false;toggle.setAttribute('aria-expanded','true');drawer.scrollTop=0;
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!drawer.hidden){close();toggle.focus({preventScroll:true})}
  });
  for(const ev of ['focusin','pointerdown'])document.addEventListener(ev,e=>{if(!bar.contains(e.target))close()});
  main.classList.add('ready');
  select(0);layout();restore();
  const initial=location.hash;
  if(initial)document.fonts.ready.then(()=>{if(location.hash===initial)restore()});
  compact.addEventListener('change',layout);
  window.addEventListener('resize',measure);
  window.addEventListener('scroll',()=>{if(!pending){pending=true;requestAnimationFrame(track)}},{passive:true});
  window.addEventListener('hashchange',restore);
  if('ResizeObserver' in window){
    const resize=new ResizeObserver(measure);resize.observe(header);resize.observe(bar);
  }
})();
