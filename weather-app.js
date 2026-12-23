/* Live Weather app (Open-Meteo API with demo fallback) + Home Screen Weather & Calendar widget sync. */
(()=>{
  "use strict";

  const PRESETS=[
    {id:"baku",name:"Baku",country:"AZ",lat:40.4093,lon:49.8671,demo:{temp:18,feels:17,high:21,low:14,wind:12,hum:48,uv:5,code:0}},
    {id:"london",name:"London",country:"GB",lat:51.5072,lon:-0.1276,demo:{temp:12,feels:10,high:14,low:8,wind:18,hum:72,uv:2,code:3}},
    {id:"newyork",name:"New York",country:"US",lat:40.7128,lon:-74.006,demo:{temp:9,feels:7,high:12,low:5,wind:15,hum:42,uv:3,code:1}},
    {id:"tokyo",name:"Tokyo",country:"JP",lat:35.6762,lon:139.6503,demo:{temp:16,feels:15,high:19,low:11,wind:9,hum:55,uv:4,code:2}}
  ];

  const WMO={
    0:["Clear","☀","sky-sunny"],
    1:["Mainly clear","🌤","sky-sunny"],
    2:["Partly cloudy","⛅","sky-cloudy"],
    3:["Overcast","☁","sky-cloudy"],
    45:["Fog","🌫","sky-cloudy"],
    48:["Rime fog","🌫","sky-cloudy"],
    51:["Light drizzle","🌦","sky-rain"],
    53:["Drizzle","🌦","sky-rain"],
    55:["Heavy drizzle","🌧","sky-rain"],
    61:["Light rain","🌦","sky-rain"],
    63:["Rain","🌧","sky-rain"],
    65:["Heavy rain","🌧","sky-rain"],
    71:["Light snow","🌨","sky-snow"],
    73:["Snow","❄","sky-snow"],
    75:["Heavy snow","❄","sky-snow"],
    80:["Showers","🌦","sky-rain"],
    81:["Rain showers","🌧","sky-rain"],
    82:["Storm showers","⛈","sky-storm"],
    95:["Thunderstorm","⛈","sky-storm"],
    96:["Storm & hail","⛈","sky-storm"],
    99:["Severe storm","⛈","sky-storm"]
  };

  function esc(v){return typeof escapeHTML==="function"?escapeHTML(v):String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
  function getUnit(){return storage.get("weather-unit","C")==="F"?"F":"C";}
  function fmtTemp(c){
    const n=Number(c);if(!Number.isFinite(n))return "--°";
    return Math.round(getUnit()==="F"?(n*9/5)+32:n)+"°";
  }
  function fmtWind(kmh){
    const n=Math.round(Number(kmh)||0);
    return getUnit()==="F"?Math.round(n*0.621371)+" mph":n+" km/h";
  }
  function wmoInfo(code){return WMO[code]||["Clear","☀","sky-sunny"];}

  function loadCities(){
    try{
      const saved=JSON.parse(storage.get("weather-cities-v2",""));
      if(Array.isArray(saved)&&saved.length)return saved;
    }catch{}
    return PRESETS.map(c=>({id:c.id,name:c.name,country:c.country,lat:c.lat,lon:c.lon}));
  }
  function saveCities(list){storage.set("weather-cities-v2",JSON.stringify(list.slice(0,12)));}
  function getActiveCity(){
    const cities=loadCities();
    const id=storage.get("weather-city-id","baku");
    return cities.find(c=>c.id===id)||cities[0];
  }
  function readCache(id){
    try{const c=JSON.parse(storage.get("weather-cache-"+id,""));return c&&c.current?c:null;}
    catch{return null;}
  }
  function writeCache(id,payload){
    try{storage.set("weather-cache-"+id,JSON.stringify(payload));}catch{}
  }

  function makeDemoForecast(city){
    const preset=PRESETS.find(p=>p.id===city.id)||PRESETS[0];
    const d=preset.demo;
    const nowH=new Date().getHours();
    const days=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
    const today=new Date().getDay();
    return {
      source:"demo",
      updatedAt:Date.now(),
      current:{temp:d.temp,feels:d.feels,hum:d.hum,wind:d.wind,uv:d.uv,code:d.code,high:d.high,low:d.low},
      hourly:Array.from({length:12},(_,i)=>({
        label:i===0?"Now":String((nowH+i)%24).padStart(2,"0")+":00",
        temp:d.temp+Math.round(Math.sin(i/2)*2.5),
        code:i>8&&d.code===0?1:d.code
      })),
      daily:Array.from({length:7},(_,i)=>({
        label:i===0?"Today":days[(today+i)%7],
        code:[d.code,2,0,1,61,2,0][i%7],
        high:d.high+((i%3)-1),
        low:d.low+((i%2)-1)
      }))
    };
  }

  async function fetchLiveForecast(city){
    const url="https://api.open-meteo.com/v1/forecast?latitude="+encodeURIComponent(city.lat)+
      "&longitude="+encodeURIComponent(city.lon)+
      "&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m"+
      "&hourly=temperature_2m,weather_code"+
      "&daily=weather_code,temperature_2m_max,temperature_2m_min,uv_index_max"+
      "&timezone=auto&forecast_days=7";
    const ctrl=typeof AbortController!=="undefined"?new AbortController():null;
    const timer=ctrl?setTimeout(()=>ctrl.abort(),6000):null;
    try{
      const res=await fetch(url,ctrl?{signal:ctrl.signal}:undefined);
      if(!res.ok)throw new Error("HTTP "+res.status);
      const data=await res.json();
      const cur=data.current||{};
      const daily=data.daily||{};
      const hourly=data.hourly||{};
      const times=Array.isArray(hourly.time)?hourly.time:[];
      const nowIso=String(cur.time||"").slice(0,13);
      let startIdx=times.findIndex(t=>t.slice(0,13)>=nowIso);
      if(startIdx<0)startIdx=0;
      const days=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
      const payload={
        source:"live",
        updatedAt:Date.now(),
        current:{
          temp:cur.temperature_2m??18,
          feels:cur.apparent_temperature??cur.temperature_2m??18,
          hum:Math.round(cur.relative_humidity_2m??50),
          wind:cur.wind_speed_10m??10,
          uv:Math.round((daily.uv_index_max&&daily.uv_index_max[0])??0),
          code:cur.weather_code??0,
          high:(daily.temperature_2m_max&&daily.temperature_2m_max[0])??cur.temperature_2m??18,
          low:(daily.temperature_2m_min&&daily.temperature_2m_min[0])??cur.temperature_2m??12
        },
        hourly:times.slice(startIdx,startIdx+12).map((t,i)=>({
          label:i===0?"Now":t.slice(11,16),
          temp:hourly.temperature_2m?.[startIdx+i]??cur.temperature_2m??18,
          code:hourly.weather_code?.[startIdx+i]??cur.weather_code??0
        })),
        daily:(daily.time||[]).slice(0,7).map((iso,i)=>{
          const d=new Date(iso+"T12:00:00");
          return {
            label:i===0?"Today":days[d.getDay()],
            code:daily.weather_code?.[i]??0,
            high:daily.temperature_2m_max?.[i]??18,
            low:daily.temperature_2m_min?.[i]??10
          };
        })
      };
      writeCache(city.id,payload);
      return payload;
    }catch{
      return readCache(city.id)||makeDemoForecast(city);
    }finally{
      if(timer)clearTimeout(timer);
    }
  }

  function syncHomeWidgets(){
    // Weather Widget
    const wEl=document.querySelector(".weather-widget");
    if(wEl){
      const city=getActiveCity();
      const cached=readCache(city.id)||makeDemoForecast(city);
      const [cond,icon]=wmoInfo(cached.current.code);
      wEl.innerHTML=
        '<span class="widget-kicker">'+esc(city.name.toUpperCase())+'</span>'+
        '<strong>'+icon+' '+fmtTemp(cached.current.temp)+'</strong>'+
        '<small>'+esc(cond)+(cached.source==="live"?" · Live":"")+'</small>';
    }

    // Calendar Widget
    const cEl=document.querySelector(".calendar-widget");
    if(cEl){
      const now=new Date();
      const todayKey=now.getFullYear()+"-"+String(now.getMonth()+1).padStart(2,"0")+"-"+String(now.getDate()).padStart(2,"0");
      const weekday=now.toLocaleDateString([],{weekday:"long"}).toUpperCase();
      const nextEv=window.isiplayNextCalendarEvent?.();
      let label="No upcoming events";
      if(nextEv){
        const dayLbl=window.isiplayFormatCalDay?window.isiplayFormatCalDay(nextEv.date):nextEv.date;
        const when=nextEv.time?(dayLbl==="Today"?nextEv.time:dayLbl+" "+nextEv.time):dayLbl;
        label=(when+" · "+nextEv.title).slice(0,24);
      }else{
        const events=typeof readSavedList==="function"?readSavedList("calendar-events"):[];
        const todayEvents=events.filter(e=>e.date===todayKey);
        if(todayEvents.length===1)label=String(todayEvents[0].title||"1 event").slice(0,22);
        else if(todayEvents.length>1)label=todayEvents.length+" events today";
      }
      cEl.innerHTML=
        '<span class="widget-kicker">'+esc(weekday)+'</span>'+
        '<strong>'+now.getDate()+'</strong>'+
        '<small>'+esc(label)+'</small>';
      const calGlyph=document.querySelector(".calendar-glyph");
      if(calGlyph)calGlyph.textContent=String(now.getDate());
    }
    window.isiplayRefreshLock?.();
  }

  async function renderWeatherApp(forceLive=false){
    const content=document.getElementById("appContent");
    if(!content)return;
    const cities=loadCities();
    const city=getActiveCity();
    let data=readCache(city.id)||makeDemoForecast(city);
    let searchMsg="";

    function paint(payload,loading){
      if(currentApp!=="weather"||!content.isConnected)return;
      const [cond,icon,sky]=wmoInfo(payload.current.code);
      const allLows=payload.daily.map(d=>d.low);
      const allHighs=payload.daily.map(d=>d.high);
      const minT=Math.min(...allLows),maxT=Math.max(...allHighs);
      const span=Math.max(1,maxT-minT);
      const unit=getUnit();

      content.innerHTML=
        '<div class="wx-app">'+
        '<div class="wx-topbar">'+
        '<span class="wx-source '+(payload.source==="live"?"live":"")+'">'+(loading?"Updating…":(payload.source==="live"?"● Live":"Demo"))+'</span>'+
        '<div class="wx-top-actions">'+
        '<button type="button" class="wx-unit-btn" data-wx-unit>°'+unit+'</button>'+
        '<button type="button" class="wx-refresh-btn" data-wx-refresh aria-label="Refresh forecast">↻</button>'+
        '</div></div>'+
        '<form class="wx-search" data-wx-search><input name="q" placeholder="Add city (e.g. Paris, Seoul)…" autocomplete="off"><button type="submit">＋</button></form>'+
        (searchMsg?'<p class="wx-msg">'+esc(searchMsg)+'</p>':'')+
        '<div class="wx-city-chips">'+cities.map(c=>'<button type="button" class="wx-city-chip '+(c.id===city.id?"active":"")+'" data-wx-city="'+esc(c.id)+'">'+esc(c.name)+(cities.length>1&&c.id===city.id&&!PRESETS.some(p=>p.id===c.id)?' <i data-wx-remove="'+esc(c.id)+'">×</i>':'')+'</button>').join("")+'</div>'+
        '<div class="wx-hero '+sky+'">'+
        '<span class="wx-hero-icon">'+icon+'</span>'+
        '<h2>'+esc(city.name)+'</h2>'+
        '<div class="wx-hero-temp">'+fmtTemp(payload.current.temp)+'</div>'+
        '<p>'+esc(cond)+' · H '+fmtTemp(payload.current.high)+' / L '+fmtTemp(payload.current.low)+'</p>'+
        '</div>'+
        '<div class="wx-metrics">'+
        '<div><small>FEELS LIKE</small><b>'+fmtTemp(payload.current.feels)+'</b></div>'+
        '<div><small>HUMIDITY</small><b>'+Math.round(payload.current.hum)+'%</b></div>'+
        '<div><small>WIND</small><b>'+fmtWind(payload.current.wind)+'</b></div>'+
        '<div><small>UV INDEX</small><b>'+Math.round(payload.current.uv)+'</b></div>'+
        '</div>'+
        '<div class="wx-panel"><h3>Hourly Forecast</h3><div class="wx-hourly">'+payload.hourly.map(h=>'<div><span>'+esc(h.label)+'</span><b>'+wmoInfo(h.code)[1]+'</b><strong>'+fmtTemp(h.temp)+'</strong></div>').join("")+'</div></div>'+
        '<div class="wx-panel"><h3>7-Day Forecast</h3><div class="wx-daily">'+payload.daily.map(d=>{
          const left=Math.round(((d.low-minT)/span)*100);
          const width=Math.max(12,Math.round(((d.high-d.low)/span)*100));
          return '<div class="wx-day-row"><span class="wx-day-name">'+esc(d.label)+'</span><span class="wx-day-icon">'+wmoInfo(d.code)[1]+'</span><small>'+fmtTemp(d.low)+'</small><div class="wx-bar"><i style="left:'+left+'%;width:'+width+'%"></i></div><strong>'+fmtTemp(d.high)+'</strong></div>';
        }).join("")+'</div></div>'+
        '<p class="wx-foot">Open-Meteo live data with automatic demo fallback · Synced to Home Screen widget.</p>'+
        '</div>';

      content.querySelector("[data-wx-unit]").onclick=()=>{
        storage.set("weather-unit",unit==="C"?"F":"C");
        syncHomeWidgets();
        paint(payload,false);
      };
      content.querySelector("[data-wx-refresh]").onclick=async()=>{
        paint(payload,true);
        const fresh=await fetchLiveForecast(city);
        data=fresh;syncHomeWidgets();paint(fresh,false);
        if(typeof simulatorToast==="function")simulatorToast(fresh.source==="live"?"Live weather updated":"Showing demo forecast");
      };
      content.querySelectorAll("[data-wx-city]").forEach(btn=>btn.onclick=e=>{
        const rem=e.target.closest("[data-wx-remove]");
        if(rem){
          e.stopPropagation();
          const rid=rem.dataset.wxRemove;
          const next=loadCities().filter(c=>c.id!==rid);
          saveCities(next);
          storage.set("weather-city-id",next[0]?.id||"baku");
          syncHomeWidgets();
          renderWeatherApp(true);
          return;
        }
        storage.set("weather-city-id",btn.dataset.wxCity);
        syncHomeWidgets();
        renderWeatherApp(true);
      });
      content.querySelector("[data-wx-search]").onsubmit=async e=>{
        e.preventDefault();
        const q=e.currentTarget.elements.q.value.trim();
        if(!q)return;
        searchMsg="Searching…";paint(payload,true);
        try{
          const r=await fetch("https://geocoding-api.open-meteo.com/v1/search?count=1&language=en&format=json&name="+encodeURIComponent(q));
          const json=await r.json();
          const hit=json.results?.[0];
          if(!hit){searchMsg="City not found — try another name.";paint(payload,false);return;}
          const newCity={id:"c-"+Math.round(hit.latitude*100)+"-"+Math.round(hit.longitude*100),name:hit.name,country:hit.country_code||"",lat:hit.latitude,lon:hit.longitude};
          const list=loadCities();
          if(!list.some(c=>c.id===newCity.id))list.push(newCity);
          saveCities(list);storage.set("weather-city-id",newCity.id);
          renderWeatherApp(true);
        }catch{
          searchMsg="Search unavailable offline — showing saved cities.";
          paint(payload,false);
        }
      };
    }

    paint(data,forceLive||!readCache(city.id)||Date.now()-(data.updatedAt||0)>600000);
    if(forceLive||!readCache(city.id)||Date.now()-(data.updatedAt||0)>600000){
      const fresh=await fetchLiveForecast(city);
      syncHomeWidgets();
      paint(fresh,false);
    }else{
      syncHomeWidgets();
    }
  }

  window.renderWeatherApp=renderWeatherApp;
  window.isiplaySyncWidgets=syncHomeWidgets;

  const prevOpen=window.openApp;
  if(typeof prevOpen==="function"){
    window.openApp=function(name){
      prevOpen(name);
      if(name==="weather")renderWeatherApp(false);
    };
  }

  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",syncHomeWidgets);
  else syncHomeWidgets();
})();
