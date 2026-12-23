/* Upgraded Clock app: live World Clock, Stopwatch with laps, and Countdown Timer synced to Dynamic Island. */
(()=>{
  "use strict";
  const CITIES=[
    {city:"Baku",tz:"Asia/Baku"},
    {city:"London",tz:"Europe/London"},
    {city:"New York",tz:"America/New_York"},
    {city:"Tokyo",tz:"Asia/Tokyo"}
  ];

  // Persistent in-memory stopwatch and timer state across app switches
  let swRunning=false,swStart=0,swElapsed=0,swLaps=[];
  let tmRunning=false,tmTotal=60,tmRemaining=60,tmEndAt=0,tmInterval=null;
  let activeTab="world",uiTicker=null;

  function fmtTimer(sec){
    const s=Math.max(0,Math.ceil(sec));
    const m=Math.floor(s/60),r=s%60;
    return String(m).padStart(2,"0")+":"+String(r).padStart(2,"0");
  }
  function fmtSw(ms){
    const total=Math.max(0,Math.floor(ms));
    const min=Math.floor(total/60000);
    const sec=Math.floor((total%60000)/1000);
    const cs=Math.floor((total%1000)/10);
    return String(min).padStart(2,"0")+":"+String(sec).padStart(2,"0")+"."+String(cs).padStart(2,"0");
  }
  function syncIslandTimer(){
    if(!window.isiplayIsland)return;
    if(!tmRunning&&tmRemaining>=tmTotal){window.isiplayIsland.clear("timer");return;}
    if(!tmRunning&&tmRemaining<=0){window.isiplayIsland.clear("timer");return;}
    window.isiplayIsland.set("timer",{
      title:"Timer",
      subtitle:tmRunning?"Counting down":"Paused",
      compactText:fmtTimer(tmRemaining),
      app:"clock",
      actions:[
        {id:"toggle",label:tmRunning?"Pause":"Resume",primary:true},
        {id:"cancel",label:"Cancel"}
      ],
      onAction(act){
        if(act==="toggle"){if(tmRunning)pauseTimer();else startTimer(tmRemaining);}
        if(act==="cancel")resetTimer();
        if(currentApp==="clock")window.renderClockApp?.();
      }
    });
  }
  function ensureTimerLoop(){
    clearInterval(tmInterval);
    if(!tmRunning)return;
    tmInterval=setInterval(()=>{
      tmRemaining=Math.max(0,(tmEndAt-Date.now())/1000);
      syncIslandTimer();
      if(tmRemaining<=0){
        clearInterval(tmInterval);tmRunning=false;tmRemaining=0;
        window.isiplayIsland?.clear("timer");
        if(typeof addSimulatorNotification==="function")addSimulatorNotification("Clock","Timer finished!");
        if(typeof simulatorToast==="function")simulatorToast("Timer finished!");
        if(currentApp==="clock")window.renderClockApp?.();
      }
    },250);
  }
  function startTimer(seconds){
    tmTotal=Math.max(1,tmTotal);
    tmRemaining=Math.max(1,seconds);
    tmEndAt=Date.now()+tmRemaining*1000;
    tmRunning=true;
    ensureTimerLoop();syncIslandTimer();
  }
  function pauseTimer(){
    if(!tmRunning)return;
    tmRemaining=Math.max(0,(tmEndAt-Date.now())/1000);
    tmRunning=false;clearInterval(tmInterval);syncIslandTimer();
  }
  function resetTimer(){
    tmRunning=false;clearInterval(tmInterval);tmRemaining=tmTotal;
    window.isiplayIsland?.clear("timer");
  }

  function renderClockApp(){
    const content=document.getElementById("appContent");
    if(!content)return;
    clearInterval(uiTicker);

    content.innerHTML=
      '<h2>Clock</h2>'+
      '<div class="clock-tabs">'+
      '<button type="button" data-ctab="world" class="'+(activeTab==="world"?"active":"")+'">World</button>'+
      '<button type="button" data-ctab="stopwatch" class="'+(activeTab==="stopwatch"?"active":"")+'">Stopwatch</button>'+
      '<button type="button" data-ctab="timer" class="'+(activeTab==="timer"?"active":"")+'">Timer</button>'+
      '</div>'+
      '<div data-cview="world" class="'+(activeTab==="world"?"":"hidden")+'">'+
      '<div class="clock-live-sm" id="clockMainNow"></div>'+
      '<div class="clock-world-list" id="clockWorldList"></div></div>'+
      '<div data-cview="stopwatch" class="'+(activeTab==="stopwatch"?"":"hidden")+'">'+
      '<div class="clock-face-readout" id="swReadout">'+fmtSw(swRunning?swElapsed+(Date.now()-swStart):swElapsed)+'</div>'+
      '<div class="clock-action-row">'+
      '<button type="button" class="clock-btn-sec" id="swLapBtn">'+(swRunning?"Lap":"Reset")+'</button>'+
      '<button type="button" class="clock-btn-pri '+(swRunning?"stop":"")+'" id="swToggleBtn">'+(swRunning?"Stop":"Start")+'</button></div>'+
      '<div class="clock-laps" id="swLaps"></div></div>'+
      '<div data-cview="timer" class="'+(activeTab==="timer"?"":"hidden")+'">'+
      '<div class="clock-timer-ring" id="tmRing" style="--pct:'+(tmTotal?Math.round((tmRemaining/tmTotal)*100):100)+'"><span>'+fmtTimer(tmRemaining)+'</span></div>'+
      '<div class="clock-presets">'+[1,5,10,15].map(m=>'<button type="button" data-tm-preset="'+m+'">'+m+'m</button>').join("")+'</div>'+
      '<div class="clock-inputs"><label>Min<input type="number" min="0" max="99" id="tmMin" value="'+Math.floor(tmTotal/60)+'"></label><label>Sec<input type="number" min="0" max="59" id="tmSec" value="'+(tmTotal%60)+'"></label></div>'+
      '<div class="clock-action-row">'+
      '<button type="button" class="clock-btn-sec" id="tmCancelBtn">Cancel</button>'+
      '<button type="button" class="clock-btn-pri '+(tmRunning?"stop":"")+'" id="tmToggleBtn">'+(tmRunning?"Pause":(tmRemaining<tmTotal&&tmRemaining>0?"Resume":"Start"))+'</button></div></div>';

    function paintWorld(){
      const now=new Date();
      const mainEl=content.querySelector("#clockMainNow");
      const listEl=content.querySelector("#clockWorldList");
      if(mainEl)mainEl.textContent=now.toLocaleTimeString([],{hour:"2-digit",minute:"2-digit",second:"2-digit"});
      if(listEl)listEl.innerHTML=CITIES.map(({city,tz})=>{
        const timeStr=now.toLocaleTimeString([],{hour:"2-digit",minute:"2-digit",timeZone:tz});
        const dayStr=now.toLocaleDateString([],{weekday:"short",month:"short",day:"numeric",timeZone:tz});
        return '<div class="settings-row clock-world-row"><span><b>'+city+'</b><small>'+dayStr+'</small></span><strong class="clock-world-time">'+timeStr+'</strong></div>';
      }).join("");
    }
    function paintLaps(){
      const el=content.querySelector("#swLaps");if(!el)return;
      if(!swLaps.length){el.innerHTML='<p class="empty-state">No laps recorded yet.</p>';return;}
      const min=Math.min(...swLaps),max=Math.max(...swLaps);
      el.innerHTML=swLaps.map((ms,i)=>{
        const num=swLaps.length-i;
        const cls=swLaps.length>1?(ms===min?"fastest":ms===max?"slowest":""):"";
        return '<div class="clock-lap-row '+cls+'"><span>Lap '+num+'</span><b>'+fmtSw(ms)+'</b></div>';
      }).join("");
    }
    function paintTimer(){
      const ring=content.querySelector("#tmRing");
      if(ring){
        const pct=tmTotal?Math.max(0,Math.min(100,Math.round((tmRemaining/tmTotal)*100))):0;
        ring.style.setProperty("--pct",String(pct));
        ring.querySelector("span").textContent=fmtTimer(tmRemaining);
      }
      const tBtn=content.querySelector("#tmToggleBtn");
      if(tBtn){
        tBtn.classList.toggle("stop",tmRunning);
        tBtn.textContent=tmRunning?"Pause":(tmRemaining<tmTotal&&tmRemaining>0?"Resume":"Start");
      }
    }

    content.querySelectorAll("[data-ctab]").forEach(btn=>btn.addEventListener("click",()=>{
      activeTab=btn.dataset.ctab;
      renderClockApp();
    }));

    const swToggle=content.querySelector("#swToggleBtn"),swLap=content.querySelector("#swLapBtn");
    swToggle.onclick=()=>{
      if(swRunning){swElapsed+=Date.now()-swStart;swRunning=false;}
      else{swStart=Date.now();swRunning=true;}
      swToggle.textContent=swRunning?"Stop":"Start";swToggle.classList.toggle("stop",swRunning);
      swLap.textContent=swRunning?"Lap":"Reset";
    };
    swLap.onclick=()=>{
      if(swRunning){swLaps.unshift(swElapsed+(Date.now()-swStart));paintLaps();}
      else{swElapsed=0;swLaps=[];content.querySelector("#swReadout").textContent=fmtSw(0);paintLaps();}
    };

    content.querySelectorAll("[data-tm-preset]").forEach(btn=>btn.onclick=()=>{
      const mins=Number(btn.dataset.tmPreset);
      tmTotal=mins*60;resetTimer();
      content.querySelector("#tmMin").value=String(mins);content.querySelector("#tmSec").value="0";
      paintTimer();
    });
    content.querySelector("#tmToggleBtn").onclick=()=>{
      if(tmRunning){pauseTimer();paintTimer();return;}
      if(tmRemaining>0&&tmRemaining<tmTotal){startTimer(tmRemaining);}
      else{
        const m=Math.max(0,Math.min(99,Number(content.querySelector("#tmMin").value)||0));
        const s=Math.max(0,Math.min(59,Number(content.querySelector("#tmSec").value)||0));
        tmTotal=Math.max(1,m*60+s);startTimer(tmTotal);
      }
      paintTimer();
    };
    content.querySelector("#tmCancelBtn").onclick=()=>{resetTimer();paintTimer();};

    paintWorld();paintLaps();paintTimer();
    uiTicker=setInterval(()=>{
      if(!content.isConnected||currentApp!=="clock"){clearInterval(uiTicker);return;}
      if(activeTab==="world")paintWorld();
      if(activeTab==="stopwatch"){
        const ro=content.querySelector("#swReadout");
        if(ro)ro.textContent=fmtSw(swRunning?swElapsed+(Date.now()-swStart):swElapsed);
      }
      if(activeTab==="timer")paintTimer();
    },80);
  }

  window.renderClockApp=renderClockApp;
  const prevOpen=window.openApp;
  if(typeof prevOpen==="function"){
    window.openApp=function(name){
      prevOpen(name);
      if(name==="clock")renderClockApp();
    };
  }
})();
