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

    // Unlock method quick switcher (Face ID / Touch ID / Passcode)
    const unlockRow=document.createElement("div");
    unlockRow.className="lock-auth-switch";
    unlockRow.id="lockAuthSwitch";
    unlockRow.setAttribute("role","group");
    unlockRow.setAttribute("aria-label","Unlock method");
    unlockRow.innerHTML=
      '<button type="button" data-auth-mode="faceid">Face ID</button>'+
      '<button type="button" data-auth-mode="touchid">Touch ID</button>'+
      '<button type="button" data-auth-mode="passcode">Passcode</button>';
    const unlockBtn=document.getElementById("unlockBtn");
    if(unlockBtn)unlockBtn.before(unlockRow);
    else lockEl.appendChild(unlockRow);

    if(studio&&!studio.querySelector("[data-lock-auth-select]")){
      const note=studio.querySelector(".feature-note");
      const wrap=document.createElement("label");
      wrap.className="feature-check lock-auth-pref";
      wrap.innerHTML='<span>Unlock method </span><select data-lock-auth-select>'+
        '<option value="faceid">Face ID</option>'+
        '<option value="touchid">Touch ID</option>'+
        '<option value="passcode">Passcode</option>'+
      '</select>';
      const sel=wrap.querySelector("select");
      sel.value=getUnlockMode();
      sel.addEventListener("change",e=>{
        setUnlockMode(e.target.value);
      });
      if(note)note.before(wrap);else studio.appendChild(wrap);
    }

    unlockRow.addEventListener("click",e=>{
      const btn=e.target.closest("[data-auth-mode]");
      if(!btn)return;
      e.stopPropagation();
      const mode=btn.dataset.authMode;
      setUnlockMode(mode);
      if(mode==="touchid")openTouchID();
      else if(mode==="passcode")openPasscode();
      else if(typeof simulateFaceIDUnlock==="function")simulateFaceIDUnlock();
    });

    // Intercept main unlock button when Touch ID or Passcode is selected
    if(unlockBtn&&!unlockBtn.dataset.authWrapped){
      unlockBtn.dataset.authWrapped="1";
      unlockBtn.addEventListener("click",e=>{
        const mode=getUnlockMode();
        if(mode==="touchid"){
          e.stopImmediatePropagation();
          openTouchID();
        }else if(mode==="passcode"){
          e.stopImmediatePropagation();
          openPasscode();
        }
      },true);
    }

    syncUnlockUI();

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

  let authTimer=0;
  let authOverlay=null;

  function getUnlockMode(){
    const v=storage.get("unlock-method","faceid");
    return (v==="touchid"||v==="passcode")?v:"faceid";
  }

  function setUnlockMode(mode){
    const safe=(mode==="touchid"||mode==="passcode")?mode:"faceid";
    storage.set("unlock-method",safe);
    syncUnlockUI();
  }

  function syncUnlockUI(){
    const mode=getUnlockMode();
    document.querySelectorAll("#lockAuthSwitch [data-auth-mode]").forEach(btn=>{
      btn.classList.toggle("active",btn.dataset.authMode===mode);
      btn.setAttribute("aria-pressed",btn.dataset.authMode===mode?"true":"false");
    });
    const sel=document.querySelector("[data-lock-auth-select]");
    if(sel&&sel.value!==mode)sel.value=mode;
    const hint=document.getElementById("unlockBtn");
    if(hint){
      hint.textContent=mode==="touchid"?"Tap for Touch ID":mode==="passcode"?"Tap to enter Passcode":"Swipe up to unlock";
    }
  }

  function closeAuthOverlay(){
    if(authTimer){clearTimeout(authTimer);authTimer=0;}
    if(authRaf){cancelAnimationFrame(authRaf);authRaf=0;}
    if(authOverlay){
      const node=authOverlay;
      authOverlay=null;
      node.classList.remove("visible");
      setTimeout(()=>node.remove(),180);
    }
  }

  let authRaf=0;
  let bioAudioCtx=null;

  function primeBioAudio(){
    try{
      const AC=window.AudioContext||window.webkitAudioContext;
      if(!AC)return;
      if(!bioAudioCtx)bioAudioCtx=new AC();
      if(bioAudioCtx.state==="suspended")bioAudioCtx.resume().catch(()=>{});
    }catch{}
  }

  function playBiometricChime(){
    try{
      if(window.isiplayMusic?.getState?.()?.muted)return;
      primeBioAudio();
      const ctx=bioAudioCtx;
      if(!ctx)return;
      const now=ctx.currentTime;
      const notes=[
        {freq:659.25,type:"sine",start:0,dur:0.26,gain:0.13},
        {freq:987.77,type:"sine",start:0.065,dur:0.34,gain:0.15},
        {freq:1318.51,type:"triangle",start:0.065,dur:0.22,gain:0.045}
      ];
      notes.forEach(n=>{
        const osc=ctx.createOscillator();
        const g=ctx.createGain();
        osc.type=n.type;
        osc.frequency.setValueAtTime(n.freq,now+n.start);
        g.gain.setValueAtTime(0.0001,now+n.start);
        g.gain.exponentialRampToValueAtTime(n.gain,now+n.start+0.01);
        g.gain.exponentialRampToValueAtTime(0.0001,now+n.start+n.dur);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now+n.start);
        osc.stop(now+n.start+n.dur+0.03);
      });
    }catch{}
  }

  function completeUnlock(){
    window.isiplayHaptics?.unlock?.();
    if(authTimer){clearTimeout(authTimer);authTimer=0;}
    authTimer=setTimeout(()=>{
      closeAuthOverlay();
      if(typeof showHome==="function")showHome();
    },560);
  }

  function openTouchID(){
    const screen=document.getElementById("screen");
    if(!screen)return;
    closeAuthOverlay();
    if(typeof cancelFaceID==="function")cancelFaceID();

    const CIRC=2*Math.PI*44;
    const overlay=document.createElement("div");
    overlay.className="lock-bio-overlay";
    overlay.id="lockTouchIDSheet";
    overlay.setAttribute("role","dialog");
    overlay.setAttribute("aria-modal","true");
    overlay.setAttribute("aria-label","Touch ID unlock");
    overlay.innerHTML=
      '<div class="lock-bio-card touchid-card">'+
        '<button type="button" class="touchid-sensor" data-touch-sensor aria-label="Tap or hold Touch ID fingerprint sensor">'+
          '<svg class="touchid-progress-svg" viewBox="0 0 96 96" aria-hidden="true">'+
            '<circle class="touchid-prog-bg" cx="48" cy="48" r="44"/>'+
            '<circle class="touchid-prog-arc" id="touchIdArc" cx="48" cy="48" r="44" style="stroke-dasharray:'+CIRC.toFixed(2)+';stroke-dashoffset:'+CIRC.toFixed(2)+'"/>'+
          '</svg>'+
          '<svg class="fp-svg" viewBox="0 0 64 64" aria-hidden="true">'+
            '<path class="fp-ring r1" d="M18 17a20 20 0 0 1 28 0"/>'+
            '<path class="fp-ring r2" d="M12 29a20 20 0 0 1 40 0c0 7-1.2 14-4.5 20"/>'+
            '<path class="fp-ring r3" d="M17 29a15 15 0 0 1 30 0c0 9-2.2 16-7.5 22"/>'+
            '<path class="fp-ring r4" d="M22 29a10 10 0 0 1 20 0c0 8-2 15-6 20"/>'+
            '<path class="fp-ring r5" d="M27 29a5 5 0 0 1 10 0c0 7-1.4 13-4.6 18"/>'+
            '<path class="fp-ring r6" d="M32 29c0 5-.8 9.5-2.6 13.5"/>'+
            '<path class="fp-ring r7" d="M14.5 39a28 28 0 0 1-2.5 8"/>'+
          '</svg>'+
          '<svg class="touchid-check-svg" viewBox="0 0 64 64" aria-hidden="true">'+
            '<path d="M16 33.5 27.5 45 48.5 21"/>'+
          '</svg>'+
          '<span class="touchid-beam" aria-hidden="true"></span>'+
          '<span class="touchid-ripple" aria-hidden="true"></span>'+
        '</button>'+
        '<div class="touchid-pct-pill" id="touchIdPct">Ready</div>'+
        '<strong class="lock-bio-title" id="touchIdStatus">Touch ID</strong>'+
        '<small class="lock-bio-sub" id="touchIdSub">Tap or hold the fingerprint sensor to scan</small>'+
        '<div class="lock-bio-actions">'+
          '<button type="button" class="lock-bio-alt" data-switch-passcode>Use Passcode</button>'+
          '<button type="button" class="lock-bio-cancel" data-bio-cancel>Cancel</button>'+
        '</div>'+
      '</div>';

    let stage="idle";
    const sensor=overlay.querySelector("[data-touch-sensor]");
    const arc=overlay.querySelector("#touchIdArc");
    const pctEl=overlay.querySelector("#touchIdPct");
    const status=overlay.querySelector("#touchIdStatus");
    const sub=overlay.querySelector("#touchIdSub");
    const reduceMotion=!!window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

    function startScan(){
      if(stage!=="idle")return;
      stage="scanning";
      primeBioAudio();
      window.isiplayHaptics?.tap?.();
      sensor.classList.add("scanning");
      status.textContent="Scanning fingerprint…";
      sub.textContent="Keep steady while ridges are mapped";

      const duration=reduceMotion?260:1100;
      const startAt=performance.now();
      let announcedVerify=false;

      function tick(now){
        if(!overlay.isConnected||stage==="matched")return;
        const t=Math.min(1,(now-startAt)/duration);
        const eased=1-Math.pow(1-t,2.2);
        const pct=Math.round(eased*100);
        if(arc)arc.style.strokeDashoffset=(CIRC*(1-eased)).toFixed(2);
        if(pctEl)pctEl.textContent=pct+"%";

        if(eased>=0.65&&!announcedVerify){
          announcedVerify=true;
          stage="verifying";
          sensor.classList.add("verifying");
          status.textContent="Verifying identity…";
          sub.textContent="Matching biometric print";
          window.isiplayHaptics?.tap?.();
        }

        if(t<1){
          authRaf=requestAnimationFrame(tick);
        }else{
          stage="matched";
          authRaf=0;
          sensor.classList.remove("scanning","verifying");
          sensor.classList.add("matched");
          if(pctEl){pctEl.textContent="✓ Verified";pctEl.classList.add("verified");}
          status.textContent="Touch ID verified";
          sub.textContent="Identity confirmed · Unlocking…";
          playBiometricChime();
          completeUnlock();
        }
      }

      authRaf=requestAnimationFrame(tick);
    }

    sensor.addEventListener("pointerdown",startScan);
    sensor.addEventListener("click",startScan);
    overlay.querySelector("[data-switch-passcode]").addEventListener("click",()=>{
      setUnlockMode("passcode");
      openPasscode();
    });
    overlay.querySelector("[data-bio-cancel]").addEventListener("click",closeAuthOverlay);
    overlay.addEventListener("click",e=>{if(e.target===overlay)closeAuthOverlay();});

    authOverlay=overlay;
    screen.appendChild(overlay);
    requestAnimationFrame(()=>overlay.classList.add("visible"));
  }

  function openPasscode(){
    const screen=document.getElementById("screen");
    if(!screen)return;
    closeAuthOverlay();
    if(typeof cancelFaceID==="function")cancelFaceID();

    let entered="";
    const keys=["1","2","3","4","5","6","7","8","9","","0","⌫"];
    const overlay=document.createElement("div");
    overlay.className="lock-bio-overlay";
    overlay.id="lockPasscodeSheet";
    overlay.setAttribute("role","dialog");
    overlay.setAttribute("aria-modal","true");
    overlay.setAttribute("aria-label","Passcode unlock");
    overlay.innerHTML=
      '<div class="lock-bio-card passcode-card">'+
        '<strong class="lock-bio-title" id="pcStatus">Enter Passcode</strong>'+
        '<div class="pc-dots" aria-label="6 digit passcode">'+
          '<i></i><i></i><i></i><i></i><i></i><i></i>'+
        '</div>'+
        '<small class="lock-bio-sub">Demo mode · enter any 6 digits</small>'+
        '<div class="pc-keypad">'+
          keys.map(k=>k?'<button type="button" class="pc-key" data-pc-key="'+k+'">'+k+'</button>':'<span></span>').join("")+
        '</div>'+
        '<div class="lock-bio-actions">'+
          '<button type="button" class="lock-bio-alt" data-switch-touch>Try Touch ID</button>'+
          '<button type="button" class="lock-bio-cancel" data-bio-cancel>Cancel</button>'+
        '</div>'+
      '</div>';

    const dots=overlay.querySelectorAll(".pc-dots i");
    const status=overlay.querySelector("#pcStatus");
    const card=overlay.querySelector(".passcode-card");

    function updateDots(){
      dots.forEach((d,i)=>d.classList.toggle("filled",i<entered.length));
    }

    overlay.querySelectorAll("[data-pc-key]").forEach(btn=>{
      btn.addEventListener("click",()=>{
        if(card.classList.contains("accepted"))return;
        const val=btn.dataset.pcKey;
        if(val==="⌫")entered=entered.slice(0,-1);
        else if(entered.length<6)entered+=val;
        updateDots();
        if(entered.length===6){
          card.classList.add("accepted");
          status.textContent="Passcode accepted";
          completeUnlock();
        }
      });
    });

    overlay.querySelector("[data-switch-touch]").addEventListener("click",()=>{
      setUnlockMode("touchid");
      openTouchID();
    });
    overlay.querySelector("[data-bio-cancel]").addEventListener("click",closeAuthOverlay);
    overlay.addEventListener("click",e=>{if(e.target===overlay)closeAuthOverlay();});

    authOverlay=overlay;
    screen.appendChild(overlay);
    requestAnimationFrame(()=>overlay.classList.add("visible"));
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
    syncUnlockUI();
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

  window.isiplayLockAuth={
    getMode:getUnlockMode,
    setMode:setUnlockMode,
    openTouchID,
    openPasscode,
    close:closeAuthOverlay
  };
  window.isiplayRefreshLock=refresh;
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);
  else init();
})();
