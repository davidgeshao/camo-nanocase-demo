/* CAMO: progressive enhancement for the shared header search only. */
(() => {
  'use strict';
  const script = document.currentScript;
  if (!script || !script.src) return;
  const assets = new URL('.', script.src);
  const root = new URL('https://camo.hku.hk/');
  const file = location.protocol === 'file:';
  if (file || assets.origin !== location.origin) return;
  const topics = [['AI Adoption',34],['AI agents',123],['workflow redesign',126],['Great Compression',383]];
  const fold = value => String(value || '').normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const aliases = [['大壓縮','Great Compression'],['大压缩','Great Compression'],['德勤','Deloitte'],['調查','Survey'],['调查','Survey'],['原生指數','Native Index'],['原生指数','Native Index'],['人工智能','AI'],['人工智慧','AI'],['李晋','Jin Li'],['李晉','Jin Li'],['龚捷','Jie Gong'],['贡老师','Jie Gong']];
  const address = path => {
    if (!/^\/(?!\/)/.test(path) || /\\|[\u0000-\u001F]/.test(path)) return null;
    const dest = new URL('.'+path,root);
    if (dest.origin !== root.origin || !dest.pathname.startsWith(root.pathname)) return null;
    if (file && dest.pathname.endsWith('/')) dest.pathname += 'index.html';
    return dest;
  };
  let pending;
  function catalog(){
    if (!pending) pending=(async()=>{
      let data;
        const r=await fetch(new URL('quick-index.json',assets), {cache:'no-cache',credentials:'omit',mode:'same-origin',redirect:'error'});
        if(!r.ok)throw Error('Search index unavailable');
        data=await r.json();
      return data.records.filter(r=>r.title && address(r.url)).map(r=>({
        r,title:fold(r.title),meta:fold([r.keywords,r.type,r.year].join(' ')),body:fold(r.text||"")
      }));
    })().catch(err=>{pending=null;throw err});
    return pending;
  }
  function matches(entries,query){
    const q=fold(query);
    if(!q)return [];
    const terms=q.split(' ').slice(0,10);
    const alt=aliases.filter(([source])=>query.includes(source)).map(pair=>fold(pair[1]));
    const scored=[];
    for(const {r,title,meta,body} of entries){
      let rank=title===q?160:title.startsWith(q)?110:title.includes(q)?75:0;
      if(terms.every(k=>title.includes(k)||meta.includes(k)||body.includes(k)))
        for(const k of terms)rank+=title.includes(k)?14:meta.includes(k)?6:1;
      for(const k of alt)if(title.includes(k))rank+=30;
      if(rank>0)scored.push({rank,r});
    }
    return scored.sort((a,b)=>b.rank-a.rank).slice(0,5).map(o=>o.r);
  }
  function node(tag,cls,text){
    const n=document.createElement(tag);n.className=cls;
    if(text)n.textContent=text;
    return n;
  }
  function bind(form,i){
    if(form.dataset.quickBound)return;
    const input=form.querySelector('input[type="search"]');
    if(!input)return;
    const nav=form.closest('header');
    const panel=node('div','cq-panel');
    panel.hidden=true;
    panel.id='camo-quick-'+i;
    panel.setAttribute('role','region');
    panel.setAttribute('aria-label','Search suggestions');
    form.append(panel);
    form.dataset.quickBound='1';
    input.setAttribute('autocomplete','off');
    input.setAttribute('aria-controls',panel.id);
    input.setAttribute('aria-expanded','false');
    input.setAttribute('role','combobox');
    input.setAttribute('aria-haspopup','listbox');
    input.setAttribute('aria-autocomplete','list');
    panel.setAttribute('role','listbox');
    let timer=0,epoch=0,selected=-1;
    function place(){
      if(panel.hidden)return;
      const rect=form.getBoundingClientRect(),vv=window.visualViewport;
      const bottom=vv?vv.offsetTop+vv.height:innerHeight;
      const top=vv?vv.offsetTop:0;
      const right=vv?vv.offsetLeft+vv.width:innerWidth;
      const left=vv?vv.offsetLeft:0;
      if(!rect.height||rect.top>=bottom||rect.bottom<=top){hide();return}
      const width=Math.min(418,right-left-24);
      const below=bottom-rect.bottom-20,above=rect.top-top-20;
      const up=below<185&&above>below;
      panel.style.width=width+'px';
      panel.style.left=Math.max(left+12,Math.min(rect.right-width,right-width-12))+'px';
      panel.style.maxHeight=Math.max(65,Math.min(500,up?above:below))+'px';
      panel.style.top=(up?rect.top-panel.offsetHeight-9:rect.bottom+9)+'px';
    }
    function clearSelection(){
      selected=-1;
      input.removeAttribute('aria-activedescendant');
      for(const item of panel.querySelectorAll('a'))item.setAttribute('aria-selected','false');
    }
    function hide(){
      ++epoch;
      clearTimeout(timer);
      clearSelection();
      panel.hidden=true;
      input.setAttribute('aria-expanded','false');
    }
    function show(){
      panel.hidden=false;
      input.setAttribute('aria-expanded','true');
      place();
    }
    function anchor(label,path,cls,detail){
      const link=node('a',cls);link.href=String(path);
      link.tabIndex=-1;link.setAttribute('role','option');
      link.setAttribute('aria-selected','false');
      link.id=panel.id+'-'+panel.querySelectorAll('a').length;
      if(detail)link.append(node('small','cq-type',detail));
      link.append(node('span','cq-label',label));
      panel.append(link);
    }
    function render(query,results){
      clearSelection();panel.replaceChildren();panel.scrollTop=0;
      if(!query){
        panel.append(node('div','cq-cap','Featured topics'));
        for(const [label,id] of topics)anchor(label,address('/camo-library/topics/tag/'+id+'/'),'cq-topic');
      }else{
        for(const row of (results||[]))anchor(row.title,address(row.url),'cq-hit',row.type);
        const full=address('/camo-library/search/');
        full.searchParams.set('s',query);
        anchor('Search CAMO',full,'cq-full');
      }
      const agent=address('/camo-library/agent/');
      if(query)agent.searchParams.set('s',query);
      anchor('CAMO Agent',agent,'cq-agent');
      show();
    }
    function refresh(){
      const rev=++epoch,q=input.value.trim().slice(0,256);
      clearTimeout(timer);
      render(q,null);
      if(!q)return;
      timer=setTimeout(async()=>{
        try{
          const entries=await catalog();
          if(rev===epoch&&!panel.hidden&&selected===-1)render(q,matches(entries,q));
        }catch(_){/* The regular form and full search link stay available. */}
      },100);
    }
    input.addEventListener('focus',refresh);
    input.addEventListener('click',()=>{if(panel.hidden)refresh()});
    input.addEventListener('input',ev=>{if(!ev.isComposing)refresh()});
    input.addEventListener('compositionend',refresh);
    form.addEventListener('keydown',ev=>{
      if(ev.isComposing||ev.metaKey||ev.ctrlKey||ev.altKey)return;
      if(ev.key==='Escape'&&!panel.hidden){ev.preventDefault();ev.stopPropagation();hide();return}
      if(ev.key==='Tab'){hide();return}
      if(ev.target!==input)return;
      if(ev.key==='Enter'&&selected>=0&&!panel.hidden){
        ev.preventDefault();
        panel.querySelectorAll('a')[selected].click();return;
      }
      if(!['ArrowUp','ArrowDown'].includes(ev.key))return;
      ev.preventDefault();ev.stopPropagation();
      if(panel.hidden)refresh();
      const options=panel.querySelectorAll('a');
      const n=options.length;
      selected=ev.key==='ArrowDown'?(selected+1)%n:(selected<1?n-1:selected-1);
      options.forEach((a,j)=>a.setAttribute('aria-selected',String(j===selected)));
      const link=options[selected];
      input.setAttribute('aria-activedescendant',link.id);
      if(link.offsetTop<panel.scrollTop)panel.scrollTop=link.offsetTop;
      else if(link.offsetTop+link.offsetHeight>panel.scrollTop+panel.clientHeight)panel.scrollTop=link.offsetTop+link.offsetHeight-panel.clientHeight;
    });
    panel.addEventListener('mousedown',ev=>{if(ev.target.closest('a'))ev.preventDefault()});
    panel.addEventListener('click',ev=>{if(ev.target.closest('a'))hide()});
    form.addEventListener('focusout',ev=>{if(!form.contains(ev.relatedTarget)&&ev.relatedTarget)hide()});
    form.addEventListener('submit',hide);
    document.addEventListener('pointerdown',ev=>{if(!panel.hidden&&!form.contains(ev.target))hide()},true);
    document.addEventListener('focusin',ev=>{if(!panel.hidden&&!form.contains(ev.target))hide()});
    if(nav)nav.addEventListener('pointerover',ev=>{if(!panel.hidden&&ev.target.closest('.nav-group,.camo-wp-nav-group'))hide()});
    window.addEventListener('resize',place);
    document.addEventListener('scroll',ev=>{if(ev.target!==panel)place()},{passive:true,capture:true});
    window.addEventListener('pagehide',hide);
    if(window.visualViewport){
      visualViewport.addEventListener('resize',place);
      visualViewport.addEventListener('scroll',place);
    }
  }
  function start(){document.querySelectorAll('header.site-header form.site-search, header.camo-wp-site-header form.camo-wp-site-search').forEach(bind)}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});
  else start();
})();
