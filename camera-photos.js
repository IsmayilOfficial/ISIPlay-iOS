/* Upgraded Camera & Photos Studio: live webcam + demo fallback, filters, favorites, download, and Set as Wallpaper. */
(()=>{
  "use strict";

  const FILTERS=[
    {id:"normal",label:"Original",css:"none"},
    {id:"vivid",label:"Vivid",css:"saturate(1.42) contrast(1.08)"},
    {id:"warm",label:"Warm",css:"sepia(0.28) saturate(1.22) brightness(1.04)"},
    {id:"cool",label:"Cool",css:"hue-rotate(14deg) saturate(1.08) brightness(1.02)"},
    {id:"bw",label:"B&W",css:"grayscale(1) contrast(1.12)"},
    {id:"noir",label:"Noir",css:"grayscale(1) contrast(1.42) brightness(0.92)"},
    {id:"fade",label:"Fade",css:"contrast(0.86) brightness(1.1) saturate(0.85)"}
  ];
  const DEMO_SCENES=[
    {name:"Aurora",colors:["#182a50","#6d91b7","#e6b1a0"]},
    {name:"Sunset",colors:["#f0a36b","#bd668c","#464e82"]},
    {name:"Fjord",colors:["#a8dfca","#69a6a1","#3c667f"]},
    {name:"Midnight",colors:["#111827","#394d68","#9a8bbd"]}
  ];
  const ASPECTS=[
    {id:"4:3",label:"4:3",w:640,h:480,ratio:"4 / 3"},
    {id:"1:1",label:"1:1",w:600,h:600,ratio:"1 / 1"},
    {id:"16:9",label:"16:9",w:720,h:405,ratio:"16 / 9"}
  ];

  let activeStream=null;
  let facingMode="user";
  let camFilter="normal";
  let camAspect="4:3";
  let camGrid=false;
  let camTimerSec=0;
  let camCountdownHandle=null;
  let demoIdx=0;
  let photosTab="all";
  let pendingDeleteIdx=-1;

  function esc(v){return typeof escapeHTML==="function"?escapeHTML(v):String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
  function getFilter(id){return FILTERS.find(f=>f.id===id)||FILTERS[0];}
  function getAspect(id){return ASPECTS.find(a=>a.id===id)||ASPECTS[0];}
  function getPhotos(){return typeof readSavedList==="function"?readSavedList("photos"):[];}
  function savePhotos(list){
    const trimmed=list.slice(0,28);
    try{storage.set("photos",JSON.stringify(trimmed));return true;}
    catch{
      try{storage.set("photos",JSON.stringify(trimmed.slice(0,12)));return true;}
      catch{if(typeof simulatorToast==="function")simulatorToast("Storage full — delete a photo first");return false;}
    }
  }

  function applyCustomWallpaper(src){
    if(!src)return;
    const homeEl=document.getElementById("homeScreen");
    const lockEl=document.getElementById("lockScreen");
    const bg='center / cover no-repeat url("'+src.replace(/"/g,"%22")+'")';
    if(homeEl)homeEl.style.background=bg;
    if(lockEl)lockEl.style.background='linear-gradient(180deg,#0f142455,#0f142477), '+bg;
    try{
      storage.set("wallpaper","custom");
      storage.set("custom-wallpaper",src);
    }catch{
      if(typeof simulatorToast==="function")simulatorToast("Image too large to save as wallpaper");
    }
  }

  function clearCustomWallpaper(){
    try{localStorage.removeItem("isiplay:custom-wallpaper");}catch{}
  }

  function stopActiveCamera(){
    if(camCountdownHandle){clearInterval(camCountdownHandle);camCountdownHandle=null;}
    if(activeStream){
      try{activeStream.getTracks().forEach(t=>t.stop());}catch{}
      activeStream=null;
    }
  }

  function renderDemoToCanvas(canvas,scene,filterCss){
    const ctx=canvas.getContext("2d");
    const W=canvas.width,H=canvas.height;
    ctx.save();
    ctx.filter=filterCss&&filterCss!=="none"?filterCss:"none";
    const grad=ctx.createLinearGradient(0,0,W,H);
    grad.addColorStop(0,scene.colors[0]);
    grad.addColorStop(0.55,scene.colors[1]);
    grad.addColorStop(1,scene.colors[2]);
    ctx.fillStyle=grad;
    ctx.fillRect(0,0,W,H);
    const rad=ctx.createRadialGradient(W*0.72,H*0.24,10,W*0.72,H*0.24,W*0.42);
    rad.addColorStop(0,"rgba(255,255,255,0.48)");
    rad.addColorStop(1,"rgba(255,255,255,0)");
    ctx.fillStyle=rad;ctx.fillRect(0,0,W,H);
    ctx.fillStyle="rgba(8,20,38,0.28)";
    ctx.beginPath();ctx.moveTo(0,H*0.76);ctx.quadraticCurveTo(W*0.26,H*0.58,W*0.52,H*0.76);ctx.quadraticCurveTo(W*0.78,H*0.92,W,H*0.72);ctx.lineTo(W,H);ctx.lineTo(0,H);ctx.closePath();ctx.fill();
    ctx.restore();
    ctx.fillStyle="rgba(255,255,255,0.88)";
    ctx.font="600 "+Math.round(H*0.036)+"px -apple-system,BlinkMacSystemFont,sans-serif";
    ctx.fillText(scene.name+" · "+new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}),18,H-20);
  }

  function bakeFilterOnImage(src,filterCss,cb){
    const img=new Image();
    img.onload=()=>{
      const max=720;
      const scale=Math.min(1,max/Math.max(img.width,img.height));
      const canvas=document.createElement("canvas");
      canvas.width=Math.max(1,Math.round(img.width*scale));
      canvas.height=Math.max(1,Math.round(img.height*scale));
      const ctx=canvas.getContext("2d");
      ctx.filter=filterCss&&filterCss!=="none"?filterCss:"none";
      ctx.drawImage(img,0,0,canvas.width,canvas.height);
      try{cb(canvas.toDataURL("image/jpeg",0.86));}
      catch{cb(src);}
    };
    img.onerror=()=>cb(src);
    img.src=src;
  }

  async function renderCameraApp(){
    stopActiveCamera();
    const content=document.getElementById("appContent");
    if(!content)return;
    let usingLive=false;
    const latest=getPhotos()[0];

    content.innerHTML=
      '<div class="cam-studio">'+
      '<div class="cam-top-bar">'+
      '<span class="cam-mode-pill" id="camModePill">Starting…</span>'+
      '<div class="cam-top-actions">'+
      '<button type="button" class="cam-chip '+(camGrid?"active":"")+'" id="camGridBtn" aria-label="Toggle grid">⊞</button>'+
      '<button type="button" class="cam-chip '+(camTimerSec?"active":"")+'" id="camTimerBtn" aria-label="Self timer">'+(camTimerSec?"3s":"⏱")+'</button>'+
      '<button type="button" class="cam-chip" id="camAspectBtn">'+getAspect(camAspect).label+'</button>'+
      '</div></div>'+
      '<div class="cam-viewfinder" id="camViewfinder" style="aspect-ratio:'+getAspect(camAspect).ratio+'">'+
      '<video id="camVideo" autoplay playsinline muted class="cam-video hidden"></video>'+
      '<div class="cam-demo-layer" id="camDemoLayer"></div>'+
      '<div class="cam-grid-overlay '+(camGrid?"":"hidden")+'" id="camGridOverlay"><i></i><i></i><i></i><i></i></div>'+
      '<div class="cam-countdown hidden" id="camCountdown">3</div>'+
      '<div class="cam-flash" id="camFlash"></div>'+
      '</div>'+
      '<div class="cam-filters" id="camFilters">'+
      FILTERS.map(f=>'<button type="button" class="cam-filter-btn '+(camFilter===f.id?"active":"")+'" data-cfilter="'+f.id+'">'+esc(f.label)+'</button>').join("")+
      '</div>'+
      '<div class="cam-shutter-bar">'+
      '<button type="button" class="cam-thumb-btn" id="camPhotosBtn" aria-label="Open Photos">'+(latest?'<img src="'+esc(latest.src)+'" alt="Latest photo">':'<span>▦</span>')+'</button>'+
      '<button type="button" class="cam-shutter" id="camShutterBtn" aria-label="Capture photo"><span></span></button>'+
      '<button type="button" class="cam-flip-btn" id="camFlipBtn" aria-label="Switch camera or scene">↻</button>'+
      '</div>'+
      '<p class="cam-note" id="camNote">Live webcam when permitted, with filtered demo scenes as fallback.</p>'+
      '</div>';

    const video=content.querySelector("#camVideo");
    const demoLayer=content.querySelector("#camDemoLayer");
    const modePill=content.querySelector("#camModePill");
    const noteEl=content.querySelector("#camNote");
    const viewfinder=content.querySelector("#camViewfinder");
    const flashEl=content.querySelector("#camFlash");
    const countdownEl=content.querySelector("#camCountdown");

    function paintVisuals(){
      const filter=getFilter(camFilter);
      const scene=DEMO_SCENES[demoIdx];
      video.style.filter=filter.css;
      demoLayer.style.filter=filter.css;
      demoLayer.style.background="linear-gradient(145deg,"+scene.colors.join(",")+")";
      demoLayer.innerHTML='<span class="cam-demo-badge">'+esc(scene.name)+'</span><span class="cam-crosshair">＋</span>';
      video.classList.toggle("mirror",facingMode==="user");
      viewfinder.style.aspectRatio=getAspect(camAspect).ratio;
      content.querySelector("#camAspectBtn").textContent=getAspect(camAspect).label;
      content.querySelectorAll("[data-cfilter]").forEach(b=>b.classList.toggle("active",b.dataset.cfilter===camFilter));
    }

    async function startStream(){
      stopActiveCamera();
      paintVisuals();
      if(!navigator.mediaDevices?.getUserMedia){
        usingLive=false;
        video.classList.add("hidden");demoLayer.classList.remove("hidden");
        modePill.textContent="Demo · "+DEMO_SCENES[demoIdx].name;
        noteEl.textContent="Camera unavailable in this browser · Using stylized demo scenes.";
        return;
      }
      try{
        const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode},audio:false});
        if(currentApp!=="camera"||!video.isConnected){stream.getTracks().forEach(t=>t.stop());return;}
        activeStream=stream;usingLive=true;
        video.srcObject=stream;
        await video.play().catch(()=>{});
        video.classList.remove("hidden");demoLayer.classList.add("hidden");
        modePill.textContent="Live · "+(facingMode==="user"?"Front":"Rear");
        modePill.classList.add("live");
        noteEl.textContent="Live camera active · Photos are saved locally in your browser.";
      }catch{
        usingLive=false;
        video.classList.add("hidden");demoLayer.classList.remove("hidden");
        modePill.textContent="Demo · "+DEMO_SCENES[demoIdx].name;
        modePill.classList.remove("live");
        noteEl.textContent="Camera permission declined · Showing stylized demo scenes.";
      }
    }

    function captureNow(){
      const spec=getAspect(camAspect);
      const filter=getFilter(camFilter);
      const canvas=document.createElement("canvas");
      canvas.width=spec.w;canvas.height=spec.h;
      const ctx=canvas.getContext("2d");

      if(usingLive&&video.videoWidth&&video.videoHeight){
        const vw=video.videoWidth,vh=video.videoHeight;
        const targetRatio=spec.w/spec.h;
        const srcRatio=vw/vh;
        let sx=0,sy=0,sw=vw,sh=vh;
        if(srcRatio>targetRatio){sw=vh*targetRatio;sx=(vw-sw)/2;}
        else{sh=vw/targetRatio;sy=(vh-sh)/2;}
        ctx.save();
        ctx.filter=filter.css!=="none"?filter.css:"none";
        if(facingMode==="user"){ctx.translate(canvas.width,0);ctx.scale(-1,1);}
        ctx.drawImage(video,sx,sy,sw,sh,0,0,canvas.width,canvas.height);
        ctx.restore();
      }else{
        renderDemoToCanvas(canvas,DEMO_SCENES[demoIdx],filter.css);
      }

      flashEl.classList.add("on");
      setTimeout(()=>flashEl.classList.remove("on"),170);

      let src="";
      try{src=canvas.toDataURL("image/jpeg",0.84);}
      catch{src="";}
      if(!src)return;

      const list=getPhotos();
      list.unshift({id:"ph-"+Date.now().toString(36),src,time:new Date().toISOString(),favorite:false,filter:camFilter,source:usingLive?"camera":"demo"});
      if(savePhotos(list)){
        const thumb=content.querySelector("#camPhotosBtn");
        if(thumb)thumb.innerHTML='<img src="'+esc(src)+'" alt="Latest photo">';
        if(typeof simulatorToast==="function")simulatorToast("Saved to Photos");
      }
    }

    content.querySelector("#camGridBtn").onclick=e=>{
      camGrid=!camGrid;
      e.currentTarget.classList.toggle("active",camGrid);
      content.querySelector("#camGridOverlay").classList.toggle("hidden",!camGrid);
    };
    content.querySelector("#camTimerBtn").onclick=e=>{
      camTimerSec=camTimerSec?0:3;
      e.currentTarget.classList.toggle("active",!!camTimerSec);
      e.currentTarget.textContent=camTimerSec?"3s":"⏱";
    };
    content.querySelector("#camAspectBtn").onclick=()=>{
      const idx=ASPECTS.findIndex(a=>a.id===camAspect);
      camAspect=ASPECTS[(idx+1)%ASPECTS.length].id;
      paintVisuals();
    };
    content.querySelectorAll("[data-cfilter]").forEach(btn=>btn.onclick=()=>{
      camFilter=btn.dataset.cfilter;
      paintVisuals();
    });
    content.querySelector("#camPhotosBtn").onclick=()=>{stopActiveCamera();openApp("photos");};
    content.querySelector("#camFlipBtn").onclick=()=>{
      if(usingLive){
        facingMode=facingMode==="user"?"environment":"user";
        startStream();
      }else{
        demoIdx=(demoIdx+1)%DEMO_SCENES.length;
        modePill.textContent="Demo · "+DEMO_SCENES[demoIdx].name;
        paintVisuals();
      }
    };
    content.querySelector("#camShutterBtn").onclick=()=>{
      if(camCountdownHandle)return;
      if(!camTimerSec){captureNow();return;}
      let left=camTimerSec;
      countdownEl.textContent=String(left);
      countdownEl.classList.remove("hidden");
      camCountdownHandle=setInterval(()=>{
        left--;
        if(left<=0){
          clearInterval(camCountdownHandle);camCountdownHandle=null;
          countdownEl.classList.add("hidden");
          captureNow();
        }else{
          countdownEl.textContent=String(left);
        }
      },1000);
    };

    paintVisuals();
    await startStream();
  }

  function renderPhotosApp(){
    stopActiveCamera();
    const content=document.getElementById("appContent");
    if(!content)return;
    pendingDeleteIdx=-1;

    let viewerRealIdx=-1;
    let draftFilter="normal";

    function paint(){
      const all=getPhotos();
      const entries=all.map((p,idx)=>({p,idx})).filter(x=>photosTab==="all"||!!x.p.favorite);
      const favCount=all.filter(p=>p.favorite).length;

      content.innerHTML=
        '<div class="photos-head"><div><h2>Photos</h2><small>'+all.length+' photo'+(all.length===1?"":"s")+(favCount?' · '+favCount+' fav':'')+'</small></div><button type="button" class="photo-camera-btn" data-open-cam>Camera</button></div>'+
        '<div class="photos-tabs">'+
        '<button type="button" class="'+(photosTab==="all"?"active":"")+'" data-ptab="all">All ('+all.length+')</button>'+
        '<button type="button" class="'+(photosTab==="fav"?"active":"")+'" data-ptab="fav">Favorites ('+favCount+')</button>'+
        '</div>'+
        (entries.length
          ?'<div class="photos-grid-v2">'+entries.map(({p,idx})=>'<button type="button" class="photo-tile" data-open-photo="'+idx+'" aria-label="Open photo"><img src="'+esc(p.src)+'" alt="Saved photo">'+(p.favorite?'<span class="photo-fav-dot">♥</span>':'')+'</button>').join("")+'</div>'
          :'<div class="photos-empty"><div>▧</div><b>'+(photosTab==="fav"?"No favorites yet":"Your library is empty")+'</b><p>'+(photosTab==="fav"?"Tap the heart on any photo to save it here.":"Capture photos in Camera to build your gallery.")+'</p></div>')+
        '<div class="photo-studio-viewer hidden" id="photoStudioViewer" role="dialog" aria-modal="true"></div>';

      content.querySelector("[data-open-cam]").onclick=()=>openApp("camera");
      content.querySelectorAll("[data-ptab]").forEach(btn=>btn.onclick=()=>{photosTab=btn.dataset.ptab;paint();});
      content.querySelectorAll("[data-open-photo]").forEach(btn=>btn.onclick=()=>{
        viewerRealIdx=Number(btn.dataset.openPhoto);
        draftFilter="normal";
        pendingDeleteIdx=-1;
        openViewer();
      });
    }

    function openViewer(){
      const viewer=content.querySelector("#photoStudioViewer");
      const all=getPhotos();
      const photo=all[viewerRealIdx];
      if(!viewer||!photo){if(viewer)viewer.classList.add("hidden");return;}
      viewer.classList.remove("hidden");
      const filter=getFilter(draftFilter);
      const dateLabel=photo.time?new Date(photo.time).toLocaleString([],{month:"short",day:"numeric",hour:"numeric",minute:"2-digit"}):"Saved photo";

      viewer.innerHTML=
        '<div class="pv-top">'+
        '<button type="button" class="pv-btn" data-pv-close>‹ Back</button>'+
        '<span class="pv-date">'+esc(dateLabel)+'</span>'+
        '<button type="button" class="pv-btn pv-fav '+(photo.favorite?"on":"")+'" data-pv-fav aria-label="Favorite">'+(photo.favorite?"♥":"♡")+'</button>'+
        '</div>'+
        '<div class="pv-stage">'+
        '<img src="'+esc(photo.src)+'" alt="Photo preview" style="filter:'+filter.css+'">'+
        (all.length>1?'<button type="button" class="pv-nav prev" data-pv-step="-1" aria-label="Previous">‹</button><button type="button" class="pv-nav next" data-pv-step="1" aria-label="Next">›</button>':'')+
        '</div>'+
        '<div class="pv-filters">'+
        FILTERS.map(f=>'<button type="button" class="cam-filter-btn '+(draftFilter===f.id?"active":"")+'" data-pv-filter="'+f.id+'">'+esc(f.label)+'</button>').join("")+
        '</div>'+
        (draftFilter!=="normal"?'<button type="button" class="pv-apply-filter" data-pv-apply>Save filtered copy</button>':'')+
        '<div class="pv-actions">'+
        '<button type="button" class="pv-act" data-pv-wall>Wallpaper</button>'+
        '<button type="button" class="pv-act" data-pv-dl>Download</button>'+
        '<button type="button" class="pv-act danger '+(pendingDeleteIdx===viewerRealIdx?"confirming":"")+'" data-pv-del>'+(pendingDeleteIdx===viewerRealIdx?"Confirm?":"Delete")+'</button>'+
        '</div>';

      viewer.querySelector("[data-pv-close]").onclick=()=>{pendingDeleteIdx=-1;paint();};
      viewer.querySelector("[data-pv-fav]").onclick=()=>{
        const list=getPhotos();if(!list[viewerRealIdx])return;
        list[viewerRealIdx].favorite=!list[viewerRealIdx].favorite;
        savePhotos(list);
        openViewer();
      };
      viewer.querySelectorAll("[data-pv-step]").forEach(btn=>btn.onclick=()=>{
        const step=Number(btn.dataset.pvStep);
        viewerRealIdx=(viewerRealIdx+step+all.length)%all.length;
        draftFilter="normal";pendingDeleteIdx=-1;
        openViewer();
      });
      viewer.querySelectorAll("[data-pv-filter]").forEach(btn=>btn.onclick=()=>{
        draftFilter=btn.dataset.pvFilter;
        openViewer();
      });
      viewer.querySelector("[data-pv-apply]")?.addEventListener("click",()=>{
        bakeFilterOnImage(photo.src,filter.css,nextSrc=>{
          const list=getPhotos();
          list.unshift({id:"ph-"+Date.now().toString(36),src:nextSrc,time:new Date().toISOString(),favorite:false,filter:draftFilter,source:"edit"});
          if(savePhotos(list)){
            viewerRealIdx=0;draftFilter="normal";
            if(typeof simulatorToast==="function")simulatorToast("Filtered copy saved");
            openViewer();
          }
        });
      });
      viewer.querySelector("[data-pv-wall]").onclick=()=>{
        const useWallpaper=src=>{
          applyCustomWallpaper(src);
          if(typeof simulatorToast==="function")simulatorToast("Wallpaper updated");
        };
        if(draftFilter!=="normal")bakeFilterOnImage(photo.src,filter.css,useWallpaper);
        else useWallpaper(photo.src);
      };
      viewer.querySelector("[data-pv-dl]").onclick=()=>{
        const trigger=src=>{
          const a=document.createElement("a");
          a.href=src;
          a.download="isiplay-photo-"+Date.now()+".jpg";
          document.body.appendChild(a);a.click();a.remove();
          if(typeof simulatorToast==="function")simulatorToast("Download started");
        };
        if(draftFilter!=="normal")bakeFilterOnImage(photo.src,filter.css,trigger);
        else trigger(photo.src);
      };
      viewer.querySelector("[data-pv-del]").onclick=()=>{
        if(pendingDeleteIdx!==viewerRealIdx){
          pendingDeleteIdx=viewerRealIdx;
          openViewer();
          return;
        }
        const list=getPhotos();
        list.splice(viewerRealIdx,1);
        savePhotos(list);
        pendingDeleteIdx=-1;
        if(typeof simulatorToast==="function")simulatorToast("Photo deleted");
        paint();
      };
    }

    paint();
  }

  window.stopActiveCamera=stopActiveCamera;
  window.renderCameraApp=renderCameraApp;
  window.renderPhotosApp=renderPhotosApp;
  window.isiplayWallpaper={applyCustom:applyCustomWallpaper,clearCustom:clearCustomWallpaper};

  // Restore saved custom photo wallpaper on boot
  if(typeof storage!=="undefined"&&storage.get("wallpaper","")==="custom"){
    const saved=storage.get("custom-wallpaper","");
    if(saved)applyCustomWallpaper(saved);
  }

  const prevOpen=window.openApp;
  if(typeof prevOpen==="function"){
    window.openApp=function(name){
      stopActiveCamera();
      prevOpen(name);
      if(name==="camera")renderCameraApp();
      if(name==="photos")renderPhotosApp();
    };
  }
})();
