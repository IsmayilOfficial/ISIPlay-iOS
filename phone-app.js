/* Upgraded Phone app: Favorites, Recents call log, Contacts directory, and DTMF Keypad synced to Dynamic Island. */
(()=>{
  "use strict";
  const CONTACTS_KEY="phone-contacts-v2";
  const LOG_KEY="call-log";
  let activeTab="keypad";
  let dialNumber="";
  let pendingDelId=null;

  function esc(v){return typeof escapeHTML==="function"?escapeHTML(v):String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
  function loadContacts(){
    try{
      const parsed=JSON.parse(storage.get(CONTACTS_KEY,""));
      if(Array.isArray(parsed)&&parsed.length)return parsed;
    }catch{}
    const seed=[
      {id:"c-maya",name:"Maya",phone:"+994 50 555 0142",color:"linear-gradient(145deg,#ff8fb5,#e0487c)",favorite:true},
      {id:"c-alex",name:"Alex",phone:"+994 55 555 0198",color:"linear-gradient(145deg,#5ad99a,#199e63)",favorite:true},
      {id:"c-sam",name:"Sam",phone:"+1 415 555 0134",color:"linear-gradient(145deg,#4f8cff,#2456c4)",favorite:false},
      {id:"c-isi",name:"ISIPlay Support",phone:"+994 12 555 0100",color:"linear-gradient(145deg,#9b7cff,#5a3fc4)",favorite:false}
    ];
    storage.set(CONTACTS_KEY,JSON.stringify(seed));
    return seed;
  }
  function saveContacts(list){storage.set(CONTACTS_KEY,JSON.stringify(list));}
  function loadLog(){try{const l=JSON.parse(storage.get(LOG_KEY,"[]"));return Array.isArray(l)?l:[];}catch{return [];}}
  function addCallLog(entry){
    const list=loadLog();
    list.unshift({id:"call-"+Date.now().toString(36),name:entry.name||entry.phone,phone:entry.phone||"",dir:entry.dir||"outgoing",time:Date.now()});
    storage.set(LOG_KEY,JSON.stringify(list.slice(0,40)));
  }
  function fmtWhen(ts){
    const d=new Date(ts||Date.now());
    const now=new Date();
    if(d.toDateString()===now.toDateString())return d.toLocaleTimeString([],{hour:"numeric",minute:"2-digit"});
    return d.toLocaleDateString([],{month:"short",day:"numeric"});
  }
  function playTone(digit){
    try{
      const Ctx=window.AudioContext||window.webkitAudioContext;
      if(!Ctx)return;
      const map={"1":697,"2":770,"3":852,"4":697,"5":770,"6":852,"7":941,"8":941,"9":941,"*":941,"0":941,"#":941};
      const ctx=new Ctx(),o=ctx.createOscillator(),g=ctx.createGain();
      o.type="sine";o.frequency.value=map[digit]||750;
      g.gain.setValueAtTime(0.05,ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001,ctx.currentTime+0.08);
      o.connect(g);g.connect(ctx.destination);o.start();o.stop(ctx.currentTime+0.09);
      setTimeout(()=>ctx.close().catch(()=>{}),150);
    }catch{}
  }
  function placeCall(label,phone){
    const display=label||phone||"Demo Call";
    addCallLog({name:display,phone:phone||display,dir:"outgoing"});
    if(typeof islandCallNumber!=="undefined")islandCallNumber=display;
    if(typeof startIslandCall==="function")startIslandCall();
    if(typeof simulatorToast==="function")simulatorToast("Calling "+display);
  }
  function simulateIncoming(){
    const contacts=loadContacts();
    const pick=contacts[Math.floor(Math.random()*contacts.length)]||{name:"ISIPlay Demo",phone:"+994 50 555 0101"};
    addCallLog({name:pick.name,phone:pick.phone,dir:"incoming"});
    if(typeof startIslandIncomingCall==="function")startIslandIncomingCall(pick.name);
    if(typeof addSimulatorNotification==="function")addSimulatorNotification("Phone","Incoming call from "+pick.name);
  }

  function renderPhoneApp(){
    const content=document.getElementById("appContent");
    if(!content)return;
    let query="";

    function draw(){
      const contacts=loadContacts();
      const log=loadLog();
      const tabsHTML=
        '<div class="ph-tabs">'+
        [["favorites","Favorites"],["recents","Recents"],["contacts","Contacts"],["keypad","Keypad"]].map(([k,l])=>
          '<button type="button" data-phtab="'+k+'" class="'+(activeTab===k?"active":"")+'">'+l+'</button>'
        ).join("")+'</div>';

      if(activeTab==="favorites"){
        const favs=contacts.filter(c=>c.favorite);
        content.innerHTML=
          '<h2>Phone</h2>'+tabsHTML+
          (favs.length?'<div class="ph-list">'+favs.map(c=>
            '<div class="ph-row"><span class="ph-avatar" style="background:'+esc(c.color)+'">'+esc(c.name[0])+'</span><div class="ph-meta"><b>'+esc(c.name)+'</b><small>'+esc(c.phone)+'</small></div><button type="button" class="ph-call-chip" data-ph-call="'+esc(c.name)+'" data-ph-num="'+esc(c.phone)+'">☎</button></div>'
          ).join("")+'</div>':'<p class="empty-state">Star contacts to keep them in Favorites.</p>');
      }else if(activeTab==="recents"){
        content.innerHTML=
          '<div class="ph-head"><h2>Phone</h2>'+(log.length?'<button type="button" class="ph-clear-btn" data-ph-clear-log>Clear</button>':"")+'</div>'+tabsHTML+
          (log.length?'<div class="ph-list">'+log.map(item=>
            '<button type="button" class="ph-row ph-log-row" data-ph-call="'+esc(item.name)+'" data-ph-num="'+esc(item.phone)+'">'+
            '<span class="ph-dir '+esc(item.dir)+'">'+(item.dir==="incoming"?"↙":"↗")+'</span>'+
            '<span class="ph-meta"><b>'+esc(item.name)+'</b><small>'+esc(item.dir==="incoming"?"Incoming":"Outgoing")+' · '+esc(fmtWhen(item.time))+'</small></span>'+
            '<span class="ph-redial">☎</span></button>'
          ).join("")+'</div>':'<p class="empty-state">No recent calls yet.</p>');
      }else if(activeTab==="contacts"){
        const shown=query?contacts.filter(c=>(c.name+" "+c.phone).toLowerCase().includes(query)):contacts;
        content.innerHTML=
          '<div class="ph-head"><h2>Phone</h2><button type="button" class="ph-add-btn" data-ph-toggle-add>＋ Add</button></div>'+tabsHTML+
          '<input type="search" class="ph-search" placeholder="Search contacts…" value="'+esc(query)+'">'+
          '<form class="ph-add-form hidden" id="phAddForm"><input name="name" maxlength="28" placeholder="Name" required><input name="phone" maxlength="24" placeholder="Phone number" required><button type="submit">Save Contact</button></form>'+
          '<div class="ph-list">'+shown.map(c=>
            '<div class="ph-row"><span class="ph-avatar" style="background:'+esc(c.color)+'">'+esc(c.name[0])+'</span>'+
            '<div class="ph-meta"><b>'+esc(c.name)+'</b><small>'+esc(c.phone)+'</small></div>'+
            '<button type="button" class="ph-mini '+(c.favorite?"on":"")+'" data-ph-fav="'+esc(c.id)+'" aria-label="Favorite">'+(c.favorite?"★":"☆")+'</button>'+
            '<button type="button" class="ph-call-chip" data-ph-call="'+esc(c.name)+'" data-ph-num="'+esc(c.phone)+'" aria-label="Call">☎</button>'+
            '<button type="button" class="ph-mini del '+(pendingDelId===c.id?"confirming":"")+'" data-ph-del="'+esc(c.id)+'" aria-label="Delete">'+(pendingDelId===c.id?"?":"×")+'</button></div>'
          ).join("")+'</div>';
      }else{
        content.innerHTML=
          '<h2>Phone</h2>'+tabsHTML+
          '<div class="ph-display">'+esc(dialNumber||"Enter a number")+'</div>'+
          '<div class="ph-pad">'+["1","2","3","4","5","6","7","8","9","*","0","#"].map(d=>'<button type="button" class="ph-key" data-ph-key="'+d+'">'+d+'</button>').join("")+'</div>'+
          '<div class="ph-dial-actions">'+
          '<button type="button" class="ph-sec" data-ph-back aria-label="Backspace">⌫</button>'+
          '<button type="button" class="ph-call-big" data-ph-dial aria-label="Call">☎</button>'+
          '<button type="button" class="ph-sec" data-ph-clr>C</button>'+
          '</div>'+
          '<button type="button" class="ph-sim-in" data-ph-sim>Simulate incoming call</button>';
      }

      content.querySelectorAll("[data-phtab]").forEach(b=>b.onclick=()=>{activeTab=b.dataset.phtab;pendingDelId=null;draw();});
      content.querySelectorAll("[data-ph-call]").forEach(b=>b.onclick=()=>placeCall(b.dataset.phCall,b.dataset.phNum));
      content.querySelector("[data-ph-clear-log]")?.addEventListener("click",()=>{storage.set(LOG_KEY,"[]");draw();});
      const search=content.querySelector(".ph-search");
      search?.addEventListener("input",()=>{query=search.value.trim().toLowerCase();draw();const s=content.querySelector(".ph-search");if(s){s.focus();s.setSelectionRange(s.value.length,s.value.length);}});
      content.querySelector("[data-ph-toggle-add]")?.addEventListener("click",()=>{const f=content.querySelector("#phAddForm");f.classList.toggle("hidden");if(!f.classList.contains("hidden"))f.elements.name.focus();});
      content.querySelector("#phAddForm")?.addEventListener("submit",e=>{
        e.preventDefault();
        const f=e.currentTarget;
        const name=f.elements.name.value.trim(),phone=f.elements.phone.value.trim();
        if(!name||!phone)return;
        const list=loadContacts();
        const palette=["linear-gradient(145deg,#4f8cff,#2456c4)","linear-gradient(145deg,#ff9f0a,#e36b00)","linear-gradient(145deg,#2eaa63,#167d46)","linear-gradient(145deg,#ec4899,#b82a6b)"];
        list.push({id:"c-"+Date.now().toString(36),name,phone,color:palette[list.length%palette.length],favorite:false});
        saveContacts(list);
        if(typeof simulatorToast==="function")simulatorToast("Contact saved");
        draw();
      });
      content.querySelectorAll("[data-ph-fav]").forEach(b=>b.onclick=()=>{
        const list=loadContacts(),item=list.find(c=>c.id===b.dataset.phFav);
        if(item){item.favorite=!item.favorite;saveContacts(list);draw();}
      });
      content.querySelectorAll("[data-ph-del]").forEach(b=>b.onclick=()=>{
        const id=b.dataset.phDel;
        if(pendingDelId!==id){pendingDelId=id;draw();return;}
        saveContacts(loadContacts().filter(c=>c.id!==id));pendingDelId=null;draw();
      });
      content.querySelectorAll("[data-ph-key]").forEach(b=>b.onclick=()=>{
        if(dialNumber.length<18){dialNumber+=b.dataset.phKey;playTone(b.dataset.phKey);draw();}
      });
      content.querySelector("[data-ph-back]")?.addEventListener("click",()=>{dialNumber=dialNumber.slice(0,-1);draw();});
      content.querySelector("[data-ph-clr]")?.addEventListener("click",()=>{dialNumber="";draw();});
      content.querySelector("[data-ph-dial]")?.addEventListener("click",()=>{
        if(!dialNumber){if(typeof simulatorToast==="function")simulatorToast("Enter a number first");return;}
        placeCall(dialNumber,dialNumber);
      });
      content.querySelector("[data-ph-sim]")?.addEventListener("click",simulateIncoming);
    }

    draw();
  }

  window.renderPhoneApp=renderPhoneApp;
  const prevOpen=window.openApp;
  if(typeof prevOpen==="function"){
    window.openApp=function(name){
      prevOpen(name);
      if(name==="phone")renderPhoneApp();
    };
  }
})();
