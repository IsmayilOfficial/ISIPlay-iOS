const $=id=>document.getElementById(id);
const lock=$("lockScreen"),home=$("homeScreen"),app=$("appView"),cc=$("controlCenter");
let currentApp=null,locked=true;
const appData={
 settings:{title:"Settings",html:`<h2>Settings</h2><div class="settings-row">✈ Airplane Mode <span>○</span></div><div class="settings-row">◉ Wi-Fi <span>Connected ›</span></div><div class="settings-row">◉ Bluetooth <span>On ›</span></div><div class="settings-row">▣ General <span>›</span></div><div class="settings-row">☼ Display & Brightness <span>›</span></div><div class="settings-row">♿ Accessibility <span>›</span></div><div class="settings-row">🔒 Privacy & Security <span>›</span></div><p>Virtual device · ISIPlay Simulator</p>`},
 messages:{title:"Messages",html:`<h2>Messages</h2><p>No conversations yet.</p><div class="message-bubble">Welcome to your virtual iPhone! 👋</div><div class="settings-row">＋ New Message <span>›</span></div>`},
 photos:{title:"Photos",html:`<h2>Library</h2><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px"><div style="height:110px;border-radius:9px;background:linear-gradient(135deg,#f7bb9c,#9a8cc9)"></div><div style="height:110px;border-radius:9px;background:linear-gradient(135deg,#8cc6e5,#4d668c)"></div><div style="height:110px;border-radius:9px;background:linear-gradient(135deg,#e6d28e,#e18a8c)"></div><div style="height:110px;border-radius:9px;background:linear-gradient(135deg,#a2d6a8,#548b8c)"></div></div><p>Sample simulator photos</p>`},
 camera:{title:"Camera",html:`<div class="camera-preview">◉</div><p style="text-align:center">Camera preview is simulated</p><div style="text-align:center;font-size:28px">◎</div>`},
 safari:{title:"Safari",html:`<div class="browser-bar">⌕  Search or enter website name</div><h2>Favorites</h2><div class="settings-row">🌐 Apple <span>›</span></div><div class="settings-row">🔎 Search <span>›</span></div><p>This is a visual browser mockup. External websites are not loaded inside the simulator yet.</p>`},
 notes:{title:"Notes",html:`<h2>Notes</h2><div class="note-paper" contenteditable="true">Welcome to ISIPlay iOS!<br><br>This is a sample note. Tap here to edit the text.</div>`},
 phone:{title:"Phone",html:`<h2>Favorites</h2><p>No favorites</p><div class="settings-row">Keypad <span>●</span></div><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px;text-align:center;padding:22px;font-size:22px">${["1","2","3","4","5","6","7","8","9","*","0","#"].map(n=>`<button class="dial" style="border:0;border-radius:50%;height:43px;background:#e5e6ec;color:#222">${n}</button>`).join("")}</div>`},
 calendar:{title:"Calendar",html:`<h2>Tuesday, December 16</h2><div class="settings-row">Today <span>›</span></div><p>No events scheduled.</p>`},
 weather:{title:"Weather",html:`<div style="text-align:center;padding:40px 0"><div style="font-size:54px">☀</div><div style="font-size:48px">18°</div><h2 style="margin:0">Baku</h2><p>Sunny · Sample weather</p></div>`},
 clock:{title:"Clock",html:`<h2>World Clock</h2><div class="settings-row">Baku <span id="liveClock">09:41</span></div><p>Alarm · Stopwatch · Timer</p>`},
 music:{title:"Music",html:`<div style="text-align:center;padding:55px 0"><div style="font-size:65px">♫</div><h2>Music</h2><p>Nothing playing</p><button class="settings-row" style="border:0;width:100%;justify-content:center">▶ Play sample</button></div>`},
  games:{title:"ISIPlay Games",html:`<div class="game-hub"><div class="game-hero"><span class="game-kicker">ISIPLAY ORIGINALS</span><h2>Neon Coast</h2><p>Explore a sun-soaked city, take jobs, race rivals and escape the heat. An original arcade driving game.</p><div class="game-stats"><span>🏙️ Open city</span><span>🚘 4 game modes</span><span>💾 Saved best scores</span></div></div><div class="game-mode-grid"><button data-game-mode="free"><b>🌴 Free Roam</b><small>Explore the city and collect cash.</small></button><button data-game-mode="taxi"><b>🚕 Taxi Rush</b><small>Pick up passengers and reach the drop-off.</small></button><button data-game-mode="race"><b>🏁 Street Race</b><small>Drive through all checkpoints before time runs out.</small></button><button data-game-mode="chase"><b>🚨 Police Chase</b><small>Stay moving and survive the pursuit.</small></button></div><div class="game-start-row"><span>Best score <b id="gameBestScore">0</b></span><button id="gameStart">Start driving →</button></div><div id="gameStage" class="game-stage hidden"><div class="game-hud"><span id="gameModeLabel">FREE ROAM</span><span id="gameScore">Cash $0</span><span id="gameTimer">00:00</span></div><canvas id="neonCityCanvas" width="720" height="520" aria-label="Top-down driving game"></canvas><div class="game-controls"><button data-drive="left">◀</button><button data-drive="up">▲</button><button data-drive="down">▼</button><button data-drive="right">▶</button><button id="gamePause">Ⅱ</button></div><p class="game-help">Keyboard: WASD or arrow keys · On mobile, use the controls. Tap pause to stop.</p><div class="game-result hidden" id="gameResult"><h3 id="gameResultTitle">Mission complete!</h3><p id="gameResultText"></p><button id="gameAgain">Drive again</button></div></div><p class="game-disclaimer">Original fictional game. Not affiliated with or a copy of Grand Theft Auto; no GTA assets, maps or music are used.</p></div>`},
  calculator:{title:"Calculator",html:`<div class="calc-app"><div class="calc-display-wrap"><div class="calc-expr" id="calcExpr"></div><div class="calc-display" id="calcDisplay">0</div></div><div class="calc-tabs"><button type="button" class="active" data-calc-tab="calc">Standard</button><button type="button" data-calc-tab="conv">Converter</button><button type="button" data-calc-tab="history">History</button></div><div class="calc-panel" data-calc-view="calc"><div class="calc-grid"><button type="button" data-c="AC" class="fn">AC</button><button type="button" data-c="BS" class="fn" aria-label="Backspace">⌫</button><button type="button" data-c="%" class="fn">%</button><button type="button" data-c="/" class="op">÷</button><button type="button" data-c="7">7</button><button type="button" data-c="8">8</button><button type="button" data-c="9">9</button><button type="button" data-c="*" class="op">×</button><button type="button" data-c="4">4</button><button type="button" data-c="5">5</button><button type="button" data-c="6">6</button><button type="button" data-c="-" class="op">−</button><button type="button" data-c="1">1</button><button type="button" data-c="2">2</button><button type="button" data-c="3">3</button><button type="button" data-c="+" class="op">+</button><button type="button" data-c="+/-" class="fn">±</button><button type="button" data-c="0">0</button><button type="button" data-c=".">.</button><button type="button" data-c="=" class="op">=</button></div><p class="calc-kb-hint">Keyboard shortcuts supported</p></div><div class="calc-panel hidden" data-calc-view="conv"><div class="conv-card"><label class="conv-label">Category<select data-conv-cat><option value="length">Length</option><option value="weight">Weight</option><option value="temp">Temperature</option><option value="speed">Speed</option><option value="data">Data Size</option></select></label><div class="conv-row"><input type="number" data-conv-input value="1" step="any" aria-label="Value to convert"><select data-conv-from aria-label="From unit"></select></div><button type="button" class="conv-swap" data-conv-swap aria-label="Swap units">⇄ Swap units</button><div class="conv-row conv-result-row"><div class="conv-result-value" data-conv-result>3.2808</div><select data-conv-to aria-label="To unit"></select></div><button type="button" class="conv-copy" data-conv-copy>Copy result</button></div></div><div class="calc-panel hidden" data-calc-view="history"><div class="calc-history-head"><span>Recent calculations</span><button type="button" data-calc-clear-history>Clear</button></div><div class="calc-history-list" id="calcHistoryList"></div></div></div>`},
  voicememos:{title:"Voice Memos",html:`<h2>Voice Memos</h2><div class="memo-recorder"><div class="memo-status-row"><span class="memo-rec-dot" id="memoRecDot"></span><span id="memoStatusLabel">Ready to record</span><span class="memo-timer" id="memoTimer">00:00</span></div><canvas class="memo-waveform" id="memoWaveform" width="260" height="64" aria-label="Audio waveform"></canvas><div class="memo-controls"><button type="button" class="memo-record" id="memoRecordBtn">● Record</button><button type="button" class="memo-stop hidden" id="memoStopBtn">■ Stop &amp; Save</button></div><p class="memo-source-note" id="memoSourceNote">Uses your microphone when permitted, with a simulated fallback.</p></div><h3 class="settings-heading">All Recordings</h3><div class="memo-list" id="memoList"></div>`}
};
function showHome(){stopNeonGame();stopActiveVoiceMemo();window.stopActiveCamera?.();detachCalcKeys();locked=false;lock.classList.add("hidden");home.classList.remove("hidden");app.classList.add("hidden");cc.classList.add("hidden");$("notificationCenter")?.classList.add("hidden");currentApp=null;$("screenState").textContent="Home";}
function showLock(){stopNeonGame();stopActiveVoiceMemo();window.stopActiveCamera?.();detachCalcKeys();locked=true;lock.classList.remove("hidden");home.classList.add("hidden");app.classList.add("hidden");cc.classList.add("hidden");currentApp=null;$("screenState").textContent="Locked";window.isiplayRefreshLock?.();}
function openApp(name){const data=appData[name];if(!data)return;stopNeonGame();stopActiveVoiceMemo();window.stopActiveCamera?.();detachCalcKeys();showHome();home.classList.add("hidden");app.classList.remove("hidden");$("appTitle").textContent=data.title;$("appContent").innerHTML=data.html;currentApp=name;$("screenState").textContent=data.title;if(name==="games")initNeonGames();if(name==="calculator")initCalculator();if(name==="voicememos")initVoiceMemos();}

/* ISIPlay original arcade driving collection */
let neonGame=null;
function stopNeonGame(){if(neonGame?.raf)cancelAnimationFrame(neonGame.raf);if(neonGame){window.removeEventListener("keydown",neonGame.keydown);window.removeEventListener("keyup",neonGame.keyup);neonGame=null}}
function initNeonGames(){
 const root=$("appContent");if(!root)return;
 let mode="free";const modes={free:"FREE ROAM",taxi:"TAXI RUSH",race:"STREET RACE",chase:"POLICE CHASE"};
 const bestKey="isiplay-neoncoast-best";$("gameBestScore").textContent=localStorage.getItem(bestKey)||"0";
 root.querySelectorAll("[data-game-mode]").forEach(b=>b.onclick=()=>{mode=b.dataset.gameMode;root.querySelectorAll("[data-game-mode]").forEach(x=>x.classList.toggle("selected",x===b));$("gameModeLabel").textContent=modes[mode]});
 root.querySelector("[data-game-mode=free]").classList.add("selected");
 $("gameStart").onclick=()=>startNeonGame(mode);
 $("gameAgain").onclick=()=>startNeonGame(mode);
}
function startNeonGame(mode){
 stopNeonGame();const root=$("appContent"),stage=$("gameStage"),canvas=$("neonCityCanvas"),ctx=canvas.getContext("2d");
 stage.classList.remove("hidden");$("gameResult").classList.add("hidden");$("gamePause").textContent="Ⅱ";
 const g={raf:0,keys:{},x:360,y:360,angle:-Math.PI/2,speed:0,score:0,time:mode==="race"?75:mode==="taxi"?90:mode==="chase"?65:0,elapsed:0,last:0,paused:false,finished:false,mode,items:[],checkpoints:0,passenger:false,police:0};
 for(let n=0;n<18;n++)g.items.push({x:70+Math.random()*580,y:60+Math.random()*400,kind:mode==="taxi"?(n<7?"person":"cash"):mode==="race"?"checkpoint":mode==="chase"?"police":"cash",taken:false});
 if(mode==="race")g.items=g.items.slice(0,7);
 const keydown=e=>{const k=e.key.toLowerCase();if(["arrowup","arrowdown","arrowleft","arrowright"," "].includes(k))e.preventDefault();g.keys[k]=true};
 const keyup=e=>{g.keys[e.key.toLowerCase()]=false};
 window.addEventListener("keydown",keydown);window.addEventListener("keyup",keyup);g.keydown=keydown;g.keyup=keyup;neonGame=g;
 const controls=root.querySelectorAll("[data-drive]");controls.forEach(b=>{const k={up:"arrowup",down:"arrowdown",left:"arrowleft",right:"arrowright"}[b.dataset.drive];b.onpointerdown=e=>{e.preventDefault();g.keys[k]=true};["pointerup","pointerleave","pointercancel"].forEach(ev=>b.addEventListener(ev,()=>g.keys[k]=false))});
 $("gamePause").onclick=()=>{g.paused=!g.paused;$("gamePause").textContent=g.paused?"▶":"Ⅱ";if(!g.paused){g.last=0;g.raf=requestAnimationFrame(frame)}};
 function finish(title,message){if(g.finished)return;g.finished=true;g.paused=true;$("gameResultTitle").textContent=title;$("gameResultText").textContent=message;$("gameResult").classList.remove("hidden");const best=Number(localStorage.getItem(bestKey)||0);if(g.score>best){localStorage.setItem(bestKey,g.score);$("gameBestScore").textContent=g.score}}
 function draw(){
  const W=canvas.width,H=canvas.height,camX=Math.max(0,Math.min(360,g.x-W/2)),camY=Math.max(0,Math.min(240,g.y-H/2));
  ctx.fillStyle="#5c9871";ctx.fillRect(0,0,W,H);
  // water and coastline
  ctx.fillStyle="#257d9a";ctx.fillRect(0,455-camY,W,90);
  ctx.fillStyle="#d7c18a";ctx.fillRect(0,438-camY,W,17);
  // city blocks and road grid
  for(let bx=0;bx<1100;bx+=180)for(let by=0;by<760;by+=160){
   const x=bx-camX,y=by-camY;if(x>W||y>H||x+145<0||y+125<0)continue;
   ctx.fillStyle=["#d5a06c","#c77c69","#e0c58d","#9da9a1","#c1a0a0"][(Math.floor(bx/180)+Math.floor(by/160))%5];ctx.fillRect(x+12,y+12,132,112);
   ctx.fillStyle="#4b5960";ctx.fillRect(x+24,y+25,108,86);
   ctx.fillStyle="#a9b6a7";for(let wx=0;wx<4;wx++)for(let wy=0;wy<3;wy++)ctx.fillRect(x+31+wx*25,y+32+wy*24,10,9);
   ctx.fillStyle="#397c55";ctx.beginPath();ctx.arc(x+7,y+7,11,0,Math.PI*2);ctx.fill();
  }
  ctx.fillStyle="#343b43";for(let x=0;x<1100;x+=180)ctx.fillRect(x-camX-17,0,34,H);for(let y=0;y<760;y+=160)ctx.fillRect(0,y-camY-17,W,34);
  ctx.strokeStyle="#d5c78b";ctx.lineWidth=2;ctx.setLineDash([12,13]);for(let x=0;x<1100;x+=180){ctx.beginPath();ctx.moveTo(x-camX,0);ctx.lineTo(x-camX,H);ctx.stroke()}for(let y=0;y<760;y+=160){ctx.beginPath();ctx.moveTo(0,y-camY);ctx.lineTo(W,y-camY);ctx.stroke()}ctx.setLineDash([]);
  // mission objects
  g.items.forEach(it=>{if(it.taken)return;const x=it.x-camX,y=it.y-camY;ctx.beginPath();ctx.fillStyle=it.kind==="person"?"#ffda74":it.kind==="checkpoint"?"#5de6e0":it.kind==="police"?"#ff637c":"#f4d35e";ctx.arc(x,y,11,0,Math.PI*2);ctx.fill();ctx.fillStyle="#17202b";ctx.font="bold 12px sans-serif";ctx.textAlign="center";ctx.fillText(it.kind==="person"?"!":it.kind==="checkpoint"?"✓":it.kind==="police"?"!":"$",x,y+4)});
  // player's car
  ctx.save();ctx.translate(g.x-camX,g.y-camY);ctx.rotate(g.angle);ctx.fillStyle="#e94f8b";ctx.fillRect(-17,-10,34,20);ctx.fillStyle="#b9e5ec";ctx.fillRect(-7,-8,14,16);ctx.fillStyle="#fff2c7";ctx.fillRect(11,-7,5,5);ctx.fillRect(11,2,5,5);ctx.restore();
  if(mode==="chase"&&g.police>0){ctx.fillStyle="#ff5b6e";ctx.font="bold 15px sans-serif";ctx.fillText("🚨 POLICE ALERT "+Math.min(5,g.police),14,25)}
 }
 function frame(ts){if(g.finished||g.paused||!neonGame)return;const dt=Math.min(.035,(ts-(g.last||ts))/1000);g.last=ts;g.elapsed+=dt;
  const up=g.keys.arrowup||g.keys.w,down=g.keys.arrowdown||g.keys.s,left=g.keys.arrowleft||g.keys.a,right=g.keys.arrowright||g.keys.d;
  g.speed+=(up?.19:0)-(down?.16:0);g.speed*=.985;g.speed=Math.max(-2.6,Math.min(4.2,g.speed));
  if(Math.abs(g.speed)>.12)g.angle+=(left?-.055:0)+(right?.055:0);
  g.x=Math.max(22,Math.min(1078,g.x+Math.cos(g.angle)*g.speed*2.5));g.y=Math.max(22,Math.min(430,g.y+Math.sin(g.angle)*g.speed*2.5));
  g.items.forEach(it=>{if(!it.taken&&Math.hypot(g.x-it.x,g.y-it.y)<23){it.taken=true;if(it.kind==="cash"){g.score+=100}else if(it.kind==="person"){if(!g.passenger){g.passenger=true;g.score+=50}else{g.passenger=false;g.score+=250;g.checkpoints++}}else if(it.kind==="checkpoint"){g.score+=200;g.checkpoints++}else if(it.kind==="police"){g.score+=150;g.police=Math.max(0,g.police-1)}}});
  if(mode==="chase"&&Math.floor(g.elapsed/8)>g.police)g.police=Math.min(5,Math.floor(g.elapsed/8));
  if(mode==="taxi"&&g.checkpoints>=3)finish("Shift complete!","You delivered three passengers. Earned $"+g.score+".");
  if(mode==="race"&&g.checkpoints>=7)finish("Race won!","You cleared every checkpoint in "+Math.ceil(g.elapsed)+" seconds. Score: "+g.score+".");
  if(mode==="chase"&&g.elapsed>=g.time)finish("You got away!","You survived the pursuit and scored "+g.score+".");
  if(mode==="race"||mode==="taxi"){g.time-=dt;if(g.time<=0)finish("Time's up!","You scored "+g.score+". Try another run.")}else if(mode==="chase")g.time-=dt;
  if(mode==="free"&&g.items.every(x=>x.taken))finish("City explored!","You collected every cash pickup. Score: "+g.score+".");
  $("gameScore").textContent="Score "+g.score;$("gameTimer").textContent=mode==="free"?"FREE DRIVE":Math.max(0,Math.ceil(g.time))+"s";
  draw();g.raf=requestAnimationFrame(frame);
 }
 draw();g.raf=requestAnimationFrame(frame);
}

let calcKeyHandler=null;
function detachCalcKeys(){if(calcKeyHandler){window.removeEventListener("keydown",calcKeyHandler);calcKeyHandler=null;}}
function safeCompute(a,op,b){
 if(!Number.isFinite(a)||!Number.isFinite(b))return NaN;
 if(op==="+")return a+b;
 if(op==="-")return a-b;
 if(op==="*")return a*b;
 if(op==="/")return b===0?NaN:a/b;
 return b;
}
function formatCalcNumber(value){
 if(!Number.isFinite(value))return "Error";
 const rounded=Number(value.toPrecision(12));
 if(Math.abs(rounded)>=1e12||(Math.abs(rounded)>0&&Math.abs(rounded)<1e-8))return rounded.toExponential(4);
 return String(rounded);
}
function initCalculator(){
 detachCalcKeys();
 const root=$("appContent");if(!root)return;
 const display=root.querySelector("#calcDisplay"),exprEl=root.querySelector("#calcExpr"),historyList=root.querySelector("#calcHistoryList");
 let current="0",prev=null,op=null,resetNext=false,lastExpr="",activeTab="calc";
 const opLabel=s=>({"+":"+","-":"−","*":"×","/":"÷"})[s]||s;
 const readHistory=()=>readSavedList("calc-history");
 const saveHistory=items=>storage.set("calc-history",JSON.stringify(items.slice(0,25)));
 const renderHistory=()=>{
  const items=readHistory();
  historyList.innerHTML=items.length?items.map((item,i)=>'<button type="button" class="calc-history-row" data-use-history="'+i+'"><span>'+escapeHTML(item.expr)+'</span><b>'+escapeHTML(item.result)+'</b></button>').join(""):'<p class="empty-state">No calculations yet.</p>';
  historyList.querySelectorAll("[data-use-history]").forEach(btn=>btn.onclick=()=>{
   const item=readHistory()[Number(btn.dataset.useHistory)];if(!item)return;
   current=String(item.result);prev=null;op=null;resetNext=true;lastExpr="";updateScreen();
   root.querySelector('[data-calc-tab="calc"]')?.click();
  });
 };
 root.querySelector("[data-calc-clear-history]")?.addEventListener("click",()=>{saveHistory([]);renderHistory();simulatorToast("History cleared");});
 root.querySelectorAll("[data-calc-tab]").forEach(b=>b.onclick=()=>{
  activeTab=b.dataset.calcTab;
  root.querySelectorAll("[data-calc-tab]").forEach(x=>x.classList.toggle("active",x===b));
  root.querySelectorAll("[data-calc-view]").forEach(v=>v.classList.toggle("hidden",v.dataset.calcView!==activeTab));
  if(activeTab==="history")renderHistory();
 });
 function updateScreen(){
  display.textContent=current;
  exprEl.textContent=op&&prev!==null?(formatCalcNumber(prev)+" "+opLabel(op)):lastExpr;
 }
 function press(val){
  if(val==="AC"){current="0";prev=null;op=null;resetNext=false;lastExpr="";}
  else if(val==="BS"){
   if(current==="Error"||resetNext){current="0";resetNext=false;}
   else{current=current.length>1?current.slice(0,-1):"0";if(current==="-")current="0";}
  }
  else if(val==="+/-"){if(current!=="0"&&current!=="Error")current=formatCalcNumber(Number(current)*-1);}
  else if(val==="%"){if(current!=="Error")current=formatCalcNumber(Number(current)/100);}
  else if(["+","-","*","/"].includes(val)){
   const num=Number(current);
   if(current==="Error"||!Number.isFinite(num)){current="0";prev=null;op=null;}
   else if(prev!==null&&op&&!resetNext){
    const res=safeCompute(prev,op,num);
    if(!Number.isFinite(res)){current="Error";prev=null;op=null;lastExpr="Cannot divide by 0";resetNext=true;updateScreen();return;}
    prev=res;current=formatCalcNumber(res);op=val;lastExpr="";
   }else{prev=num;op=val;lastExpr="";}
   resetNext=true;
  }
  else if(val==="="){
   if(prev!==null&&op){
    const rhs=Number(current),exprText=formatCalcNumber(prev)+" "+opLabel(op)+" "+formatCalcNumber(rhs)+" =";
    const res=safeCompute(prev,op,rhs);
    if(!Number.isFinite(res)){current="Error";lastExpr=op==="/"&&rhs===0?"Cannot divide by 0":"Invalid operation";}
    else{
     current=formatCalcNumber(res);lastExpr=exprText;
     const h=readHistory();h.unshift({expr:exprText,result:current,time:Date.now()});saveHistory(h);
    }
    prev=null;op=null;resetNext=true;
   }
  }
  else if(val==="."){
   if(resetNext||current==="Error"){current="0.";resetNext=false;lastExpr="";}
   else if(!current.includes("."))current+=".";
  }
  else if(/^\d$/.test(val)){
   if(current==="0"||current==="Error"||resetNext){current=val;resetNext=false;if(!op)lastExpr="";}
   else if(current.length<14)current+=val;
  }
  updateScreen();
 }
 root.querySelectorAll("[data-c]").forEach(b=>{b.onclick=()=>press(b.dataset.c);});
 calcKeyHandler=e=>{
  if(currentApp!=="calculator"||activeTab!=="calc")return;
  const tag=e.target?.tagName;if(tag==="INPUT"||tag==="SELECT"||tag==="TEXTAREA")return;
  if(/^\d$/.test(e.key)||["+","-","*","/",".","%"].includes(e.key)){e.preventDefault();press(e.key);}
  else if(e.key==="Enter"||e.key==="="){e.preventDefault();press("=");}
  else if(e.key==="Backspace"){e.preventDefault();press("BS");}
  else if(e.key==="Escape"){e.preventDefault();press("AC");}
 };
 window.addEventListener("keydown",calcKeyHandler);
 updateScreen();
 renderHistory();

 const unitDefs={
  length:{m:["Meters (m)",1],km:["Kilometers (km)",1000],cm:["Centimeters (cm)",0.01],in:["Inches (in)",0.0254],ft:["Feet (ft)",0.3048],mi:["Miles (mi)",1609.344]},
  weight:{kg:["Kilograms (kg)",1],g:["Grams (g)",0.001],lb:["Pounds (lb)",0.45359237],oz:["Ounces (oz)",0.02834952]},
  temp:{C:["Celsius (°C)",1],F:["Fahrenheit (°F)",1],K:["Kelvin (K)",1]},
  speed:{kmh:["km/h",1/3.6],mph:["mph",0.44704],ms:["m/s",1]},
  data:{B:["Bytes (B)",1],KB:["KB",1024],MB:["MB",1048576],GB:["GB",1073741824]}
 };
 const catEl=root.querySelector("[data-conv-cat]"),fromEl=root.querySelector("[data-conv-from]"),toEl=root.querySelector("[data-conv-to]"),inputEl=root.querySelector("[data-conv-input]"),resultEl=root.querySelector("[data-conv-result]"),swapBtn=root.querySelector("[data-conv-swap]"),copyBtn=root.querySelector("[data-conv-copy]");
 function fillUnits(){
  const entries=Object.entries(unitDefs[catEl.value]||unitDefs.length);
  fromEl.innerHTML=entries.map(([k,[label]])=>'<option value="'+k+'">'+escapeHTML(label)+'</option>').join("");
  toEl.innerHTML=entries.map(([k,[label]])=>'<option value="'+k+'">'+escapeHTML(label)+'</option>').join("");
  if(entries[1])toEl.value=entries[1][0];
  computeConv();
 }
 function computeConv(){
  const v=Number(inputEl.value),cat=catEl.value,from=fromEl.value,to=toEl.value;
  if(!Number.isFinite(v)){resultEl.textContent="—";return;}
  let out=v;
  if(cat==="temp"){
   const c=from==="C"?v:from==="F"?(v-32)*5/9:v-273.15;
   out=to==="C"?c:to==="F"?c*9/5+32:c+273.15;
  }else{
   const base=unitDefs[cat];
   out=v*base[from][1]/base[to][1];
  }
  resultEl.textContent=formatCalcNumber(out)+" "+to;
 }
 catEl.onchange=fillUnits;fromEl.onchange=computeConv;toEl.onchange=computeConv;inputEl.oninput=computeConv;
 swapBtn.onclick=()=>{const tmp=fromEl.value;fromEl.value=toEl.value;toEl.value=tmp;computeConv();};
 copyBtn.onclick=()=>{const text=resultEl.textContent;if(navigator.clipboard?.writeText)navigator.clipboard.writeText(text).then(()=>simulatorToast("Copied "+text)).catch(()=>simulatorToast(text));else simulatorToast(text);};
 fillUnits();
}

document.querySelector(".weather-widget")?.addEventListener("click",()=>openApp("weather"));
document.querySelector(".calendar-widget")?.addEventListener("click",()=>openApp("calendar"));

let activeMemoSession=null;
let activeMemoAudio=null;
function formatMemoTime(sec){const s=Math.max(0,Math.floor(sec||0));return String(Math.floor(s/60)).padStart(2,"0")+":"+String(s%60).padStart(2,"0");}
function stopActiveVoiceMemo(){
 if(activeMemoAudio){try{activeMemoAudio.pause();}catch{}activeMemoAudio=null;}
 if(!activeMemoSession)return;
 const s=activeMemoSession;activeMemoSession=null;
 s.cancelled=true;
 clearInterval(s.timer);
 cancelAnimationFrame(s.raf);
 try{if(s.recorder&&s.recorder.state!=="inactive")s.recorder.stop();}catch{}
 try{s.stream?.getTracks().forEach(t=>t.stop());}catch{}
 try{s.audioCtx?.close();}catch{}
 window.isiplayIsland?.clear("recording");
}
const memoDB=(()=>{
 let dbPromise=null;
 function open(){
  if(dbPromise)return dbPromise;
  if(typeof indexedDB==="undefined")return Promise.resolve(null);
  dbPromise=new Promise(resolve=>{
   try{
    const req=indexedDB.open("isiplay-voice-memos",1);
    req.onupgradeneeded=()=>{const db=req.result;if(!db.objectStoreNames.contains("clips"))db.createObjectStore("clips",{keyPath:"id"});};
    req.onsuccess=()=>resolve(req.result);
    req.onerror=()=>resolve(null);
   }catch{resolve(null);}
  });
  return dbPromise;
 }
 return {
  async put(id,blob){const db=await open();if(!db)return false;return new Promise(r=>{const tx=db.transaction("clips","readwrite");tx.objectStore("clips").put({id,blob});tx.oncomplete=()=>r(true);tx.onerror=()=>r(false);});},
  async get(id){const db=await open();if(!db)return null;return new Promise(r=>{const tx=db.transaction("clips","readonly");const req=tx.objectStore("clips").get(id);req.onsuccess=()=>r(req.result?.blob||null);req.onerror=()=>r(null);});},
  async del(id){const db=await open();if(!db)return;return new Promise(r=>{const tx=db.transaction("clips","readwrite");tx.objectStore("clips").delete(id);tx.oncomplete=()=>r();tx.onerror=()=>r();});}
 };
})();
function initVoiceMemos(){
 stopActiveVoiceMemo();
 const root=$("appContent");if(!root)return;
 const recBtn=root.querySelector("#memoRecordBtn"),stopBtn=root.querySelector("#memoStopBtn"),timerEl=root.querySelector("#memoTimer"),statusEl=root.querySelector("#memoStatusLabel"),dotEl=root.querySelector("#memoRecDot"),canvas=root.querySelector("#memoWaveform"),listEl=root.querySelector("#memoList"),noteEl=root.querySelector("#memoSourceNote");
 const ctx=canvas.getContext("2d");
 let playingId=null,playingUrl=null,editingId=null;
 const getMemos=()=>readSavedList("voice-memos");
 const saveMemos=memos=>storage.set("voice-memos",JSON.stringify(memos));
 function drawIdleWave(){
  const W=canvas.width,H=canvas.height;ctx.clearRect(0,0,W,H);
  ctx.fillStyle="rgba(255,59,48,0.28)";
  for(let i=0;i<36;i++){const h=4+Math.abs(Math.sin(i*0.55))*8;ctx.fillRect(i*7+4,(H-h)/2,4,h);}
 }
 function drawLiveWave(analyser,dataArr,elapsed){
  const W=canvas.width,H=canvas.height;ctx.clearRect(0,0,W,H);
  ctx.fillStyle="#ff3b30";
  const bars=36;
  for(let i=0;i<bars;i++){
   let amp=0.18;
   if(analyser&&dataArr){const idx=Math.floor((i/bars)*dataArr.length);amp=Math.max(0.08,dataArr[idx]/255);}
   else{amp=0.16+0.68*Math.abs(Math.sin(elapsed*6.2+i*0.55)*Math.cos(elapsed*2.3+i*0.21));}
   const h=Math.max(4,amp*(H-8));
   ctx.fillRect(i*7+4,(H-h)/2,4,h);
  }
 }
 drawIdleWave();
 function stopPlayback(){
  if(activeMemoAudio){try{activeMemoAudio.pause();}catch{}activeMemoAudio=null;}
  if(playingUrl){try{URL.revokeObjectURL(playingUrl);}catch{}playingUrl=null;}
  playingId=null;
 }
 const renderMemos=()=>{
  const memos=getMemos();
  if(!memos.length){listEl.innerHTML='<p class="empty-state">No voice memos yet. Tap Record to capture your first memo.</p>';return;}
  listEl.innerHTML=memos.map((m,i)=>{
   const id=m.id||("legacy-"+i),isPlaying=playingId===id,isEditing=editingId===id;
   const titleHTML=isEditing?'<form class="memo-rename-form" data-rename-form="'+escapeHTML(id)+'"><input name="title" maxlength="40" value="'+escapeHTML(m.title)+'" required><button type="submit">Save</button></form>':'<b>'+escapeHTML(m.title)+'</b>';
   return '<div class="memo-row" data-memo-id="'+escapeHTML(id)+'"><button type="button" class="memo-play-btn '+(isPlaying?"playing":"")+'" data-play-memo="'+escapeHTML(id)+'" aria-label="'+(isPlaying?"Pause":"Play")+' '+escapeHTML(m.title)+'">'+(m.hasAudio?(isPlaying?"Ⅱ":"▶"):"♪")+'</button><div class="memo-meta">'+titleHTML+'<small>'+formatMemoTime(m.duration)+' · '+new Date(m.time).toLocaleDateString()+(m.hasAudio?' · Audio':' · Simulated')+'</small>'+(isPlaying?'<div class="memo-progress"><i style="width:0%" data-memo-prog="'+escapeHTML(id)+'"></i></div>':'')+'</div><div class="memo-row-actions"><button type="button" data-edit-memo="'+escapeHTML(id)+'" aria-label="Rename memo">✎</button><button type="button" class="memo-del" data-del-memo="'+escapeHTML(id)+'" aria-label="Delete memo">×</button></div></div>';
  }).join("");
  listEl.querySelectorAll("[data-play-memo]").forEach(btn=>btn.onclick=async()=>{
   const id=btn.dataset.playMemo,memos=getMemos(),memo=memos.find((m,i)=>(m.id||("legacy-"+i))===id);
   if(!memo)return;
   if(playingId===id){stopPlayback();renderMemos();return;}
   stopPlayback();
   if(!memo.hasAudio){simulatorToast("Simulated memo (no microphone audio captured)");return;}
   const blob=await memoDB.get(id);
   if(!blob){simulatorToast("Audio clip unavailable in this browser");return;}
   playingUrl=URL.createObjectURL(blob);
   const audio=new Audio(playingUrl);activeMemoAudio=audio;playingId=id;renderMemos();
   audio.ontimeupdate=()=>{const bar=listEl.querySelector('[data-memo-prog="'+CSS.escape(id)+'"]');if(bar&&audio.duration)bar.style.width=Math.min(100,(audio.currentTime/audio.duration)*100)+"%";};
   audio.onended=()=>{stopPlayback();if(currentApp==="voicememos")renderMemos();};
   audio.play().catch(()=>{stopPlayback();renderMemos();simulatorToast("Could not play audio clip");});
  });
  listEl.querySelectorAll("[data-edit-memo]").forEach(btn=>btn.onclick=()=>{
   editingId=editingId===btn.dataset.editMemo?null:btn.dataset.editMemo;renderMemos();
   const input=listEl.querySelector(".memo-rename-form input");if(input){input.focus();input.select();}
  });
  listEl.querySelectorAll("[data-rename-form]").forEach(form=>form.onsubmit=e=>{
   e.preventDefault();const id=form.dataset.renameForm,name=form.elements.title.value.trim();if(!name)return;
   const memos=getMemos(),idx=memos.findIndex((m,i)=>(m.id||("legacy-"+i))===id);
   if(idx>=0){memos[idx].title=name;saveMemos(memos);}editingId=null;renderMemos();simulatorToast("Renamed");
  });
  listEl.querySelectorAll("[data-del-memo]").forEach(btn=>btn.onclick=async()=>{
   const id=btn.dataset.delMemo;if(playingId===id)stopPlayback();
   const memos=getMemos(),next=memos.filter((m,i)=>(m.id||("legacy-"+i))!==id);
   saveMemos(next);await memoDB.del(id);renderMemos();simulatorToast("Memo deleted");
  });
 };
 recBtn.onclick=async()=>{
  if(activeMemoSession)return;
  stopPlayback();
  const s={cancelled:false,stream:null,audioCtx:null,analyser:null,recorder:null,chunks:[],timer:null,raf:0,startedAt:Date.now(),hasAudio:false};
  activeMemoSession=s;
  recBtn.disabled=true;statusEl.textContent="Starting…";
  try{
   if(navigator.mediaDevices?.getUserMedia&&typeof MediaRecorder!=="undefined"){
    const stream=await navigator.mediaDevices.getUserMedia({audio:true});
    if(s.cancelled){stream.getTracks().forEach(t=>t.stop());return;}
    s.stream=stream;s.hasAudio=true;
    const AudioCtx=window.AudioContext||window.webkitAudioContext;
    if(AudioCtx){
     s.audioCtx=new AudioCtx();
     const src=s.audioCtx.createMediaStreamSource(stream);
     s.analyser=s.audioCtx.createAnalyser();s.analyser.fftSize=128;src.connect(s.analyser);
    }
    const recorder=new MediaRecorder(stream);s.recorder=recorder;
    recorder.ondataavailable=ev=>{if(ev.data&&ev.data.size>0)s.chunks.push(ev.data);};
    recorder.start();
    noteEl.textContent="Recording live microphone audio · Saved in browser storage.";
   }else{
    noteEl.textContent="Microphone unavailable · Using simulated waveform recording.";
   }
  }catch{
   s.hasAudio=false;
   noteEl.textContent="Microphone permission declined · Recording simulated memo.";
  }
  if(s.cancelled)return;
  recBtn.disabled=false;recBtn.classList.add("hidden");stopBtn.classList.remove("hidden");
  dotEl.classList.add("active");
  statusEl.textContent=s.hasAudio?"Recording audio…":"Recording (simulated)…";
  s.startedAt=Date.now();
  const pushRecordingIsland=elapsedSec=>{
   window.isiplayIsland?.set("recording",{
    title:"Voice Memos",
    subtitle:s.hasAudio?"Recording audio":"Simulated recording",
    compactText:formatMemoTime(elapsedSec),
    app:"voicememos",
    actions:[{id:"stop",label:"Stop",danger:true}],
    onAction:act=>{if(act==="stop"){if(stopBtn.isConnected)stopBtn.click();else stopActiveVoiceMemo();}}
   });
  };
  pushRecordingIsland(0);
  const dataArr=s.analyser?new Uint8Array(s.analyser.frequencyBinCount):null;
  s.timer=setInterval(()=>{const elapsed=(Date.now()-s.startedAt)/1000;if(timerEl.isConnected)timerEl.textContent=formatMemoTime(elapsed);pushRecordingIsland(elapsed);},250);
  const loop=()=>{
   if(!activeMemoSession||activeMemoSession!==s||currentApp!=="voicememos")return;
   if(s.analyser&&dataArr)s.analyser.getByteFrequencyData(dataArr);
   drawLiveWave(s.analyser,dataArr,(Date.now()-s.startedAt)/1000);
   s.raf=requestAnimationFrame(loop);
  };
  s.raf=requestAnimationFrame(loop);
 };
 stopBtn.onclick=async()=>{
  const s=activeMemoSession;if(!s)return;
  const duration=Math.max(1,Math.round((Date.now()-s.startedAt)/1000));
  const id="memo-"+Date.now().toString(36);
  const saveRecord=async hasBlob=>{
   const memos=getMemos();
   memos.unshift({id,title:"Recording "+(memos.length+1),duration,time:Date.now(),hasAudio:hasBlob});
   saveMemos(memos);
   if(currentApp==="voicememos"){
    stopBtn.classList.add("hidden");recBtn.classList.remove("hidden");
    dotEl.classList.remove("active");statusEl.textContent="Ready to record";timerEl.textContent="00:00";
    drawIdleWave();renderMemos();
   }
   simulatorToast(hasBlob?"Audio memo saved":"Simulated memo saved");
  };
  clearInterval(s.timer);cancelAnimationFrame(s.raf);
  window.isiplayIsland?.clear("recording");
  if(s.recorder&&s.recorder.state!=="inactive"){
   s.recorder.onstop=async()=>{
    const blob=new Blob(s.chunks,{type:s.recorder.mimeType||"audio/webm"});
    const stored=blob.size>0?await memoDB.put(id,blob):false;
    try{s.stream?.getTracks().forEach(t=>t.stop());}catch{}
    try{s.audioCtx?.close();}catch{}
    activeMemoSession=null;
    await saveRecord(stored);
   };
   try{s.recorder.stop();}catch{activeMemoSession=null;await saveRecord(false);}
  }else{
   try{s.stream?.getTracks().forEach(t=>t.stop());}catch{}
   try{s.audioCtx?.close();}catch{}
   activeMemoSession=null;
   await saveRecord(false);
  }
 };
 renderMemos();
}

function applyDeviceProfile(v){
 const phone=$("phone");if(!phone)return;
 phone.classList.toggle("se-device",v==="iphone-se");
 phone.classList.toggle("ipad-device",v==="ipad");
 phone.classList.toggle("watch-device",v==="apple-watch");
 const select=$("deviceSelect");
 const opt=[...select.options].find(o=>o.value===v);
 $("deviceCaption").textContent=opt?opt.textContent:"iPhone 16 Pro";
 window.isiplayRefreshHomeLayout?.();
}

function toggleCC(){if(locked)return;cc.classList.toggle("hidden");$("screenState").textContent=cc.classList.contains("hidden")?(currentApp||"Home"):"Control Center";}
$("unlockBtn").addEventListener("click",simulateFaceIDUnlock);$("homeIndicator").addEventListener("click",()=>currentApp?showHome():showLock());$("appBack").addEventListener("click",showHome);$("appClose").addEventListener("click",showHome);$("ccDone").addEventListener("click",()=>{cc.classList.add("hidden");$("screenState").textContent="Home";});
$("appGrid").addEventListener("click",e=>{const b=e.target.closest("[data-app]");if(b)openApp(b.dataset.app);});$("homeScreen").addEventListener("click",e=>{const b=e.target.closest("[data-app]");if(b)openApp(b.dataset.app);});
$("cameraShortcut").addEventListener("click",()=>{showHome();openApp("camera");});$("flashlightBtn").addEventListener("click",e=>e.currentTarget.style.background="#f6d76c");
$("deviceSelect").addEventListener("change",e=>{const v=e.target.value;applyDeviceProfile(v);storage.set("device",v);$("simStatus").textContent="Device changed to "+e.target.selectedOptions[0].textContent;});
$("versionSelect").addEventListener("change",e=>{$("versionCaption").textContent=e.target.value;$("simStatus").textContent="Interface profile: "+e.target.value;});
$("restartBtn").addEventListener("click",()=>{showLock();$("simStatus").textContent="Simulator restarted";});
document.querySelectorAll(".cc-tile").forEach(b=>b.addEventListener("click",()=>b.classList.toggle("active")));
// iPhone-style gesture engine with edge detection and safe scroll handling.
const screen=$("screen");
let gestureStart=null;
let gestureHoldTimer=null;
let gestureLongPress=false;
function gesturePanel(name){return $(name)&&!$(name).classList.contains("hidden")}
function finishGesture(g,x,y){
  const dx=x-g.x,dy=y-g.y,ax=Math.abs(dx),ay=Math.abs(dy);
  const width=screen.clientWidth,height=screen.clientHeight;
  const edge=Math.max(24,width*.07),bottomEdge=Math.max(42,height*.09),topEdge=Math.max(48,height*.10);
  if(Math.max(ax,ay)<36)return;
  if(gesturePanel("controlCenter")){if(dy>55)cc.classList.add("hidden");return;}
  if(gesturePanel("notificationCenter")){if(dy < -55) $("notificationCenter").classList.add("hidden");return;}
  if(gesturePanel("appSwitcher")){if(dy < -65)hideAppSwitcher();return;}
  if(locked){if(dy < -48)simulateFaceIDUnlock();else if(dy>55&&g.y<topEdge)renderNotificationCenter();return;}
  if(g.y<topEdge&&dy>55&&ay>ax*1.15){
    if(g.x>width*.55)toggleCC();else renderNotificationCenter();
    return;
  }
  if(!currentApp&&!home.classList.contains("hidden")&&ax>55&&ax>ay*1.15){
    window.isiplayChangeHomePage?.(dx<0?1:-1);return;
  }
  if(currentApp){
    if(g.x<edge&&dx>65&&ax>ay*1.15){showHome();return;}
    if(g.y>height-bottomEdge&&dy < -48){
      if(g.longPress||gestureLongPress)showAppSwitcher();else showHome();
      return;
    }
  }
  if(dy < -65&&locked)simulateFaceIDUnlock();
}
screen.addEventListener("pointerdown",e=>{
  if(e.button!==undefined&&e.button!==0)return;
  if(gestureStart)return;
  gestureLongPress=false;
  gestureStart={x:e.clientX,y:e.clientY,time:Date.now(),id:e.pointerId,longPress:false};
  if(!locked&&currentApp&&e.clientY>screen.clientHeight-Math.max(42,screen.clientHeight*.09)){
    gestureHoldTimer=setTimeout(()=>{gestureLongPress=true;if(gestureStart)gestureStart.longPress=true;},420);
  }
  try{screen.setPointerCapture(e.pointerId)}catch{}
},{passive:true});
screen.addEventListener("pointerup",e=>{
  if(!gestureStart||gestureStart.id!==e.pointerId)return;
  clearTimeout(gestureHoldTimer);gestureHoldTimer=null;
  const g=gestureStart;gestureStart=null;
  finishGesture(g,e.clientX,e.clientY);
},{passive:true});
screen.addEventListener("pointercancel",()=>{
  clearTimeout(gestureHoldTimer);gestureHoldTimer=null;gestureStart=null;gestureLongPress=false;
},{passive:true});
function updateClock(){const now=new Date();const time=now.toLocaleTimeString([],{hour:"numeric",minute:"2-digit"});$("clock").textContent=time;$("lockTime").textContent=time;$("lockDate").textContent=now.toLocaleDateString([],{weekday:"long",month:"long",day:"numeric"});}
updateClock();setInterval(updateClock,15000);


// Persistent simulator preferences and interactive demo controls.
const storage = {
  get(key, fallback) { try { return localStorage.getItem("isiplay:" + key) ?? fallback; } catch { return fallback; } },
  set(key, value) { try { localStorage.setItem("isiplay:" + key, value); } catch {} }
};
const savedDevice = storage.get("device", "");
const savedVersion = storage.get("version", "");
if (savedDevice && [...$("deviceSelect").options].some(o => o.value === savedDevice)) $("deviceSelect").value = savedDevice;
if (savedVersion && [...$("versionSelect").options].some(o => o.value === savedVersion)) $("versionSelect").value = savedVersion;
$("deviceCaption").textContent = $("deviceSelect").selectedOptions[0].textContent;
$("versionCaption").textContent = $("versionSelect").value;
applyDeviceProfile($("deviceSelect").value);
const originalOpenApp = openApp;
openApp = function(name) {
  originalOpenApp(name);
  if (name === "notes") {
    const note = $("appContent").querySelector(".note-paper");
    if (note) {
      note.textContent = storage.get("note", "Welcome to ISIPlay iOS!\n\nThis is your personal demo note. Tap here to edit.");
      note.addEventListener("input", () => storage.set("note", note.innerText));
    }
  }
  if (name === "settings") {
    $("appContent").querySelectorAll(".settings-row").forEach(row => {
      row.tabIndex = 0;
      row.setAttribute("role", "button");
      row.addEventListener("click", () => {
        const status = row.querySelector("span");
        if (!status) return;
        const next = status.textContent.trim() === "On" ? "Off" : "On";
        status.textContent = next;
        row.setAttribute("aria-label", row.textContent.trim());
      });
    });
  }
};
$("deviceSelect").addEventListener("change", e => storage.set("device", e.target.value));
$("versionSelect").addEventListener("change", e => storage.set("version", e.target.value));
document.querySelectorAll(".cc-tile").forEach((tile, index) => {
  const key = "cc-" + index;
  tile.classList.toggle("active", storage.get(key, tile.classList.contains("active") ? "1" : "0") === "1");
  tile.addEventListener("click", () => storage.set(key, tile.classList.contains("active") ? "1" : "0"));
});

// Wallpaper customization, editable Home Screen layout, and PWA support.
const wallpaperPresets = {
  aurora: "linear-gradient(145deg,#152b4f 0%,#625c9e 48%,#d28a9b 100%)",
  midnight: "linear-gradient(145deg,#080d1c 0%,#182d4b 52%,#354b68 100%)",
  sunset: "linear-gradient(145deg,#f1a56e 0%,#bd6b8b 48%,#4e4e82 100%)",
  mint: "linear-gradient(145deg,#b6e2cf 0%,#6da9a4 48%,#496a82 100%)"
};
function applyWallpaper(name) {
  if (name === "custom") {
    const custom = storage.get("custom-wallpaper", "");
    if (custom && window.isiplayWallpaper?.applyCustom) { window.isiplayWallpaper.applyCustom(custom); return; }
  }
  window.isiplayWallpaper?.clearCustom?.();
  const wallpaper = wallpaperPresets[name] || wallpaperPresets.aurora;
  home.style.background = wallpaper;
  lock.style.background = wallpaper + ", linear-gradient(180deg,#17203a55,#14152266)";
  storage.set("wallpaper", name);
}
function renderWallpaperSettings() {
  const selected = storage.get("wallpaper", "aurora");
  const names = [["aurora","Aurora"],["midnight","Midnight"],["sunset","Sunset"],["mint","Mint"]];
  const choices = names.map(([key,label]) => '<button class="wallpaper-choice ' + (selected===key?"selected":"") + '" data-wallpaper="' + key + '" aria-pressed="' + (selected===key) + '" style="background:' + wallpaperPresets[key] + '"><span>' + label + '</span></button>').join("");
  $("appContent").innerHTML = '<h2>Settings</h2><h3 class="settings-heading">Wallpaper</h3><p>Choose a look for your Lock Screen and Home Screen.</p><div class="wallpaper-options">' + choices + '</div><h3 class="settings-heading">Connectivity</h3><button class="settings-row setting-toggle" data-setting="airplane">✈ Airplane Mode <span>' + storage.get("airplane","Off") + '</span></button><button class="settings-row setting-toggle" data-setting="wifi">◉ Wi-Fi <span>' + storage.get("wifi","On") + '</span></button><button class="settings-row setting-toggle" data-setting="bluetooth">ᛒ Bluetooth <span>' + storage.get("bluetooth","On") + '</span></button><h3 class="settings-heading">Device</h3><div class="settings-row">▣ General <span>ISIPlay Simulator ›</span></div><div class="settings-row">☼ Display &amp; Brightness <span>›</span></div><div class="settings-row">♿ Accessibility <span>›</span></div><p class="settings-footnote">Changes are saved in this browser on this device.</p>';
  $("appContent").querySelectorAll("[data-wallpaper]").forEach(button => button.addEventListener("click", () => { applyWallpaper(button.dataset.wallpaper); renderWallpaperSettings(); }));
  $("appContent").querySelectorAll("[data-setting]").forEach(button => button.addEventListener("click", () => { const key=button.dataset.setting; const next=storage.get(key,"Off")==="On"?"Off":"On"; storage.set(key,next); button.querySelector("span").textContent=next; }));
}
const previousOpenApp = openApp;
openApp = function(name) { previousOpenApp(name); if (name === "settings") renderWallpaperSettings(); };
applyWallpaper(storage.get("wallpaper","aurora"));

// Drag app icons to rearrange the Home Screen; save the order locally.
const grid = $("appGrid");
function saveIconOrder(){ storage.set("icon-order",[...grid.querySelectorAll("[data-app]")].map(el=>el.dataset.app).join(",")); }
const savedOrder=storage.get("icon-order","");
if(savedOrder){ savedOrder.split(",").forEach(id=>{ const el=[...grid.querySelectorAll("[data-app]")].find(item=>item.dataset.app===id); if(el) grid.appendChild(el); }); }
let draggedIcon=null;
grid.querySelectorAll(".app-icon").forEach(icon=>{
  icon.draggable=true;
  icon.addEventListener("dragstart",event=>{ draggedIcon=icon; icon.classList.add("dragging"); event.dataTransfer.effectAllowed="move"; });
  icon.addEventListener("dragend",()=>{ icon.classList.remove("dragging"); draggedIcon=null; saveIconOrder(); });
  icon.addEventListener("dragover",event=>{ if(!draggedIcon||draggedIcon===icon)return; event.preventDefault(); const r=icon.getBoundingClientRect(); grid.insertBefore(draggedIcon,event.clientY>r.top+r.height/2?icon.nextSibling:icon); });
});

// Register offline caching on HTTPS hosting and localhost.
if("serviceWorker" in navigator && (location.protocol==="https:" || location.hostname==="localhost")) window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));

// Functional mini-app interactions: messaging, phone keypad, Safari and clock.
const baseOpenApp = openApp;
function simulatorToast(message) {
  let toast = $("appContent").querySelector(".sim-toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.className = "sim-toast";
    toast.setAttribute("role", "status");
    $("appContent").appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add("visible");
  clearTimeout(toast._hideTimer);
  toast._hideTimer = setTimeout(() => toast.classList.remove("visible"), 2200);
}
function renderMessages() {
  const content = $("appContent");
  const saved = storage.get("messages", "");
  let messages = [];
  try { messages = JSON.parse(saved) || []; } catch {}
  content.innerHTML = '<h2>Messages</h2><div class="message-list">' +
    (messages.length ? messages.map(item => '<div class="message-thread"><small>You · ' + new Date(item.time).toLocaleTimeString([], {hour:"numeric",minute:"2-digit"}) + '</small><div class="message-bubble">' + item.text.replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch])) + '</div></div>').join("") : '<p class="empty-state">No conversations yet. Send yourself a demo message.</p>') +
    '</div><form class="message-compose"><input name="message" maxlength="240" placeholder="iMessage" autocomplete="off" required><button type="submit" aria-label="Send message">↑</button></form>';
  content.querySelector(".message-compose").addEventListener("submit", event => {
    event.preventDefault();
    const field = event.currentTarget.elements.message;
    const text = field.value.trim();
    if (!text) return;
    messages.push({text, time:Date.now()});
    storage.set("messages", JSON.stringify(messages.slice(-40)));
    renderMessages();
    const input = content.querySelector('input[name="message"]');
    if (input) input.focus();
  });
}
function renderPhone() {
  const content = $("appContent");
  content.innerHTML = '<h2>Phone</h2><div class="dial-display" aria-live="polite">Enter a number</div><div class="dial-pad">' +
    ["1","2","3","4","5","6","7","8","9","*","0","#"].map(n => '<button class="dial" type="button" data-digit="' + n + '">' + n + '</button>').join("") +
    '</div><div class="dial-actions"><button type="button" class="dial-clear">⌫</button><button type="button" class="dial-call">Call</button><button type="button" class="dial-clear-all">Clear</button></div>';
  let number = "";
  const display = content.querySelector(".dial-display");
  content.querySelectorAll("[data-digit]").forEach(button => button.addEventListener("click", () => {
    if (number.length < 18) number += button.dataset.digit;
    display.textContent = number || "Enter a number";
  }));
  content.querySelector(".dial-clear").addEventListener("click", () => { number=number.slice(0,-1); display.textContent=number||"Enter a number"; });
  content.querySelector(".dial-clear-all").addEventListener("click", () => { number=""; display.textContent="Enter a number"; });
  content.querySelector(".dial-call").addEventListener("click", () => simulatorToast(number ? "Demo call to " + number : "Enter a number first"));
}
function renderSafari() {
  if (window.renderSafariApp) { window.renderSafariApp(); return; }
  const content = $("appContent");
  content.innerHTML = '<h2>Safari</h2><form class="browser-search"><input name="address" type="text" placeholder="Search or enter website name" autocomplete="url" required><button type="submit">Go</button></form><div class="browser-home"><div class="browser-favorite">🌐<span>Example</span></div><div class="browser-favorite">🔎<span>Search</span></div></div><p>Enter a website or search term above.</p>';
  content.querySelector(".browser-search").addEventListener("submit", event => {
    event.preventDefault();
    let value = event.currentTarget.elements.address.value.trim();
    if (!value) return;
    const url = /^https?:\/\//i.test(value) ? value : (value.includes(".") && !value.includes(" ") ? "https://" + value : "https://en.m.wikipedia.org/wiki/Special:Search?search=" + encodeURIComponent(value));
    content.insertAdjacentHTML("beforeend", '<p><a href="'+escapeHTML(url)+'" target="_blank" rel="noopener noreferrer">Open '+escapeHTML(value)+' ↗</a></p>');
  });
}
function renderClock() {
  const content = $("appContent");
  content.innerHTML = '<h2>Clock</h2><div class="clock-live" id="clockLive"></div><div class="clock-date-live" id="clockDateLive"></div><div class="clock-tools"><button type="button" data-clock="stopwatch">Stopwatch</button><button type="button" data-clock="timer">Timer</button></div><div class="clock-tool-result" aria-live="polite">Choose a clock tool.</div>';
  const tick = () => {
    const now = new Date();
    const time = content.querySelector("#clockLive");
    const date = content.querySelector("#clockDateLive");
    if (time) time.textContent = now.toLocaleTimeString([], {hour:"2-digit",minute:"2-digit",second:"2-digit"});
    if (date) date.textContent = now.toLocaleDateString([], {weekday:"long",month:"long",day:"numeric"});
  };
  tick();
  const timer = setInterval(() => { if (!content.isConnected || currentApp !== "clock") return clearInterval(timer); tick(); }, 1000);
  content.querySelectorAll("[data-clock]").forEach(button => button.addEventListener("click", () => {
    const result = content.querySelector(".clock-tool-result");
    if (button.dataset.clock === "stopwatch") {
      let start = Date.now();
      result.textContent = "Stopwatch running · 00:00";
      const watch = setInterval(() => {
        if (!content.isConnected || currentApp !== "clock") return clearInterval(watch);
        const seconds = Math.floor((Date.now()-start)/1000);
        result.textContent = "Stopwatch · " + String(Math.floor(seconds/60)).padStart(2,"0") + ":" + String(seconds%60).padStart(2,"0");
      }, 250);
    } else {
      result.innerHTML = '<label>Minutes <input class="timer-minutes" type="number" min="1" max="99" value="1"></label><button type="button" class="timer-start">Start timer</button>';
      result.querySelector(".timer-start").addEventListener("click", () => {
        let seconds = Math.max(1, Math.min(99, Number(result.querySelector(".timer-minutes").value)||1))*60;
        result.textContent = "Timer · 01:00";
        const countdown = setInterval(() => {
          if (!content.isConnected || currentApp !== "clock") return clearInterval(countdown);
          seconds--;
          result.textContent = seconds <= 0 ? "Timer finished!" : "Timer · " + String(Math.floor(seconds/60)).padStart(2,"0") + ":" + String(seconds%60).padStart(2,"0");
          if (seconds <= 0) clearInterval(countdown);
        },1000);
      });
    }
  }));
}
openApp = function(name) {
  baseOpenApp(name);
  if (name === "messages") renderMessages();
  if (name === "phone") renderPhone();
  if (name === "safari") renderSafari();
  if (name === "clock") renderClock();
};


// Camera, Photos and Calendar demo apps with locally persisted content.
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
}
function readSavedList(key) {
  try { const value=JSON.parse(storage.get(key,"[]")); return Array.isArray(value)?value:[]; } catch { return []; }
}
const cameraScenes = [
  ["#182a50","#6d91b7","#e6b1a0"],
  ["#f0a36b","#bd668c","#464e82"],
  ["#a8dfca","#69a6a1","#3c667f"],
  ["#111827","#394d68","#9a8bbd"]
];
let cameraScene=0;
function makeDemoPhoto(sceneIndex) {
  const [a,b,c]=cameraScenes[sceneIndex];
  const stamp=new Date().toLocaleString();
  const svg='<svg xmlns="http://www.w3.org/2000/svg" width="900" height="1200" viewBox="0 0 900 1200"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="'+a+'"/><stop offset=".55" stop-color="'+b+'"/><stop offset="1" stop-color="'+c+'"/></linearGradient><radialGradient id="r"><stop stop-color="#fff" stop-opacity=".42"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs><rect width="900" height="1200" fill="url(#g)"/><circle cx="680" cy="260" r="330" fill="url(#r)"/><path d="M0 900 Q230 700 440 900 T900 850 V1200 H0Z" fill="#081426" opacity=".24"/><text x="52" y="1090" fill="#fff" font-family="Arial,sans-serif" font-size="30">'+escapeHTML(stamp)+'</text><text x="52" y="1140" fill="#fff" opacity=".7" font-family="Arial,sans-serif" font-size="20">ISIPlay Camera · Demo</text></svg>';
  return "data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg);
}
function renderCamera() {
  const content=$("appContent");
  content.innerHTML='<h2>Camera</h2><div class="sim-camera-view" aria-label="Simulated camera preview"><span class="camera-scene-label">SCENE '+(cameraScene+1)+'</span><span class="camera-crosshair">＋</span></div><div class="camera-controls"><button type="button" class="camera-switch">↻ Scene</button><button type="button" class="camera-shutter" aria-label="Take photo"><span></span></button><button type="button" class="camera-open-photos">▦ Photos</button></div><p class="camera-caption">Demo camera · Captures a generated image, not your device camera.</p>';
  const preview=content.querySelector(".sim-camera-view");
  const paint=()=>{preview.style.background="linear-gradient(145deg,"+cameraScenes[cameraScene].join(",")+")";content.querySelector(".camera-scene-label").textContent="SCENE "+(cameraScene+1);};
  paint();
  content.querySelector(".camera-switch").addEventListener("click",()=>{cameraScene=(cameraScene+1)%cameraScenes.length;paint();});
  content.querySelector(".camera-shutter").addEventListener("click",()=>{
    const photos=readSavedList("photos");
    photos.unshift({id:Date.now(),src:makeDemoPhoto(cameraScene),time:new Date().toISOString()});
    storage.set("photos",JSON.stringify(photos.slice(0,36)));
    simulatorToast("Photo saved to Photos");
    content.querySelector(".camera-shutter").classList.add("captured");
    setTimeout(()=>content.querySelector(".camera-shutter")?.classList.remove("captured"),180);
  });
  content.querySelector(".camera-open-photos").addEventListener("click",()=>openApp("photos"));
}
function renderPhotos() {
  const content=$("appContent");
  const photos=readSavedList("photos");
  content.innerHTML='<h2>Photos</h2><div class="photo-toolbar"><span>'+photos.length+' '+(photos.length===1?"photo":"photos")+'</span><button type="button" class="photo-camera">Open Camera</button></div>'+(photos.length?'<div class="photo-grid">'+photos.map((photo,index)=>'<button type="button" class="photo-thumb" data-photo="'+index+'" aria-label="Open photo"><img src="'+photo.src+'" alt="Demo capture"><small>'+new Date(photo.time).toLocaleDateString()+'</small></button>').join("")+'</div>':'<div class="photos-empty"><div>▧</div><b>Your library is empty</b><p>Take a picture in the simulated Camera app to see it here.</p></div>')+'<div class="photo-viewer hidden" role="dialog" aria-modal="true"><button type="button" class="photo-viewer-close" aria-label="Close">×</button><img alt="Selected demo photo"><button type="button" class="photo-delete">Delete photo</button></div>';
  content.querySelector(".photo-camera").addEventListener("click",()=>openApp("camera"));
  const viewer=content.querySelector(".photo-viewer");
  content.querySelectorAll("[data-photo]").forEach(button=>button.addEventListener("click",()=>{
    const index=Number(button.dataset.photo),photo=readSavedList("photos")[index];
    if(!photo)return;
    viewer.querySelector("img").src=photo.src;viewer.dataset.index=String(index);viewer.classList.remove("hidden");
  }));
  viewer.querySelector(".photo-viewer-close").addEventListener("click",()=>viewer.classList.add("hidden"));
  viewer.querySelector(".photo-delete").addEventListener("click",()=>{
    const items=readSavedList("photos");items.splice(Number(viewer.dataset.index),1);storage.set("photos",JSON.stringify(items));renderPhotos();
  });
}
function renderCalendar() {
  const content=$("appContent");
  let shown=new Date();shown.setDate(1);
  const monthLabel=()=>shown.toLocaleDateString([],{month:"long",year:"numeric"});
  const keyFor=date=>date.getFullYear()+"-"+String(date.getMonth()+1).padStart(2,"0")+"-"+String(date.getDate()).padStart(2,"0");
  const events=readSavedList("calendar-events");
  let selected=keyFor(new Date());
  const draw=()=>{
    const first=new Date(shown.getFullYear(),shown.getMonth(),1);
    const offset=(first.getDay()+6)%7;
    const days=new Date(shown.getFullYear(),shown.getMonth()+1,0).getDate();
    const cells=Array.from({length:offset},()=>'<span class="calendar-blank"></span>');
    for(let day=1;day<=days;day++){
      const date=new Date(shown.getFullYear(),shown.getMonth(),day),key=keyFor(date);
      cells.push('<button type="button" class="calendar-day '+(key===selected?"selected":"")+'" data-date="'+key+'">'+day+(events.some(event=>event.date===key)?'<i></i>':'')+'</button>');
    }
    const dayEvents=events.filter(event=>event.date===selected);
    content.innerHTML='<h2>Calendar</h2><div class="calendar-month-nav"><button type="button" data-month="-1" aria-label="Previous month">‹</button><b>'+monthLabel()+'</b><button type="button" data-month="1" aria-label="Next month">›</button></div><div class="calendar-weekdays">'+["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map(day=>'<span>'+day+'</span>').join("")+'</div><div class="calendar-grid">'+cells.join("")+'</div><div class="calendar-selected-date">'+new Date(selected+"T12:00:00").toLocaleDateString([],{weekday:"long",month:"long",day:"numeric"})+'</div><div class="calendar-events">'+(dayEvents.length?dayEvents.map((event,index)=>'<div class="calendar-event"><span>'+escapeHTML(event.title)+'</span><button type="button" data-delete-event="'+events.indexOf(event)+'" aria-label="Delete event">×</button></div>').join(""):'<p class="empty-state">No events for this day.</p>')+'</div><form class="calendar-add"><input name="event" maxlength="70" placeholder="Add an event" required><button type="submit">Add</button></form>';
    content.querySelectorAll("[data-month]").forEach(button=>button.addEventListener("click",()=>{shown.setMonth(shown.getMonth()+Number(button.dataset.month));draw();}));
    content.querySelectorAll("[data-date]").forEach(button=>button.addEventListener("click",()=>{selected=button.dataset.date;draw();}));
    content.querySelectorAll("[data-delete-event]").forEach(button=>button.addEventListener("click",()=>{events.splice(Number(button.dataset.deleteEvent),1);storage.set("calendar-events",JSON.stringify(events));window.isiplaySyncWidgets?.();draw();}));
    content.querySelector(".calendar-add").addEventListener("submit",event=>{event.preventDefault();const title=event.currentTarget.elements.event.value.trim();if(!title)return;events.push({title,date:selected,id:Date.now()});storage.set("calendar-events",JSON.stringify(events));window.isiplaySyncWidgets?.();draw();});
  };
  draw();
}
const previousFeatureOpenApp=openApp;
openApp=function(name){
  previousFeatureOpenApp(name);
  if(name==="camera")renderCamera();
  if(name==="photos")renderPhotos();
  if(name==="calendar")renderCalendar();
};


// Weather, Music and Settings: richer simulator controls with saved preferences.
const weatherCities = {
  Baku:{temp:18,condition:"Sunny",icon:"☀",high:21,low:14,wind:"12 km/h",humidity:"48%",forecast:[["Today","☀",18],["Wed","⛅",17],["Thu","☀",19],["Fri","🌤",20],["Sat","🌧",15]]},
  London:{temp:12,condition:"Cloudy",icon:"☁",high:14,low:8,wind:"18 km/h",humidity:"72%",forecast:[["Today","☁",12],["Wed","🌦",11],["Thu","🌧",10],["Fri","⛅",13],["Sat","☀",15]]},
  Tokyo:{temp:16,condition:"Partly cloudy",icon:"⛅",high:19,low:11,wind:"9 km/h",humidity:"55%",forecast:[["Today","⛅",16],["Wed","☀",18],["Thu","☀",20],["Fri","🌦",17],["Sat","☁",15]]},
  NewYork:{temp:9,condition:"Clear",icon:"🌙",high:12,low:5,wind:"15 km/h",humidity:"42%",forecast:[["Today","🌙",9],["Wed","☀",11],["Thu","☁",8],["Fri","🌧",7],["Sat","⛅",10]]}
};
function renderWeather(){
  const content=$("appContent"),city=storage.get("weather-city","Baku"),data=weatherCities[city]||weatherCities.Baku;
  content.innerHTML='<div class="weather-topline"><span>WEATHER</span><button type="button" class="weather-refresh">↻ Refresh</button></div><label class="weather-city-label">Location <select class="weather-city">'+Object.keys(weatherCities).map(name=>'<option value="'+name+'" '+(name===city?'selected':'')+'>'+name.replace("NewYork","New York")+'</option>').join("")+'</select></label><div class="weather-current"><div class="weather-icon">'+data.icon+'</div><div class="weather-temperature">'+data.temp+'°</div><h2>'+city.replace("NewYork","New York")+'</h2><p>'+data.condition+'</p><small>H: '+data.high+'° · L: '+data.low+'°</small></div><div class="weather-details"><div><small>WIND</small><b>↗ '+data.wind+'</b></div><div><small>HUMIDITY</small><b>'+data.humidity+'</b></div></div><h3 class="weather-section-title">5-DAY FORECAST</h3><div class="weather-forecast">'+data.forecast.map(day=>'<div><span>'+day[0]+'</span><b>'+day[1]+'</b><strong>'+day[2]+'°</strong></div>').join("")+'</div><p class="weather-demo-note">Illustrative demo forecast · Not live weather data.</p>';
  content.querySelector(".weather-city").addEventListener("change",event=>{storage.set("weather-city",event.target.value);renderWeather();});
  content.querySelector(".weather-refresh").addEventListener("click",()=>{simulatorToast("Demo forecast refreshed");});
}
const musicTracks=[
  {title:"Neon Skyline",artist:"ISIPlay Radio",duration:198,art:"linear-gradient(145deg,#2c477a,#c27c9d)"},
  {title:"Midnight Drive",artist:"ISIPlay Radio",duration:224,art:"linear-gradient(145deg,#10182c,#526b8e)"},
  {title:"Soft Focus",artist:"ISIPlay Radio",duration:176,art:"linear-gradient(145deg,#d4a17d,#866d9c)"},
  {title:"Ocean Lights",artist:"ISIPlay Radio",duration:205,art:"linear-gradient(145deg,#398e9a,#182e55)"}
];
let musicTick=null;
function renderMusic(){
  const content=$("appContent");
  let index=Math.max(0,Math.min(musicTracks.length-1,Number(storage.get("music-track","0"))||0));
  let playing=storage.get("music-playing","0")==="1";
  let elapsed=Math.max(0,Number(storage.get("music-time","0"))||0);
  let shuffle=storage.get("music-shuffle","0")==="1";
  let repeat=storage.get("music-repeat","0")==="1";
  const track=()=>musicTracks[index];
  const timeLabel=seconds=>Math.floor(seconds/60)+":"+String(seconds%60).padStart(2,"0");
  const draw=()=>{
    const t=track();
    content.innerHTML='<h2>Music</h2><div class="music-art" style="background:'+t.art+'"><span>♫</span></div><div class="music-track-info"><b>'+t.title+'</b><small>'+t.artist+' · Demo track</small></div><input class="music-progress" type="range" min="0" max="'+t.duration+'" value="'+elapsed+'" aria-label="Track position"><div class="music-times"><span class="music-elapsed">'+timeLabel(elapsed)+'</span><span>'+timeLabel(t.duration)+'</span></div><div class="music-controls"><button type="button" class="music-shuffle '+(shuffle?"selected":"")+'" aria-label="Shuffle">⤨</button><button type="button" class="music-prev" aria-label="Previous track">◀|</button><button type="button" class="music-play" aria-label="Play or pause">'+(playing?"Ⅱ":"▶")+'</button><button type="button" class="music-next" aria-label="Next track">|▶</button><button type="button" class="music-repeat '+(repeat?"selected":"")+'" aria-label="Repeat">↻</button></div><label class="music-volume">Volume <input type="range" min="0" max="100" value="'+storage.get("music-volume","65")+'"><span>'+storage.get("music-volume","65")+'%</span></label><h3 class="music-queue-title">UP NEXT</h3><div class="music-queue">'+musicTracks.map((item,i)=>'<button type="button" data-track="'+i+'" class="'+(i===index?"current":"")+'"><span>'+(i+1)+'</span><span><b>'+item.title+'</b><small>'+item.artist+'</small></span><small>'+timeLabel(item.duration)+'</small></button>').join("")+'</div><p class="music-demo-note">Interactive player demo · No commercial music or audio stream is played.</p>';
    content.querySelector(".music-play").addEventListener("click",()=>{playing=!playing;save();if(musicTick){clearInterval(musicTick);musicTick=null;}if(playing){renderMusic();}else{draw();}});
    content.querySelector(".music-next").addEventListener("click",()=>changeTrack(1));
    content.querySelector(".music-prev").addEventListener("click",()=>{if(elapsed>3){elapsed=0;save();draw();}else changeTrack(-1);});
    content.querySelector(".music-shuffle").addEventListener("click",()=>{shuffle=!shuffle;storage.set("music-shuffle",shuffle?"1":"0");draw();});
    content.querySelector(".music-repeat").addEventListener("click",()=>{repeat=!repeat;storage.set("music-repeat",repeat?"1":"0");draw();});
    content.querySelectorAll("[data-track]").forEach(button=>button.addEventListener("click",()=>{index=Number(button.dataset.track);elapsed=0;playing=true;save();draw();}));
    content.querySelector(".music-progress").addEventListener("input",event=>{elapsed=Number(event.target.value);content.querySelector(".music-elapsed").textContent=timeLabel(elapsed);storage.set("music-time",String(elapsed));});
    content.querySelector(".music-volume input").addEventListener("input",event=>{storage.set("music-volume",event.target.value);content.querySelector(".music-volume span").textContent=event.target.value+"%";});
    syncMusicIsland();
  };
  function syncMusicIsland(){
    if(!window.isiplayIsland)return;
    if(!playing){window.isiplayIsland.clear("music");return;}
    const t=track();
    window.isiplayIsland.set("music",{
      title:t.title,
      subtitle:t.artist,
      compactText:timeLabel(elapsed),
      app:"music",
      actions:[
        {id:"prev",label:"|◀"},
        {id:"toggle",label:"Pause",primary:true},
        {id:"next",label:"▶|"}
      ],
      onAction(act){
        if(act==="toggle"){
          const next=storage.get("music-playing","0")!=="1";
          storage.set("music-playing",next?"1":"0");
          if(musicTick){clearInterval(musicTick);musicTick=null;}
          if(!next)window.isiplayIsland.clear("music");
          if(currentApp==="music")renderMusic();
        }else if(act==="next"||act==="prev"){
          const curIdx=Math.max(0,Math.min(musicTracks.length-1,Number(storage.get("music-track","0"))||0));
          const nextIdx=(curIdx+(act==="next"?1:-1)+musicTracks.length)%musicTracks.length;
          storage.set("music-track",String(nextIdx));
          storage.set("music-time","0");
          storage.set("music-playing","1");
          if(currentApp==="music")renderMusic();
          else{
            const nt=musicTracks[nextIdx];
            window.isiplayIsland.set("music",{title:nt.title,subtitle:nt.artist,compactText:"0:00",app:"music",actions:[{id:"prev",label:"|◀"},{id:"toggle",label:"Pause",primary:true},{id:"next",label:"▶|"}],onAction:this.onAction});
          }
        }
      }
    });
  }
  function save(){storage.set("music-track",String(index));storage.set("music-time",String(elapsed));storage.set("music-playing",playing?"1":"0");}
  function changeTrack(direction){
    if(shuffle){let next=index;while(next===index&&musicTracks.length>1)next=Math.floor(Math.random()*musicTracks.length);index=next;}
    else index=(index+direction+musicTracks.length)%musicTracks.length;
    elapsed=0;save();draw();
  }
  if(musicTick)clearInterval(musicTick);
  draw();
  if(playing){
    musicTick=setInterval(()=>{
      if(!content.isConnected||currentApp!=="music"){clearInterval(musicTick);musicTick=null;return;}
      elapsed++;
      if(elapsed>=track().duration){if(repeat)elapsed=0;else if(shuffle||index<musicTracks.length-1){changeTrack(1);return;}else{elapsed=track().duration;playing=false;clearInterval(musicTick);musicTick=null;}}
      storage.set("music-time",String(elapsed));
      const range=content.querySelector(".music-progress"),label=content.querySelector(".music-elapsed");
      if(range)range.value=elapsed;if(label)label.textContent=timeLabel(elapsed);
      if(playing)syncMusicIsland();
    },1000);
  }
}
function renderFullSettings(){
  const content=$("appContent");
  const wallpaper=storage.get("wallpaper","aurora"),theme=storage.get("theme","light"),brightness=storage.get("brightness","100");
  const names=[["aurora","Aurora"],["midnight","Midnight"],["sunset","Sunset"],["mint","Mint"]];
  const toggles=[["airplane","✈","Airplane Mode","Off"],["wifi","◉","Wi-Fi","On"],["bluetooth","ᛒ","Bluetooth","On"],["focus","☾","Focus","Off"]];
  const row=(label,value,action)=>'<button type="button" class="settings-row settings-nav-row" data-settings-page="'+action+'"><span>'+label+'</span><span>'+value+' ›</span></button>';
  content.innerHTML='<h2>Settings</h2><div class="settings-profile"><div class="settings-avatar">i</div><div><b>ISIPlay Device</b><small>Virtual iPhone · Browser profile</small></div></div>'+
    '<h3 class="settings-heading">Preferences</h3>'+
    row("Display & Brightness","Wallpaper, theme","display")+
    row("Connectivity","Wi-Fi, Bluetooth","connectivity")+
    row("General","Device and reset","general")+
    row("Privacy & Security","Demo permissions","privacy")+
    row("About","Version and limitations","about")+
    '<p class="settings-footnote">Your choices are saved in this browser on this device.</p>';
  content.querySelectorAll("[data-settings-page]").forEach(button=>button.addEventListener("click",()=>renderSettingsPage(button.dataset.settingsPage)));
}
function renderSettingsPage(page){
  const content=$("appContent");
  const toggles=[["airplane","✈","Airplane Mode","Off"],["wifi","◉","Wi-Fi","On"],["bluetooth","ᛒ","Bluetooth","On"],["focus","☾","Focus","Off"]];
  const heading=({display:"Display & Brightness",connectivity:"Connectivity",general:"General",privacy:"Privacy & Security",about:"About"})[page];
  if(!heading)return renderFullSettings();
  const back='<button type="button" class="settings-page-back">‹ Settings</button><h2>'+heading+'</h2>';
  if(page==="display"){
    const wallpaper=storage.get("wallpaper","aurora"),theme=storage.get("theme","light"),brightness=storage.get("brightness","100");
    const names=[["aurora","Aurora"],["midnight","Midnight"],["sunset","Sunset"],["mint","Mint"]];
    content.innerHTML=back+'<h3 class="settings-heading">Appearance</h3><div class="settings-row"><span>Dark appearance</span><button type="button" class="settings-switch" data-setting="theme" aria-pressed="'+(theme==="dark")+'">'+(theme==="dark"?"On":"Off")+'</button></div><h3 class="settings-heading">Brightness</h3><label class="brightness-control">☀ <input type="range" min="45" max="120" value="'+brightness+'" class="brightness-slider"> ☼ <b>'+brightness+'%</b></label><h3 class="settings-heading">Wallpaper</h3><div class="wallpaper-options">'+names.map(([key,label])=>'<button class="wallpaper-choice '+(wallpaper===key?"selected":"")+'" data-wallpaper="'+key+'" aria-pressed="'+(wallpaper===key)+'" style="background:'+wallpaperPresets[key]+'"><span>'+label+'</span></button>').join("")+'</div>';
    content.querySelector("[data-setting]").addEventListener("click",()=>{const next=storage.get("theme","light")==="dark"?"light":"dark";storage.set("theme",next);applyAppTheme();renderSettingsPage("display");});
    content.querySelectorAll("[data-wallpaper]").forEach(button=>button.addEventListener("click",()=>{applyWallpaper(button.dataset.wallpaper);renderSettingsPage("display");}));
    content.querySelector(".brightness-slider").addEventListener("input",event=>{storage.set("brightness",event.target.value);applyBrightness();content.querySelector(".brightness-control b").textContent=event.target.value+"%";});
  }else if(page==="connectivity"){
    content.innerHTML=back+'<p>These switches change the simulator interface only. They do not control your computer network or radios.</p>'+toggles.map(([key,icon,label,def])=>'<button type="button" class="settings-row setting-toggle" data-setting="'+key+'"><span>'+icon+' '+label+'</span><span class="settings-switch" aria-pressed="'+(storage.get(key,def)==="On")+'">'+storage.get(key,def)+'</span></button>').join("");
    content.querySelectorAll("[data-setting]").forEach(button=>button.addEventListener("click",()=>{const key=button.dataset.setting,def=key==="wifi"||key==="bluetooth"?"On":"Off",next=storage.get(key,def)==="On"?"Off":"On";storage.set(key,next);button.querySelector(".settings-switch").textContent=next;button.querySelector(".settings-switch").setAttribute("aria-pressed",String(next==="On"));syncControlCenter();}));
  }else if(page==="general"){
    content.innerHTML=back+'<h3 class="settings-heading">Device</h3><div class="settings-row"><span>Model</span><span>'+$("deviceSelect").selectedOptions[0].textContent+'</span></div><div class="settings-row"><span>Interface profile</span><span>'+$("versionSelect").value+'</span></div><div class="settings-row"><span>Storage</span><span>Browser local storage</span></div><button type="button" class="settings-reset">Reset simulator preferences</button>';
    content.querySelector(".settings-reset").addEventListener("click",()=>{const doReset=()=>{["device","version","wallpaper","custom-wallpaper","theme","brightness","airplane","wifi","bluetooth","focus","icon-order"].forEach(key=>{try{localStorage.removeItem("isiplay:"+key);}catch{}});$("deviceSelect").value="iphone-16-pro";$("versionSelect").value="iOS 18";$("versionCaption").textContent=$("versionSelect").value;applyDeviceProfile("iphone-16-pro");applyWallpaper("aurora");applyAppTheme();applyBrightness();syncControlCenter();renderSettingsPage("general");simulatorToast("Preferences reset");};if(window.isiplaySheets?.openConfirm){window.isiplaySheets.openConfirm({title:"Reset Preferences",body:"Restore device, wallpaper, theme, and connectivity defaults on this browser?",confirmLabel:"Reset",destructive:true,onConfirm:doReset});}else{doReset();}});
  }else if(page==="privacy"){
    const permissions=[["camera-demo","Camera demo","Allows the simulated Camera app to create sample images."],["notifications-demo","Simulator notifications","Allows local demo activity to appear in Notification Center."]];
    content.innerHTML=back+'<p>Privacy controls below affect simulated features only. The browser may still ask for its own permissions separately.</p>'+permissions.map(([key,label,desc])=>'<div class="settings-row privacy-row"><span><b>'+label+'</b><small>'+desc+'</small></span><button type="button" class="settings-switch" data-setting="'+key+'" aria-pressed="'+(storage.get(key,"On")==="On")+'">'+storage.get(key,"On")+'</button></div>').join("");
    content.querySelectorAll("[data-setting]").forEach(button=>button.addEventListener("click",()=>{const key=button.dataset.setting,next=storage.get(key,"On")==="On"?"Off":"On";storage.set(key,next);button.textContent=next;button.setAttribute("aria-pressed",String(next==="On"));}));
  }else{
    content.innerHTML=back+'<div class="settings-profile"><div class="settings-avatar">i</div><div><b>ISIPlay iOS</b><small>Browser-based virtual iPhone</small></div></div><div class="settings-row"><span>Prototype version</span><span>0.2</span></div><div class="settings-row"><span>Runtime</span><span>Web browser</span></div><p>This project recreates selected iPhone interface patterns. It is not Apple iOS, cannot run native IPA apps, and does not access private iOS frameworks.</p><p class="settings-footnote">Made as an independent simulator project.</p>';
  }
  content.querySelector(".settings-page-back").addEventListener("click",renderFullSettings);
}

function applyAppTheme(){
  const dark=storage.get("theme","light")==="dark";
  $("appView").classList.toggle("sim-dark",dark);
}
function applyBrightness(){
  const value=Math.max(45,Math.min(120,Number(storage.get("brightness","100"))||100));
  $("screen").style.setProperty("--sim-brightness",String(value/100));
}
function syncControlCenter(){
  const keys=["airplane","wifi","bluetooth","focus"];
  document.querySelectorAll(".cc-tile").forEach((tile,index)=>{
    const key=keys[index];if(!key)return;
    const fallback=key==="wifi"||key==="bluetooth"?"On":"Off";
    const active=storage.get(key,fallback)==="On";
    tile.classList.toggle("active",active);
    const small=tile.querySelector("small");if(small)small.textContent=({airplane:"Airplane",wifi:"Wi-Fi",bluetooth:"Bluetooth",focus:"Focus"})[key]+(active?" · On":" · Off");
  });
}
const weatherMusicSettingsBase=openApp;
openApp=function(name){
  if(musicTick){clearInterval(musicTick);musicTick=null;}
  weatherMusicSettingsBase(name);
  if(name==="weather")renderWeather();
  if(name==="music")renderMusic();
  if(name==="settings")renderFullSettings();
  applyAppTheme();
};
applyAppTheme();applyBrightness();syncControlCenter();

document.querySelectorAll(".cc-tile").forEach(tile=>tile.addEventListener("click",()=>syncControlCenter()));


// Notification Center: persistent local simulator notifications and a richer Lock Screen.
function getNotifications(){return readSavedList("notifications");}
function updateLockNotifications(){
  const items=getNotifications(),notice=$("lockNotice");
  if(notice)notice.textContent=items.length?(items.length+" recent notification"+(items.length===1?"":"s")+" · Tap to view"):"No notifications";
  const trigger=$("notificationTrigger");
  if(trigger){trigger.textContent=items.length?"● "+items.length:"●";trigger.setAttribute("aria-label",items.length+" notifications");}
}
function addSimulatorNotification(title,body){
  const items=getNotifications();
  items.unshift({id:Date.now()+Math.random(),title:String(title).slice(0,70),body:String(body).slice(0,180),time:Date.now(),read:false});
  storage.set("notifications",JSON.stringify(items.slice(0,30)));
  updateLockNotifications();
}
function renderNotificationCenter(){
  const panel=$("notificationCenter"),items=getNotifications();
  panel.innerHTML='<div class="notification-head"><div><small>ISIPlay</small><h2>Notification Center</h2></div><button type="button" class="notification-close">Done</button></div><div class="notification-actions"><span>'+items.length+' recent</span><button type="button" class="notification-clear">Clear all</button></div>'+(items.length?items.map(item=>'<article class="notification-card"><span class="notification-app-icon">i</span><div><b>'+escapeHTML(item.title)+'</b><p>'+escapeHTML(item.body)+'</p><small>'+new Date(item.time).toLocaleString()+'</small></div></article>').join(""):'<div class="notification-empty">No Notifications <p>New simulator activity will appear here.</p></div>');
  panel.classList.remove("hidden");
  panel.querySelector(".notification-close").addEventListener("click",()=>panel.classList.add("hidden"));
  panel.querySelector(".notification-clear").addEventListener("click",()=>{storage.set("notifications","[]");updateLockNotifications();renderNotificationCenter();});
}
$("lockNotice")?.addEventListener("click",renderNotificationCenter);
$("notificationTrigger")?.addEventListener("click",renderNotificationCenter);
updateLockNotifications();

// Mini App Store: install and launch web apps designed to run inside this simulator.
function installedMiniApps(){return readSavedList("mini-apps");}
function renderAppStore(){
  const content=$("appContent"),apps=installedMiniApps();
  content.innerHTML='<h2>Mini App Store</h2><p>Install lightweight web apps into this virtual iPhone. Only install sites you trust.</p><form class="miniapp-install"><label>App name<input name="name" maxlength="28" placeholder="e.g. My Dashboard" required></label><label>Website URL<input name="url" type="url" placeholder="https://example.com" required></label><button type="submit">＋ Install mini-app</button></form><h3 class="settings-heading">Installed Apps ('+apps.length+')</h3>'+(apps.length?'<div class="miniapp-list">'+apps.map(item=>'<div class="miniapp-row"><span class="miniapp-icon">'+escapeHTML(item.name.slice(0,1).toUpperCase())+'</span><span><b>'+escapeHTML(item.name)+'</b><small>'+escapeHTML(item.url)+'</small></span><button type="button" data-remove-miniapp="'+escapeHTML(item.id)+'" aria-label="Remove '+escapeHTML(item.name)+'">×</button></div>').join("")+'</div>':'<p class="empty-state">No mini-apps installed yet.</p>')+'<p class="settings-footnote">Mini-apps are websites shown in a restricted embedded frame. Some sites block embedding and may not load.</p>';
  content.querySelector(".miniapp-install").addEventListener("submit",event=>{
    event.preventDefault();
    const name=event.currentTarget.elements.name.value.trim(),raw=event.currentTarget.elements.url.value.trim();
    let url;try{url=new URL(raw);}catch{return simulatorToast("Enter a valid website URL");}
    if(!["https:","http:"].includes(url.protocol))return simulatorToast("Only HTTP or HTTPS websites are supported");
    const list=installedMiniApps();const id="mini-"+Date.now().toString(36);
    list.push({id,name,url:url.href});storage.set("mini-apps",JSON.stringify(list));
    addSimulatorNotification("Mini-app installed",name+" is ready on your Home Screen.");
    addMiniAppIcon({id,name});renderAppStore();simulatorToast(name+" installed");
  });
  content.querySelectorAll("[data-remove-miniapp]").forEach(button=>button.addEventListener("click",()=>{
    const id=button.dataset.removeMiniapp,list=installedMiniApps().filter(item=>item.id!==id);
    storage.set("mini-apps",JSON.stringify(list));document.querySelector('[data-app="'+id+'"]')?.remove();renderAppStore();simulatorToast("Mini-app removed");
  }));
}
function addMiniAppIcon(item){
  if(document.querySelector('[data-app="'+item.id+'"]'))return;
  const icon=document.createElement("button");icon.className="app-icon miniapp-home-icon";icon.dataset.app=item.id;
  const glyph=document.createElement("span");glyph.className="glyph blue";glyph.textContent=item.name.slice(0,1).toUpperCase();
  const label=document.createElement("small");label.textContent=item.name;
  icon.append(glyph,label);$("appGrid").appendChild(icon);
}
function openMiniApp(id){
  const item=installedMiniApps().find(app=>app.id===id);if(!item)return;
  if(musicTick){clearInterval(musicTick);musicTick=null;}
  showHome();home.classList.add("hidden");app.classList.remove("hidden");
  $("appTitle").textContent=item.name;$("screenState").textContent=item.name;currentApp=id;
  $("appContent").innerHTML='<div class="miniapp-toolbar"><span>Web mini-app · '+escapeHTML(new URL(item.url).hostname)+'</span><button type="button" class="miniapp-reload">↻ Reload</button></div><iframe class="miniapp-frame" title="'+escapeHTML(item.name)+'" src="'+escapeHTML(item.url)+'" sandbox="allow-forms allow-scripts" referrerpolicy="no-referrer"></iframe><p class="miniapp-warning">Restricted website view. External sign-in, pop-ups and some sites may not work.</p>';
  $("appContent").querySelector(".miniapp-reload").addEventListener("click",()=>{const frame=$("appContent").querySelector("iframe");frame.src=item.url;});
  applyAppTheme();
}
const openAppWithMiniApps=openApp;
openApp=function(name){
  if(name==="appstore"){if(musicTick){clearInterval(musicTick);musicTick=null;}showHome();home.classList.add("hidden");app.classList.remove("hidden");$("appTitle").textContent="App Store";$("screenState").textContent="App Store";currentApp="appstore";renderAppStore();applyAppTheme();return;}
  if(String(name).startsWith("mini-")){openMiniApp(name);return;}
  openAppWithMiniApps(name);
};
installedMiniApps().forEach(addMiniAppIcon);

// Notifications are generated by simulated user actions, never sent to the device OS.
const originalRenderMessagesForNotifications=renderMessages;
renderMessages=function(){
  originalRenderMessagesForNotifications();
  const form=$("appContent").querySelector(".message-compose");
  if(form)form.addEventListener("submit",()=>{const value=form.elements.message.value.trim();if(value)addSimulatorNotification("Messages","You sent: "+value);});
};
const originalRenderCalendarForNotifications=renderCalendar;
renderCalendar=function(){
  originalRenderCalendarForNotifications();
  const form=$("appContent").querySelector(".calendar-add");
  if(form)form.addEventListener("submit",()=>{const value=form.elements.event.value.trim();if(value)addSimulatorNotification("Calendar","Event added: "+value);});
};


// Home Screen editor: app pages, touch-friendly move controls, and widget layout.
(function initHomeScreenEditor(){
  const homeRoot=$("homeScreen"),appRoot=$("appGrid"),widgetRoot=homeRoot.querySelector(".widgets");
  if(!homeRoot||!appRoot||!widgetRoot)return;
  let editing=false,activePage=0;
  const getPageSize=()=>{const p=$("phone");if(p?.classList.contains("ipad-device"))return 15;if(p?.classList.contains("watch-device"))return 9;return 8;};
  const toolbar=document.createElement("div");
  toolbar.className="home-edit-toolbar";
  toolbar.innerHTML='<span class="home-page-title">Home Screen</span><button type="button" class="home-edit-toggle">Edit</button>';
  homeRoot.insertBefore(toolbar,widgetRoot);
  const pageNav=document.createElement("div");
  pageNav.className="home-page-nav";
  pageNav.innerHTML='<button type="button" class="home-page-prev" aria-label="Previous page">‹</button><div class="home-page-dots"></div><button type="button" class="home-page-next" aria-label="Next page">›</button>';
  homeRoot.insertBefore(pageNav,homeRoot.querySelector(".dock"));
  const widgetTools=document.createElement("div");
  widgetTools.className="widget-edit-tools";
  widgetRoot.after(widgetTools);
  const getIcons=()=>[...appRoot.querySelectorAll(".app-page .app-icon, :scope > .app-icon")];
  function orderIcons(){
    return getIcons().sort((x,y)=>Number(x.dataset.homeOrder||0)-Number(y.dataset.homeOrder||0));
  }
  function saveOrder(){
    const ids=getIcons().map((el,i)=>{el.dataset.homeOrder=String(i);return el.dataset.app;});
    storage.set("icon-order",ids.join(","));
  }
  function syncOrderFromStorage(){
    const ids=storage.get("icon-order","");
    if(!ids)return;
    const map=new Map(getIcons().map(el=>[el.dataset.app,el]));
    const ordered=ids.split(",").map(id=>map.get(id)).filter(Boolean);
    getIcons().forEach(el=>{if(!ordered.includes(el))ordered.push(el);});
    ordered.forEach((el,i)=>{el.dataset.homeOrder=String(i);});
    ordered.forEach(el=>appRoot.appendChild(el));
  }
  function decorateIcons(){
    getIcons().forEach(icon=>{
      icon.draggable=editing;
      let controls=icon.querySelector(".home-icon-tools");
      if(!controls){
        controls=document.createElement("span");controls.className="home-icon-tools";
        controls.innerHTML='<button type="button" data-icon-move="-1" aria-label="Move app left">‹</button><button type="button" data-icon-move="1" aria-label="Move app right">›</button>';
        icon.appendChild(controls);
      }
      controls.hidden=!editing;
    });
  }
  function renderPages(){
    const icons=getIcons();
    const existing=[...appRoot.querySelectorAll(".app-page")];
    existing.forEach(page=>page.remove());
    icons.forEach(icon=>icon.remove());
    const pageSize=getPageSize();
    const pages=[];
    for(let i=0;i<icons.length;i+=pageSize){
      const page=document.createElement("div");page.className="app-page";
      page.dataset.page=String(pages.length);
      icons.slice(i,i+pageSize).forEach(icon=>page.appendChild(icon));
      appRoot.appendChild(page);pages.push(page);
    }
    if(!pages.length){const page=document.createElement("div");page.className="app-page";appRoot.appendChild(page);pages.push(page);}
    activePage=Math.max(0,Math.min(activePage,pages.length-1));
    pages.forEach((page,i)=>page.classList.toggle("active",i===activePage));
    pageNav.querySelector(".home-page-dots").innerHTML=pages.map((_,i)=>'<button type="button" class="home-page-dot '+(i===activePage?"active":"")+'" data-page-index="'+i+'" aria-label="Go to page '+(i+1)+'"></button>').join("");
    toolbar.querySelector(".home-page-title").textContent="Home Screen · "+(activePage+1)+"/"+pages.length;
    pageNav.querySelector(".home-page-prev").disabled=activePage===0;
    pageNav.querySelector(".home-page-next").disabled=activePage===pages.length-1;
    decorateIcons();
  }
  window.isiplayRefreshHomeLayout=renderPages;
  window.isiplayChangeHomePage=function(delta){const pageSize=getPageSize();activePage=Math.max(0,Math.min(Math.ceil(getIcons().length/pageSize)-1,activePage+delta));renderPages();};
  function setEditing(value){
    editing=value;homeRoot.classList.toggle("home-editing",editing);
    toolbar.querySelector(".home-edit-toggle").textContent=editing?"Done":"Edit";
    widgetTools.innerHTML=editing?'<span>Widgets</span><button type="button" data-widget-move="-1" aria-label="Move widgets left">‹</button><button type="button" data-widget-move="1" aria-label="Move widgets right">›</button><button type="button" class="widget-visibility">Hide widgets</button>':'';
    const hidden=storage.get("widgets-hidden","0")==="1";
    widgetRoot.classList.toggle("widgets-hidden",hidden);
    if(editing)widgetTools.querySelector(".widget-visibility").textContent=hidden?"Show widgets":"Hide widgets";
    decorateIcons();
  }
  function moveIcon(icon,direction){
    const icons=getIcons(),index=icons.indexOf(icon),target=index+direction;
    if(index<0||target<0||target>=icons.length)return;
    [icons[index],icons[target]]=[icons[target],icons[index]];
    icons.forEach((el,i)=>appRoot.appendChild(el));
    activePage=Math.floor(target/getPageSize());saveOrder();renderPages();
  }
  toolbar.querySelector(".home-edit-toggle").addEventListener("click",()=>setEditing(!editing));
  pageNav.addEventListener("click",event=>{
    const dot=event.target.closest("[data-page-index]");
    if(dot){activePage=Number(dot.dataset.pageIndex);renderPages();return;}
    if(event.target.closest(".home-page-prev"))activePage=Math.max(0,activePage-1);
    if(event.target.closest(".home-page-next"))activePage=Math.min(Math.ceil(getIcons().length/getPageSize())-1,activePage+1);
    renderPages();
  });
  appRoot.addEventListener("click",event=>{
    const move=event.target.closest("[data-icon-move]");
    if(!move||!editing)return;
    event.preventDefault();event.stopPropagation();
    moveIcon(move.closest(".app-icon"),Number(move.dataset.iconMove));
  });
  appRoot.addEventListener("dragstart",event=>{
    const icon=event.target.closest(".app-icon");
    if(!editing||!icon){event.preventDefault();return;}
    event.dataTransfer.setData("text/plain",icon.dataset.app);
    event.dataTransfer.effectAllowed="move";
  });
  appRoot.addEventListener("dragover",event=>{if(editing&&event.target.closest(".app-icon"))event.preventDefault();});
  appRoot.addEventListener("drop",event=>{
    if(!editing)return;
    const target=event.target.closest(".app-icon"),id=event.dataTransfer.getData("text/plain");
    const source=getIcons().find(el=>el.dataset.app===id);
    if(!target||!source||target===source)return;
    event.preventDefault();
    const r=target.getBoundingClientRect();
    target.parentElement.insertBefore(source,event.clientY>r.top+r.height/2?target.nextSibling:target);
    const icons=getIcons();icons.forEach((el,i)=>el.dataset.homeOrder=String(i));
    activePage=Number(target.closest(".app-page").dataset.page)||0;saveOrder();renderPages();
  });
  widgetTools.addEventListener("click",event=>{
    const move=event.target.closest("[data-widget-move]");
    if(move){const widgets=[...widgetRoot.children],direction=Number(move.dataset.widgetMove);if(direction<0)widgetRoot.insertBefore(widgets[1],widgets[0]);else widgetRoot.insertBefore(widgets[0],widgets[1]);storage.set("widget-order",[...widgetRoot.children].map(x=>x.classList.contains("weather-widget")?"weather":"calendar").join(","));return;}
    if(event.target.closest(".widget-visibility")){const hide=!widgetRoot.classList.contains("widgets-hidden");widgetRoot.classList.toggle("widgets-hidden",hide);storage.set("widgets-hidden",hide?"1":"0");event.target.textContent=hide?"Show widgets":"Hide widgets";}
  });
  const savedWidgetOrder=storage.get("widget-order","");
  if(savedWidgetOrder){savedWidgetOrder.split(",").forEach(key=>{const widget=widgetRoot.querySelector(key==="weather"?".weather-widget":".calendar-widget");if(widget)widgetRoot.appendChild(widget);});}
  syncOrderFromStorage();renderPages();setEditing(false);
  const observer=new MutationObserver(records=>{
    if(records.some(record=>[...record.addedNodes].some(node=>node.nodeType===1&&node.matches?.(".app-icon")&&node.parentElement===appRoot))){
      syncOrderFromStorage();renderPages();
    }
  });
  observer.observe(appRoot,{childList:true});
  const originalShowHome=showHome;
  showHome=function(){originalShowHome();setEditing(false);};
})();


// Spotlight Search: quickly find and launch installed simulator apps.
(function initSpotlightSearch(){
  const homeRoot=$("homeScreen"),appRoot=$("appGrid"),toolbar=homeRoot?.querySelector(".home-edit-toolbar");
  if(!homeRoot||!appRoot||!toolbar)return;
  const searchButton=document.createElement("button");
  searchButton.type="button";searchButton.className="home-search-toggle";searchButton.textContent="⌕ Search";
  searchButton.setAttribute("aria-label","Open Spotlight Search");
  toolbar.insertBefore(searchButton,toolbar.querySelector(".home-edit-toggle"));
  const panel=document.createElement("section");
  panel.className="spotlight-panel hidden";panel.setAttribute("role","dialog");panel.setAttribute("aria-modal","true");panel.setAttribute("aria-label","Spotlight Search");
  panel.innerHTML='<form class="spotlight-form"><span aria-hidden="true">⌕</span><input type="search" class="spotlight-input" placeholder="Search apps" autocomplete="off" aria-label="Search installed apps"><button type="button" class="spotlight-dismiss" aria-label="Close search">×</button></form><div class="spotlight-results" role="listbox"></div><p class="spotlight-hint">Search installed apps · Press Enter to search the web</p>';
  homeRoot.appendChild(panel);
  const input=panel.querySelector(".spotlight-input"),results=panel.querySelector(".spotlight-results");
  function close(){panel.classList.add("hidden");input.value="";results.replaceChildren();}
  function open(){if(homeRoot.classList.contains("hidden"))return;panel.classList.remove("hidden");render("");input.focus();}
  function installed(){
    return [...appRoot.querySelectorAll(".app-icon[data-app]")].map(button=>({
      id:button.dataset.app,
      name:button.querySelector("small")?.textContent?.trim()||button.dataset.app,
      glyph:button.querySelector(".glyph")?.textContent?.trim()||"▦",
      className:button.querySelector(".glyph")?.className||"glyph blue"
    }));
  }
  function render(query){
    const q=query.trim().toLocaleLowerCase();
    const matches=installed().filter(item=>!q||item.name.toLocaleLowerCase().includes(q)||item.id.toLocaleLowerCase().includes(q)).slice(0,9);
    results.replaceChildren();
    matches.forEach(item=>{
      const button=document.createElement("button");button.type="button";button.className="spotlight-result";button.dataset.spotlightApp=item.id;button.setAttribute("role","option");
      const glyph=document.createElement("span");glyph.className=item.className;glyph.textContent=item.glyph;
      const label=document.createElement("span");label.textContent=item.name;
      const arrow=document.createElement("small");arrow.textContent="›";
      button.append(glyph,label,arrow);results.appendChild(button);
    });
    if(!matches.length){const empty=document.createElement("p");empty.className="spotlight-empty";empty.textContent=q?"No matching apps. Press Enter to search the web.":"No apps available.";results.appendChild(empty);}
  }
  searchButton.addEventListener("click",open);
  panel.querySelector(".spotlight-dismiss").addEventListener("click",close);
  panel.addEventListener("click",event=>{if(event.target===panel)close();});
  input.addEventListener("input",()=>render(input.value));
  panel.querySelector(".spotlight-form").addEventListener("submit",event=>{
    event.preventDefault();const query=input.value.trim();if(!query)return;
    const first=installed().find(item=>item.name.toLocaleLowerCase().includes(query.toLocaleLowerCase())||item.id.toLocaleLowerCase()===query.toLocaleLowerCase());
    if(first){close();openApp(first.id);}else{close();if(window.isiplaySafariOpen)window.isiplaySafariOpen(query);else openApp("safari");}
  });
  results.addEventListener("click",event=>{
    const button=event.target.closest("[data-spotlight-app]");if(!button)return;
    const id=button.dataset.spotlightApp;close();openApp(id);
  });
  document.addEventListener("keydown",event=>{
    if(event.key==="Escape"&&!panel.classList.contains("hidden")){close();return;}
    if((event.metaKey||event.ctrlKey)&&event.key.toLowerCase()==="k"&&!homeRoot.classList.contains("hidden")){
      event.preventDefault();open();
    }
  });
  const originalShowHomeForSpotlight=showHome;
  showHome=function(){originalShowHomeForSpotlight();close();};
})();


// iPhone-style interactive polish: tappable widgets, actionable notifications and Control Center sliders.
(function initPhonePolish(){
  const homeRoot=$("homeScreen"),widgetRoot=homeRoot?.querySelector(".widgets"),panel=$("notificationCenter"),ccRoot=$("controlCenter");
  if(widgetRoot){
    widgetRoot.querySelectorAll(".widget").forEach(widget=>{
      const appName=widget.classList.contains("weather-widget")?"weather":"calendar";
      widget.dataset.widgetOpen=appName;widget.setAttribute("role","button");widget.setAttribute("tabindex","0");
      widget.setAttribute("aria-label","Open "+appName+" app");
    });
    const launchWidget=event=>{
      const widget=event.target.closest("[data-widget-open]");if(!widget)return;
      if(homeRoot.classList.contains("home-editing"))return;
      event.preventDefault();event.stopPropagation();openApp(widget.dataset.widgetOpen);
    };
    widgetRoot.addEventListener("click",launchWidget);
    widgetRoot.addEventListener("keydown",event=>{if(event.key==="Enter"||event.key===" "){launchWidget(event);}});
  }

  const originalAddNotification=addSimulatorNotification;
  addSimulatorNotification=function(title,body){
    originalAddNotification(title,body);
    const items=getNotifications();
    if(items.length){
      const item=items[0];
      if(title==="Messages")item.appId="messages";
      else if(title==="Calendar")item.appId="calendar";
      else if(title==="Mini-app installed")item.appId="appstore";
      storage.set("notifications",JSON.stringify(items));
    }
  };
  const oldRenderNotifications=renderNotificationCenter;
  renderNotificationCenter=function(){
    oldRenderNotifications();
    panel.querySelectorAll(".notification-card").forEach((card,index)=>{
      const item=getNotifications()[index];if(!item)return;
      const appId=item.appId||(item.title==="Messages"?"messages":item.title==="Calendar"?"calendar":item.title==="Mini-app installed"?"appstore":"");
      if(!appId)return;
      card.dataset.openApp=appId;card.setAttribute("role","button");card.setAttribute("tabindex","0");card.setAttribute("aria-label","Open "+item.title);
    });
    const launchNotification=event=>{
      const card=event.target.closest("[data-open-app]");if(!card)return;
      const appId=card.dataset.openApp;
      panel.classList.add("hidden");showHome();openApp(appId);
    };
    panel.onclick=launchNotification;
    panel.onkeydown=event=>{
      if((event.key==="Enter"||event.key===" ")&&event.target.closest("[data-open-app]"))launchNotification(event);
    };
  }

  if(ccRoot){
    const sliders=[...ccRoot.querySelectorAll(".cc-slider")];
    sliders.forEach((row,index)=>{
      const label=row.querySelector("span");
      const range=document.createElement("input");
      range.type="range";range.min="0";range.max="100";range.step="1";
      range.className="cc-range";range.setAttribute("aria-label",index===0?"Screen brightness":"Media volume");
      range.value=storage.get(index===0?"brightness":"media-volume",index===0?"100":"65");
      const updateFill=()=>range.style.setProperty("--range-fill",range.value+"%");updateFill();
      row.querySelector("div")?.replaceWith(range);
      if(label)label.textContent=index===0?"☼":"♫";
      range.addEventListener("input",()=>{
        updateFill();
        if(index===0){
          storage.set("brightness",range.value);
          if(typeof applyBrightness==="function")applyBrightness();
        }else storage.set("media-volume",range.value);
      });
    });
  }
})();


// Dynamic Island: interactive demo for music and simulated calls.
let islandExpanded = false;
let islandCallState = "idle";
let islandCallNumber = "Unknown caller";
let islandCallSeconds = 0;
let islandCallTimer = null;
const dynamicIsland = document.querySelector(".dynamic-island");

function islandEscape(value) {
  return String(value).replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
}
function islandMusicState() {
  const index = Math.max(0, Math.min(musicTracks.length - 1, Number(storage.get("music-track", "0")) || 0));
  return { track: musicTracks[index], playing: storage.get("music-playing", "0") === "1", index };
}
function syncDynamicIsland() {
  if (window.isiplayIsland) {
    if (islandCallState === "incoming") {
      window.isiplayIsland.set("call", {
        title: islandCallNumber,
        subtitle: "Incoming call · Demo",
        compactText: "Call",
        app: "phone",
        hideOpen: true,
        actions: [
          { id: "decline", label: "Decline", danger: true },
          { id: "accept", label: "Accept", primary: true }
        ],
        onAction: act => { if (act === "accept") startIslandCall(); else if (act === "decline") endIslandCall(); }
      });
    } else if (islandCallState === "active") {
      const mins = String(Math.floor(islandCallSeconds / 60)).padStart(2, "0");
      const secs = String(islandCallSeconds % 60).padStart(2, "0");
      window.isiplayIsland.set("call", {
        title: islandCallNumber,
        subtitle: "Call in progress",
        compactText: mins + ":" + secs,
        app: "phone",
        hideOpen: true,
        actions: [{ id: "end", label: "End", danger: true }],
        onAction: act => { if (act === "end") endIslandCall(); }
      });
    } else {
      window.isiplayIsland.clear("call");
    }
    const music = islandMusicState();
    if (music.playing) {
      window.isiplayIsland.set("music", {
        title: music.track.title,
        subtitle: music.track.artist,
        compactText: Math.floor((Number(storage.get("music-time", "0")) || 0) / 60) + ":" + String((Number(storage.get("music-time", "0")) || 0) % 60).padStart(2, "0"),
        app: "music",
        actions: [
          { id: "prev", label: "|◀" },
          { id: "toggle", label: "Pause", primary: true },
          { id: "next", label: "▶|" }
        ],
        onAction: act => {
          if (act === "toggle") {
            const next = storage.get("music-playing", "0") !== "1";
            storage.set("music-playing", next ? "1" : "0");
            if (currentApp === "music") renderMusic();
            else syncDynamicIsland();
          } else if (act === "next" || act === "prev") {
            const cur = islandMusicState();
            const nextIdx = (cur.index + (act === "next" ? 1 : -1) + musicTracks.length) % musicTracks.length;
            storage.set("music-track", String(nextIdx));
            storage.set("music-time", "0");
            storage.set("music-playing", "1");
            if (currentApp === "music") renderMusic();
            else syncDynamicIsland();
          }
        }
      });
    } else {
      window.isiplayIsland.clear("music");
    }
    return;
  }
  if (!dynamicIsland) return;
  const music = islandMusicState();
  const hasMusic = music.playing;
  dynamicIsland.classList.toggle("island-expanded", islandExpanded);
  dynamicIsland.classList.toggle("island-playing", hasMusic);
  dynamicIsland.classList.toggle("island-call", islandCallState !== "idle");
  dynamicIsland.setAttribute("role", "button");
  dynamicIsland.setAttribute("tabindex", "0");
  dynamicIsland.setAttribute("aria-label", islandExpanded ? "Collapse Dynamic Island" : "Expand Dynamic Island");
  if (islandCallState === "incoming") {
    dynamicIsland.innerHTML = '<div class="island-compact"><span class="island-call-dot"></span><span>Incoming call</span></div>' +
      (islandExpanded ? '<div class="island-expanded-content island-call-content"><div class="island-caller-avatar">☎</div><div class="island-call-copy"><b>' + islandEscape(islandCallNumber) + '</b><small>Incoming call · Demo</small></div><button type="button" data-island-action="decline" class="island-decline">×</button><button type="button" data-island-action="accept" class="island-accept">✓</button></div>' : '');
  } else if (islandCallState === "active") {
    const mins = String(Math.floor(islandCallSeconds / 60)).padStart(2, "0");
    const secs = String(islandCallSeconds % 60).padStart(2, "0");
    dynamicIsland.innerHTML = '<div class="island-compact"><span class="island-call-dot"></span><span>' + mins + ':' + secs + '</span></div>' +
      (islandExpanded ? '<div class="island-expanded-content island-call-content"><div class="island-caller-avatar">☎</div><div class="island-call-copy"><b>' + islandEscape(islandCallNumber) + '</b><small>Call in progress</small></div><button type="button" data-island-action="end" class="island-decline island-end-call">End</button></div>' : '');
  } else if (hasMusic) {
    dynamicIsland.innerHTML = '<div class="island-compact island-music-compact"><span class="island-mini-art">♫</span><span class="island-equalizer"><i></i><i></i><i></i></span></div>' +
      (islandExpanded ? '<div class="island-expanded-content island-music-content"><div class="island-track-art">♫</div><div class="island-track-copy"><b>' + islandEscape(music.track.title) + '</b><small>' + islandEscape(music.track.artist) + '</small></div><div class="island-music-actions"><button type="button" data-island-action="previous" aria-label="Previous track">|◀</button><button type="button" data-island-action="toggle-music" aria-label="Pause music">Ⅱ</button><button type="button" data-island-action="next" aria-label="Next track">▶|</button></div></div>' : '');
  } else {
    dynamicIsland.innerHTML = islandExpanded ? '<div class="island-expanded-content island-idle-content"><span>ISIPlay</span><small>Dynamic Island</small><button type="button" data-island-action="collapse" aria-label="Collapse">⌃</button></div>' : '';
  }
}
function startIslandIncomingCall(number) {
  if (islandCallTimer) clearInterval(islandCallTimer);
  islandCallState = "incoming";
  islandCallNumber = number || "Unknown caller";
  islandCallSeconds = 0;
  islandExpanded = true;
  syncDynamicIsland();
}
function startIslandCall() {
  islandCallState = "active";
  islandCallSeconds = 0;
  if (islandCallTimer) clearInterval(islandCallTimer);
  islandCallTimer = setInterval(() => { islandCallSeconds++; syncDynamicIsland(); }, 1000);
  syncDynamicIsland();
}
function endIslandCall() {
  if (islandCallTimer) clearInterval(islandCallTimer);
  islandCallTimer = null;
  islandCallState = "idle";
  islandExpanded = false;
  syncDynamicIsland();
}
if (dynamicIsland) {
  dynamicIsland.addEventListener("click", event => {
    if (window.isiplayIsland) return;
    const action = event.target.closest("[data-island-action]")?.dataset.islandAction;
    if (action === "accept") { startIslandCall(); return; }
    if (action === "decline" || action === "end") { endIslandCall(); return; }
    if (action === "collapse") { islandExpanded = false; syncDynamicIsland(); return; }
    if (action === "toggle-music") {
      const next = storage.get("music-playing", "0") !== "1";
      storage.set("music-playing", next ? "1" : "0");
      if (currentApp === "music") renderMusic();
      else syncDynamicIsland();
      return;
    }
    if (action === "next" || action === "previous") {
      const current = islandMusicState();
      const nextIndex = (current.index + (action === "next" ? 1 : -1) + musicTracks.length) % musicTracks.length;
      storage.set("music-track", String(nextIndex));
      storage.set("music-time", "0");
      storage.set("music-playing", "1");
      if (currentApp === "music") renderMusic();
      else syncDynamicIsland();
      return;
    }
    if (!event.target.closest("button")) { islandExpanded = !islandExpanded; syncDynamicIsland(); }
  });
  dynamicIsland.addEventListener("keydown", event => {
    if (window.isiplayIsland) return;
    if (event.key === "Enter" || event.key === " ") {
      if (event.target === dynamicIsland) { event.preventDefault(); islandExpanded = !islandExpanded; syncDynamicIsland(); }
    }
  });
}
const previousRenderPhoneForIsland = renderPhone;
renderPhone = function() {
  previousRenderPhoneForIsland();
  const content = $("appContent");
  const incoming = document.createElement("button");
  incoming.type = "button";
  incoming.className = "simulate-incoming-call";
  incoming.textContent = "Simulate incoming call";
  incoming.addEventListener("click", () => startIslandIncomingCall("ISIPlay Demo"));
  content.querySelector(".dial-actions")?.after(incoming);
  const callButton = content.querySelector(".dial-call");
  if (callButton) {
    callButton.addEventListener("click", () => {
      const number = content.querySelector(".dial-display")?.textContent;
      if (number && number !== "Enter a number") {
        islandCallNumber = number;
        islandExpanded = true;
        startIslandCall();
        simulatorToast("Simulated call connected · End it from Dynamic Island");
      }
    });
  }
};
setInterval(() => {
  if (dynamicIsland && islandCallState === "idle") syncDynamicIsland();
}, 1000);
syncDynamicIsland();


// iOS-style App Switcher with recent apps and swipe-up-and-hold gesture.
let appSwitcherPanel = null;
let recentSimulatorApps = [];
function loadRecentSimulatorApps() {
  try { recentSimulatorApps = JSON.parse(storage.get("recent-apps", "[]")) || []; }
  catch { recentSimulatorApps = []; }
  recentSimulatorApps = recentSimulatorApps.filter(name => appData[name]).slice(0, 8);
}
function rememberSimulatorApp(name) {
  if (!appData[name]) return;
  recentSimulatorApps = [name, ...recentSimulatorApps.filter(item => item !== name)].slice(0, 8);
  storage.set("recent-apps", JSON.stringify(recentSimulatorApps));
}
function ensureAppSwitcher() {
  if (appSwitcherPanel) return appSwitcherPanel;
  appSwitcherPanel = document.createElement("section");
  appSwitcherPanel.className = "app-switcher hidden";
  appSwitcherPanel.id = "appSwitcher";
  appSwitcherPanel.setAttribute("aria-label", "App Switcher");
  appSwitcherPanel.innerHTML = '<div class="switcher-top"><span>App Switcher</span><button type="button" data-switcher-action="close">Done</button></div><div class="switcher-cards"></div><p class="switcher-hint">Tap an app to return · Swipe up or close to dismiss</p>';
  $("screen").appendChild(appSwitcherPanel);
  appSwitcherPanel.addEventListener("click", event => {
    const close = event.target.closest('[data-switcher-action="close"]');
    if (close) { hideAppSwitcher(); return; }
    const remove = event.target.closest("[data-remove-app]");
    if (remove) {
      event.stopPropagation();
      const name = remove.dataset.removeApp;
      recentSimulatorApps = recentSimulatorApps.filter(item => item !== name);
      storage.set("recent-apps", JSON.stringify(recentSimulatorApps));
      renderAppSwitcher();
      return;
    }
    const card = event.target.closest("[data-resume-app]");
    if (card) { const name = card.dataset.resumeApp; hideAppSwitcher(); openApp(name); }
  });
  return appSwitcherPanel;
}
function renderAppSwitcher() {
  const panel = ensureAppSwitcher(),list = [...new Set([currentApp,...recentSimulatorApps].filter(name=>name&&appData[name]))];
  const cards = panel.querySelector(".switcher-cards");
  cards.innerHTML = list.length ? list.map(name => {
    const title = appData[name].title;
    return '<button type="button" class="switcher-card" data-resume-app="'+name+'"><span class="switcher-card-top"><b>'+escapeHTML(title)+'</b><span data-remove-app="'+name+'" role="button" tabindex="0" aria-label="Close '+escapeHTML(title)+'">×</span></span><span class="switcher-preview"><i>'+escapeHTML(title.slice(0,1))+'</i><small>'+escapeHTML(title)+'</small></span></button>';
  }).join("") : '<div class="switcher-empty">No recent apps</div>';
}
function showAppSwitcher() {
  if (locked || !currentApp) return;
  renderAppSwitcher();
  app.classList.add("hidden");
  home.classList.add("hidden");
  cc.classList.add("hidden");
  $("notificationCenter")?.classList.add("hidden");
  ensureAppSwitcher().classList.remove("hidden");
  $("screenState").textContent = "App Switcher";
}
function hideAppSwitcher() {
  if (!appSwitcherPanel) return;
  appSwitcherPanel.classList.add("hidden");
  if (currentApp) { app.classList.remove("hidden"); $("screenState").textContent = appData[currentApp]?.title || "App"; }
  else { home.classList.remove("hidden"); $("screenState").textContent = "Home"; }
}
loadRecentSimulatorApps();
const openAppBeforeSwitcher = openApp;
openApp = function(name) {
  openAppBeforeSwitcher(name);
  rememberSimulatorApp(name);
};


// Face ID-style unlock animation (visual simulation only; no camera access).
let faceIDTimer = null;
let faceIDScanning = false;
function simulateFaceIDUnlock() {
  if (!locked || faceIDScanning) return;
  faceIDScanning = true;
  const screen = $("screen");
  let overlay = $("faceIDOverlay");
  if (!overlay) {
    overlay = document.createElement("div");
    overlay.id = "faceIDOverlay";
    overlay.className = "face-id-overlay";
    overlay.innerHTML = '<div class="face-id-card" role="status" aria-live="polite"><div class="face-id-symbol"><svg viewBox="0 0 64 64" aria-hidden="true"><path d="M21 8H13a5 5 0 0 0-5 5v8M43 8h8a5 5 0 0 1 5 5v8M8 43v8a5 5 0 0 0 5 5h8M56 43v8a5 5 0 0 1-5 5h-8M22 26v3m20-3v3M23 42c5 5 13 5 18 0" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg><i></i></div><strong class="face-id-status">Looking for Face ID</strong><small>Keep your face in view</small><button type="button" class="face-id-cancel">Cancel</button></div>';
    overlay.dataset.faceIdGraphic = overlay.querySelector(".face-id-symbol").innerHTML;
    screen.appendChild(overlay);
    overlay.querySelector(".face-id-cancel").addEventListener("click", cancelFaceID);
    const card = overlay.querySelector(".face-id-card");
    const passcodeLink = document.createElement("button");
    passcodeLink.type = "button";
    passcodeLink.className = "face-id-passcode-link";
    passcodeLink.textContent = "Use Passcode";
    const passcodePanel = document.createElement("div");
    passcodePanel.className = "face-id-passcode-panel";
    passcodePanel.innerHTML = '<div class="face-id-dots" aria-label="Six digit passcode"><i></i><i></i><i></i><i></i><i></i><i></i></div><small>Demo mode · any 6 digits</small><div class="face-id-keypad">' + ["1","2","3","4","5","6","7","8","9","","0","⌫"].map(digit => digit ? '<button type="button" data-passcode-key="' + digit + '">' + digit + '</button>' : '<span></span>').join("") + '</div>';
    card.append(passcodeLink, passcodePanel);
    let enteredPasscode = "";
    const updatePasscodeDots = () => passcodePanel.querySelectorAll(".face-id-dots i").forEach((dot,index)=>dot.classList.toggle("filled",index<enteredPasscode.length));
    const resetPasscode = () => { enteredPasscode=""; updatePasscodeDots(); };
    passcodeLink.addEventListener("click", () => {
      clearTimeout(faceIDTimer);
      overlay.classList.remove("face-id-scanning");
      overlay.classList.add("face-id-passcode-mode");
      overlay.querySelector(".face-id-status").textContent = "Enter Passcode";
      resetPasscode();
    });
    passcodePanel.querySelectorAll("[data-passcode-key]").forEach(key => key.addEventListener("click", () => {
      const value=key.dataset.passcodeKey;
      if(value==="⌫") enteredPasscode=enteredPasscode.slice(0,-1);
      else if(enteredPasscode.length<6) enteredPasscode+=value;
      updatePasscodeDots();
      if(enteredPasscode.length===6){
        overlay.querySelector(".face-id-status").textContent="Passcode accepted";
        passcodePanel.classList.add("accepted");
        faceIDTimer=setTimeout(()=>{faceIDScanning=false;overlay.classList.remove("visible","face-id-passcode-mode");showHome();},450);
      }
    }));
    overlay._resetPasscode = resetPasscode;
  }
  const faceSymbol = overlay.querySelector(".face-id-symbol");
  if (faceSymbol && overlay.dataset.faceIdGraphic) faceSymbol.innerHTML = overlay.dataset.faceIdGraphic;
  overlay.classList.remove("face-id-success", "face-id-passcode-mode");
  overlay.querySelector(".face-id-passcode-panel")?.classList.remove("accepted");
  overlay._resetPasscode?.();
  overlay.classList.add("visible", "face-id-scanning");
  overlay.querySelector(".face-id-status").textContent = "Looking for Face ID";
  clearTimeout(faceIDTimer);
  faceIDTimer = setTimeout(() => {
    if (!locked || !overlay.isConnected) return cancelFaceID();
    overlay.classList.remove("face-id-scanning");
    overlay.classList.add("face-id-success");
    overlay.querySelector(".face-id-status").textContent = "Face ID recognized";
    overlay.querySelector(".face-id-symbol").innerHTML = '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="m15 33 11 11 23-25" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    faceIDTimer = setTimeout(() => {
      faceIDScanning = false;
      overlay.classList.remove("visible", "face-id-success");
      showHome();
    }, 520);
  }, 1250);
}
function cancelFaceID() {
  clearTimeout(faceIDTimer);
  faceIDScanning = false;
  const overlay = $("faceIDOverlay");
  if (overlay) overlay.classList.remove("visible", "face-id-scanning", "face-id-success");
}


/* ISIPlay iOS feature expansion: Lock Screen Studio, grouped alerts, assistant,
   richer multitasking, Home Screen appearance, device utilities, and Store discovery. */
(function initNextFeaturePack(){
  const screen=$("screen");
  if(!screen)return;
  const lockTools=document.createElement("button");
  lockTools.type="button";lockTools.className="lock-customize-button";lockTools.textContent="Customize";
  $("lockScreen").appendChild(lockTools);
  const lockStudio=document.createElement("section");
  lockStudio.className="lock-studio hidden";
  lockStudio.innerHTML='<div class="feature-sheet-head"><b>Lock Screen Studio</b><button type="button" data-lock-close>Done</button></div><p>Personalize your virtual iPhone Lock Screen.</p><label>Clock style<select data-lock-clock><option value="classic">Classic</option><option value="rounded">Rounded</option><option value="bold">Bold</option></select></label><label>Clock color<select data-lock-color><option value="white">White</option><option value="warm">Warm</option><option value="mint">Mint</option></select></label><label class="feature-check"><input type="checkbox" data-lock-date checked> Show date</label><label class="feature-check"><input type="checkbox" data-lock-shortcuts checked> Show quick actions</label><div class="feature-note">Lock Screen settings are saved in this browser.</div>';
  screen.appendChild(lockStudio);
  const lockTime=$("lockTime"),lockDate=$("lockDate"),lockBottom=$("lockScreen").querySelector(".lock-bottom");
  function applyLockStudio(){
    const clock=storage.get("lock-clock","classic"),color=storage.get("lock-color","white");
    lockTime.classList.remove("lock-clock-rounded","lock-clock-bold");
    if(clock==="rounded")lockTime.classList.add("lock-clock-rounded");
    if(clock==="bold")lockTime.classList.add("lock-clock-bold");
    $("lockScreen").dataset.clockColor=color;
    lockDate.classList.toggle("hidden",storage.get("lock-date","1")!=="1");
    lockBottom.classList.toggle("hidden",storage.get("lock-shortcuts","1")!=="1");
  }
  lockTools.addEventListener("click",()=>{lockStudio.classList.remove("hidden");lockStudio.querySelector("[data-lock-clock]").value=storage.get("lock-clock","classic");lockStudio.querySelector("[data-lock-color]").value=storage.get("lock-color","white");lockStudio.querySelector("[data-lock-date]").checked=storage.get("lock-date","1")==="1";lockStudio.querySelector("[data-lock-shortcuts]").checked=storage.get("lock-shortcuts","1")==="1";});
  lockStudio.addEventListener("click",e=>{
    if(e.target.closest("[data-lock-close]")){lockStudio.classList.add("hidden");return;}
    if(e.target.matches("[data-lock-clock]"))storage.set("lock-clock",e.target.value);
    if(e.target.matches("[data-lock-color]"))storage.set("lock-color",e.target.value);
    if(e.target.matches("[data-lock-date]"))storage.set("lock-date",e.target.checked?"1":"0");
    if(e.target.matches("[data-lock-shortcuts]"))storage.set("lock-shortcuts",e.target.checked?"1":"0");
    applyLockStudio();
  });
  applyLockStudio();

  /* A lightweight assistant with local commands; no external AI service or account data. */
  appData.assistant={title:"Siri",html:""};
  const assistantIcon=document.createElement("button");
  assistantIcon.className="app-icon assistant-home-icon";assistantIcon.dataset.app="assistant";
  assistantIcon.innerHTML='<span class="glyph assistant-glyph">✦</span><small>Siri</small>';
  $("appGrid").appendChild(assistantIcon);
  function renderAssistant(){
    const content=$("appContent");
    content.innerHTML='<div class="assistant-orb">✦</div><h2>How can I help?</h2><p class="assistant-disclaimer">ISIPlay Assistant · Local demo assistant</p><div class="assistant-suggestions"><button data-assist="Open Settings">Open Settings</button><button data-assist="Change wallpaper">Change wallpaper</button><button data-assist="What time is it?">What time is it?</button><button data-assist="Show recent apps">Show recent apps</button></div><div class="assistant-chat" aria-live="polite"></div><form class="assistant-form"><input name="prompt" maxlength="180" placeholder="Ask me something…" required><button>↑</button></form>';
    const chat=content.querySelector(".assistant-chat");
    function reply(prompt){
      const q=prompt.toLowerCase();let answer="I can open simulator apps, show the time, and adjust a few local settings. Try “open Photos” or “change wallpaper”.";
      if(q.includes("time"))answer="The current time is "+new Date().toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"})+".";
      else if(q.includes("date"))answer="Today is "+new Date().toLocaleDateString([], {weekday:"long",year:"numeric",month:"long",day:"numeric"})+".";
      else if(q.includes("recent")||q.includes("switcher")){showAppSwitcher();answer="I opened the App Switcher for you.";}
      else if(q.includes("wallpaper")){openApp("settings");setTimeout(()=>renderSettingsPage("display"),0);answer="I opened Display & Brightness so you can choose a wallpaper.";}
      else if(q.startsWith("open ")){const wanted=q.slice(5).trim();const match=Object.keys(appData).find(key=>key===wanted||appData[key].title.toLowerCase()===wanted);if(match){openApp(match);answer="Opening "+appData[match].title+"."; }else answer="I couldn't find that simulator app.";}
      else if(q.includes("brightness")){answer="You can adjust brightness in Settings → Display & Brightness.";}
      chat.insertAdjacentHTML("beforeend",'<div class="assistant-user">'+escapeHTML(prompt)+'</div><div class="assistant-reply">'+escapeHTML(answer)+'</div>');
      chat.scrollTop=chat.scrollHeight;
    }
    content.querySelector(".assistant-form").addEventListener("submit",e=>{e.preventDefault();const input=e.currentTarget.elements.prompt;const value=input.value.trim();if(value)reply(value);input.value="";});
    content.querySelectorAll("[data-assist]").forEach(b=>b.addEventListener("click",()=>reply(b.dataset.assist)));
  }
  const beforeAssistantOpen=openApp;
  openApp=function(name){beforeAssistantOpen(name);if(name==="assistant")renderAssistant();};

  /* Group alerts by app and allow an alert to launch its related simulator app. */
  const beforeNotificationRender=renderNotificationCenter;
  renderNotificationCenter=function(){
    const panel=$("notificationCenter"),items=getNotifications();
    const groups=new Map();
    items.forEach(item=>{const key=item.title||"Notification";if(!groups.has(key))groups.set(key,[]);groups.get(key).push(item);});
    panel.innerHTML='<div class="notification-head"><div><small>ISIPlay</small><h2>Notification Center</h2></div><button type="button" class="notification-close">Done</button></div><div class="notification-actions"><span>'+items.length+' recent</span><button type="button" class="notification-clear">Clear all</button></div>'+
      (groups.size?[...groups.entries()].map(([title,list])=>'<section class="notification-group"><div class="notification-group-title"><b>'+escapeHTML(title)+'</b><span>'+list.length+'</span></div>'+list.map(item=>'<button type="button" class="notification-card notification-open" data-notification-app="'+(title.toLowerCase().includes("message")?"messages":title.toLowerCase().includes("calendar")?"calendar":"")+'"><span class="notification-app-icon">i</span><span><b>'+escapeHTML(item.title)+'</b><p>'+escapeHTML(item.body)+'</p><small>'+new Date(item.time).toLocaleString()+'</small></span></button>').join("")+'</section>').join(""):'<div class="notification-empty">No Notifications <p>New simulator activity will appear here.</p></div>');
    panel.classList.remove("hidden");
    panel.querySelector(".notification-close").addEventListener("click",()=>panel.classList.add("hidden"));
    panel.querySelector(".notification-clear").addEventListener("click",()=>{storage.set("notifications","[]");updateLockNotifications();renderNotificationCenter();});
    panel.querySelectorAll("[data-notification-app]").forEach(button=>button.addEventListener("click",()=>{const target=button.dataset.notificationApp;if(target){panel.classList.add("hidden");openApp(target);}}));
  };

  /* Home Screen appearance: icon scale, labels and a one-tap folder creator. */
  const homeTools=document.createElement("div");
  homeTools.className="home-appearance-tools";
  homeTools.innerHTML='<button type="button" data-home-size="compact">Compact icons</button><button type="button" data-home-size="normal">Default icons</button><button type="button" data-home-folder>＋ New folder</button>';
  $("homeScreen").appendChild(homeTools);
  function createHomeFolder(folder){
    if($("appGrid").querySelector('[data-folder-id="'+folder.id+'"]'))return;
    const button=document.createElement("button");button.type="button";button.className="app-icon home-folder";button.dataset.folderId=folder.id;
    button.innerHTML='<span class="glyph folder-glyph">▦</span><small>'+escapeHTML(folder.name)+'</small>';
    button.addEventListener("click",()=>{
      let panel=screen.querySelector(".home-folder-panel");if(panel)panel.remove();
      panel=document.createElement("section");panel.className="home-folder-panel";
      panel.innerHTML='<div class="feature-sheet-head"><b>'+escapeHTML(folder.name)+'</b><button type="button" data-folder-close>Done</button></div><div class="home-folder-apps"></div>';
      panel.querySelector("[data-folder-close]").addEventListener("click",()=>panel.remove());
      const list=panel.querySelector(".home-folder-apps");
      folder.apps.forEach(id=>{const data=appData[id];if(!data)return;const launch=document.createElement("button");launch.type="button";launch.textContent=data.title;launch.addEventListener("click",()=>{panel.remove();openApp(id);});list.appendChild(launch);});
      if(!list.children.length)list.textContent="This folder is empty.";
      screen.appendChild(panel);
    });
    $("appGrid").appendChild(button);
  }
  readSavedList("home-folders").forEach(createHomeFolder);
  function applyHomeAppearance(){
    $("homeScreen").dataset.iconSize=storage.get("home-icon-size","normal");
    $("homeScreen").classList.toggle("hide-app-labels",storage.get("home-labels","1")!=="1");
  }
  homeTools.addEventListener("click",e=>{
    const size=e.target.closest("[data-home-size]");if(size){storage.set("home-icon-size",size.dataset.homeSize);applyHomeAppearance();return;}
    if(e.target.closest("[data-home-folder]")){
      const available=[...$("appGrid").querySelectorAll(".app-icon[data-app]")].map(el=>el.dataset.app).filter(id=>id!=="assistant");
      const unique=[...new Set(available)].map(id=>({id,label:appData[id]?.title||id}));
      if(window.isiplaySheets?.openFolderCreator){
        window.isiplaySheets.openFolderCreator({
          availableApps:unique,
          onCreate:({name,apps})=>{
            const folder={id:"folder-"+Date.now().toString(36),name,apps};
            const folders=readSavedList("home-folders");folders.push(folder);storage.set("home-folders",JSON.stringify(folders));
            createHomeFolder(folder);simulatorToast("Folder created");
          }
        });
      }
    }
  });
  applyHomeAppearance();

  /* Expand Settings with useful device information and local utility controls. */
  const beforeSettingsPage=renderSettingsPage;
  renderSettingsPage=function(page){
    beforeSettingsPage(page);
    if(page!=="general")return;
    const content=$("appContent");
    const bytes=(()=>{let total=0;for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith("isiplay:"))total+=(localStorage.getItem(k)||"").length*2;}return total;})();
    const mb=(bytes/1048576).toFixed(2);
    const battery=storage.get("demo-battery","86");
    content.insertAdjacentHTML("beforeend",'<h3 class="settings-heading">Battery</h3><div class="settings-row"><span>Battery level</span><b>'+battery+'%</b></div><label class="utility-range">Demo battery level<input type="range" min="5" max="100" value="'+battery+'" data-demo-battery></label><h3 class="settings-heading">Storage</h3><div class="settings-row"><span>Simulator data used</span><b>'+mb+' MB</b></div><p class="settings-footnote">Estimate of this simulator’s local browser data only.</p><h3 class="settings-heading">Interaction</h3><button type="button" class="settings-row" data-haptics><span>Haptic feedback</span><b>'+(storage.get("haptics","On"))+'</b></button><button type="button" class="settings-row" data-labels><span>Home Screen labels</span><b>'+(storage.get("home-labels","1")==="1"?"On":"Off")+'</b></button>');
    content.querySelector("[data-demo-battery]").addEventListener("input",e=>{storage.set("demo-battery",e.target.value);content.querySelector(".settings-row b").textContent=e.target.value+"%";});
    content.querySelector("[data-haptics]").addEventListener("click",e=>{const next=storage.get("haptics","On")==="On"?"Off":"On";storage.set("haptics",next);e.currentTarget.querySelector("b").textContent=next;simulatorToast("Haptic feedback "+next);});
    content.querySelector("[data-labels]").addEventListener("click",e=>{const next=storage.get("home-labels","1")==="1"?"0":"1";storage.set("home-labels",next);applyHomeAppearance();e.currentTarget.querySelector("b").textContent=next==="1"?"On":"Off";});
  };

  /* App Switcher controls for clearing recents and showing lightweight previews. */
  const beforeSwitcherRender=renderAppSwitcher;
  renderAppSwitcher=function(){
    beforeSwitcherRender();
    const panel=ensureAppSwitcher();
    if(!panel.querySelector("[data-switcher-clear]")){
      const clear=document.createElement("button");clear.type="button";clear.className="switcher-clear-all";clear.dataset.switcherClear="1";clear.textContent="Close all";
      panel.querySelector(".switcher-top").appendChild(clear);
      clear.addEventListener("click",()=>{recentSimulatorApps=[];storage.set("recent-apps","[]");if(currentApp)recentSimulatorApps=[currentApp];renderAppSwitcher();});
    }
  };

  /* App Store discovery: searchable categories plus installable web app suggestions. */
  const beforeStoreRender=renderAppStore;
  renderAppStore=function(){
    beforeStoreRender();
    const content=$("appContent");
    const discovery=document.createElement("section");discovery.className="store-discovery";
    discovery.innerHTML='<h3 class="settings-heading">Discover mini-apps</h3><input class="store-search" type="search" placeholder="Search categories or ideas"><div class="store-categories"><button data-store-category="Productivity">Productivity</button><button data-store-category="Learning">Learning</button><button data-store-category="Tools">Tools</button><button data-store-category="Lifestyle">Lifestyle</button></div><div class="store-featured"></div><p class="settings-footnote">Suggestions are starter ideas, not verified third-party apps. Add only websites you trust.</p>';
    content.insertBefore(discovery,content.querySelector(".miniapp-install"));
    const ideas=[["Productivity","Task board","A personal task dashboard"],["Learning","Flashcards","A study and revision tool"],["Tools","Unit converter","A quick conversion utility"],["Lifestyle","Habit tracker","A daily habit journal"]];
    const featured=discovery.querySelector(".store-featured");
    const draw=(filter="")=>{const shown=ideas.filter(x=>x.join(" ").toLowerCase().includes(filter.toLowerCase()));featured.innerHTML=shown.map(x=>'<article class="store-idea"><span class="store-idea-icon">✦</span><span><b>'+x[1]+'</b><small>'+x[0]+' · '+x[2]+'</small></span><button type="button" data-store-idea="'+x[1]+'">Learn more</button></article>').join("")||'<p class="empty-state">No matching ideas.</p>';};
    draw();
    discovery.querySelector(".store-search").addEventListener("input",e=>draw(e.target.value));
    discovery.querySelectorAll("[data-store-category]").forEach(b=>b.addEventListener("click",()=>{discovery.querySelector(".store-search").value=b.dataset.storeCategory;draw(b.dataset.storeCategory);}));
    featured.addEventListener("click",e=>{const b=e.target.closest("[data-store-idea]");if(b)simulatorToast(b.dataset.storeIdea+" · add a trusted website below to install");});
  };
})();


/* ISIPlay iOS 0.2 feature suite: motion, battery, maps, rich messages,
   widgets, local mini-app authoring, Control Center and first-run setup. */
(function installFeatureSuite(){
  const screen=$("screen"),grid=$("appGrid");
  if(!screen||!grid)return;
  const safe=value=>String(value).replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
  const read=(key,fallback)=>storage.get(key,fallback);
  const write=(key,value)=>storage.set(key,String(value));

  /* 1. System-wide app transitions and gesture feedback. */
  const baseOpenApp=openApp;
  openApp=function(name){
    baseOpenApp(name);
    if(name==="maps")renderMaps();
    if(name==="messages")renderRichMessages();
    if(name==="battery")renderBattery();
    app.classList.remove("app-entering");void app.offsetWidth;app.classList.add("app-entering");
    setTimeout(()=>app.classList.remove("app-entering"),430);
  };
  const baseShowHome=showHome;
  showHome=function(){app.classList.add("app-exiting");setTimeout(()=>app.classList.remove("app-exiting"),180);baseShowHome();};
  const reduceMotion=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if(reduceMotion)document.documentElement.classList.add("reduce-motion");

  /* 2. Simulated battery lifecycle: explicit demo state, not hardware telemetry. */
  let batteryLevel=Math.max(1,Math.min(100,Number(read("demo-battery","86"))||86));
  let charging=read("demo-charging","0")==="1";
  let lowPower=read("demo-low-power","0")==="1";
  function paintBattery(){
    const fill=document.querySelector(".battery i");
    if(fill)fill.style.width=batteryLevel+"%";
    const icon=document.querySelector(".battery");
    if(icon){icon.title="Demo battery "+batteryLevel+"%"+(charging?" · Charging":"");icon.setAttribute("aria-label",icon.title);}
  }
  function saveBattery(){write("demo-battery",batteryLevel);write("demo-charging",charging?"1":"0");write("demo-low-power",lowPower?"1":"0");paintBattery();}
  paintBattery();
  setInterval(()=>{if(!charging&&batteryLevel>1){batteryLevel=Math.max(1,batteryLevel-(lowPower?0.25:0.5));saveBattery();}},60000);
  function renderBattery(){
    $("appContent").innerHTML='<h2>Battery</h2><div class="battery-hero"><div class="battery-large"><span></span></div><strong>'+Math.round(batteryLevel)+'%</strong><small>'+(charging?"Charging":"Not Charging")+'</small></div><div class="settings-row"><span>Charging</span><button type="button" data-battery-charge>'+(charging?"On":"Off")+'</button></div><div class="settings-row"><span>Low Power Mode</span><button type="button" data-battery-low>'+(lowPower?"On":"Off")+'</button></div><label class="utility-range">Demo battery level<input type="range" min="1" max="100" value="'+batteryLevel+'" data-battery-range></label><p class="settings-footnote">Battery level and charging are simulated and do not report your computer or phone battery.</p>';
    const content=$("appContent");
    content.querySelector("[data-battery-charge]").addEventListener("click",e=>{charging=!charging;e.currentTarget.textContent=charging?"On":"Off";content.querySelector(".battery-hero small").textContent=charging?"Charging":"Not Charging";saveBattery();});
    content.querySelector("[data-battery-low]").addEventListener("click",e=>{lowPower=!lowPower;e.currentTarget.textContent=lowPower?"On":"Off";saveBattery();});
    content.querySelector("[data-battery-range]").addEventListener("input",e=>{batteryLevel=Number(e.target.value);content.querySelector(".battery-hero strong").textContent=batteryLevel+"%";saveBattery();});
  }
  appData.battery={title:"Battery",html:"<h2>Battery</h2>"};
  const batteryIcon=document.createElement("button");batteryIcon.className="app-icon";batteryIcon.dataset.app="battery";batteryIcon.innerHTML='<span class="glyph green">ϟ</span><small>Battery</small>';grid.appendChild(batteryIcon);

  /* 3. Maps: searchable OpenStreetMap embed with browser-approved geolocation. */
  appData.maps={title:"Maps",html:"<h2>Maps</h2>"};
  const mapsIcon=document.createElement("button");mapsIcon.className="app-icon";mapsIcon.dataset.app="maps";mapsIcon.innerHTML='<span class="glyph blue">⌖</span><small>Maps</small>';grid.appendChild(mapsIcon);
  function mapFrame(lat=40.4093,lon=49.8671){
    const delta=.055,bbox=[lon-delta,lat-delta,lon+delta,lat+delta].join("%2C");
    return "https://www.openstreetmap.org/export/embed.html?bbox="+bbox+"&layer=mapnik&marker="+lat+"%2C"+lon;
  }
  function renderMaps(){
    const content=$("appContent");
    content.innerHTML='<h2>Maps</h2><form class="maps-search"><input name="place" placeholder="Search places or addresses" value="'+safe(read("maps-query","Baku"))+'" required><button>Search</button></form><div class="maps-canvas"><iframe title="Interactive OpenStreetMap" loading="lazy" referrerpolicy="no-referrer" src="'+mapFrame()+'"></iframe></div><div class="maps-actions"><button type="button" data-map-location>◎ Use my location</button><button type="button" data-map-route>↗ Plan a route</button></div><p class="settings-footnote">Map tiles and place search require an internet connection. Map data © OpenStreetMap contributors.</p>';
    const form=content.querySelector(".maps-search"),frame=content.querySelector("iframe");
    form.addEventListener("submit",e=>{e.preventDefault();const q=form.elements.place.value.trim();if(!q)return;write("maps-query",q);frame.src="https://www.google.com/maps?q="+encodeURIComponent(q)+"&output=embed";});
    content.querySelector("[data-map-location]").addEventListener("click",()=>{
      if(!navigator.geolocation)return simulatorToast("Location is not available in this browser");
      navigator.geolocation.getCurrentPosition(pos=>{const {latitude,longitude}=pos.coords;frame.src=mapFrame(latitude,longitude);simulatorToast("Map centered on your shared location");},()=>simulatorToast("Location permission was not granted"),{enableHighAccuracy:false,timeout:10000});
    });
    content.querySelector("[data-map-route]").addEventListener("click",()=>{const q=form.elements.place.value.trim();const url="https://www.openstreetmap.org/directions?to="+encodeURIComponent(q||"Baku");let link=content.querySelector(".map-route-link");if(!link){link=document.createElement("a");link.className="map-route-link";link.target="_blank";link.rel="noopener noreferrer";content.querySelector(".maps-actions")?.after(link);}link.href=url;link.textContent="Open directions to "+(q||"destination")+" ↗";simulatorToast("Directions link ready");});
  }

  /* 4. Messages: contact switching, typing state, safe attachment demo and video-call mock. */
  const contacts=[{id:"alex",name:"Alex",avatar:"A"},{id:"sam",name:"Sam",avatar:"S"},{id:"isi",name:"ISI Support",avatar:"i"}];
  let activeContact=read("message-contact","alex");
  function messageStore(){try{return JSON.parse(read("message-threads","{}"))||{};}catch{return {};}}
  function renderRichMessages(){
    const content=$("appContent"),threads=messageStore(),thread=threads[activeContact]||[];
    content.innerHTML='<h2>Messages</h2><div class="message-contact-list">'+contacts.map(c=>'<button type="button" data-contact="'+c.id+'" class="'+(activeContact===c.id?"selected":"")+'"><i>'+c.avatar+'</i><span>'+c.name+'</span></button>').join("")+'</div><div class="message-toolbar"><b>'+contacts.find(c=>c.id===activeContact).name+'</b><button type="button" data-video-call>▣ FaceTime</button></div><div class="message-list">'+(thread.length?thread.map(m=>'<div class="message-thread"><small>'+(m.from==="you"?"You":" "+contacts.find(c=>c.id===activeContact).name)+' · '+new Date(m.time).toLocaleTimeString([],{hour:"numeric",minute:"2-digit"})+'</small><div class="message-bubble '+(m.from==="you"?"":"message-incoming")+'">'+safe(m.text)+'</div></div>').join(""):'<p class="empty-state">Start a conversation with '+contacts.find(c=>c.id===activeContact).name+'.</p>')+'</div><div class="typing-indicator hidden">… typing</div><form class="message-compose"><button type="button" class="message-attach" aria-label="Attach file">＋</button><input name="message" maxlength="240" placeholder="iMessage" autocomplete="off" required><button type="submit">↑</button></form><input type="file" class="message-file" hidden accept="image/*,.pdf,.txt">';
    content.querySelectorAll("[data-contact]").forEach(b=>b.addEventListener("click",()=>{activeContact=b.dataset.contact;write("message-contact",activeContact);renderRichMessages();}));
    const list=content.querySelector(".message-list");
    content.querySelector(".message-compose").addEventListener("submit",e=>{
      e.preventDefault();const input=e.currentTarget.elements.message,value=input.value.trim();if(!value)return;
      const all=messageStore();all[activeContact]=all[activeContact]||[];all[activeContact].push({text:value,from:"you",time:Date.now()});write("message-threads",JSON.stringify(all));
      renderRichMessages();const indicator=content.querySelector(".typing-indicator");if(indicator){indicator.classList.remove("hidden");setTimeout(()=>{if(indicator.isConnected)indicator.classList.add("hidden");},1100);}
      setTimeout(()=>{const latest=messageStore();latest[activeContact]=latest[activeContact]||[];latest[activeContact].push({text:"This is an automated simulator reply.",from:"them",time:Date.now()});write("message-threads",JSON.stringify(latest));if(currentApp==="messages")renderRichMessages();addSimulatorNotification("New message",contacts.find(c=>c.id===activeContact).name+" replied.");},1500);
    });
    const file=content.querySelector(".message-file");content.querySelector(".message-attach").addEventListener("click",()=>file.click());
    file.addEventListener("change",()=>{if(file.files[0])simulatorToast("Attachment selected: "+file.files[0].name+" (demo only)");});
    content.querySelector("[data-video-call]").addEventListener("click",showDemoVideoCall);
  }
  function showDemoVideoCall(){
    let overlay=screen.querySelector(".demo-video-call");if(overlay)overlay.remove();
    overlay=document.createElement("div");overlay.className="demo-video-call";
    overlay.innerHTML='<div class="demo-video-avatar">◉</div><b>FaceTime · '+safe(contacts.find(c=>c.id===activeContact).name)+'</b><p>Simulated video call</p><button type="button">End Call</button>';
    overlay.querySelector("button").addEventListener("click",()=>overlay.remove());screen.appendChild(overlay);
  }

  /* 5. Widget gallery: add/remove and size controls saved locally. */
  const widgetButton=document.createElement("button");widgetButton.type="button";widgetButton.className="widget-gallery-launch";widgetButton.textContent="＋ Widgets";$("homeScreen").appendChild(widgetButton);
  const widgetPanel=document.createElement("section");widgetPanel.className="widget-gallery hidden";
  widgetPanel.innerHTML='<div class="feature-sheet-head"><b>Widget Gallery</b><button type="button" data-widget-close>Done</button></div><p>Choose widgets for your Home Screen.</p><div class="widget-gallery-list"></div>';
  screen.appendChild(widgetPanel);
  const widgetCatalog=[["weather","Weather","☀","Current city and conditions"],["calendar","Calendar","16","Upcoming events"],["battery","Battery","ϟ","Demo battery status"],["clock","Clock","◷","Live local time"]];
  function savedWidgets(){try{return JSON.parse(read("widget-list",'["weather","calendar"]'))||[];}catch{return ["weather","calendar"];}}
  function paintWidgets(){
    const active=savedWidgets(),host=$("homeScreen").querySelector(".widgets");
    host.innerHTML=widgetCatalog.filter(w=>active.includes(w[0])).map(w=>'<button type="button" class="widget '+w[0]+'-widget widget-tile" data-widget-open="'+w[0]+'"><span class="widget-kicker">'+w[1].toUpperCase()+'</span><strong>'+w[2]+'</strong><small>'+w[3]+'</small></button>').join("");
    host.querySelectorAll("[data-widget-open]").forEach(b=>b.addEventListener("click",()=>openApp(b.dataset.widgetOpen)));
    host.classList.toggle("widgets-large",read("widget-size","normal")==="large");
  }
  function renderWidgetGallery(){
    const active=savedWidgets(),host=widgetPanel.querySelector(".widget-gallery-list");
    host.innerHTML=widgetCatalog.map(w=>'<label class="widget-option"><span><b>'+w[1]+'</b><small>'+w[3]+'</small></span><input type="checkbox" data-widget-toggle="'+w[0]+'" '+(active.includes(w[0])?"checked":"")+'></label>').join("")+'<div class="widget-size-controls"><span>Widget size</span><button type="button" data-widget-size="normal">Small</button><button type="button" data-widget-size="large">Large</button></div>';
    host.querySelectorAll("[data-widget-toggle]").forEach(input=>input.addEventListener("change",()=>{let next=savedWidgets();next=input.checked?[...new Set([...next,input.dataset.widgetToggle])]:next.filter(x=>x!==input.dataset.widgetToggle);write("widget-list",JSON.stringify(next));paintWidgets();}));
    host.querySelectorAll("[data-widget-size]").forEach(b=>b.addEventListener("click",()=>{write("widget-size",b.dataset.widgetSize);paintWidgets();}));
  }
  widgetButton.addEventListener("click",()=>{renderWidgetGallery();widgetPanel.classList.remove("hidden");});
  widgetPanel.querySelector("[data-widget-close]").addEventListener("click",()=>widgetPanel.classList.add("hidden"));
  paintWidgets();

  /* 6. Mini App Developer Platform: create self-contained apps in a sandboxed iframe. */
  const storeRender=renderAppStore;
  renderAppStore=function(){
    storeRender();
    const content=$("appContent"),section=document.createElement("section");section.className="miniapp-developer";
    section.innerHTML='<h3 class="settings-heading">Mini App Studio</h3><p>Create a small HTML app that runs locally inside the virtual iPhone.</p><form class="miniapp-builder"><label>App name<input name="name" maxlength="24" placeholder="My Mini App" required></label><label>App content<textarea name="body" maxlength="4000" rows="4" placeholder="Write a message, tool, or mini dashboard…" required></textarea></label><label>Accent color<input name="color" type="color" value="#6f70e8"></label><button type="submit">＋ Build & Install</button></form><p class="settings-footnote">Your code runs in a sandboxed iframe and is stored only in this browser. Do not paste secrets or untrusted code.</p>';
    const install=content.querySelector(".miniapp-install");if(install)content.insertBefore(section,install);
    section.querySelector("form").addEventListener("submit",e=>{
      e.preventDefault();const name=e.currentTarget.elements.name.value.trim(),body=e.currentTarget.elements.body.value.trim(),color=e.currentTarget.elements.color.value;
      if(!name||!body)return;
      const id="mini-local-"+Date.now().toString(36),html='<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data:"><style>body{font:16px system-ui;padding:22px;color:#202333}h1{color:'+color+'}main{padding:18px;border-radius:16px;background:#f1f2fa;white-space:pre-wrap}</style><h1>'+safe(name)+'</h1><main>'+safe(body)+'</main><p>Created with ISIPlay Mini App Studio</p>';
      const items=installedMiniApps();items.push({id,name,html,local:true});write("mini-apps",JSON.stringify(items));addMiniAppIcon({id,name});addSimulatorNotification("Mini-app created",name+" was added to your Home Screen.");renderAppStore();simulatorToast(name+" installed");
    });
  };
  function openLocalMiniApp(item){
    showHome();home.classList.add("hidden");app.classList.remove("hidden");currentApp=item.id;$("appTitle").textContent=item.name;$("screenState").textContent=item.name;
    const content=$("appContent");content.innerHTML='<div class="miniapp-toolbar"><span>Local mini-app · sandboxed</span><button type="button" class="miniapp-reload">↻ Reload</button></div><iframe class="miniapp-frame" title="'+safe(item.name)+'" sandbox="" referrerpolicy="no-referrer"></iframe><p class="miniapp-warning">Runs locally in an isolated frame. No access to simulator storage or parent page.</p>';
    const frame=content.querySelector("iframe");frame.srcdoc=item.html;content.querySelector(".miniapp-reload").addEventListener("click",()=>{frame.srcdoc=item.html;});applyAppTheme();
  }
  const miniOpen=openApp;
  openApp=function(name){
    if(String(name).startsWith("mini-local-")){const item=installedMiniApps().find(x=>x.id===name&&x.local);if(item){openLocalMiniApp(item);return;}}
    miniOpen(name);
  };
  const existingOpenMini=openMiniApp;
  openMiniApp=function(id){const item=installedMiniApps().find(x=>x.id===id);if(item&&item.local)return openLocalMiniApp(item);existingOpenMini(id);};

  /* 7. Control Center: persistent extra toggles, brightness/volume controls. */
  const ccGrid=cc.querySelector(".cc-grid");
  [["low-power","ϟ","Low Power"],["rotation","↻","Rotation"],["recording","●","Recording"]].forEach(([key,glyph,label])=>{
    const tile=document.createElement("button");tile.type="button";tile.className="cc-tile";tile.dataset.extraControl=key;tile.innerHTML=glyph+"<small>"+label+"</small>";ccGrid.appendChild(tile);
    tile.classList.toggle("active",read("cc-extra-"+key,"Off")==="On");
    tile.addEventListener("click",()=>{const next=read("cc-extra-"+key,"Off")==="On"?"Off":"On";write("cc-extra-"+key,next);tile.classList.toggle("active",next==="On");tile.querySelector("small").textContent=label+" · "+next;if(key==="low-power"){lowPower=next==="On";saveBattery();}if(key==="recording")simulatorToast(next==="On"?"Screen recording demo started":"Screen recording demo stopped");});
  });
  cc.querySelectorAll(".cc-slider").forEach((slider,index)=>{
    const label=index===0?"Brightness":"Volume",key=index===0?"brightness":"media-volume";
    const old=slider.querySelector("div");if(old)old.remove();
    const input=document.createElement("input");input.type="range";input.min="0";input.max="100";input.value=read(key,index===0?"100":"65");input.setAttribute("aria-label",label);slider.appendChild(input);
    input.addEventListener("input",()=>{write(key,input.value);if(index===0){$("screen").style.setProperty("--sim-brightness",String(Math.max(45,Number(input.value))/100));}else document.documentElement.style.setProperty("--sim-volume",input.value+"%");});
  });
  const charge=document.createElement("button");charge.type="button";charge.className="cc-done cc-charge";charge.textContent=charging?"Stop Charging":"Start Charging";cc.appendChild(charge);
  charge.addEventListener("click",()=>{charging=!charging;charge.textContent=charging?"Stop Charging":"Start Charging";saveBattery();});
  const ccClose=$("ccDone");ccClose.addEventListener("click",()=>{charge.textContent=charging?"Stop Charging":"Start Charging";});

  /* 8. First-run setup assistant with saved device, interface, region and wallpaper. */
  if(read("setup-complete","0")!=="1"){
    const setup=document.createElement("div");setup.className="setup-assistant";setup.innerHTML='<div class="setup-card"><div class="setup-logo">i</div><p class="setup-kicker">WELCOME TO ISIPLAY</p><h2>Set up your virtual iPhone</h2><p>Choose a device profile and personalize your simulator.</p><label>Device<select name="device"><option value="iphone-16-pro">iPhone 16 Pro</option><option value="iphone-16">iPhone 16</option><option value="iphone-se">iPhone SE</option></select></label><label>Interface<select name="version"><option>iOS 18</option><option>iOS 17</option><option>iOS 16</option></select></label><label>Region<select name="region"><option value="Azerbaijan">Azerbaijan</option><option value="United States">United States</option><option value="United Kingdom">United Kingdom</option><option value="Japan">Japan</option></select></label><label>Wallpaper<select name="wallpaper"><option value="aurora">Aurora</option><option value="midnight">Midnight</option><option value="sunset">Sunset</option><option value="mint">Mint</option></select></label><button type="button" class="setup-finish">Continue</button><small>All settings can be changed later. This is a browser simulation.</small></div>';
    screen.appendChild(setup);
    setup.querySelector(".setup-finish").addEventListener("click",()=>{
      const device=setup.querySelector('[name="device"]').value,version=setup.querySelector('[name="version"]').value,region=setup.querySelector('[name="region"]').value,wallpaper=setup.querySelector('[name="wallpaper"]').value;
      $("deviceSelect").value=device;$("deviceSelect").dispatchEvent(new Event("change"));$("versionSelect").value=version;$("versionSelect").dispatchEvent(new Event("change"));
      write("region",region);if(typeof applyWallpaper==="function")applyWallpaper(wallpaper);
      write("setup-complete","1");setup.remove();simulatorToast("Your virtual iPhone is ready");
    });
  }

  /* Add a real in-simulator shortcut to the setup and widget experiences. */
  const baseSettings=renderSettingsPage;
  renderSettingsPage=function(page){baseSettings(page);if(page!=="general")return;
    const content=$("appContent");if(content.querySelector("[data-battery-open]"))return;
    const section=document.createElement("button");section.type="button";section.className="settings-row";section.dataset.batteryOpen="1";section.innerHTML="<span>Battery</span><b>"+Math.round(batteryLevel)+"% · Demo</b>";section.addEventListener("click",()=>openApp("battery"));content.appendChild(section);
    content.insertAdjacentHTML("beforeend",'<div class="settings-row"><span>Region</span><b>'+safe(read("region","Azerbaijan"))+'</b></div>');
  };
})();


/* ISIPlay Community Mini-App Marketplace
   Shareable app packages + curated starter catalogue.
   Community publishing uses share links and GitHub Discussions/issues as a lightweight,
   transparent submission channel; no private API keys or server credentials are embedded. */
(function initCommunityMiniApps(){
  const marketplaceCatalog = [
    {id:"starter-habit",name:"Habit Tracker",category:"Productivity",icon:"✓",description:"A tiny daily habit checklist.",accent:"#7c6be8",body:"Today's habits\\n\\n☐ Drink water\\n☐ Read for 15 minutes\\n☐ Take a short walk\\n☐ Plan tomorrow"},
    {id:"starter-focus",name:"Focus Timer",category:"Productivity",icon:"◷",description:"A simple focus-session companion.",accent:"#3b82f6",body:"FOCUS MODE\\n\\nChoose one task. Set a 25-minute focus session. Take a 5-minute break. Repeat."},
    {id:"starter-study",name:"Study Cards",category:"Learning",icon:"✎",description:"A compact space for study notes.",accent:"#16a085",body:"STUDY CARDS\\n\\nQuestion: What is one thing you want to learn today?\\n\\nAnswer: Write your answer here and review it later."},
    {id:"starter-links",name:"Quick Links",category:"Tools",icon:"↗",description:"A personal launchpad for useful sites.",accent:"#e58a36",body:"QUICK LINKS\\n\\nAdd your favourite websites to the browser version of this mini-app."},
    {id:"starter-journal",name:"Daily Journal",category:"Lifestyle",icon:"✧",description:"A quiet place for a daily reflection.",accent:"#c16b91",body:"TODAY I FEEL…\\n\\nOne good thing that happened:\\n\\nSomething I learned:\\n\\nTomorrow I want to…"}
  ];
  const b64encode = value => {
    const bytes = new TextEncoder().encode(value);let binary="";
    bytes.forEach(byte=>binary+=String.fromCharCode(byte));
    return btoa(binary).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");
  };
  const b64decode = value => {
    const base=value.replace(/-/g,"+").replace(/_/g,"/");
    const binary=atob(base+"=".repeat((4-base.length%4)%4));
    return new TextDecoder().decode(Uint8Array.from(binary,ch=>ch.charCodeAt(0)));
  };
  function makeStarter(item){
    const esc=escapeHTML;
    const html='<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'"><style>body{font:16px system-ui;padding:22px;color:#202333;background:#f7f8fc}h1{color:'+item.accent+'}main{padding:18px;border-radius:16px;background:white;white-space:pre-wrap;line-height:1.65;box-shadow:0 8px 25px #17213b12}</style><h1>'+esc(item.name)+'</h1><main>'+esc(item.body)+'</main><p>Made with ISIPlay Mini App Studio</p>';
    return html;
  }
  function appPackage(item){
    const pkg={v:1,name:String(item.name||"Shared Mini App").slice(0,28),html:item.html||"",url:item.url||"",kind:item.local?"html":"web"};
    return b64encode(JSON.stringify(pkg));
  }
  function makeShareUrl(item){
    const url=new URL(location.href);url.hash="miniapp="+appPackage(item);return url.href;
  }
  function installPackage(pkg){
    if(!pkg||pkg.v!==1||typeof pkg.name!=="string"||pkg.name.length>28)return false;
    const id="mini-local-shared-"+Date.now().toString(36);
    let item;
    if(pkg.kind==="web"&&typeof pkg.url==="string"){
      let parsed;try{parsed=new URL(pkg.url);}catch{return false;}
      if(!["https:","http:"].includes(parsed.protocol))return false;
      item={id,name:pkg.name,url:parsed.href};
    }else{
      if(typeof pkg.html!=="string"||pkg.html.length>16000)return false;
      item={id,name:pkg.name,html:pkg.html,local:true};
    }
    const list=installedMiniApps();list.push(item);storage.set("mini-apps",JSON.stringify(list));
    addMiniAppIcon(item);addSimulatorNotification("Shared mini-app installed",item.name+" was added to your Home Screen.");
    return true;
  }
  function renderCommunityMarketplace(){
    const content=$("appContent");
    const section=document.createElement("section");section.className="community-marketplace";
    const installed=installedMiniApps();
    section.innerHTML='<div class="marketplace-heading"><div><span class="marketplace-kicker">ISIPLAY COMMUNITY</span><h3>Mini App Marketplace</h3><p>Discover starter apps, install them, and share your own creations.</p></div><span class="marketplace-mark">✦</span></div><div class="marketplace-tabs"><button type="button" class="active" data-market-tab="discover">Discover</button><button type="button" data-market-tab="publish">Publish</button></div><div data-market-view="discover"><div class="marketplace-search-wrap"><input class="marketplace-search" type="search" placeholder="Search mini-apps…" aria-label="Search mini-apps"></div><div class="marketplace-categories"><button type="button" class="active" data-category="All">All</button><button type="button" data-category="Productivity">Productivity</button><button type="button" data-category="Learning">Learning</button><button type="button" data-category="Tools">Tools</button><button type="button" data-category="Lifestyle">Lifestyle</button></div><div class="marketplace-cards"></div><div class="marketplace-import"><b>Have a mini-app link?</b><p>Paste a share link from another ISIPlay creator to install it.</p><input type="url" placeholder="https://…#miniapp=…" aria-label="Mini-app share link"><button type="button" data-import-share>Install shared app</button></div></div><div data-market-view="publish" class="hidden"><div class="publish-intro"><b>Share your creation</b><p>Choose one of your installed mini-apps to create a portable share link. Anyone with the link can import it.</p></div><label class="marketplace-field">Your mini-app<select data-publish-app></select></label><button type="button" class="marketplace-primary" data-create-share>Generate share link</button><div class="share-result hidden"><textarea readonly rows="3" aria-label="Share link"></textarea><button type="button" data-copy-share>Copy link</button><a target="_blank" rel="noopener noreferrer" href="https://github.com/IsmayilOfficial/ISIPlay-iOS/issues/new?title=Mini%20App%20Marketplace%20submission&body=Share%20link%3A%20">Submit to community catalogue ↗</a></div><p class="marketplace-note">Publishing creates a shareable link; it does not upload your app to a central server. Community catalogue submissions can be reviewed through the project repository.</p></div><p class="marketplace-footer">Beta marketplace · Only install mini-apps from people you trust. Shared HTML runs in an isolated sandbox.</p>';
    const contentAnchor=content.querySelector(".miniapp-developer")||content.querySelector(".miniapp-install");
    if(contentAnchor)content.insertBefore(section,contentAnchor);else content.appendChild(section);
    let activeCategory="All";
    const cards=section.querySelector(".marketplace-cards");
    function paintCards(){
      const q=section.querySelector(".marketplace-search").value.trim().toLowerCase();
      const results=marketplaceCatalog.filter(x=>(activeCategory==="All"||x.category===activeCategory)&&(!q||(x.name+" "+x.description+" "+x.category).toLowerCase().includes(q)));
      cards.innerHTML=results.map(item=>'<article class="marketplace-card"><span class="marketplace-app-icon" style="--app-accent:'+item.accent+'">'+escapeHTML(item.icon)+'</span><div class="marketplace-card-copy"><b>'+escapeHTML(item.name)+'</b><small>'+escapeHTML(item.category)+' · Starter app</small><p>'+escapeHTML(item.description)+'</p></div><button type="button" data-install-starter="'+item.id+'">Get</button></article>').join("")||'<p class="empty-state">No mini-apps match your search.</p>';
      cards.querySelectorAll("[data-install-starter]").forEach(button=>button.addEventListener("click",()=>{
        const source=marketplaceCatalog.find(x=>x.id===button.dataset.installStarter);if(!source)return;
        if(installedMiniApps().some(x=>x.catalogId===source.id)){simulatorToast("Already installed");return;}
        const item={id:"mini-local-"+source.id+"-"+Date.now().toString(36),name:source.name,html:makeStarter(source),local:true,catalogId:source.id};
        const list=installedMiniApps();list.push(item);storage.set("mini-apps",JSON.stringify(list));addMiniAppIcon(item);addSimulatorNotification("Mini-app installed",item.name+" is ready on your Home Screen.");button.textContent="Added";button.disabled=true;
      }));
    }
    section.querySelectorAll("[data-market-tab]").forEach(button=>button.addEventListener("click",()=>{
      section.querySelectorAll("[data-market-tab]").forEach(b=>b.classList.toggle("active",b===button));
      section.querySelectorAll("[data-market-view]").forEach(v=>v.classList.toggle("hidden",v.dataset.marketView!==button.dataset.marketTab));
      if(button.dataset.marketTab==="publish")paintPublishSelect();
    }));
    section.querySelectorAll("[data-category]").forEach(button=>button.addEventListener("click",()=>{
      activeCategory=button.dataset.category;section.querySelectorAll("[data-category]").forEach(b=>b.classList.toggle("active",b===button));paintCards();
    }));
    section.querySelector(".marketplace-search").addEventListener("input",paintCards);
    function paintPublishSelect(){
      const select=section.querySelector("[data-publish-app]"),apps=installedMiniApps();
      select.innerHTML=apps.map(item=>'<option value="'+escapeHTML(item.id)+'">'+escapeHTML(item.name)+'</option>').join("");
      if(!apps.length)select.innerHTML='<option value="">No installed mini-apps yet</option>';
    }
    section.querySelector("[data-create-share]").addEventListener("click",()=>{
      const item=installedMiniApps().find(x=>x.id===section.querySelector("[data-publish-app]").value);
      if(!item)return simulatorToast("Install or create a mini-app first");
      if(!item.local&&!item.url)return simulatorToast("This mini-app cannot be shared");
      const link=makeShareUrl(item),result=section.querySelector(".share-result");
      result.classList.remove("hidden");result.querySelector("textarea").value=link;
      const submit=result.querySelector("a");submit.href="https://github.com/IsmayilOfficial/ISIPlay-iOS/issues/new?title="+encodeURIComponent("Mini App Marketplace submission: "+item.name)+"&body="+encodeURIComponent("Mini-app share link:\\n"+link+"\\n\\nPlease review this submission for the ISIPlay community catalogue.");
    });
    section.querySelector("[data-copy-share]").addEventListener("click",async()=>{
      const value=section.querySelector(".share-result textarea").value;
      try{await navigator.clipboard.writeText(value);simulatorToast("Share link copied");}
      catch{section.querySelector(".share-result textarea").focus();section.querySelector(".share-result textarea").select();simulatorToast("Select and copy the link");}
    });
    section.querySelector("[data-import-share]").addEventListener("click",()=>{
      const raw=section.querySelector(".marketplace-import input").value.trim();let hash;
      try{const url=new URL(raw);hash=new URLSearchParams(url.hash.slice(1)).get("miniapp");}catch{return simulatorToast("Enter a valid ISIPlay share link");}
      if(!hash)return simulatorToast("This link does not contain an ISIPlay mini-app");
      try{const pkg=JSON.parse(b64decode(hash));if(installPackage(pkg)){simulatorToast("Shared mini-app installed");section.querySelector(".marketplace-import input").value="";}else simulatorToast("This mini-app link is invalid or unsupported");}
      catch{simulatorToast("Could not read this mini-app link");}
    });
    paintCards();
  }
  const priorMarketplaceRender=renderAppStore;
  renderAppStore=function(){priorMarketplaceRender();renderCommunityMarketplace();};
  // Auto-import a shared app when a recipient opens a generated URL.
  if(location.hash.startsWith("#miniapp=")){
    try{
      const pkg=JSON.parse(b64decode(location.hash.slice(9)));
      if(installPackage(pkg)){history.replaceState(null,"",location.pathname+location.search);simulatorToast("Shared mini-app added to your Home Screen");}
    }catch{}
  }
})();
