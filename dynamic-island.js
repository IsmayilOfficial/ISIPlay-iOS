/* Interactive Dynamic Island Live Activities: Recording, Timer, Music */
(()=>{
  "use strict";
  const activities=new Map();
  let expanded=false;
  let islandEl=null;
  let statusbarEl=null;

  function esc(v){return typeof escapeHTML==="function"?escapeHTML(v):String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
  const priority={call:4,recording:3,timer:2,music:1};

  function getActive(){
    const list=[...activities.values()].sort((a,b)=>(priority[b.type]||0)-(priority[a.type]||0));
    return list[0]||null;
  }

  function ensure(){
    if(!islandEl)islandEl=document.querySelector(".dynamic-island");
    if(!statusbarEl)statusbarEl=document.querySelector(".statusbar");
    if(!islandEl||islandEl.dataset.wired)return islandEl;
    islandEl.dataset.wired="1";
    islandEl.setAttribute("role","button");
    islandEl.setAttribute("tabindex","0");
    islandEl.setAttribute("aria-label","Dynamic Island");
    islandEl.addEventListener("click",e=>{
      const actionBtn=e.target.closest("[data-island-action]");
      const active=getActive();
      if(actionBtn&&active){
        e.stopPropagation();
        const act=actionBtn.dataset.islandAction;
        if(act==="open"&&active.app){
          expanded=false;render();
          if(typeof openApp==="function")openApp(active.app);
          return;
        }
        if(typeof active.onAction==="function")active.onAction(act);
        return;
      }
      if(!active)return;
      e.stopPropagation();
      expanded=!expanded;
      render();
    });
    islandEl.addEventListener("keydown",e=>{
      if(e.key==="Enter"||e.key===" "){
        const active=getActive();
        if(!active)return;
        e.preventDefault();expanded=!expanded;render();
      }
    });
    document.addEventListener("click",e=>{
      if(expanded&&islandEl&&!islandEl.contains(e.target)){expanded=false;render();}
    });
    return islandEl;
  }

  function render(){
    const el=ensure();if(!el)return;
    const active=getActive();
    if(!active){
      expanded=false;
      el.classList.remove("di-active","di-expanded","di-call","di-recording","di-timer","di-music");
      el.innerHTML="";
      if(statusbarEl)statusbarEl.classList.remove("di-compact-status");
      return;
    }
    el.classList.add("di-active","di-"+active.type);
    ["call","recording","timer","music"].forEach(t=>{if(t!==active.type)el.classList.remove("di-"+t);});
    el.classList.toggle("di-expanded",expanded);
    if(statusbarEl)statusbarEl.classList.toggle("di-compact-status",true);

    if(!expanded){
      const leftHTML=active.type==="call"?'<span class="di-dot-call"></span>':active.type==="recording"?'<span class="di-dot-rec"></span>':active.type==="timer"?'<span class="di-glyph-timer">◷</span>':'<span class="di-eq"><i></i><i></i><i></i></span>';
      el.innerHTML='<div class="di-compact">'+leftHTML+'<span class="di-compact-text">'+esc(active.compactText||active.title||"")+'</span></div>';
      return;
    }

    const actionsHTML=(active.actions||[]).map(a=>'<button type="button" class="di-btn '+(a.primary?"primary":"")+(a.danger?" danger":"")+'" data-island-action="'+esc(a.id)+'">'+esc(a.label)+'</button>').join("");
    const openBtn=active.hideOpen||!active.app?"":'<button type="button" class="di-btn open" data-island-action="open">Open</button>';
    const leadHTML=active.type==="call"?'<span class="di-badge call">☎</span>':active.type==="recording"?'<span class="di-badge rec">●</span>':active.type==="timer"?'<span class="di-badge timer">◷</span>':'<span class="di-badge music">♫</span>';
    el.innerHTML='<div class="di-expanded-inner"><div class="di-exp-top">'+leadHTML+'<div class="di-exp-meta"><b>'+esc(active.title||"")+'</b><small>'+esc(active.subtitle||"")+'</small></div><span class="di-exp-val">'+esc(active.compactText||"")+'</span></div><div class="di-exp-actions">'+actionsHTML+openBtn+'</div></div>';
  }

  window.isiplayIsland={
    set(type,data){
      if(!type)return;
      activities.set(type,{type,...data});
      render();
    },
    clear(type){
      activities.delete(type);
      if(!getActive())expanded=false;
      render();
    },
    collapse(){expanded=false;render();},
    refresh:render
  };

  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",ensure);
  else ensure();
})();
