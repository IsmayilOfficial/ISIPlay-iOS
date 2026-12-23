/* Upgraded Lock Screen: live Weather, Calendar, and Battery/Timer widgets + synced Now Playing media card. */
(()=>{
  "use strict";

  function esc(v){return typeof escapeHTML==="function"?escapeHTML(v):String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}

  function ensureUI(){
    const lockEl=document.getElementById("lockScreen");
    if(!lockEl||lockEl.dataset.liveMounted)return lockEl;
    lockEl.dataset.liveMounted="1";

    const widgets=document.createElement("div");
    widgets.className="lock-live-widgets";
    widgets.id="lockLiveWidgets";

    const media=document.createElement("div");
    media.className="lock-media-card hidden";
    media.id="lockMediaCard";

    const notice=document.getElementById("lockNotice");
    if(notice){
      notice.before(widgets);
      notice.before(media);
    }else{
      lockEl.append(widgets,media);
    }

    // Add toggle inside existing Lock Screen Studio if present
    const studio=document.querySelector(".lock-studio");
    if(studio&&!studio.querySelector("[data-lock-widgets]")){
      const note=studio.querySelector(".feature-note");
      const label=document.createElement("label");
      label.className="feature-check";
      label.innerHTML='<input type="checkbox" data-lock-widgets '+(storage.get("lock-widgets","1")==="1"?"checked":"")+'> Show live widgets';
      if(note)note.before(label);else studio.appendChild(label);
      label.querySelector("input").addEventListener("change",e=>{
        storage.set("lock-widgets",e.target.checked?"1":"0");
        renderWidgets();
      });
    }

    widgets.addEventListener("click",e=>{
      const tile=e.target.closest("[data-lock-open]");
      if(!tile)return;
      e.stopPropagation();
      const target=tile.dataset.lockOpen;
      if(typeof showHome==="function")showHome();
      if(typeof openApp==="function")openApp(target);
    });

    media.addEventListener("click",e=>{
      const act=e.target.closest("[data-lm-act]")?.dataset.lmAct;
      if(!act||!window.isiplayMusic)return;
      e.stopPropagation();
      if(act==="prev")window.isiplayMusic.prev();
      if(act==="toggle")window.isiplayMusic.toggle();
      if(act==="next")window.isiplayMusic.next();
      if(act==="open"){
        if(typeof showHome==="function")showHome();
        if(typeof openApp==="function")openApp("music");
      }
    });

    return lockEl;
  }

  function getWeatherSummary(){
    const id=storage.get("weather-city-id","baku");
    let cityName=id.charAt(0).toUpperCase()+id.slice(1);
    try{
      const saved=JSON.parse(storage.get("weather-cities-v2","[]"));
      const hit=Array.isArray(saved)&&saved.find(c=>c.id===id);
      if(hit)cityName=hit.name;
    }catch{}
    const unit=storage.get("weather-unit","C")==="F"?"F":"C";
    let tempC=18,icon="☀";
    try{
      const cache=JSON.parse(storage.get("weather-cache-"+id,""));
      if(cache?.current){
        tempC=cache.current.temp;
        const code=cache.current.code;
        icon=code>=95?"⛈":code>=71?"❄":code>=51?"🌧":code===3?"☁":code===2?"⛅":code===1?"🌤":"☀";
      }
    }catch{}
    const val=Math.round(unit==="F"?(tempC*9/5)+32:tempC);
    return {city:cityName,temp:val+"°",icon};
  }

  function getCalendarSummary(){
    const now=new Date();
    const day=now.toLocaleDateString([],{weekday:"short"}).toUpperCase()+" "+now.getDate();
    const nextEv=window.isiplayNextCalendarEvent?.();
    if(nextEv){
      const lbl=nextEv.time||nextEv.title;
      return {day,text:String(nextEv.title||lbl).slice(0,12)};
    }
    const key=now.getFullYear()+"-"+String(now.getMonth()+1).padStart(2,"0")+"-"+String(now.getDate()).padStart(2,"0");
    const events=typeof readSavedList==="function"?readSavedList("calendar-events"):[];
    const today=events.filter(e=>e.date===key);
    return {
      day,
      text:today.length?today.length+" event"+(today.length===1?"":"s"):"Clear"
    };
  }

  function renderWidgets(){
    const row=document.getElementById("lockLiveWidgets");
    if(!row)return;
    const enabled=storage.get("lock-widgets","1")==="1";
    row.classList.toggle("hidden",!enabled);
    if(!enabled)return;

    const wx=getWeatherSummary();
    const cal=getCalendarSummary();
    const bat=storage.get("demo-battery","86");

    row.innerHTML=
      '<button type="button" class="lock-w-tile" data-lock-open="weather">'+
      '<span class="lock-w-icon">'+wx.icon+'</span>'+
      '<span class="lock-w-copy"><b>'+esc(wx.temp)+'</b><small>'+esc(wx.city.slice(0,10))+'</small></span>'+
      '</button>'+
      '<button type="button" class="lock-w-tile" data-lock-open="calendar">'+
      '<span class="lock-w-icon">📅</span>'+
      '<span class="lock-w-copy"><b>'+esc(cal.day)+'</b><small>'+esc(cal.text)+'</small></span>'+
      '</button>'+
      '<button type="button" class="lock-w-tile" data-lock-open="settings">'+
      '<span class="lock-w-icon">⚡</span>'+
      '<span class="lock-w-copy"><b>'+esc(bat)+'%</b><small>Battery</small></span>'+
      '</button>';
  }

  function renderMedia(st){
    const card=document.getElementById("lockMediaCard");
    if(!card||!st)return;
    const shouldShow=st.playing||st.elapsed>0;
    card.classList.toggle("hidden",!shouldShow);
    if(!shouldShow)return;
    const pct=st.duration?Math.max(0,Math.min(100,(st.elapsed/st.duration)*100)):0;
    const fmt=window.isiplayMusic?.fmtTime||(s=>Math.floor(s/60)+":"+String(Math.floor(s%60)).padStart(2,"0"));

    card.innerHTML=
      '<div class="lm-top" data-lm-act="open">'+
      '<span class="lm-art" style="background:'+esc(st.track.art)+'">♫</span>'+
      '<div class="lm-meta"><b>'+esc(st.track.title)+'</b><small>'+esc(st.track.artist)+'</small></div>'+
      '<span class="lm-eq '+(st.playing?"on":"")+'"><i></i><i></i><i></i></span>'+
      '</div>'+
      '<div class="lm-bar-wrap"><div class="lm-bar"><i style="width:'+pct.toFixed(1)+'%"></i></div><div class="lm-times"><span>'+fmt(st.elapsed)+'</span><span>'+fmt(st.duration)+'</span></div></div>'+
      '<div class="lm-actions">'+
      '<button type="button" data-lm-act="prev" aria-label="Previous track">◀|</button>'+
      '<button type="button" class="lm-play" data-lm-act="toggle" aria-label="Play or pause">'+(st.playing?"Ⅱ":"▶")+'</button>'+
      '<button type="button" data-lm-act="next" aria-label="Next track">|▶</button>'+
      '</div>';
  }

  function refresh(){
    ensureUI();
    renderWidgets();
    if(window.isiplayMusic)renderMedia(window.isiplayMusic.getState());
  }

  function init(){
    ensureUI();
    refresh();
    if(window.isiplayMusic?.subscribe){
      window.isiplayMusic.subscribe(renderMedia);
    }
    setInterval(renderWidgets,15000);
  }

  window.isiplayRefreshLock=refresh;
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);
  else init();
})();
