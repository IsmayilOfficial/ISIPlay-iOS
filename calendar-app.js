/* Upgraded Calendar app: event times, color tags, notes, Upcoming agenda tab, and next-event widget helper. */
(()=>{
  "use strict";
  const COLORS={blue:"#3478e5",amber:"#f59e0b",green:"#22a85a",rose:"#ec4899",violet:"#7c5cff"};
  let activeTab="month";
  let pendingDeleteId=null;

  function esc(v){return typeof escapeHTML==="function"?escapeHTML(v):String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
  function keyFor(date){return date.getFullYear()+"-"+String(date.getMonth()+1).padStart(2,"0")+"-"+String(date.getDate()).padStart(2,"0");}
  function loadEvents(){
    const raw=typeof readSavedList==="function"?readSavedList("calendar-events"):[];
    return raw.map((e,i)=>({
      id:e.id||("ev-"+i),
      title:String(e.title||"Untitled"),
      date:String(e.date||keyFor(new Date())),
      time:String(e.time||""),
      color:COLORS[e.color]?e.color:"blue",
      notes:String(e.notes||"")
    }));
  }
  function saveEvents(list){
    storage.set("calendar-events",JSON.stringify(list));
    window.isiplaySyncWidgets?.();
  }
  function sortEvents(list){
    return [...list].sort((a,b)=>(a.date+(a.time||"99:99")).localeCompare(b.date+(b.time||"99:99")));
  }
  function fmtDayLabel(iso){
    const today=keyFor(new Date());
    const tomDate=new Date();tomDate.setDate(tomDate.getDate()+1);
    const tom=keyFor(tomDate);
    if(iso===today)return "Today";
    if(iso===tom)return "Tomorrow";
    return new Date(iso+"T12:00:00").toLocaleDateString([],{weekday:"short",month:"short",day:"numeric"});
  }

  function getNextUpcomingEvent(){
    const now=new Date();
    const todayKey=keyFor(now);
    const nowHM=String(now.getHours()).padStart(2,"0")+":"+String(now.getMinutes()).padStart(2,"0");
    const upcoming=sortEvents(loadEvents()).filter(e=>{
      if(e.date>todayKey)return true;
      if(e.date===todayKey)return !e.time||e.time>=nowHM;
      return false;
    });
    return upcoming[0]||null;
  }

  function renderCalendarApp(){
    const content=document.getElementById("appContent");
    if(!content)return;
    let shown=new Date();shown.setDate(1);
    let selected=keyFor(new Date());
    let pickedColor="blue";

    function draw(){
      const events=loadEvents();
      const tabsHTML=
        '<div class="cal-tabs">'+
        '<button type="button" data-cal-tab="month" class="'+(activeTab==="month"?"active":"")+'">Month</button>'+
        '<button type="button" data-cal-tab="upcoming" class="'+(activeTab==="upcoming"?"active":"")+'">Upcoming</button>'+
        '</div>';

      if(activeTab==="upcoming"){
        const today=keyFor(new Date());
        const upcoming=sortEvents(events.filter(e=>e.date>=today));
        content.innerHTML=
          '<h2>Calendar</h2>'+tabsHTML+
          (upcoming.length
            ?'<div class="cal-agenda">'+upcoming.map(ev=>
              '<div class="cal-ev-card" style="--ev-color:'+COLORS[ev.color]+'">'+
              '<div class="cal-ev-body"><b>'+esc(ev.title)+'</b><small>'+esc(fmtDayLabel(ev.date))+(ev.time?" · "+esc(ev.time):"")+'</small>'+(ev.notes?'<p>'+esc(ev.notes)+'</p>':"")+'</div>'+
              '<button type="button" class="cal-ev-del '+(pendingDeleteId===ev.id?"confirming":"")+'" data-cal-del="'+esc(ev.id)+'">'+(pendingDeleteId===ev.id?"?":"×")+'</button>'+
              '</div>').join("")+'</div>'
            :'<p class="empty-state">No upcoming events scheduled.</p>');
        bindCommon();
        return;
      }

      const first=new Date(shown.getFullYear(),shown.getMonth(),1);
      const offset=(first.getDay()+6)%7;
      const days=new Date(shown.getFullYear(),shown.getMonth()+1,0).getDate();
      const todayKey=keyFor(new Date());
      const cells=Array.from({length:offset},()=>'<span class="calendar-blank"></span>');
      for(let day=1;day<=days;day++){
        const date=new Date(shown.getFullYear(),shown.getMonth(),day),key=keyFor(date);
        const dayEvs=events.filter(e=>e.date===key);
        const dots=dayEvs.slice(0,3).map(e=>'<i style="background:'+COLORS[e.color]+'"></i>').join("");
        cells.push('<button type="button" class="calendar-day '+(key===selected?"selected":"")+(key===todayKey?" is-today":"")+'" data-date="'+key+'">'+day+(dots?'<span class="cal-dots">'+dots+'</span>':"")+'</button>');
      }
      const dayEvents=sortEvents(events.filter(e=>e.date===selected));
      const colorSwatches=Object.entries(COLORS).map(([k,hex])=>'<button type="button" class="cal-swatch '+(pickedColor===k?"active":"")+'" data-cal-color="'+k+'" style="background:'+hex+'" aria-label="'+k+'"></button>').join("");

      content.innerHTML=
        '<h2>Calendar</h2>'+tabsHTML+
        '<div class="calendar-month-nav"><button type="button" data-month="-1" aria-label="Previous month">‹</button><b>'+shown.toLocaleDateString([],{month:"long",year:"numeric"})+'</b><button type="button" data-month="1" aria-label="Next month">›</button></div>'+
        '<div class="calendar-weekdays">'+["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map(d=>'<span>'+d+'</span>').join("")+'</div>'+
        '<div class="calendar-grid">'+cells.join("")+'</div>'+
        '<div class="calendar-selected-date">'+esc(fmtDayLabel(selected))+' · '+new Date(selected+"T12:00:00").toLocaleDateString([],{month:"short",day:"numeric"})+'</div>'+
        '<div class="cal-agenda">'+
        (dayEvents.length?dayEvents.map(ev=>
          '<div class="cal-ev-card" style="--ev-color:'+COLORS[ev.color]+'">'+
          '<div class="cal-ev-body"><b>'+esc(ev.title)+'</b>'+(ev.time?'<small>'+esc(ev.time)+'</small>':"")+(ev.notes?'<p>'+esc(ev.notes)+'</p>':"")+'</div>'+
          '<button type="button" class="cal-ev-del '+(pendingDeleteId===ev.id?"confirming":"")+'" data-cal-del="'+esc(ev.id)+'">'+(pendingDeleteId===ev.id?"?":"×")+'</button>'+
          '</div>').join(""):'<p class="empty-state">No events for this day.</p>')+
        '</div>'+
        '<form class="cal-add-form" data-cal-form>'+
        '<input name="title" maxlength="60" placeholder="Event title…" required>'+
        '<div class="cal-add-row"><input name="time" type="time" aria-label="Event time"><div class="cal-swatches">'+colorSwatches+'</div></div>'+
        '<input name="notes" maxlength="120" placeholder="Optional note…">'+
        '<button type="submit">Add Event</button>'+
        '</form>';

      content.querySelectorAll("[data-month]").forEach(b=>b.onclick=()=>{shown.setMonth(shown.getMonth()+Number(b.dataset.month));draw();});
      content.querySelectorAll("[data-date]").forEach(b=>b.onclick=()=>{selected=b.dataset.date;pendingDeleteId=null;draw();});
      content.querySelectorAll("[data-cal-color]").forEach(b=>b.onclick=()=>{pickedColor=b.dataset.calColor;content.querySelectorAll("[data-cal-color]").forEach(x=>x.classList.toggle("active",x===b));});
      content.querySelector("[data-cal-form]").onsubmit=e=>{
        e.preventDefault();
        const f=e.currentTarget;
        const title=f.elements.title.value.trim();
        if(!title)return;
        const next=loadEvents();
        next.push({
          id:"ev-"+Date.now().toString(36),
          title,
          date:selected,
          time:f.elements.time.value||"",
          color:pickedColor,
          notes:f.elements.notes.value.trim()
        });
        saveEvents(next);
        if(typeof addSimulatorNotification==="function")addSimulatorNotification("Calendar","Added: "+title);
        if(typeof simulatorToast==="function")simulatorToast("Event added");
        draw();
      };
      bindCommon();
    }

    function bindCommon(){
      content.querySelectorAll("[data-cal-tab]").forEach(b=>b.onclick=()=>{activeTab=b.dataset.calTab;pendingDeleteId=null;draw();});
      content.querySelectorAll("[data-cal-del]").forEach(b=>b.onclick=()=>{
        const id=b.dataset.calDel;
        if(pendingDeleteId!==id){pendingDeleteId=id;draw();return;}
        saveEvents(loadEvents().filter(e=>e.id!==id));
        pendingDeleteId=null;
        if(typeof simulatorToast==="function")simulatorToast("Event deleted");
        draw();
      });
    }

    draw();
  }

  window.renderCalendarApp=renderCalendarApp;
  window.isiplayNextCalendarEvent=getNextUpcomingEvent;
  window.isiplayFormatCalDay=fmtDayLabel;

  const prevOpen=window.openApp;
  if(typeof prevOpen==="function"){
    window.openApp=function(name){
      prevOpen(name);
      if(name==="calendar")renderCalendarApp();
    };
  }
})();
