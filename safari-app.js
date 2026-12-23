/* Iframe-safe Safari browser module: bookmarks, history, in-app sandboxed viewer, zero window.open(). */
(()=>{
  "use strict";
  const BM_KEY="safari-bookmarks";
  const HIST_KEY="safari-history";
  const DEFAULT_BM=[
    {title:"Wikipedia",url:"https://en.m.wikipedia.org/",icon:"W"},
    {title:"OpenStreetMap",url:"https://www.openstreetmap.org/export/embed.html?bbox=49.80%2C40.35%2C49.94%2C40.44&layer=mapnik",icon:"🗺"},
    {title:"MDN Docs",url:"https://developer.mozilla.org/",icon:"M"},
    {title:"Example",url:"https://example.com/",icon:"🌐"}
  ];

  function esc(v){return typeof escapeHTML==="function"?escapeHTML(v):String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
  function loadJSON(key,fallback){try{const v=JSON.parse(storage.get(key,""));return Array.isArray(v)?v:fallback;}catch{return fallback;}}
  function normalizeUrl(input){
    const raw=String(input||"").trim();
    if(!raw)return "";
    if(/^https?:\/\//i.test(raw))return raw;
    if(/^javascript:/i.test(raw)||/^data:/i.test(raw))return "";
    if(raw.includes(".")&&!raw.includes(" "))return "https://"+raw;
    return "https://en.m.wikipedia.org/wiki/Special:Search?search="+encodeURIComponent(raw);
  }
  function titleFromUrl(url){
    try{const u=new URL(url);return u.hostname.replace(/^www\./,"");}
    catch{return url.slice(0,24);}
  }

  let stack=[];
  let activeUrl="";

  function renderSafariApp(){
    const content=document.getElementById("appContent");
    if(!content)return;

    function pushHistory(url){
      const hist=loadJSON(HIST_KEY,[]).filter(h=>h.url!==url);
      hist.unshift({url,title:titleFromUrl(url),time:Date.now()});
      storage.set(HIST_KEY,JSON.stringify(hist.slice(0,15)));
    }
    function navigate(raw){
      const url=normalizeUrl(raw);
      if(!url){if(typeof simulatorToast==="function")simulatorToast("Enter a valid URL or search term");return;}
      if(activeUrl)stack.push(activeUrl);
      activeUrl=url;
      pushHistory(url);
      draw();
    }

    function draw(){
      const bookmarks=loadJSON(BM_KEY,DEFAULT_BM);
      const history=loadJSON(HIST_KEY,[]);
      const isBookmarked=activeUrl&&bookmarks.some(b=>b.url===activeUrl);

      if(!activeUrl){
        content.innerHTML=
          '<div class="sf-app">'+
          '<h2>Safari</h2>'+
          '<form class="sf-bar" data-sf-form>'+
          '<input name="address" type="text" placeholder="Search Wikipedia or enter URL…" autocomplete="off" required>'+
          '<button type="submit">Go</button>'+
          '</form>'+
          '<h3 class="settings-heading">Favorites</h3>'+
          '<div class="sf-grid">'+bookmarks.map(b=>'<button type="button" class="sf-bm" data-sf-go="'+esc(b.url)+'"><span class="sf-bm-ico">'+esc(b.icon||"🌐")+'</span><small>'+esc(b.title)+'</small></button>').join("")+'</div>'+
          (history.length?'<div class="sf-hist-head"><h3 class="settings-heading">Recent</h3><button type="button" data-sf-clear-hist>Clear</button></div><div class="sf-hist-list">'+history.slice(0,6).map(h=>'<button type="button" class="sf-hist-row" data-sf-go="'+esc(h.url)+'"><span><b>'+esc(h.title)+'</b><small>'+esc(h.url.slice(0,48))+'</small></span><span>›</span></button>').join("")+'</div>':'')+
          '<p class="sf-note">In-app preview uses a sandboxed frame so it stays inside the simulator. Some sites block embedding — use the link button inside the toolbar to open directly.</p>'+
          '</div>';
      }else{
        content.innerHTML=
          '<div class="sf-app sf-viewing">'+
          '<div class="sf-nav-row">'+
          '<button type="button" class="sf-icon-btn" data-sf-home title="Start page">⌂</button>'+
          '<button type="button" class="sf-icon-btn" data-sf-back '+(stack.length?"":"disabled")+' title="Back">‹</button>'+
          '<form class="sf-bar compact" data-sf-form><input name="address" type="text" value="'+esc(activeUrl)+'" aria-label="Address bar"></form>'+
          '<button type="button" class="sf-icon-btn '+(isBookmarked?"active":"")+'" data-sf-bm title="Bookmark">'+(isBookmarked?"★":"☆")+'</button>'+
          '</div>'+
          '<div class="sf-frame-wrap">'+
          '<iframe class="sf-frame" src="'+esc(activeUrl)+'" title="In-app browser preview" sandbox="allow-scripts allow-same-origin allow-forms" referrerpolicy="no-referrer"></iframe>'+
          '</div>'+
          '<div class="sf-fallback-bar"><span>Preview blank?</span><a href="'+esc(activeUrl)+'" target="_blank" rel="noopener noreferrer">Open externally ↗</a></div>'+
          '</div>';
      }

      content.querySelector("[data-sf-form]").onsubmit=e=>{
        e.preventDefault();
        navigate(e.currentTarget.elements.address.value);
      };
      content.querySelectorAll("[data-sf-go]").forEach(btn=>btn.onclick=()=>navigate(btn.dataset.sfGo));
      content.querySelector("[data-sf-clear-hist]")?.addEventListener("click",()=>{
        storage.set(HIST_KEY,"[]");draw();
      });
      content.querySelector("[data-sf-home]")?.addEventListener("click",()=>{
        activeUrl="";stack=[];draw();
      });
      content.querySelector("[data-sf-back]")?.addEventListener("click",()=>{
        activeUrl=stack.pop()||"";draw();
      });
      content.querySelector("[data-sf-bm]")?.addEventListener("click",()=>{
        const list=loadJSON(BM_KEY,DEFAULT_BM);
        const idx=list.findIndex(b=>b.url===activeUrl);
        if(idx>=0){list.splice(idx,1);if(typeof simulatorToast==="function")simulatorToast("Bookmark removed");}
        else{const t=titleFromUrl(activeUrl);list.push({title:t.slice(0,14),url:activeUrl,icon:t[0]?.toUpperCase()||"🌐"});if(typeof simulatorToast==="function")simulatorToast("Bookmarked");}
        storage.set(BM_KEY,JSON.stringify(list.slice(0,12)));
        draw();
      });
    }

    draw();
  }

  window.renderSafariApp=renderSafariApp;
  window.isiplaySafariOpen=function(query){
    const url=normalizeUrl(query);
    if(!url)return;
    activeUrl=url;
    if(typeof openApp==="function")openApp("safari");
    else renderSafariApp();
  };
  const prevOpen=window.openApp;
  if(typeof prevOpen==="function"){
    window.openApp=function(name){
      prevOpen(name);
      if(name==="safari")renderSafariApp();
    };
  }
})();
