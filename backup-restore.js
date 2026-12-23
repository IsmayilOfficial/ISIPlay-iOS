/* Settings JSON Backup & Restore + local storage breakdown using in-app confirmation sheets. */
(()=>{
  "use strict";
  const PREFIX="isiplay:";

  function esc(v){return typeof escapeHTML==="function"?escapeHTML(v):String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}

  function gatherBackup(){
    const data={};
    for(let i=0;i<localStorage.length;i++){
      const k=localStorage.key(i);
      if(k&&k.startsWith(PREFIX))data[k]=localStorage.getItem(k);
    }
    return {
      app:"isiplay-ios",
      version:1,
      exportedAt:new Date().toISOString(),
      keys:Object.keys(data).length,
      data
    };
  }

  function countList(key){
    try{const v=JSON.parse(storage.get(key,"[]"));return Array.isArray(v)?v.length:0;}
    catch{return 0;}
  }

  function exportBackup(){
    const payload=gatherBackup();
    const json=JSON.stringify(payload,null,2);
    const blob=new Blob([json],{type:"application/json"});
    const url=URL.createObjectURL(blob);
    const date=new Date().toISOString().slice(0,10);
    const a=document.createElement("a");
    a.href=url;a.download="isiplay-backup-"+date+".json";
    document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1500);
    if(typeof simulatorToast==="function")simulatorToast("Exported "+payload.keys+" saved items");
  }

  function applyRestore(parsed){
    const entries=Object.entries(parsed.data||{}).filter(([k,v])=>k.startsWith(PREFIX)&&typeof v==="string");
    entries.forEach(([k,v])=>{try{localStorage.setItem(k,v);}catch{}});
    if(typeof applyAppTheme==="function")applyAppTheme();
    if(typeof applyBrightness==="function")applyBrightness();
    const wp=storage.get("wallpaper","aurora");
    if(typeof applyWallpaper==="function")applyWallpaper(wp);
    if(typeof syncControlCenter==="function")syncControlCenter();
    const dev=storage.get("device","iphone-16-pro");
    if(typeof applyDeviceProfile==="function"){
      const sel=document.getElementById("deviceSelect");
      if(sel)sel.value=dev;
      applyDeviceProfile(dev);
    }
    window.isiplaySyncWidgets?.();
    window.isiplayRefreshLock?.();
    if(typeof simulatorToast==="function")simulatorToast("Restored "+entries.length+" items");
    if(typeof renderSettingsPage==="function"&&currentApp==="settings")renderSettingsPage("general");
  }

  function mountInGeneral(){
    const content=document.getElementById("appContent");
    if(!content||content.querySelector("#bkPanel"))return;

    const notesCount=countList("notes-v2");
    const evCount=countList("calendar-events");
    const photoCount=countList("photos");
    const contactCount=countList("phone-contacts-v2");
    const msgCount=countList("messages-v2");

    const panel=document.createElement("div");
    panel.id="bkPanel";
    panel.className="bk-panel";
    panel.innerHTML=
      '<h3 class="settings-heading">Backup &amp; Restore</h3>'+
      '<div class="bk-stats">'+
      '<span><b>'+notesCount+'</b><small>Notes</small></span>'+
      '<span><b>'+evCount+'</b><small>Events</small></span>'+
      '<span><b>'+photoCount+'</b><small>Photos</small></span>'+
      '<span><b>'+contactCount+'</b><small>Contacts</small></span>'+
      '<span><b>'+msgCount+'</b><small>Chats</small></span>'+
      '</div>'+
      '<div class="bk-actions">'+
      '<button type="button" class="bk-btn primary" data-bk-export>↓ Export JSON Backup</button>'+
      '<label class="bk-btn">↑ Restore from JSON<input type="file" accept=".json,application/json" data-bk-import hidden></label>'+
      '</div>'+
      '<p class="settings-footnote">Exports all simulator preferences, notes, events, contacts, photos, and laps locally. Nothing leaves your browser.</p>';

    content.appendChild(panel);

    panel.querySelector("[data-bk-export]").onclick=exportBackup;
    panel.querySelector("[data-bk-import]").onchange=async e=>{
      const file=e.target.files?.[0];
      e.target.value="";
      if(!file)return;
      try{
        const text=await file.text();
        const parsed=JSON.parse(text);
        if(!parsed||parsed.app!=="isiplay-ios"||typeof parsed.data!=="object"){
          if(typeof simulatorToast==="function")simulatorToast("Invalid ISIPlay backup file");
          return;
        }
        const count=Object.keys(parsed.data).filter(k=>k.startsWith(PREFIX)).length;
        const when=parsed.exportedAt?new Date(parsed.exportedAt).toLocaleDateString():"unknown date";
        if(window.isiplaySheets?.openConfirm){
          window.isiplaySheets.openConfirm({
            title:"Restore Backup",
            body:"Restore "+count+" saved items from "+when+"? Existing simulator data will be overwritten.",
            confirmLabel:"Restore",
            onConfirm:()=>applyRestore(parsed)
          });
        }else{
          applyRestore(parsed);
        }
      }catch{
        if(typeof simulatorToast==="function")simulatorToast("Could not read JSON backup");
      }
    };
  }

  // Wrap renderSettingsPage after all app.js wrappers have executed
  if(typeof window.renderSettingsPage==="function"){
    const prevSettings=window.renderSettingsPage;
    window.renderSettingsPage=function(page){
      prevSettings(page);
      if(page==="general")mountInGeneral();
    };
  }
})();
