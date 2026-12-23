/* Live Control Center enhancements: Now Playing media card, real Volume sync, Dark Mode & Flashlight toggles, quick launchers. */
(()=>{
  "use strict";

  function esc(v){return typeof escapeHTML==="function"?escapeHTML(v):String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}

  function initControlCenter(){
    const cc=document.getElementById("controlCenter");
    if(!cc||cc.dataset.ccUpgraded)return;
    cc.dataset.ccUpgraded="1";

    const grid=cc.querySelector(".cc-grid");
    const firstSlider=cc.querySelector(".cc-slider");

    // Add Dark Mode tile to existing grid (making an even 4x2 = 8 tiles!)
    if(grid&&!grid.querySelector("[data-cc-theme]")){
      const themeBtn=document.createElement("button");
      themeBtn.type="button";
      themeBtn.className="cc-tile";
      themeBtn.dataset.ccTheme="1";
      const paintTheme=()=>{
        const dark=storage.get("theme","light")==="dark";
        themeBtn.classList.toggle("active",dark);
        themeBtn.innerHTML=(dark?"◐":"☀")+'<small>Dark · '+(dark?"On":"Off")+'</small>';
      };
      paintTheme();
      themeBtn.addEventListener("click",()=>{
        const next=storage.get("theme","light")==="dark"?"light":"dark";
        storage.set("theme",next);
        if(typeof applyAppTheme==="function")applyAppTheme();
        paintTheme();
      });
      grid.appendChild(themeBtn);
    }

    // Insert live Now Playing media card right beneath the toggle grid
    const media=document.createElement("div");
    media.className="cc-media-card";
    media.id="ccMediaCard";
    if(firstSlider)firstSlider.before(media);
    else cc.appendChild(media);

    function renderMedia(st){
      if(!st)return;
      const pct=st.duration?Math.max(0,Math.min(100,(st.elapsed/st.duration)*100)):0;
      const fmt=window.isiplayMusic?.fmtTime||(s=>Math.floor(s/60)+":"+String(Math.floor(s%60)).padStart(2,"0"));
      media.innerHTML=
        '<div class="cc-media-top" data-cc-m="open">'+
        '<span class="cc-media-art" style="background:'+esc(st.track.art)+'">♫</span>'+
        '<div class="cc-media-meta"><b>'+esc(st.track.title)+'</b><small>'+esc(st.playing?"Playing · ":"Paused · ")+esc(st.track.artist)+'</small></div>'+
        '<span class="cc-media-time">'+fmt(st.elapsed)+'</span>'+
        '</div>'+
        '<div class="cc-media-bar"><i style="width:'+pct.toFixed(1)+'%"></i></div>'+
        '<div class="cc-media-ctl">'+
        '<button type="button" data-cc-m="prev" aria-label="Previous">◀|</button>'+
        '<button type="button" class="primary" data-cc-m="toggle" aria-label="Play or pause">'+(st.playing?"Ⅱ":"▶")+'</button>'+
        '<button type="button" data-cc-m="next" aria-label="Next">|▶</button>'+
        '</div>';
    }

    media.addEventListener("click",e=>{
      const act=e.target.closest("[data-cc-m]")?.dataset.ccM;
      if(!act||!window.isiplayMusic)return;
      e.stopPropagation();
      if(act==="prev")window.isiplayMusic.prev();
      if(act==="toggle")window.isiplayMusic.toggle();
      if(act==="next")window.isiplayMusic.next();
      if(act==="open"){
        cc.classList.add("hidden");
        if(typeof openApp==="function")openApp("music");
      }
    });

    // Connect existing Volume slider bidirectionally to isiplayMusic
    const sliders=cc.querySelectorAll(".cc-slider input[type='range']");
    const brightInput=sliders[0];
    const volInput=sliders[1];
    if(brightInput){
      brightInput.min="45";brightInput.max="120";
      brightInput.value=String(Math.max(45,Math.min(120,Number(storage.get("brightness","100"))||100)));
      brightInput.addEventListener("input",()=>{
        storage.set("brightness",brightInput.value);
        if(typeof applyBrightness==="function")applyBrightness();
      });
    }
    if(volInput){
      volInput.value=String(window.isiplayMusic?window.isiplayMusic.getState().volume:(Number(storage.get("music-volume","65"))||65));
      volInput.addEventListener("input",()=>{
        if(window.isiplayMusic)window.isiplayMusic.setVolume(Number(volInput.value));
        storage.set("music-volume",volInput.value);
      });
    }

    // Quick utility launchers row (Flashlight, Camera, Calculator, Clock)
    const quick=document.createElement("div");
    quick.className="cc-quick-row";
    let torchOn=false;
    quick.innerHTML=
      '<button type="button" class="cc-quick-btn" data-cc-q="torch" aria-label="Flashlight"><span>◉</span><small>Light</small></button>'+
      '<button type="button" class="cc-quick-btn" data-cc-q="camera" aria-label="Camera"><span>◎</span><small>Camera</small></button>'+
      '<button type="button" class="cc-quick-btn" data-cc-q="calculator" aria-label="Calculator"><span>＋</span><small>Calc</small></button>'+
      '<button type="button" class="cc-quick-btn" data-cc-q="clock" aria-label="Clock"><span>◷</span><small>Clock</small></button>';
    const doneBtn=document.getElementById("ccDone");
    if(doneBtn)doneBtn.before(quick);else cc.appendChild(quick);

    quick.addEventListener("click",e=>{
      const q=e.target.closest("[data-cc-q]")?.dataset.ccQ;
      if(!q)return;
      if(q==="torch"){
        torchOn=!torchOn;
        e.target.closest("[data-cc-q]").classList.toggle("active",torchOn);
        document.getElementById("screen")?.classList.toggle("torch-active",torchOn);
        if(typeof simulatorToast==="function")simulatorToast(torchOn?"Flashlight on":"Flashlight off");
        return;
      }
      cc.classList.add("hidden");
      if(typeof openApp==="function")openApp(q);
    });

    // Subscribe to live Music updates
    if(window.isiplayMusic){
      renderMedia(window.isiplayMusic.getState());
      window.isiplayMusic.subscribe(st=>{
        renderMedia(st);
        if(volInput&&document.activeElement!==volInput){
          volInput.value=String(st.muted?0:st.volume);
        }
      });
    }

    // Refresh Dark Mode & Brightness each time Control Center opens
    const observer=new MutationObserver(()=>{
      if(!cc.classList.contains("hidden")){
        const tBtn=grid?.querySelector("[data-cc-theme]");
        if(tBtn){
          const dark=storage.get("theme","light")==="dark";
          tBtn.classList.toggle("active",dark);
          tBtn.innerHTML=(dark?"◐":"☀")+'<small>Dark · '+(dark?"On":"Off")+'</small>';
        }
        if(brightInput)brightInput.value=String(Math.max(45,Math.min(120,Number(storage.get("brightness","100"))||100)));
        if(window.isiplayMusic)renderMedia(window.isiplayMusic.getState());
      }
    });
    observer.observe(cc,{attributes:true,attributeFilter:["class"]});
  }

  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",initControlCenter);
  else initControlCenter();
})();
