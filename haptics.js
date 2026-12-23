/* Subtle haptic vibration feedback helper using navigator.vibrate(), synced with Settings → Haptic feedback. */
(()=>{
  "use strict";
  const KEY="haptics";
  const PATTERNS={
    tap:10,
    toggle:[12,18,8],
    unlock:[16,24,12],
    success:[10,20,14],
    warning:[24,30,24]
  };
  let lastFire=0;

  function ensureDefault(){
    try{
      if(localStorage.getItem("isiplay:"+KEY)===null){
        if(typeof storage!=="undefined")storage.set(KEY,"On");
        else localStorage.setItem("isiplay:"+KEY,"On");
      }
    }catch{}
  }

  function isEnabled(){
    try{
      if(typeof storage!=="undefined")return storage.get(KEY,"On")==="On";
      return localStorage.getItem("isiplay:"+KEY)!=="Off";
    }catch{return true;}
  }

  function triggerVisualPulse(kind){
    const phone=document.getElementById("phone");
    if(!phone)return;
    if(window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches)return;
    const cls=kind==="unlock"?"haptic-unlock-pulse":kind==="toggle"?"haptic-toggle-pulse":"";
    if(!cls)return;
    phone.classList.remove("haptic-unlock-pulse","haptic-toggle-pulse");
    void phone.offsetWidth;
    phone.classList.add(cls);
  }

  function vibrate(kind){
    if(!isEnabled())return false;
    const now=Date.now();
    if(now-lastFire<35)return false;
    lastFire=now;
    const pattern=typeof kind==="string"?(PATTERNS[kind]||PATTERNS.tap):kind;
    let fired=false;
    try{
      if(typeof navigator!=="undefined"&&typeof navigator.vibrate==="function"){
        fired=!!navigator.vibrate(pattern);
      }
    }catch{}
    if(kind==="unlock"||kind==="toggle")triggerVisualPulse(kind);
    return fired;
  }

  ensureDefault();

  window.isiplayHaptics={
    vibrate,
    tap:()=>vibrate("tap"),
    toggle:()=>vibrate("toggle"),
    unlock:()=>vibrate("unlock"),
    success:()=>vibrate("success"),
    warning:()=>vibrate("warning"),
    isEnabled
  };

  /* Delegate pointer clicks inside the simulator screen for crisp, zero-overhead feedback */
  document.addEventListener("pointerdown",e=>{
    const screen=document.getElementById("screen");
    if(!screen||!screen.contains(e.target))return;
    const target=e.target;

    // 1. Lock Screen unlock button
    if(target.closest("#unlockBtn")){
      vibrate("unlock");
      return;
    }

    // 2. Control Center toggles & quick controls
    if(target.closest(".cc-tile, .cc-dark-tile, .cc-action, [data-cc-toggle]")){
      vibrate("toggle");
      return;
    }

    // 3. Settings Haptic toggle (let its handler update storage first)
    if(target.closest("[data-haptics]")){
      setTimeout(()=>{if(isEnabled())vibrate("toggle");},0);
      return;
    }

    // 4. General interactive buttons, app icons, keys, dock, chips, and Home indicator
    if(target.closest("button, .home-indicator, .dynamic-island, .widget, [role='button']")){
      vibrate("tap");
    }
  },{passive:true});

  /* Also trigger unlock feedback when Lock Screen unlocks via swipe-up gesture */
  function watchLockScreen(){
    const lock=document.getElementById("lockScreen");
    if(!lock||typeof MutationObserver==="undefined")return;
    let wasHidden=lock.classList.contains("hidden");
    const obs=new MutationObserver(()=>{
      const nowHidden=lock.classList.contains("hidden");
      if(!wasHidden&&nowHidden)vibrate("unlock");
      wasHidden=nowHidden;
    });
    obs.observe(lock,{attributes:true,attributeFilter:["class"]});
  }

  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",watchLockScreen);
  else watchLockScreen();
})();
