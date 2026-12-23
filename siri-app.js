/* Smart local Siri command engine controlling Timer, Music, Notes, Calendar, Weather, Calls, Messages, and System settings. */
(()=>{
  "use strict";
  const HIST_KEY="siri-history";
  const QUICK=[
    "Set a timer for 2 minutes",
    "Play music",
    "Weather",
    "Next event",
    "Dark mode on",
    "Note Buy groceries",
    "Call Maya"
  ];

  function esc(v){return typeof escapeHTML==="function"?escapeHTML(v):String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
  function loadHistory(){try{const h=JSON.parse(storage.get(HIST_KEY,"[]"));return Array.isArray(h)?h:[];}catch{return [];}}
  function saveHistory(list){storage.set(HIST_KEY,JSON.stringify(list.slice(-30)));}
  function todayKey(){const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");}
  function tomorrowKey(){const d=new Date();d.setDate(d.getDate()+1);return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");}

  function formatDuration(sec){
    const m=Math.floor(sec/60),s=sec%60;
    if(m&&s)return m+"m "+s+"s";
    if(m)return m+" minute"+(m===1?"":"s");
    return s+" second"+(s===1?"":"s");
  }

  function runCommand(raw){
    const text=String(raw||"").trim();
    const low=text.toLowerCase();

    // 1. Timer controls
    if(/^(cancel|stop|clear)\s+(the\s+)?timer/.test(low)){
      if(window.isiplayClockTimer){window.isiplayClockTimer.cancel();return {reply:"Timer cancelled.",action:{label:"Open Clock",app:"clock"}};}
    }
    if(/^pause\s+(the\s+)?timer/.test(low)){
      if(window.isiplayClockTimer){window.isiplayClockTimer.pause();return {reply:"Timer paused.",action:{label:"Open Clock",app:"clock"}};}
    }
    const timerMatch=low.match(/timer\s+(?:for\s+)?(\d+)\s*(h|hr|hrs|hour|hours|m|min|mins|minute|minutes|s|sec|secs|second|seconds)?/i)||
                     low.match(/(?:set|start)\s+(?:a\s+)?(\d+)\s*(m|min|mins|minute|minutes|s|sec|secs|second|seconds)\s+timer/i);
    if(timerMatch){
      const n=Math.max(1,Number(timerMatch[1])||1);
      const u=(timerMatch[2]||"m").toLowerCase();
      const secs=u.startsWith("h")?n*3600:u.startsWith("s")?n:n*60;
      if(window.isiplayClockTimer){
        window.isiplayClockTimer.start(secs);
        return {reply:"Started a "+formatDuration(secs)+" timer. You can track it in the Dynamic Island.",action:{label:"View Timer",app:"clock",fn:()=>window.isiplayClockTimer?.openTimer?.()}};
      }
    }

    // 2. Music controls
    if(window.isiplayMusic){
      if(/\b(pause|stop)\s+(music|song|track|audio|playback)\b/.test(low)||low==="pause"){
        window.isiplayMusic.pause();
        return {reply:"Music paused.",action:{label:"Open Music",app:"music"}};
      }
      if(/\b(play|resume)\s*(music|song|track|audio)?\b/.test(low)&&!/game/.test(low)){
        window.isiplayMusic.play();
        const st=window.isiplayMusic.getState();
        return {reply:"Now playing "+st.track.title+" by "+st.track.artist+".",action:{label:"Open Music",app:"music"}};
      }
      if(/\b(next|skip)\s*(song|track)?\b/.test(low)){
        window.isiplayMusic.next();
        const st=window.isiplayMusic.getState();
        return {reply:"Skipped to "+st.track.title+".",action:{label:"Open Music",app:"music"}};
      }
      if(/\b(previous|prev|back)\s*(song|track)\b/.test(low)){
        window.isiplayMusic.prev();
        return {reply:"Playing previous track.",action:{label:"Open Music",app:"music"}};
      }
      const volMatch=low.match(/volume\s+(?:to\s+)?(\d{1,3})/);
      if(volMatch){
        const v=Math.max(0,Math.min(100,Number(volMatch[1])));
        window.isiplayMusic.setVolume(v);
        return {reply:"Volume set to "+v+"%."};
      }
      if(/\bmute\b/.test(low)){window.isiplayMusic.toggleMute();return {reply:"Toggled audio mute."};}
    }

    // 3. Notes creation
    const noteMatch=text.match(/^(?:create|add|new|take|save)?\s*(?:a\s+)?note(?:\s*[:\-]|\s+that|\s+to)?\s+(.+)$/i);
    if(noteMatch){
      const body=noteMatch[1].trim();
      let notes=[];
      try{notes=JSON.parse(storage.get("notes-v2","[]"));if(!Array.isArray(notes))notes=[];}catch{}
      const title=body.split(/[.\n]/)[0].slice(0,40);
      notes.unshift({id:"note-"+Date.now().toString(36),title,body,tag:"Personal",color:"amber",pinned:false,updatedAt:Date.now()});
      storage.set("notes-v2",JSON.stringify(notes));
      return {reply:'Saved note: "'+title+'".',action:{label:"Open Notes",app:"notes"}};
    }

    // 4. Calendar next event / add event
    if(/\b(next event|upcoming event|my schedule|what'?s on my calendar|agenda)\b/.test(low)){
      const ev=window.isiplayNextCalendarEvent?.();
      if(!ev)return {reply:"Your calendar looks clear — no upcoming events.",action:{label:"Open Calendar",app:"calendar"}};
      const dayLbl=window.isiplayFormatCalDay?window.isiplayFormatCalDay(ev.date):ev.date;
      return {reply:"Next up: "+ev.title+" ("+dayLbl+(ev.time?" at "+ev.time:"")+").",action:{label:"Open Calendar",app:"calendar"}};
    }
    const evMatch=text.match(/^(?:add|create|schedule)\s+(?:an?\s+)?event\s+(.+)$/i);
    if(evMatch){
      let title=evMatch[1].trim();
      let date=todayKey();
      if(/\btomorrow\b/i.test(title)){date=tomorrowKey();title=title.replace(/\btomorrow\b/i,"").trim();}
      else if(/\btoday\b/i.test(title)){title=title.replace(/\btoday\b/i,"").trim();}
      const timeHit=title.match(/\b(\d{1,2}:\d{2})\b/);
      let time="";
      if(timeHit){time=timeHit[1].padStart(5,"0");title=title.replace(timeHit[0],"").replace(/\bat\s*$/i,"").trim();}
      const events=typeof readSavedList==="function"?readSavedList("calendar-events"):[];
      events.push({id:"ev-"+Date.now().toString(36),title:title||"New Event",date,time,color:"blue",notes:"Added by Siri"});
      storage.set("calendar-events",JSON.stringify(events));
      window.isiplaySyncWidgets?.();
      return {reply:'Scheduled "'+(title||"New Event")+'" for '+(date===tomorrowKey()?"tomorrow":"today")+(time?" at "+time:"")+".",action:{label:"Open Calendar",app:"calendar"}};
    }

    // 5. Weather lookup
    if(/\b(weather|forecast|temperature)\b/.test(low)){
      const unit=storage.get("weather-unit","C")==="F"?"F":"C";
      const cityId=storage.get("weather-city-id","baku");
      let cityName=cityId.charAt(0).toUpperCase()+cityId.slice(1);
      try{
        const saved=JSON.parse(storage.get("weather-cities-v2","[]"));
        const match=Array.isArray(saved)&&saved.find(c=>low.includes(c.name.toLowerCase()));
        if(match){cityName=match.name;storage.set("weather-city-id",match.id);window.isiplaySyncWidgets?.();}
        else{const cur=Array.isArray(saved)&&saved.find(c=>c.id===cityId);if(cur)cityName=cur.name;}
      }catch{}
      let tempStr="18°"+unit;
      try{
        const cache=JSON.parse(storage.get("weather-cache-"+storage.get("weather-city-id","baku"),""));
        if(cache?.current){
          const val=Math.round(unit==="F"?(cache.current.temp*9/5)+32:cache.current.temp);
          tempStr=val+"°"+unit;
        }
      }catch{}
      return {reply:"It’s currently "+tempStr+" in "+cityName+".",action:{label:"Open Weather",app:"weather"}};
    }

    // 6. Calls
    const callMatch=text.match(/^call\s+(.+)$/i);
    if(callMatch){
      const who=callMatch[1].trim();
      let matchName=who,matchPhone=who;
      try{
        const contacts=JSON.parse(storage.get("phone-contacts-v2","[]"));
        const hit=Array.isArray(contacts)&&contacts.find(c=>c.name.toLowerCase().includes(who.toLowerCase()));
        if(hit){matchName=hit.name;matchPhone=hit.phone;}
      }catch{}
      let log=[];try{log=JSON.parse(storage.get("call-log","[]"));}catch{}
      log.unshift({id:"call-"+Date.now().toString(36),name:matchName,phone:matchPhone,dir:"outgoing",time:Date.now()});
      storage.set("call-log",JSON.stringify(log.slice(0,40)));
      if(typeof islandCallNumber!=="undefined")islandCallNumber=matchName;
      if(typeof startIslandCall==="function")startIslandCall();
      return {reply:"Calling "+matchName+"…",action:{label:"Open Phone",app:"phone"}};
    }

    // 7. Messages
    const msgMatch=text.match(/^(?:message|text)\s+([a-z0-9]+)\s+(.+)$/i);
    if(msgMatch){
      const target=msgMatch[1].trim(),body=msgMatch[2].trim();
      try{
        const threads=JSON.parse(storage.get("messages-v2","[]"));
        if(Array.isArray(threads)){
          let th=threads.find(t=>t.name.toLowerCase().includes(target.toLowerCase()));
          if(!th){th={id:"t-"+Date.now().toString(36),name:target,initials:target[0].toUpperCase(),color:"linear-gradient(145deg,#4f8cff,#2456c4)",unread:false,messages:[]};threads.unshift(th);}
          th.messages.push({from:"me",text:body,time:Date.now()});
          storage.set("messages-v2",JSON.stringify(threads));
          if(typeof addSimulatorNotification==="function")addSimulatorNotification("Messages","To "+th.name+": "+body);
          return {reply:'Sent to '+th.name+': "'+body+'".',action:{label:"Open Messages",app:"messages"}};
        }
      }catch{}
    }

    // 8. System controls
    if(/\bdark\s*(mode|theme)\b/.test(low)||/\blight\s*(mode|theme)\b/.test(low)){
      const next=/\boff\b|\blight\b/.test(low)?"light":"dark";
      storage.set("theme",next);
      if(typeof applyAppTheme==="function")applyAppTheme();
      return {reply:"Switched appearance to "+next+" mode."};
    }
    if(/\bairplane\s*mode\b/.test(low)){
      const next=/\boff\b/.test(low)?"Off":"On";
      storage.set("airplane",next);
      if(typeof syncControlCenter==="function")syncControlCenter();
      return {reply:"Airplane Mode turned "+next.toLowerCase()+"."};
    }
    const wallHit=low.match(/\b(aurora|midnight|sunset|mint)\b/);
    if(/wallpaper|background/.test(low)&&wallHit){
      if(typeof applyWallpaper==="function")applyWallpaper(wallHit[1]);
      return {reply:"Changed wallpaper to "+wallHit[1].charAt(0).toUpperCase()+wallHit[1].slice(1)+"."};
    }
    if(/\btime\b/.test(low)){
      return {reply:"It’s "+new Date().toLocaleTimeString([],{hour:"numeric",minute:"2-digit"})+"."};
    }
    if(/\bdate|today\b/.test(low)){
      return {reply:"Today is "+new Date().toLocaleDateString([],{weekday:"long",month:"long",day:"numeric",year:"numeric"})+"."};
    }
    if(/\bbattery\b/.test(low)){
      return {reply:"Demo battery is at "+storage.get("demo-battery","86")+"%."};
    }

    // 9. Open any app
    const openMatch=low.match(/^open\s+([a-z\s]+)$/);
    if(openMatch&&typeof appData!=="undefined"){
      const q=openMatch[1].trim();
      const hit=Object.entries(appData).find(([id,d])=>id===q||String(d.title||"").toLowerCase().includes(q));
      if(hit){
        if(typeof openApp==="function")openApp(hit[0]);
        return {reply:"Opening "+hit[1].title+"."};
      }
    }

    return {reply:'Try commands like "Set a timer for 2 minutes", "Play music", "Weather", "Note buy milk", "Next event", "Call Maya", or "Dark mode on".'};
  }

  let siriRaf=0;
  let siriTimers=[];
  let inputPulseTimer=null;
  function stopSiriFX(){
    if(siriRaf){cancelAnimationFrame(siriRaf);siriRaf=0;}
    if(inputPulseTimer){clearTimeout(inputPulseTimer);inputPulseTimer=null;}
    siriTimers.forEach(id=>clearTimeout(id));
    siriTimers=[];
  }

  function renderSiriApp(){
    stopSiriFX();
    const content=document.getElementById("appContent");
    if(!content)return;
    const reduceMotion=!!window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    let state="idle";
    let energy=0.22,targetEnergy=0.22;
    let phase=0;
    let busy=false;

    function setVisualState(next,labelText){
      state=next;
      const root=content.querySelector(".siri-app");
      const lbl=content.querySelector("#siriStateLabel");
      if(root)root.dataset.siriState=next;
      if(lbl)lbl.textContent=labelText||(next==="thinking"?"Thinking…":next==="speaking"?"Speaking…":next==="listening"?"Listening…":"Local command engine");
      targetEnergy=next==="speaking"?0.95:next==="thinking"?0.78:next==="listening"?0.52:0.2;
    }

    function startWaveLoop(canvas){
      if(!canvas)return;
      const ctx=canvas.getContext("2d");
      if(!ctx)return;
      const dpr=Math.min(window.devicePixelRatio||1,2);
      const W=canvas.clientWidth||260;
      const H=canvas.clientHeight||44;
      canvas.width=Math.max(1,Math.round(W*dpr));
      canvas.height=Math.max(1,Math.round(H*dpr));
      ctx.scale(dpr,dpr);

      const ribbons=[
        {color:"rgba(90, 210, 255, 0.85)",amp:1.0,freq:0.036,speed:0.095,shift:0},
        {color:"rgba(139, 124, 255, 0.8)",amp:0.78,freq:0.048,speed:0.125,shift:1.7},
        {color:"rgba(255, 93, 177, 0.72)",amp:0.62,freq:0.058,speed:0.15,shift:3.1}
      ];

      function drawFrame(){
        if(!canvas.isConnected||currentApp!=="assistant"){stopSiriFX();return;}
        energy+=(targetEnergy-energy)*0.08;
        phase+=state==="speaking"?1.45:state==="thinking"?1.15:state==="listening"?0.8:0.42;
        ctx.clearRect(0,0,W,H);

        const mid=H/2;
        ribbons.forEach((r,idx)=>{
          ctx.beginPath();
          const maxAmp=(H*0.38)*r.amp*energy;
          for(let x=0;x<=W;x+=2){
            const edge=Math.sin((x/W)*Math.PI);
            const y=mid+Math.sin(x*r.freq+phase*r.speed*8+r.shift)*maxAmp*edge*edge+
              Math.cos(x*(r.freq*0.6)-phase*r.speed*5+idx)*maxAmp*0.35*edge;
            if(x===0)ctx.moveTo(x,y);
            else ctx.lineTo(x,y);
          }
          ctx.strokeStyle=r.color;
          ctx.lineWidth=state==="speaking"?2.6:2.0;
          ctx.lineCap="round";
          ctx.shadowColor=r.color;
          ctx.shadowBlur=state==="idle"?6:12;
          ctx.stroke();
        });
        ctx.shadowBlur=0;

        if(!reduceMotion)siriRaf=requestAnimationFrame(drawFrame);
      }

      drawFrame();
    }

    function appendMsgBubble(role,text,actionApp,actionLabel,extraClass){
      const chat=content.querySelector("#siriChat");
      if(!chat)return null;
      const empty=chat.querySelector(".empty-state");
      if(empty)empty.remove();
      const el=document.createElement("div");
      el.className="siri-msg "+role+(extraClass?" "+extraClass:"");
      if(role==="user"){
        el.textContent=text;
      }else{
        const span=document.createElement("span");
        span.className="siri-text";
        span.textContent=text;
        el.appendChild(span);
        if(actionApp){
          const btn=document.createElement("button");
          btn.type="button";
          btn.className="siri-act";
          btn.dataset.siriOpen=actionApp;
          btn.textContent=(actionLabel||"Open")+" ›";
          btn.addEventListener("click",()=>{if(typeof openApp==="function")openApp(actionApp);});
          el.appendChild(btn);
        }
      }
      chat.appendChild(el);
      chat.scrollTop=chat.scrollHeight;
      return el;
    }

    function updateClearButton(){
      const top=content.querySelector(".siri-top");
      if(!top)return;
      const has=loadHistory().length>0;
      let btn=top.querySelector("[data-siri-clear]");
      if(has&&!btn){
        btn=document.createElement("button");
        btn.type="button";btn.className="siri-clear";btn.dataset.siriClear="1";btn.textContent="Clear";
        btn.onclick=()=>{
          stopSiriFX();busy=false;
          storage.set(HIST_KEY,"[]");
          drawAll();
        };
        top.appendChild(btn);
      }else if(!has&&btn){
        btn.remove();
      }
    }

    function drawAll(){
      stopSiriFX();
      const hist=loadHistory();
      content.innerHTML=
        '<div class="siri-app" data-siri-state="idle">'+
        '<div class="siri-top">'+
        '<div class="siri-orb-wrap"><span class="siri-halo h1"></span><span class="siri-halo h2"></span><div class="siri-orb" aria-hidden="true">✦</div></div>'+
        '<div class="siri-title-meta"><h2>Siri</h2><small id="siriStateLabel">Local command engine</small></div>'+
        (hist.length?'<button type="button" class="siri-clear" data-siri-clear>Clear</button>':"")+
        '</div>'+
        '<div class="siri-wave-wrap" aria-hidden="true"><canvas id="siriWaveCanvas" class="siri-wave-canvas"></canvas></div>'+
        '<div class="siri-chips">'+QUICK.map(q=>'<button type="button" data-siri-chip="'+esc(q)+'">'+esc(q)+'</button>').join("")+'</div>'+
        '<div class="siri-chat" id="siriChat">'+
        (hist.length
          ?hist.map(m=>'<div class="siri-msg '+(m.role==="user"?"user":"bot")+'"><span class="siri-text">'+esc(m.text)+'</span>'+(m.actionApp?'<button type="button" class="siri-act" data-siri-open="'+esc(m.actionApp)+'">'+esc(m.actionLabel||"Open")+' ›</button>':"")+'</div>').join("")
          :'<p class="empty-state">Ask Siri to set timers, control Music, add Notes or Events, check Weather, or place demo calls.</p>')+
        '</div>'+
        '<form class="siri-form" data-siri-form><input name="q" maxlength="180" placeholder="Ask Siri anything…" autocomplete="off" required><button type="submit" aria-label="Send">↑</button></form>'+
        '</div>';

      const chat=content.querySelector("#siriChat");
      if(chat)chat.scrollTop=chat.scrollHeight;
      startWaveLoop(content.querySelector("#siriWaveCanvas"));
      setVisualState("idle");

      const submit=prompt=>{
        if(busy)return;
        const clean=String(prompt||"").trim();
        if(!clean)return;
        const form=content.querySelector("[data-siri-form]");
        if(form)form.elements.q.value="";
        busy=true;

        // 1. Immediately display user message with slide-in animation
        appendMsgBubble("user",clean,"","","siri-enter-user");
        const list=loadHistory();
        list.push({role:"user",text:clean});
        saveHistory(list);
        updateClearButton();

        // 2. Show pulsing thinking state & animated wave
        setVisualState("thinking","Thinking…");
        const thinkEl=document.createElement("div");
        thinkEl.className="siri-msg bot siri-thinking-bubble siri-enter-bot";
        thinkEl.innerHTML='<span class="siri-dots"><i></i><i></i><i></i></span>';
        chat?.appendChild(thinkEl);
        if(chat)chat.scrollTop=chat.scrollHeight;

        const thinkDelay=reduceMotion?20:420;
        const t1=setTimeout(()=>{
          if(!content.isConnected||currentApp!=="assistant"){busy=false;return;}
          const res=runCommand(clean);
          thinkEl.remove();

          const updated=loadHistory();
          updated.push({role:"bot",text:res.reply,actionApp:res.action?.app||"",actionLabel:res.action?.label||""});
          saveHistory(updated);

          if(reduceMotion){
            appendMsgBubble("bot",res.reply,res.action?.app||"",res.action?.label||"","siri-enter-bot");
            setVisualState("idle");busy=false;return;
          }

          // 3. Stream reply smoothly with lively speaking waves
          setVisualState("speaking","Responding…");
          const bubble=document.createElement("div");
          bubble.className="siri-msg bot siri-enter-bot siri-streaming";
          const span=document.createElement("span");
          span.className="siri-text";
          bubble.appendChild(span);
          chat?.appendChild(bubble);

          const full=res.reply;
          let idx=0;
          const step=()=>{
            if(!bubble.isConnected||currentApp!=="assistant"){busy=false;return;}
            idx=Math.min(full.length,idx+2);
            span.textContent=full.slice(0,idx);
            if(chat)chat.scrollTop=chat.scrollHeight;
            if(idx<full.length){
              const tid=setTimeout(step,18);
              siriTimers.push(tid);
            }else{
              bubble.classList.remove("siri-streaming");
              if(res.action?.app){
                const btn=document.createElement("button");
                btn.type="button";
                btn.className="siri-act siri-act-pop";
                btn.dataset.siriOpen=res.action.app;
                btn.textContent=(res.action.label||"Open")+" ›";
                btn.addEventListener("click",()=>{
                  if(typeof res.action.fn==="function")res.action.fn();
                  else if(typeof openApp==="function")openApp(res.action.app);
                });
                bubble.appendChild(btn);
                if(chat)chat.scrollTop=chat.scrollHeight;
              }
              const doneTid=setTimeout(()=>{setVisualState("idle");busy=false;},280);
              siriTimers.push(doneTid);
            }
          };
          step();
        },thinkDelay);
        siriTimers.push(t1);
      };

      const form=content.querySelector("[data-siri-form]");
      form.onsubmit=e=>{e.preventDefault();submit(e.currentTarget.elements.q.value);};
      form.elements.q.addEventListener("input",()=>{
        if(busy)return;
        setVisualState("listening","Listening…");
        clearTimeout(inputPulseTimer);
        inputPulseTimer=setTimeout(()=>{if(!busy)setVisualState("idle");},900);
      });
      content.querySelectorAll("[data-siri-chip]").forEach(b=>b.onclick=()=>submit(b.dataset.siriChip));
      content.querySelectorAll("[data-siri-open]").forEach(b=>b.onclick=()=>{if(typeof openApp==="function")openApp(b.dataset.siriOpen);});
      content.querySelector("[data-siri-clear]")?.addEventListener("click",()=>{stopSiriFX();busy=false;storage.set(HIST_KEY,"[]");drawAll();});
    }

    drawAll();
  }

  window.stopSiriFX=stopSiriFX;
  window.renderSiriApp=renderSiriApp;
  const prevOpen=window.openApp;
  if(typeof prevOpen==="function"){
    window.openApp=function(name){
      stopSiriFX();
      prevOpen(name);
      if(name==="assistant")renderSiriApp();
    };
  }
})();
