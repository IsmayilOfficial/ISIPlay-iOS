/* Upgraded Clock app: live World Clock, Stopwatch with laps, and Countdown Timer synced to Dynamic Island. */
(()=>{
  "use strict";
  const CITIES=[
    {city:"Baku",tz:"Asia/Baku"},
    {city:"London",tz:"Europe/London"},
    {city:"New York",tz:"America/New_York"},
    {city:"Tokyo",tz:"Asia/Tokyo"}
  ];

  const SW_KEY="stopwatch-state";
  function loadSwState(){
    try{
      const raw=storage.get(SW_KEY,"");
      if(raw){
        const parsed=JSON.parse(raw);
        if(parsed&&Array.isArray(parsed.laps)){
          const laps=parsed.laps
            .map((item,i)=>typeof item==="number"
              ?{lap:parsed.laps.length-i,split:item,total:item,recordedAt:Date.now()}
              :{lap:Number(item.lap)||parsed.laps.length-i,split:Math.max(0,Number(item.split)||0),total:Math.max(0,Number(item.total)||0),recordedAt:Number(item.recordedAt)||Date.now()})
            .filter(x=>Number.isFinite(x.split)&&Number.isFinite(x.total));
          return {elapsed:Math.max(0,Number(parsed.elapsed)||0),laps};
        }
      }
    }catch{}
    return {elapsed:0,laps:[]};
  }
  const initialSw=loadSwState();
  // Persistent stopwatch and in-memory timer state across app switches and reloads
  let swRunning=false,swStart=0,swElapsed=initialSw.elapsed,swLaps=initialSw.laps;
  let tmRunning=false,tmTotal=60,tmRemaining=60,tmEndAt=0,tmInterval=null;
  let activeTab="world",uiTicker=null;

  function saveSwState(){
    try{
      storage.set(SW_KEY,JSON.stringify({
        elapsed:swElapsed,
        laps:swLaps.slice(0,200)
      }));
    }catch{}
  }
  function currentSwTotal(){return swRunning?swElapsed+(Date.now()-swStart):swElapsed;}
  function currentLapElapsed(){
    const total=currentSwTotal();
    const lastTotal=swLaps.length?swLaps[0].total:0;
    return Math.max(0,total-lastTotal);
  }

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
      '<div class="clock-face-readout" id="swReadout">'+fmtSw(currentSwTotal())+'</div>'+
      '<div class="clock-current-lap" id="swCurrentLap">'+(swLaps.length||swRunning?"Lap "+(swLaps.length+1)+" · "+fmtSw(currentLapElapsed()):"Ready to record laps")+'</div>'+
      '<div class="clock-action-row">'+
      '<button type="button" class="clock-btn-sec" id="swLapBtn">'+(swRunning?"Lap":"Reset")+'</button>'+
      '<button type="button" class="clock-btn-pri '+(swRunning?"stop":"")+'" id="swToggleBtn">'+(swRunning?"Stop":"Start")+'</button></div>'+
      '<div class="clock-laps-summary hidden" id="swSummary"></div>'+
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
      const el=content.querySelector("#swLaps");
      const summaryEl=content.querySelector("#swSummary");
      if(!el)return;
      if(!swLaps.length){
        if(summaryEl)summaryEl.classList.add("hidden");
        el.innerHTML='<p class="empty-state">No laps recorded yet. Tap Start, then Lap to track splits.</p>';
        return;
      }
      const splits=swLaps.map(l=>l.split);
      const best=Math.min(...splits);
      const worst=Math.max(...splits);
      const avg=splits.reduce((a,b)=>a+b,0)/splits.length;
      const hasRange=swLaps.length>1&&best!==worst;
      const bestIdx=hasRange?swLaps.findIndex(l=>l.split===best):-1;
      const worstIdx=hasRange?swLaps.findIndex(l=>l.split===worst):-1;

      if(summaryEl){
        summaryEl.classList.remove("hidden");
        summaryEl.innerHTML=
          '<span>'+swLaps.length+' lap'+(swLaps.length===1?"":"s")+' · Avg <b>'+fmtSw(avg)+'</b></span>'+
          '<button type="button" class="clock-copy-laps" id="swCopyLapsBtn">Copy</button>';
        summaryEl.querySelector("#swCopyLapsBtn").onclick=()=>{
          const lines=[...swLaps].reverse().map(l=>{
            const tag=hasRange&&l.split===best&&swLaps[bestIdx]?.lap===l.lap?" [Best]":hasRange&&l.split===worst&&swLaps[worstIdx]?.lap===l.lap?" [Worst]":"";
            return "Lap "+l.lap+": "+fmtSw(l.split)+" (Total "+fmtSw(l.total)+")"+tag;
          });
          const text=lines.join("\n");
          if(navigator.clipboard?.writeText)navigator.clipboard.writeText(text).then(()=>simulatorToast?.("Laps copied")).catch(()=>simulatorToast?.("Copy unavailable"));
          else simulatorToast?.("Copy unavailable");
        };
      }

      el.innerHTML=
        '<div class="clock-lap-head"><span>LAP</span><span>SPLIT</span><span>TOTAL</span></div>'+
        swLaps.map((item,i)=>{
          const isBest=i===bestIdx;
          const isWorst=i===worstIdx;
          const cls=isBest?"fastest":isWorst?"slowest":"";
          const badge=isBest?'<em class="lap-badge best">Best</em>':isWorst?'<em class="lap-badge worst">Worst</em>':"";
          return '<div class="clock-lap-row '+cls+'">'+
            '<span class="lap-num">Lap '+item.lap+badge+'</span>'+
            '<b class="lap-split">'+fmtSw(item.split)+'</b>'+
            '<small class="lap-total">'+fmtSw(item.total)+'</small>'+
            '</div>';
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
    const updateLapReadout=()=>{
      const ro=content.querySelector("#swReadout");
      const cl=content.querySelector("#swCurrentLap");
      if(ro)ro.textContent=fmtSw(currentSwTotal());
      if(cl)cl.textContent=(swLaps.length||swRunning)?"Lap "+(swLaps.length+1)+" · "+fmtSw(currentLapElapsed()):"Ready to record laps";
    };
    swToggle.onclick=()=>{
      if(swRunning){swElapsed+=Date.now()-swStart;swRunning=false;saveSwState();}
      else{swStart=Date.now();swRunning=true;}
      swToggle.textContent=swRunning?"Stop":"Start";swToggle.classList.toggle("stop",swRunning);
      swLap.textContent=swRunning?"Lap":"Reset";
      updateLapReadout();
    };
    swLap.onclick=()=>{
      if(swRunning){
        const total=currentSwTotal();
        const prevTotal=swLaps.length?swLaps[0].total:0;
        const split=Math.max(0,total-prevTotal);
        swElapsed=total;swStart=Date.now();
        swLaps.unshift({lap:swLaps.length+1,split,total,recordedAt:Date.now()});
        saveSwState();
        paintLaps();
        updateLapReadout();
      }else{
        swElapsed=0;swLaps=[];saveSwState();
        paintLaps();
        updateLapReadout();
      }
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
        updateLapReadout();
      }
      if(activeTab==="timer")paintTimer();
    },80);
  }

  window.isiplayClockTimer={
    start(seconds){
      const s=Math.max(1,Math.min(5999,Math.round(Number(seconds)||60)));
      tmTotal=s;
      activeTab="timer";
      startTimer(s);
      if(currentApp==="clock")renderClockApp();
    },
    pause(){pauseTimer();if(currentApp==="clock")renderClockApp();},
    cancel(){resetTimer();if(currentApp==="clock")renderClockApp();},
    openTimer(){activeTab="timer";if(typeof openApp==="function")openApp("clock");else renderClockApp();}
  };
  window.renderClockApp=renderClockApp;
  const prevOpen=window.openApp;
  if(typeof prevOpen==="function"){
    window.openApp=function(name){
      prevOpen(name);
      if(name==="clock")renderClockApp();
    };
  }
})();
