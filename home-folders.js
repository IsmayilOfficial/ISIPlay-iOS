/* Modular Home Screen folders, miniature glyph previews, Edit-mode folder manager, and smooth animations. */
(()=>{
  "use strict";
  const FOLDERS_KEY="home-folders";
  const SEED_KEY="home-folders-seeded-v2";
  const DEFAULT_FOLDERS=[
    {id:"folder-utilities",name:"Utilities",apps:["calculator","voicememos"]}
  ];

  let activeFolderId=null;
  let folderEditing=false;

  function esc(v){return typeof escapeHTML==="function"?escapeHTML(v):String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
  function getFolders(){
    try{
      const raw=storage.get(FOLDERS_KEY,"");
      if(!raw)return [];
      const arr=JSON.parse(raw);
      return Array.isArray(arr)?arr.filter(f=>f&&f.id&&Array.isArray(f.apps)):[];
    }catch{return [];}
  }
  function saveFolders(list){storage.set(FOLDERS_KEY,JSON.stringify(list));}

  function ensureSeeded(){
    if(storage.get(SEED_KEY,"0")==="1")return;
    storage.set(SEED_KEY,"1");
    if(!getFolders().length){
      const appGrid=document.getElementById("appGrid");
      const valid=DEFAULT_FOLDERS.map(f=>({
        ...f,
        apps:f.apps.filter(id=>!!appGrid?.querySelector('.app-icon[data-app="'+id+'"]'))
      })).filter(f=>f.apps.length>0);
      if(valid.length)saveFolders(valid);
    }
  }

  /* Capture each app's visual glyph HTML + inline style once so folders render authentic miniature icons */
  const glyphCache=new Map();
  function captureGlyphs(){
    document.querySelectorAll('#appGrid .app-icon[data-app], #homeScreen .dock .app-icon[data-app]').forEach(btn=>{
      const id=btn.dataset.app;
      if(!id||glyphCache.has(id))return;
      const g=btn.querySelector(".glyph");
      if(g){
        glyphCache.set(id,{
          className:g.className,
          style:g.getAttribute("style")||"",
          html:g.innerHTML,
          title:btn.querySelector("small")?.textContent||(typeof appData!=="undefined"&&appData[id]?.title)||id
        });
      }
    });
    if(typeof appData!=="undefined"){
      Object.entries(appData).forEach(([id,data])=>{
        if(!glyphCache.has(id)){
          glyphCache.set(id,{
            className:"glyph dark",
            style:"",
            html:esc(String(data.title||id).slice(0,1).toUpperCase()),
            title:data.title||id
          });
        }
      });
    }
  }

  function appTitle(id){
    return glyphCache.get(id)?.title||(typeof appData!=="undefined"&&appData[id]?.title)||id;
  }

  function miniGlyphHTML(id){
    const info=glyphCache.get(id);
    if(!info)return '<span class="hf-mini-dot">'+esc(id.slice(0,1).toUpperCase())+'</span>';
    return '<span class="hf-mini '+esc(info.className.replace(/\bglyph\b/,"").trim())+'"'+(info.style?' style="'+esc(info.style)+'"':'')+'>'+info.html+'</span>';
  }

  function fullGlyphHTML(id){
    const info=glyphCache.get(id);
    if(!info)return '<span class="glyph dark">'+esc(id.slice(0,1).toUpperCase())+'</span>';
    return '<span class="'+esc(info.className)+'"'+(info.style?' style="'+esc(info.style)+'"':'')+'>'+info.html+'</span>';
  }

  function findFolderContaining(appId){
    return getFolders().find(f=>f.apps.includes(appId))||null;
  }

  function getHiddenAppsSet(){
    const set=new Set();
    getFolders().forEach(f=>f.apps.forEach(id=>set.add(id)));
    return set;
  }

  /* Keep originals safe so removing from folder restores the real Home Screen button */
  const parkedIcons=new Map();

  function syncFolderTilesAndGrid(){
    captureGlyphs();
    const appGrid=document.getElementById("appGrid");
    if(!appGrid)return;

    const folders=getFolders();
    const hiddenSet=getHiddenAppsSet();

    // 1. Park icons that belong inside folders (keeping dock icons untouched)
    [...appGrid.querySelectorAll('.app-icon[data-app]')].forEach(el=>{
      const id=el.dataset.app;
      if(!id)return;
      if(hiddenSet.has(id)){
        parkedIcons.set(id,el);
        el.remove();
      }
    });

    // 2. Restore icons that were removed from folders
    parkedIcons.forEach((el,id)=>{
      if(!hiddenSet.has(id)){
        appGrid.appendChild(el);
        parkedIcons.delete(id);
      }
    });

    // 3. Remove stale folder tiles
    const validIds=new Set(folders.map(f=>f.id));
    appGrid.querySelectorAll(".app-icon.home-folder").forEach(el=>{
      if(!validIds.has(el.dataset.folderId))el.remove();
    });

    // 4. Create or refresh folder tiles with authentic miniature icon previews
    folders.forEach(folder=>{
      const old=appGrid.querySelector('.app-icon.home-folder[data-folder-id="'+CSS.escape(folder.id)+'"]');
      const tile=document.createElement("button");
      tile.type="button";
      tile.className="app-icon home-folder hf-tile";
      tile.dataset.folderId=folder.id;
      tile.setAttribute("aria-label","Folder "+folder.name+", "+folder.apps.length+" apps");
      const preview=folder.apps.slice(0,9).map(miniGlyphHTML).join("");
      tile.innerHTML=
        '<span class="glyph hf-folder-glyph">'+
          '<span class="hf-mini-grid '+(folder.apps.length>4?"dense":"")+'">'+
            (preview||'<span class="hf-empty-dot"></span>')+
          '</span>'+
        '</span>'+
        '<small>'+esc(folder.name)+'</small>';
      tile.addEventListener("click",e=>{
        if(e.target.closest(".home-icon-tools"))return;
        e.preventDefault();
        e.stopPropagation();
        openFolderModal(folder.id);
      });
      if(old){old.replaceWith(tile);}
      else{appGrid.appendChild(tile);}
    });

    window.isiplayRefreshHomeLayout?.();
    animateActivePage();
  }

  function animateActivePage(){
    const page=document.querySelector("#appGrid .app-page.active");
    if(!page)return;
    page.classList.remove("hf-page-enter");
    void page.offsetWidth;
    page.classList.add("hf-page-enter");
  }

  function closeFolderModal(){
    activeFolderId=null;
    folderEditing=false;
    const existing=document.querySelector(".hf-backdrop");
    if(!existing)return;
    existing.classList.add("hf-closing");
    setTimeout(()=>existing.remove(),190);
  }

  function openFolderModal(folderId){
    const screen=document.getElementById("screen");
    if(!screen)return;
    const folder=getFolders().find(f=>f.id===folderId);
    if(!folder)return;

    activeFolderId=folderId;
    document.querySelector(".hf-backdrop")?.remove();

    const backdrop=document.createElement("div");
    backdrop.className="hf-backdrop";
    backdrop.setAttribute("role","dialog");
    backdrop.setAttribute("aria-modal","true");
    backdrop.setAttribute("aria-label",folder.name+" folder");

    function renderPanel(){
      const current=getFolders().find(f=>f.id===folderId);
      if(!current){closeFolderModal();return;}

      const addable=[...new Set([...glyphCache.keys()])]
        .filter(id=>id!=="assistant"&&!findFolderContaining(id))
        .filter(id=>typeof appData!=="undefined"&&!!appData[id]);

      backdrop.innerHTML=
        '<div class="hf-panel">'+
          '<div class="hf-head">'+
            (folderEditing
              ?'<form class="hf-rename-form" data-hf-rename><input type="text" name="name" maxlength="20" value="'+esc(current.name)+'" aria-label="Folder name" required><button type="submit">Save</button></form>'
              :'<button type="button" class="hf-title-btn" data-hf-start-edit title="Tap to edit folder">'+esc(current.name)+'</button>')+
            '<div class="hf-head-actions">'+
              '<button type="button" class="hf-edit-btn" data-hf-toggle-edit>'+(folderEditing?"Done":"Edit")+'</button>'+
              '<button type="button" class="hf-close-btn" data-hf-close aria-label="Close folder">×</button>'+
            '</div>'+
          '</div>'+
          '<div class="hf-apps-grid">'+
            (current.apps.length
              ?current.apps.map(id=>
                '<div class="hf-app-cell">'+
                  '<button type="button" class="hf-app-btn" data-hf-launch="'+esc(id)+'">'+
                    fullGlyphHTML(id)+
                    '<small>'+esc(appTitle(id))+'</small>'+
                  '</button>'+
                  (folderEditing?'<button type="button" class="hf-remove-badge" data-hf-remove="'+esc(id)+'" aria-label="Remove '+esc(appTitle(id))+' from folder">−</button>':'')+
                '</div>'
              ).join("")
              :'<p class="hf-empty-copy">This folder is empty. Tap Edit to add apps.</p>')+
          '</div>'+
          (folderEditing
            ?'<div class="hf-manage">'+
                (addable.length
                  ?'<div class="hf-sublabel">Add apps to folder</div>'+
                   '<div class="hf-add-strip">'+
                     addable.map(id=>'<button type="button" class="hf-add-chip" data-hf-add="'+esc(id)+'">＋ '+esc(appTitle(id))+'</button>').join("")+
                   '</div>'
                  :'<p class="hf-empty-copy">All available apps are already organized.</p>')+
                '<button type="button" class="hf-delete-btn" data-hf-delete>Delete Folder</button>'+
              '</div>'
            :'')+
        '</div>';

      backdrop.querySelector("[data-hf-close]")?.addEventListener("click",closeFolderModal);
      backdrop.querySelector("[data-hf-toggle-edit]")?.addEventListener("click",()=>{
        folderEditing=!folderEditing;
        renderPanel();
      });
      backdrop.querySelector("[data-hf-start-edit]")?.addEventListener("click",()=>{
        folderEditing=true;
        renderPanel();
        const inp=backdrop.querySelector('.hf-rename-form input');
        if(inp){inp.focus();inp.select();}
      });
      backdrop.querySelector("[data-hf-rename]")?.addEventListener("submit",e=>{
        e.preventDefault();
        const nextName=e.currentTarget.elements.name.value.trim();
        if(!nextName)return;
        const list=getFolders();
        const hit=list.find(f=>f.id===folderId);
        if(hit){hit.name=nextName;saveFolders(list);syncFolderTilesAndGrid();}
        folderEditing=false;
        renderPanel();
        if(typeof simulatorToast==="function")simulatorToast("Folder renamed");
      });
      backdrop.querySelectorAll("[data-hf-launch]").forEach(btn=>{
        btn.addEventListener("click",()=>{
          const appId=btn.dataset.hfLaunch;
          closeFolderModal();
          if(typeof openApp==="function")openApp(appId);
        });
      });
      backdrop.querySelectorAll("[data-hf-remove]").forEach(btn=>{
        btn.addEventListener("click",()=>{
          const appId=btn.dataset.hfRemove;
          const list=getFolders();
          const hit=list.find(f=>f.id===folderId);
          if(hit){
            hit.apps=hit.apps.filter(a=>a!==appId);
            saveFolders(list);
            syncFolderTilesAndGrid();
            renderPanel();
          }
        });
      });
      backdrop.querySelectorAll("[data-hf-add]").forEach(btn=>{
        btn.addEventListener("click",()=>{
          const appId=btn.dataset.hfAdd;
          const list=getFolders();
          const hit=list.find(f=>f.id===folderId);
          if(hit&&!hit.apps.includes(appId)){
            hit.apps.push(appId);
            saveFolders(list);
            syncFolderTilesAndGrid();
            renderPanel();
          }
        });
      });
      backdrop.querySelector("[data-hf-delete]")?.addEventListener("click",()=>{
        const doDelete=()=>{
          const next=getFolders().filter(f=>f.id!==folderId);
          saveFolders(next);
          closeFolderModal();
          syncFolderTilesAndGrid();
          if(typeof simulatorToast==="function")simulatorToast("Folder deleted · apps returned home");
        };
        if(window.isiplaySheets?.openConfirm){
          window.isiplaySheets.openConfirm({
            title:"Delete Folder",
            body:'Delete "'+current.name+'"? Its apps will return to your Home Screen.',
            confirmLabel:"Delete",
            destructive:true,
            onConfirm:doDelete
          });
        }else{doDelete();}
      });
    }

    backdrop.addEventListener("click",e=>{if(e.target===backdrop)closeFolderModal();});
    screen.appendChild(backdrop);
    renderPanel();
    requestAnimationFrame(()=>backdrop.classList.add("hf-open"));
  }

  function createFolderFlow(){
    captureGlyphs();
    const available=[...new Set([...glyphCache.keys()])]
      .filter(id=>id!=="assistant"&&!findFolderContaining(id))
      .filter(id=>typeof appData!=="undefined"&&!!appData[id])
      .map(id=>({id,label:appTitle(id)}));

    if(window.isiplaySheets?.openFolderCreator){
      window.isiplaySheets.openFolderCreator({
        availableApps:available,
        onCreate:({name,apps})=>{
          const folder={id:"folder-"+Date.now().toString(36),name:name||"New Folder",apps:Array.isArray(apps)?apps:[]};
          const list=getFolders();
          list.push(folder);
          saveFolders(list);
          syncFolderTilesAndGrid();
          if(typeof simulatorToast==="function")simulatorToast("Folder created");
        }
      });
    }
  }

  function patchFolderButton(){
    const tools=document.querySelector(".home-appearance-tools");
    if(!tools)return;
    const oldBtn=tools.querySelector("[data-home-folder]");
    if(oldBtn){
      const fresh=oldBtn.cloneNode(true);
      oldBtn.replaceWith(fresh);
      fresh.addEventListener("click",e=>{
        e.preventDefault();
        e.stopPropagation();
        createFolderFlow();
      });
    }
  }

  /* Smooth app-launch animation hook */
  const origOpenApp=window.openApp;
  if(typeof origOpenApp==="function"){
    window.openApp=function(name){
      closeFolderModal();
      origOpenApp(name);
      const view=document.getElementById("appView");
      if(view&&!view.classList.contains("hidden")){
        view.classList.remove("hf-app-launch");
        void view.offsetWidth;
        view.classList.add("hf-app-launch");
      }
    };
  }

  /* Trigger page animation when switching pages */
  const origChangePage=window.isiplayChangeHomePage;
  if(typeof origChangePage==="function"){
    window.isiplayChangeHomePage=function(delta){
      origChangePage(delta);
      animateActivePage();
    };
  }

  document.addEventListener("click",e=>{
    if(e.target.closest(".home-page-dot, .home-page-prev, .home-page-next")){
      setTimeout(animateActivePage,10);
    }
  });

  /* Re-sync smoothly when device profile changes (iPhone / iPad / Apple Watch) */
  document.getElementById("deviceSelect")?.addEventListener("change",()=>{
    closeFolderModal();
    setTimeout(()=>{syncFolderTilesAndGrid();},40);
  });

  function init(){
    captureGlyphs();
    ensureSeeded();
    patchFolderButton();
    syncFolderTilesAndGrid();
  }

  window.isiplayHomeFolders={
    open:openFolderModal,
    close:closeFolderModal,
    create:createFolderFlow,
    refresh:syncFolderTilesAndGrid,
    getFolders
  };

  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);
  else init();
})();
