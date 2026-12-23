/* Upgraded multi-note Notes app with search, pins, color tags, word count, and inline delete. */
(()=>{
  "use strict";
  const KEY="notes-v2";
  const COLORS={amber:"#f6b92f",blue:"#4e8df5",green:"#34b86a",violet:"#8b7cff"};
  const TAGS=["Personal","Work","Ideas"];
  let pendingDeleteId=null;

  function esc(v){return typeof escapeHTML==="function"?escapeHTML(v):String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
  function loadNotes(){
    try{
      const raw=storage.get(KEY,"");
      if(raw){
        const parsed=JSON.parse(raw);
        if(Array.isArray(parsed))return parsed;
      }
    }catch{}
    const legacy=storage.get("note","");
    const initial=[{
      id:"note-welcome",
      title:"Welcome to ISIPlay Notes",
      body:legacy||"Capture ideas, checklists, and quick reminders right inside your virtual iPhone.\n\nTap + New to create more notes, pin favorites, or filter by tag.",
      tag:"Personal",
      color:"amber",
      pinned:true,
      updatedAt:Date.now()
    }];
    saveNotes(initial);
    return initial;
  }
  function saveNotes(list){storage.set(KEY,JSON.stringify(list));}
  function formatDate(ts){
    const d=new Date(ts||Date.now());
    const now=new Date();
    if(d.toDateString()===now.toDateString())return d.toLocaleTimeString([],{hour:"numeric",minute:"2-digit"});
    return d.toLocaleDateString([],{month:"short",day:"numeric"});
  }
  function wordCount(text){
    const cleaned=String(text||"").trim();
    return cleaned?cleaned.split(/\s+/).length:0;
  }

  function renderNotesApp(){
    const content=document.getElementById("appContent");
    if(!content)return;
    let query="",filter="All",activeId=null;

    function drawList(){
      activeId=null;pendingDeleteId=null;
      const all=loadNotes().sort((a,b)=>(Number(!!b.pinned)-Number(!!a.pinned))||(b.updatedAt-a.updatedAt));
      const filtered=all.filter(n=>{
        if(filter==="Pinned"&&!n.pinned)return false;
        if(TAGS.includes(filter)&&n.tag!==filter)return false;
        if(!query)return true;
        return (n.title+" "+n.body+" "+n.tag).toLowerCase().includes(query);
      });
      const pinned=filtered.filter(n=>n.pinned);
      const others=filtered.filter(n=>!n.pinned);
      const cardHTML=n=>{
        const snippet=(n.body||"No additional text").split("\n").find(Boolean)||"No additional text";
        return '<button type="button" class="note-card" data-open-note="'+esc(n.id)+'" style="--note-accent:'+(COLORS[n.color]||COLORS.amber)+'">'+
          '<div class="note-card-top"><b>'+esc(n.title||"Untitled")+'</b>'+(n.pinned?'<span class="note-pin-mark">★</span>':'')+'</div>'+
          '<p>'+esc(snippet.slice(0,80))+'</p>'+
          '<div class="note-card-meta"><span>'+esc(n.tag||"Personal")+'</span><span>'+esc(formatDate(n.updatedAt))+'</span></div>'+
          '</button>';
      };
      const chips=["All","Pinned",...TAGS].map(c=>'<button type="button" class="note-chip '+(filter===c?"active":"")+'" data-note-filter="'+c+'">'+c+'</button>').join("");
      content.innerHTML=
        '<div class="notes-header"><div><h2>Notes</h2><small>'+all.length+' note'+(all.length===1?"":"s")+'</small></div><button type="button" class="notes-new-btn" data-new-note>＋ New</button></div>'+
        '<input type="search" class="notes-search" placeholder="Search notes…" value="'+esc(query)+'" aria-label="Search notes">'+
        '<div class="notes-chips">'+chips+'</div>'+
        (filtered.length
          ? (pinned.length?'<h3 class="settings-heading">Pinned</h3><div class="notes-list">'+pinned.map(cardHTML).join("")+'</div>':'')+
            (others.length?'<h3 class="settings-heading">'+(pinned.length?"More Notes":"All Notes")+'</h3><div class="notes-list">'+others.map(cardHTML).join("")+'</div>':'')
          : '<div class="empty-state"><b>No matching notes</b><p>Try another filter or create a new note.</p></div>');

      const search=content.querySelector(".notes-search");
      search.addEventListener("input",()=>{query=search.value.trim().toLowerCase();drawList();const s=content.querySelector(".notes-search");if(s){s.focus();s.setSelectionRange(s.value.length,s.value.length);}});
      content.querySelectorAll("[data-note-filter]").forEach(btn=>btn.addEventListener("click",()=>{filter=btn.dataset.noteFilter;drawList();}));
      content.querySelector("[data-new-note]").addEventListener("click",()=>{
        const list=loadNotes();
        const created={id:"note-"+Date.now().toString(36),title:"",body:"",tag:TAGS.includes(filter)?filter:"Personal",color:"amber",pinned:filter==="Pinned",updatedAt:Date.now()};
        list.unshift(created);saveNotes(list);drawEditor(created.id);
      });
      content.querySelectorAll("[data-open-note]").forEach(btn=>btn.addEventListener("click",()=>drawEditor(btn.dataset.openNote)));
    }

    function drawEditor(id){
      activeId=id;
      const list=loadNotes();
      const note=list.find(n=>n.id===id);
      if(!note)return drawList();
      const swHTML=Object.entries(COLORS).map(([key,hex])=>'<button type="button" class="note-color-dot '+(note.color===key?"active":"")+'" data-note-color="'+key+'" style="background:'+hex+'" aria-label="'+key+' color"></button>').join("");
      const tagOpts=TAGS.map(t=>'<option'+(note.tag===t?' selected':'')+'>'+t+'</option>').join("");
      content.innerHTML=
        '<div class="note-editor-nav">'+
        '<button type="button" class="note-back-btn" data-notes-back>‹ Notes</button>'+
        '<div class="note-editor-actions">'+
        '<button type="button" class="note-act-btn '+(note.pinned?"active":"")+'" data-note-pin title="Pin note">'+(note.pinned?"★ Pinned":"☆ Pin")+'</button>'+
        '<button type="button" class="note-act-btn" data-note-copy title="Copy note">Copy</button>'+
        '<button type="button" class="note-act-btn danger" data-note-delete>Delete</button>'+
        '</div></div>'+
        '<div class="note-editor-card" style="--note-accent:'+(COLORS[note.color]||COLORS.amber)+'">'+
        '<input type="text" class="note-title-input" maxlength="80" placeholder="Note title…" value="'+esc(note.title)+'">'+
        '<div class="note-meta-bar"><select class="note-tag-select" aria-label="Note tag">'+tagOpts+'</select><div class="note-colors">'+swHTML+'</div></div>'+
        '<textarea class="note-body-input" placeholder="Start writing…">'+esc(note.body)+'</textarea>'+
        '<div class="note-editor-footer"><span data-note-count>'+wordCount(note.body)+' words · '+note.body.length+' chars</span><span data-note-saved>Saved '+esc(formatDate(note.updatedAt))+'</span></div>'+
        '</div>';

      const titleEl=content.querySelector(".note-title-input");
      const bodyEl=content.querySelector(".note-body-input");
      const countEl=content.querySelector("[data-note-count]");
      const savedEl=content.querySelector("[data-note-saved]");

      function persist(){
        const all=loadNotes();
        const item=all.find(n=>n.id===activeId);
        if(!item)return;
        item.title=titleEl.value;
        item.body=bodyEl.value;
        item.updatedAt=Date.now();
        saveNotes(all);
        storage.set("note",item.title?item.title+"\n\n"+item.body:item.body);
        countEl.textContent=wordCount(item.body)+" words · "+item.body.length+" chars";
        savedEl.textContent="Saved "+formatDate(item.updatedAt);
      }

      titleEl.addEventListener("input",persist);
      bodyEl.addEventListener("input",persist);
      content.querySelector("[data-notes-back]").addEventListener("click",drawList);
      content.querySelector(".note-tag-select").addEventListener("change",e=>{
        const all=loadNotes(),item=all.find(n=>n.id===activeId);
        if(item){item.tag=e.target.value;item.updatedAt=Date.now();saveNotes(all);}
      });
      content.querySelectorAll("[data-note-color]").forEach(btn=>btn.addEventListener("click",()=>{
        const all=loadNotes(),item=all.find(n=>n.id===activeId);
        if(!item)return;
        item.color=btn.dataset.noteColor;saveNotes(all);
        content.querySelector(".note-editor-card").style.setProperty("--note-accent",COLORS[item.color]);
        content.querySelectorAll("[data-note-color]").forEach(d=>d.classList.toggle("active",d===btn));
      }));
      content.querySelector("[data-note-pin]").addEventListener("click",e=>{
        const all=loadNotes(),item=all.find(n=>n.id===activeId);
        if(!item)return;
        item.pinned=!item.pinned;item.updatedAt=Date.now();saveNotes(all);
        e.currentTarget.classList.toggle("active",item.pinned);
        e.currentTarget.textContent=item.pinned?"★ Pinned":"☆ Pin";
        if(typeof simulatorToast==="function")simulatorToast(item.pinned?"Note pinned":"Note unpinned");
      });
      content.querySelector("[data-note-copy]").addEventListener("click",()=>{
        const text=(titleEl.value?titleEl.value+"\n\n":"")+bodyEl.value;
        if(navigator.clipboard?.writeText)navigator.clipboard.writeText(text).then(()=>simulatorToast?.("Note copied")).catch(()=>simulatorToast?.("Copy unavailable"));
        else simulatorToast?.("Copy unavailable");
      });
      content.querySelector("[data-note-delete]").addEventListener("click",e=>{
        const btn=e.currentTarget;
        if(pendingDeleteId!==activeId){
          pendingDeleteId=activeId;btn.textContent="Confirm?";btn.classList.add("confirming");
          setTimeout(()=>{if(pendingDeleteId===activeId&&btn.isConnected){pendingDeleteId=null;btn.textContent="Delete";btn.classList.remove("confirming");}},3500);
          return;
        }
        const next=loadNotes().filter(n=>n.id!==activeId);
        saveNotes(next);pendingDeleteId=null;
        if(typeof simulatorToast==="function")simulatorToast("Note deleted");
        drawList();
      });
      if(!note.title&&!note.body)titleEl.focus();
    }

    drawList();
  }

  window.renderNotesApp=renderNotesApp;
  const prevOpen=window.openApp;
  if(typeof prevOpen==="function"){
    window.openApp=function(name){
      prevOpen(name);
      if(name==="notes")renderNotesApp();
    };
  }
})();
