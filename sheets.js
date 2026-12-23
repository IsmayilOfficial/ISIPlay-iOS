/* Reusable in-app modal sheets replacing browser prompt() and confirm() dialogs. */
(()=>{
  "use strict";
  function getScreen(){return document.getElementById("screen")||document.body;}
  function esc(v){return typeof escapeHTML==="function"?escapeHTML(v):String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}

  function close(){
    const existing=document.getElementById("isiplaySheetBackdrop");
    if(existing)existing.remove();
  }

  function openSheet(innerHTML,onReady){
    close();
    const backdrop=document.createElement("div");
    backdrop.id="isiplaySheetBackdrop";
    backdrop.className="sim-sheet-backdrop";
    backdrop.innerHTML='<div class="sim-sheet" role="dialog" aria-modal="true">'+innerHTML+'</div>';
    backdrop.addEventListener("click",e=>{if(e.target===backdrop)close();});
    getScreen().appendChild(backdrop);
    const sheet=backdrop.querySelector(".sim-sheet");
    sheet.querySelectorAll("[data-sheet-cancel]").forEach(btn=>btn.addEventListener("click",close));
    if(typeof onReady==="function")onReady(sheet,close);
  }

  function openConfirm({title="Confirm",body="",confirmLabel="Confirm",cancelLabel="Cancel",destructive=false,onConfirm}={}){
    openSheet(
      '<h3>'+esc(title)+'</h3>'+
      (body?'<p class="sim-sheet-body">'+esc(body)+'</p>':'')+
      '<div class="sim-sheet-actions">'+
      '<button type="button" class="sim-sheet-btn" data-sheet-cancel>'+esc(cancelLabel)+'</button>'+
      '<button type="button" class="sim-sheet-btn '+(destructive?"danger":"primary")+'" data-sheet-ok>'+esc(confirmLabel)+'</button>'+
      '</div>',
      (sheet,done)=>{
        sheet.querySelector("[data-sheet-ok]").addEventListener("click",()=>{
          done();
          if(typeof onConfirm==="function")onConfirm();
        });
      }
    );
  }

  function openFolderCreator({availableApps=[],onCreate}={}){
    const defaults=new Set(["messages","photos"]);
    const choices=availableApps.map(item=>{
      const id=typeof item==="string"?item:item.id;
      const label=typeof item==="string"?item:(item.label||item.id);
      const checked=defaults.has(id)?" checked":"";
      return '<label class="sim-folder-chip"><input type="checkbox" value="'+esc(id)+'"'+checked+'><span>'+esc(label)+'</span></label>';
    }).join("");
    openSheet(
      '<h3>New Folder</h3>'+
      '<form class="sim-sheet-form" data-folder-form>'+
      '<label class="sim-sheet-field">Folder name<input name="name" type="text" maxlength="24" placeholder="e.g. Social, Work" value="New Folder" required></label>'+
      '<div class="sim-sheet-field"><span>Choose apps</span><div class="sim-folder-grid">'+choices+'</div></div>'+
      '<p class="sim-sheet-error hidden" data-folder-error></p>'+
      '<div class="sim-sheet-actions">'+
      '<button type="button" class="sim-sheet-btn" data-sheet-cancel>Cancel</button>'+
      '<button type="submit" class="sim-sheet-btn primary">Create Folder</button>'+
      '</div></form>',
      (sheet,done)=>{
        const form=sheet.querySelector("[data-folder-form]");
        const nameInput=form.elements.name;
        const errEl=form.querySelector("[data-folder-error]");
        setTimeout(()=>{nameInput.focus();nameInput.select();},20);
        form.addEventListener("submit",e=>{
          e.preventDefault();
          const name=nameInput.value.trim();
          const members=[...form.querySelectorAll('input[type="checkbox"]:checked')].map(el=>el.value);
          if(!name){
            errEl.textContent="Enter a folder name.";errEl.classList.remove("hidden");return;
          }
          if(!members.length){
            errEl.textContent="Pick at least one app.";errEl.classList.remove("hidden");return;
          }
          done();
          if(typeof onCreate==="function")onCreate({name,apps:members});
        });
      }
    );
  }

  window.isiplaySheets={openConfirm,openFolderCreator,close};
})();
