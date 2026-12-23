/* Polished Messages app: multi-thread conversations, search, quick replies, typing indicator, and inline delete. */
(()=>{
  "use strict";
  const KEY="messages-v2";
  const QUICK_REPLIES=["Sounds good!","On my way","Got it, thanks!","👍"];
  const AUTO_REPLIES=[
    "Nice! That looks great inside the simulator.",
    "Got your message — talk soon!",
    "Awesome, I just checked it out.",
    "Sounds like a plan!",
    "Let me know when you want to test the next feature."
  ];
  let activeThreadId=null;
  let pendingDeleteId=null;
  let typingTimer=null;

  function esc(v){return typeof escapeHTML==="function"?escapeHTML(v):String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
  function fmtTime(ts){
    const d=new Date(ts||Date.now());
    const now=new Date();
    if(d.toDateString()===now.toDateString())return d.toLocaleTimeString([],{hour:"numeric",minute:"2-digit"});
    return d.toLocaleDateString([],{month:"short",day:"numeric"});
  }
  function loadThreads(){
    try{
      const raw=storage.get(KEY,"");
      if(raw){
        const parsed=JSON.parse(raw);
        if(Array.isArray(parsed)&&parsed.length)return parsed;
      }
    }catch{}
    let legacyMsgs=[];
    try{const l=JSON.parse(storage.get("messages","[]"));if(Array.isArray(l))legacyMsgs=l;}catch{}
    const seeded=[
      {
        id:"t-isiplay",
        name:"ISIPlay Team",
        initials:"i",
        color:"linear-gradient(145deg,#4f8cff,#8a6bff)",
        unread:false,
        messages:[
          {from:"them",text:"Welcome to Messages! Try sending a quick reply or starting a new chat.",time:Date.now()-3600000},
          ...legacyMsgs.slice(-12).map(m=>({from:"me",text:String(m.text||""),time:m.time||Date.now()}))
        ]
      },
      {
        id:"t-maya",
        name:"Maya",
        initials:"M",
        color:"linear-gradient(145deg,#ff8fb5,#e0487c)",
        unread:true,
        messages:[
          {from:"them",text:"Did you try the new Camera filters yet? Noir looks super clean!",time:Date.now()-1800000}
        ]
      },
      {
        id:"t-alex",
        name:"Alex",
        initials:"A",
        color:"linear-gradient(145deg,#5ad99a,#199e63)",
        unread:false,
        messages:[
          {from:"them",text:"Timer + Dynamic Island worked smoothly for me today.",time:Date.now()-7200000}
        ]
      }
    ];
    saveThreads(seeded);
    return seeded;
  }
  function saveThreads(list){storage.set(KEY,JSON.stringify(list));}

  function renderMessagesApp(){
    if(typingTimer){clearTimeout(typingTimer);typingTimer=null;}
    const content=document.getElementById("appContent");
    if(!content)return;
    let query="";

    function drawList(){
      activeThreadId=null;pendingDeleteId=null;
      const all=loadThreads().sort((a,b)=>{
        const ta=a.messages[a.messages.length-1]?.time||0;
        const tb=b.messages[b.messages.length-1]?.time||0;
        return tb-ta;
      });
      const shown=query?all.filter(t=>(t.name+" "+(t.messages[t.messages.length-1]?.text||"")).toLowerCase().includes(query)):all;
      content.innerHTML=
        '<div class="msg-head"><h2>Messages</h2><button type="button" class="msg-new-btn" data-msg-new>＋ New</button></div>'+
        '<input type="search" class="msg-search" placeholder="Search conversations…" value="'+esc(query)+'" aria-label="Search messages">'+
        '<div class="msg-new-box hidden" id="msgNewBox"><form data-msg-new-form><input name="name" maxlength="24" placeholder="Contact name…" required><button type="submit">Start</button></form></div>'+
        (shown.length
          ?'<div class="msg-thread-list">'+shown.map(t=>{
            const last=t.messages[t.messages.length-1];
            const snippet=last?(last.from==="me"?"You: ":"")+last.text:"No messages yet";
            return '<button type="button" class="msg-row" data-open-thread="'+esc(t.id)+'">'+
              '<span class="msg-avatar" style="background:'+esc(t.color)+'">'+esc(t.initials)+(t.unread?'<i class="msg-unread-dot"></i>':'')+'</span>'+
              '<span class="msg-row-body"><strong>'+esc(t.name)+'</strong><small>'+esc(snippet.slice(0,56))+'</small></span>'+
              '<span class="msg-row-time">'+esc(last?fmtTime(last.time):"")+'</span>'+
              '</button>';
          }).join("")+'</div>'
          :'<div class="empty-state"><b>No conversations</b><p>Tap + New to start a demo chat.</p></div>');

      const search=content.querySelector(".msg-search");
      search.addEventListener("input",()=>{query=search.value.trim().toLowerCase();drawList();const s=content.querySelector(".msg-search");if(s){s.focus();s.setSelectionRange(s.value.length,s.value.length);}});
      content.querySelector("[data-msg-new]").onclick=()=>{
        const box=content.querySelector("#msgNewBox");
        box.classList.toggle("hidden");
        if(!box.classList.contains("hidden"))box.querySelector("input").focus();
      };
      content.querySelector("[data-msg-new-form]").onsubmit=e=>{
        e.preventDefault();
        const name=e.currentTarget.elements.name.value.trim();
        if(!name)return;
        const palette=["linear-gradient(145deg,#4f8cff,#2456c4)","linear-gradient(145deg,#ff9f0a,#e36b00)","linear-gradient(145deg,#a07cff,#6c42d9)","linear-gradient(145deg,#45c7d4,#1b7d9e)"];
        const list=loadThreads();
        const created={id:"t-"+Date.now().toString(36),name,initials:name[0].toUpperCase(),color:palette[list.length%palette.length],unread:false,messages:[]};
        list.unshift(created);saveThreads(list);
        drawThread(created.id);
      };
      content.querySelectorAll("[data-open-thread]").forEach(btn=>btn.onclick=()=>drawThread(btn.dataset.openThread));
    }

    function drawThread(id,showTyping){
      activeThreadId=id;
      const list=loadThreads();
      const thread=list.find(t=>t.id===id);
      if(!thread)return drawList();
      if(thread.unread){thread.unread=false;saveThreads(list);}

      const bubbles=thread.messages.length
        ?thread.messages.map(m=>'<div class="msg-bubble-wrap '+(m.from==="me"?"me":"them")+'"><div class="msg-bubble">'+esc(m.text)+'</div><small>'+esc(fmtTime(m.time))+'</small></div>').join("")
        :'<p class="empty-state">Say hello to '+esc(thread.name)+'.</p>';

      content.innerHTML=
        '<div class="msg-thread-nav">'+
        '<button type="button" class="msg-back-btn" data-msg-back>‹ Chats</button>'+
        '<div class="msg-thread-title"><span class="msg-avatar sm" style="background:'+esc(thread.color)+'">'+esc(thread.initials)+'</span><b>'+esc(thread.name)+'</b></div>'+
        '<button type="button" class="msg-del-btn '+(pendingDeleteId===id?"confirming":"")+'" data-msg-del>'+(pendingDeleteId===id?"Confirm?":"Clear")+'</button>'+
        '</div>'+
        '<div class="msg-scroll" id="msgScroll">'+bubbles+(showTyping?'<div class="msg-typing"><i></i><i></i><i></i></div>':'')+'</div>'+
        '<div class="msg-quick-row">'+QUICK_REPLIES.map(r=>'<button type="button" data-quick="'+esc(r)+'">'+esc(r)+'</button>').join("")+'</div>'+
        '<form class="message-compose msg-compose-v2"><input name="message" maxlength="240" placeholder="iMessage" autocomplete="off" required><button type="submit" aria-label="Send message">↑</button></form>';

      const scroller=content.querySelector("#msgScroll");
      if(scroller)scroller.scrollTop=scroller.scrollHeight;

      function sendMessage(text){
        const clean=String(text||"").trim();
        if(!clean)return;
        const all=loadThreads();
        const cur=all.find(t=>t.id===id);
        if(!cur)return;
        cur.messages.push({from:"me",text:clean,time:Date.now()});
        saveThreads(all);
        if(typeof addSimulatorNotification==="function")addSimulatorNotification("Messages","To "+cur.name+": "+clean);
        drawThread(id,true);
        if(typingTimer)clearTimeout(typingTimer);
        typingTimer=setTimeout(()=>{
          const updated=loadThreads();
          const target=updated.find(t=>t.id===id);
          if(!target)return;
          const reply=AUTO_REPLIES[Math.floor(Math.random()*AUTO_REPLIES.length)];
          target.messages.push({from:"them",text:reply,time:Date.now()});
          if(currentApp!=="messages"||activeThreadId!==id)target.unread=true;
          saveThreads(updated);
          if(typeof addSimulatorNotification==="function")addSimulatorNotification("Messages",target.name+": "+reply);
          if(currentApp==="messages"&&activeThreadId===id)drawThread(id,false);
        },650);
      }

      content.querySelector("[data-msg-back]").onclick=()=>{if(typingTimer){clearTimeout(typingTimer);typingTimer=null;}drawList();};
      content.querySelector("[data-msg-del]").onclick=()=>{
        if(pendingDeleteId!==id){pendingDeleteId=id;drawThread(id,false);return;}
        const next=loadThreads().filter(t=>t.id!==id);
        saveThreads(next);pendingDeleteId=null;
        if(typeof simulatorToast==="function")simulatorToast("Conversation deleted");
        drawList();
      };
      content.querySelectorAll("[data-quick]").forEach(btn=>btn.onclick=()=>sendMessage(btn.dataset.quick));
      const form=content.querySelector(".msg-compose-v2");
      form.onsubmit=e=>{e.preventDefault();sendMessage(form.elements.message.value);};
      const input=form.elements.message;
      if(input&&!showTyping)input.focus();
    }

    drawList();
  }

  window.renderMessagesApp=renderMessagesApp;
  const prevOpen=window.openApp;
  if(typeof prevOpen==="function"){
    window.openApp=function(name){
      prevOpen(name);
      if(name==="messages")renderMessagesApp();
    };
  }
})();
