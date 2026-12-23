/* Modular ISIPlay Games Hub: upgraded Neon Coast, new Orbit Run arcade mini-game, and persistent local high scores. */
(()=>{
  "use strict";
  const SCORES_KEY="games-scores-v2";
  const LEGACY_BEST_KEY="isiplay-neoncoast-best";

  let activeCleanup=null;
  let activeTab="neon";

  function esc(v){return typeof escapeHTML==="function"?escapeHTML(v):String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}

  function loadData(){
    try{
      const raw=typeof storage!=="undefined"?storage.get(SCORES_KEY,""):localStorage.getItem("isiplay:"+SCORES_KEY);
      if(raw){
        const parsed=JSON.parse(raw);
        if(parsed&&typeof parsed==="object"&&parsed.bests&&Array.isArray(parsed.runs))return parsed;
      }
    }catch{}
    const legacy=Number(localStorage.getItem(LEGACY_BEST_KEY)||0)||0;
    return {
      bests:{
        "neon-free":legacy,
        "neon-taxi":0,
        "neon-race":0,
        "neon-chase":0,
        "orbit":0
      },
      runs:[]
    };
  }

  function saveData(data){
    data.runs=(data.runs||[]).slice(0,25);
    const json=JSON.stringify(data);
    if(typeof storage!=="undefined")storage.set(SCORES_KEY,json);
    else localStorage.setItem("isiplay:"+SCORES_KEY,json);
  }

  function recordRun(gameKey,label,score){
    const s=Math.max(0,Math.round(Number(score)||0));
    const data=loadData();
    const prev=Number(data.bests[gameKey]||0);
    const isNewBest=s>prev;
    if(isNewBest){
      data.bests[gameKey]=s;
      if(gameKey.startsWith("neon-")){
        const topNeon=Math.max(
          data.bests["neon-free"]||0,
          data.bests["neon-taxi"]||0,
          data.bests["neon-race"]||0,
          data.bests["neon-chase"]||0
        );
        localStorage.setItem(LEGACY_BEST_KEY,String(topNeon));
      }
    }
    data.runs.unshift({key:gameKey,label,score:s,best:isNewBest,time:Date.now()});
    saveData(data);
    return {isNewBest,best:data.bests[gameKey]};
  }

  function stopAllGames(){
    if(activeCleanup){
      try{activeCleanup();}catch{}
      activeCleanup=null;
    }
    if(typeof neonGame!=="undefined"&&neonGame){
      if(neonGame.raf)cancelAnimationFrame(neonGame.raf);
      if(neonGame.keydown)window.removeEventListener("keydown",neonGame.keydown);
      if(neonGame.keyup)window.removeEventListener("keyup",neonGame.keyup);
      neonGame=null;
    }
  }

  const origStop=window.stopNeonGame;
  window.stopNeonGame=function(){
    stopAllGames();
    if(typeof origStop==="function")origStop();
  };

  function renderScoresPanel(container){
    const data=loadData();
    const rows=[
      {key:"orbit",title:"Orbit Run",icon:"🛸",accent:"cyan"},
      {key:"neon-free",title:"Neon Coast · Free Roam",icon:"🌴",accent:"gold"},
      {key:"neon-taxi",title:"Neon Coast · Taxi Rush",icon:"🚕",accent:"amber"},
      {key:"neon-race",title:"Neon Coast · Street Race",icon:"🏁",accent:"pink"},
      {key:"neon-chase",title:"Neon Coast · Police Chase",icon:"🚨",accent:"red"}
    ];
    container.innerHTML=
      '<div class="gh-scores">'+
        '<div class="gh-scores-head"><div><h3>High Scores</h3><small>Saved locally on this browser</small></div>'+
        ((data.runs.length||Object.values(data.bests).some(Boolean))?'<button type="button" class="gh-clear-btn" data-gh-clear>Clear</button>':"")+
        '</div>'+
        '<div class="gh-best-grid">'+
          rows.map(r=>
            '<div class="gh-best-card '+r.accent+'">'+
              '<span class="gh-best-icon">'+r.icon+'</span>'+
              '<div class="gh-best-meta"><small>'+esc(r.title)+'</small><b>'+Number(data.bests[r.key]||0).toLocaleString()+'</b></div>'+
            '</div>'
          ).join("")+
        '</div>'+
        '<h4 class="gh-subhead">Recent Runs</h4>'+
        '<div class="gh-runs-list">'+
          (data.runs.length
            ?data.runs.map(run=>
              '<div class="gh-run-row">'+
                '<div><b>'+esc(run.label)+'</b><small>'+new Date(run.time).toLocaleString([],{month:"short",day:"numeric",hour:"numeric",minute:"2-digit"})+'</small></div>'+
                '<div class="gh-run-score">'+(run.best?'<span class="gh-new-badge">NEW</span>':"")+'<strong>'+Number(run.score).toLocaleString()+'</strong></div>'+
              '</div>'
            ).join("")
            :'<p class="empty-state">Finish a round of Neon Coast or Orbit Run to log your first score.</p>')+
        '</div>'+
      '</div>';

    container.querySelector("[data-gh-clear]")?.addEventListener("click",()=>{
      const doClear=()=>{
        saveData({bests:{"neon-free":0,"neon-taxi":0,"neon-race":0,"neon-chase":0,"orbit":0},runs:[]});
        localStorage.setItem(LEGACY_BEST_KEY,"0");
        renderScoresPanel(container);
        if(typeof simulatorToast==="function")simulatorToast("Game scores cleared");
      };
      if(window.isiplaySheets?.openConfirm){
        window.isiplaySheets.openConfirm({
          title:"Clear High Scores",
          body:"Reset all saved best scores and recent runs for Neon Coast and Orbit Run?",
          confirmLabel:"Clear",
          destructive:true,
          onConfirm:doClear
        });
      }else{doClear();}
    });
  }

  /* Brand-new arcade mini-game: Orbit Run */
  function renderOrbitRun(container){
    stopAllGames();
    const data=loadData();
    const reduceMotion=!!window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

    container.innerHTML=
      '<div class="orbit-wrap">'+
        '<div class="orbit-hero">'+
          '<div><span class="game-kicker">NEW MINI-GAME</span><h3>Orbit Run</h3><p>Dodge incoming shards and chain golden stars across 3 neon lanes.</p></div>'+
          '<div class="orbit-best-pill"><small>BEST</small><b id="orbitBestVal">'+Number(data.bests.orbit||0).toLocaleString()+'</b></div>'+
        '</div>'+
        '<div class="orbit-hud">'+
          '<span>Score <b id="orbitScore">0</b></span>'+
          '<span>Streak <b id="orbitStreak">×1</b></span>'+
          '<button type="button" id="orbitPause" class="orbit-mini-btn" disabled>Ⅱ</button>'+
        '</div>'+
        '<div class="orbit-canvas-box">'+
          '<canvas id="orbitCanvas" width="320" height="240" aria-label="Orbit Run arcade game"></canvas>'+
          '<div class="orbit-overlay" id="orbitOverlay">'+
            '<strong id="orbitOverTitle">Ready to launch?</strong>'+
            '<small id="orbitOverSub">Use ◀ ▶ / A D keys or tap lane buttons below</small>'+
            '<button type="button" id="orbitStartBtn" class="orbit-primary-btn">Launch Shuttle →</button>'+
          '</div>'+
        '</div>'+
        '<div class="orbit-controls">'+
          '<button type="button" data-orbit-move="-1" aria-label="Move left">◀ Left</button>'+
          '<button type="button" data-orbit-move="1" aria-label="Move right">Right ▶</button>'+
        '</div>'+
      '</div>';

    const canvas=container.querySelector("#orbitCanvas");
    const ctx=canvas.getContext("2d");
    const overlay=container.querySelector("#orbitOverlay");
    const overTitle=container.querySelector("#orbitOverTitle");
    const overSub=container.querySelector("#orbitOverSub");
    const startBtn=container.querySelector("#orbitStartBtn");
    const pauseBtn=container.querySelector("#orbitPause");
    const scoreEl=container.querySelector("#orbitScore");
    const streakEl=container.querySelector("#orbitStreak");
    const bestEl=container.querySelector("#orbitBestVal");

    const W=canvas.width,H=canvas.height;
    const laneXs=[W*0.23,W*0.5,W*0.77];
    const starsBg=Array.from({length:28},()=>({x:Math.random()*W,y:Math.random()*H,r:0.8+Math.random()*1.4,s:28+Math.random()*55}));

    let state=null;
    let raf=0;

    function drawFrame(){
      ctx.clearRect(0,0,W,H);
      const grad=ctx.createLinearGradient(0,0,0,H);
      grad.addColorStop(0,"#090e21");
      grad.addColorStop(1,"#131735");
      ctx.fillStyle=grad;
      ctx.fillRect(0,0,W,H);

      // Subtle starfield
      starsBg.forEach(st=>{
        ctx.fillStyle="rgba(220,235,255,.55)";
        ctx.beginPath();
        ctx.arc(st.x,st.y,st.r,0,Math.PI*2);
        ctx.fill();
      });

      // 3 glowing lane rails
      laneXs.forEach((lx,i)=>{
        ctx.strokeStyle=state&&state.lane===i?"rgba(90,210,255,.45)":"rgba(155,175,230,.18)";
        ctx.lineWidth=state&&state.lane===i?2.5:1.5;
        ctx.setLineDash([8,10]);
        ctx.beginPath();ctx.moveTo(lx,0);ctx.lineTo(lx,H);ctx.stroke();
      });
      ctx.setLineDash([]);

      if(state){
        // Entities
        state.items.forEach(it=>{
          const lx=laneXs[it.lane];
          if(it.kind==="star"){
            ctx.save();
            ctx.translate(lx,it.y);
            ctx.fillStyle="#ffd84d";
            ctx.shadowColor="#ffd84d";
            ctx.shadowBlur=10;
            ctx.beginPath();
            ctx.arc(0,0,9,0,Math.PI*2);
            ctx.fill();
            ctx.shadowBlur=0;
            ctx.fillStyle="#3d2b00";
            ctx.font="bold 11px sans-serif";
            ctx.textAlign="center";
            ctx.textBaseline="middle";
            ctx.fillText("★",0,0.5);
            ctx.restore();
          }else{
            ctx.save();
            ctx.translate(lx,it.y);
            ctx.rotate(it.rot);
            ctx.fillStyle="#ff4d6d";
            ctx.shadowColor="#ff4d6d";
            ctx.shadowBlur=10;
            ctx.beginPath();
            ctx.moveTo(0,-13);
            ctx.lineTo(12,0);
            ctx.lineTo(0,13);
            ctx.lineTo(-12,0);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          }
        });

        // Player shuttle
        const px=state.px;
        const py=H-34;
        ctx.save();
        ctx.translate(px,py);
        ctx.fillStyle="#45e3ff";
        ctx.shadowColor="#45e3ff";
        ctx.shadowBlur=14;
        ctx.beginPath();
        ctx.moveTo(0,-16);
        ctx.lineTo(13,11);
        ctx.lineTo(0,5);
        ctx.lineTo(-13,11);
        ctx.closePath();
        ctx.fill();
        ctx.shadowBlur=0;
        ctx.fillStyle="#ffffff";
        ctx.beginPath();
        ctx.arc(0,-2,3.5,0,Math.PI*2);
        ctx.fill();
        ctx.restore();
      }
    }

    function moveLane(delta){
      if(!state||!state.running||state.paused)return;
      const next=Math.max(0,Math.min(2,state.lane+delta));
      if(next!==state.lane){
        state.lane=next;
        window.isiplayHaptics?.tap?.();
      }
    }

    function endGame(){
      if(!state)return;
      state.running=false;
      pauseBtn.disabled=true;
      const res=recordRun("orbit","Orbit Run",state.score);
      bestEl.textContent=Number(res.best).toLocaleString();
      overTitle.textContent=res.isNewBest?"New High Score!":"Hull Breached!";
      overSub.textContent="Scored "+Number(state.score).toLocaleString()+" pts · Best "+Number(res.best).toLocaleString();
      startBtn.textContent="Play Again →";
      overlay.classList.remove("hidden");
      window.isiplayHaptics?.warning?.();
    }

    function loop(ts){
      if(!state||!state.running||state.paused||!canvas.isConnected)return;
      const dt=Math.min(0.04,(ts-(state.last||ts))/1000);
      state.last=ts;
      state.elapsed+=dt;
      state.speed=Math.min(285,128+state.elapsed*6.2);

      // Move starfield
      if(!reduceMotion){
        starsBg.forEach(st=>{st.y+=st.s*dt*(1+state.elapsed*0.02);if(st.y>H){st.y=0;st.x=Math.random()*W;}});
      }

      // Smooth shuttle interpolation
      const targetX=laneXs[state.lane];
      state.px+=(targetX-state.px)*Math.min(1,dt*16);

      // Spawn waves
      state.spawnTimer-=dt;
      if(state.spawnTimer<=0){
        state.spawnTimer=Math.max(0.46,1.02-state.elapsed*0.012);
        const starLane=Math.floor(Math.random()*3);
        const hazardLane=Math.floor(Math.random()*3);
        if(Math.random()<0.42){
          state.items.push({lane:starLane,y:-18,kind:"star",rot:0});
        }
        if(hazardLane!==starLane||Math.random()<0.5){
          state.items.push({lane:hazardLane,y:-18,kind:"shard",rot:Math.random()*Math.PI});
        }
        if(state.elapsed>12&&Math.random()<0.35){
          const extra=(hazardLane+1)%3;
          if(extra!==starLane)state.items.push({lane:extra,y:-50,kind:"shard",rot:0});
        }
      }

      // Passive distance score
      state.score+=dt*8;

      const py=H-34;
      for(let i=state.items.length-1;i>=0;i--){
        const it=state.items[i];
        it.y+=state.speed*dt;
        it.rot+=dt*2.4;
        const dx=Math.abs(laneXs[it.lane]-state.px);
        const dy=Math.abs(it.y-py);
        if(dx<20&&dy<20){
          if(it.kind==="star"){
            state.streak=Math.min(5,state.streak+1);
            state.score+=50*state.streak;
            window.isiplayHaptics?.tap?.();
            state.items.splice(i,1);
            continue;
          }else{
            drawFrame();
            endGame();
            return;
          }
        }
        if(it.y>H+28){
          state.items.splice(i,1);
        }
      }

      scoreEl.textContent=Math.floor(state.score).toLocaleString();
      streakEl.textContent="×"+state.streak;
      drawFrame();
      raf=requestAnimationFrame(loop);
    }

    function start(){
      if(raf)cancelAnimationFrame(raf);
      state={lane:1,px:laneXs[1],speed:128,score:0,streak:1,elapsed:0,spawnTimer:0.4,items:[],running:true,paused:false,last:0};
      overlay.classList.add("hidden");
      pauseBtn.disabled=false;
      pauseBtn.textContent="Ⅱ";
      scoreEl.textContent="0";
      streakEl.textContent="×1";
      window.isiplayHaptics?.toggle?.();
      raf=requestAnimationFrame(loop);
    }

    const onKey=e=>{
      if(currentApp!=="games"||activeTab!=="orbit")return;
      const k=e.key.toLowerCase();
      if(k==="arrowleft"||k==="a"){e.preventDefault();moveLane(-1);}
      else if(k==="arrowright"||k==="d"){e.preventDefault();moveLane(1);}
      else if(k===" "){
        e.preventDefault();
        if(!state||!state.running)start();
        else pauseBtn.click();
      }
    };
    window.addEventListener("keydown",onKey);

    activeCleanup=()=>{
      if(raf)cancelAnimationFrame(raf);
      raf=0;
      if(state)state.running=false;
      window.removeEventListener("keydown",onKey);
    };

    startBtn.addEventListener("click",start);
    pauseBtn.addEventListener("click",()=>{
      if(!state||!state.running)return;
      state.paused=!state.paused;
      pauseBtn.textContent=state.paused?"▶":"Ⅱ";
      if(!state.paused){state.last=0;raf=requestAnimationFrame(loop);}
    });
    container.querySelectorAll("[data-orbit-move]").forEach(b=>{
      b.addEventListener("pointerdown",e=>{e.preventDefault();moveLane(Number(b.dataset.orbitMove));});
    });

    drawFrame();
  }

  /* Upgrade Neon Coast inside the hub with per-mode best scores + run logging */
  function renderNeonCoast(container){
    stopAllGames();
    const data=loadData();
    const modes={free:"FREE ROAM",taxi:"TAXI RUSH",race:"STREET RACE",chase:"POLICE CHASE"};
    let mode="free";

    container.innerHTML=
      '<div class="game-hero">'+
        '<span class="game-kicker">ISIPLAY ORIGINALS</span><h2>Neon Coast</h2>'+
        '<p>Explore a sun-soaked city, take jobs, race rivals, and escape the heat.</p>'+
        '<div class="game-stats"><span>🏙️ Open city</span><span>🚘 4 modes</span><span>💾 Saved scores</span></div>'+
      '</div>'+
      '<div class="game-mode-grid">'+
        '<button type="button" data-game-mode="free" class="selected"><b>🌴 Free Roam</b><small>Collect cash · Best '+Number(data.bests["neon-free"]||0).toLocaleString()+'</small></button>'+
        '<button type="button" data-game-mode="taxi"><b>🚕 Taxi Rush</b><small>3 drop-offs · Best '+Number(data.bests["neon-taxi"]||0).toLocaleString()+'</small></button>'+
        '<button type="button" data-game-mode="race"><b>🏁 Street Race</b><small>7 checkpoints · Best '+Number(data.bests["neon-race"]||0).toLocaleString()+'</small></button>'+
        '<button type="button" data-game-mode="chase"><b>🚨 Police Chase</b><small>Survive heat · Best '+Number(data.bests["neon-chase"]||0).toLocaleString()+'</small></button>'+
      '</div>'+
      '<div class="game-start-row"><span>Mode best <b id="gameBestScore">'+Number(data.bests["neon-free"]||0).toLocaleString()+'</b></span><button type="button" id="gameStart">Start driving →</button></div>'+
      '<div id="gameStage" class="game-stage hidden">'+
        '<div class="game-hud"><span id="gameModeLabel">FREE ROAM</span><span id="gameScore">Score 0</span><span id="gameTimer">00:00</span></div>'+
        '<canvas id="neonCityCanvas" width="720" height="520" aria-label="Top-down driving game"></canvas>'+
        '<div class="game-controls"><button type="button" data-drive="left">◀</button><button type="button" data-drive="up">▲</button><button type="button" data-drive="down">▼</button><button type="button" data-drive="right">▶</button><button type="button" id="gamePause">Ⅱ</button></div>'+
        '<p class="game-help">Keyboard: WASD or arrow keys · On mobile, use the controls.</p>'+
        '<div class="game-result hidden" id="gameResult"><h3 id="gameResultTitle">Mission complete!</h3><p id="gameResultText"></p><button type="button" id="gameAgain">Drive again</button></div>'+
      '</div>'+
      '<p class="game-disclaimer">Original fictional game. No external game assets are used.</p>';

    const updateModeBest=()=>{
      const d=loadData();
      container.querySelector("#gameBestScore").textContent=Number(d.bests["neon-"+mode]||0).toLocaleString();
    };

    container.querySelectorAll("[data-game-mode]").forEach(b=>{
      b.onclick=()=>{
        mode=b.dataset.gameMode;
        container.querySelectorAll("[data-game-mode]").forEach(x=>x.classList.toggle("selected",x===b));
        container.querySelector("#gameModeLabel").textContent=modes[mode];
        updateModeBest();
      };
    });

    function runNeon(){
      if(typeof startNeonGame==="function"){
        startNeonGame(mode);
        // Hook result visibility to also log into our unified leaderboard
        const resEl=container.querySelector("#gameResult");
        if(resEl){
          const obs=new MutationObserver(()=>{
            if(!resEl.classList.contains("hidden")){
              obs.disconnect();
              const scoreTxt=container.querySelector("#gameScore")?.textContent||"0";
              const parsed=Number(scoreTxt.replace(/[^0-9]/g,""))||0;
              const rec=recordRun("neon-"+mode,"Neon Coast · "+modes[mode].replace(/\b\w+/g,w=>w[0]+w.slice(1).toLowerCase()),parsed);
              container.querySelector("#gameBestScore").textContent=Number(rec.best).toLocaleString();
              if(rec.isNewBest){
                const titleEl=container.querySelector("#gameResultTitle");
                if(titleEl)titleEl.textContent="New High Score! 🎉";
              }
            }
          });
          obs.observe(resEl,{attributes:true,attributeFilter:["class"]});
          activeCleanup=()=>obs.disconnect();
        }
      }
    }

    container.querySelector("#gameStart").onclick=runNeon;
    container.querySelector("#gameAgain").onclick=runNeon;
  }

  window.initNeonGames=function(){
    stopAllGames();
    const root=document.getElementById("appContent");
    if(!root)return;

    root.innerHTML=
      '<div class="game-hub gh-hub">'+
        '<div class="gh-tabs" role="tablist" aria-label="ISIPlay Games sections">'+
          '<button type="button" role="tab" data-gh-tab="neon" class="'+(activeTab==="neon"?"active":"")+'">Neon Coast</button>'+
          '<button type="button" role="tab" data-gh-tab="orbit" class="'+(activeTab==="orbit"?"active":"")+'">Orbit Run</button>'+
          '<button type="button" role="tab" data-gh-tab="scores" class="'+(activeTab==="scores"?"active":"")+'">Scores</button>'+
        '</div>'+
        '<div id="ghBody"></div>'+
      '</div>';

    const body=root.querySelector("#ghBody");
    const drawTab=()=>{
      root.querySelectorAll("[data-gh-tab]").forEach(btn=>{
        const on=btn.dataset.ghTab===activeTab;
        btn.classList.toggle("active",on);
        btn.setAttribute("aria-selected",on?"true":"false");
      });
      if(activeTab==="orbit")renderOrbitRun(body);
      else if(activeTab==="scores")renderScoresPanel(body);
      else renderNeonCoast(body);
    };

    root.querySelectorAll("[data-gh-tab]").forEach(btn=>{
      btn.addEventListener("click",()=>{
        activeTab=btn.dataset.ghTab;
        drawTab();
      });
    });

    drawTab();
  };
})();
