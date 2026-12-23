/* ISIPlay Creator Network — Supabase Auth + PostgREST + Reviews + Leaderboard */
(()=>{
"use strict";
const URL_KEY="isiplay:community-url",API_KEY="isiplay:community-key",SESSION_KEY="isiplay:community-session",DEFAULT_SUPABASE_URL="https://njbpnjexlrftkevflppy.supabase.co",DEFAULT_SUPABASE_KEY="sb_publishable_p_xGwYeOzauZ5ACjefbrCg_8rWeRzJh";
const $=s=>document.querySelector(s),esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const get=(k,d="")=>{try{return localStorage.getItem(k)||d}catch{return d}},set=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
const cfg=()=>({url:get(URL_KEY,DEFAULT_SUPABASE_URL).replace(/\/+$/,""),key:get(API_KEY,DEFAULT_SUPABASE_KEY)});
let session=null,apps=[],commentsSupported=true,creatorFilter=null,leaderSort="trending",activeHost=null,pendingDeleteId=null;
try{session=JSON.parse(get(SESSION_KEY,"null"))}catch{}
const ready=()=>/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(cfg().url)&&cfg().key.length>20;
const note=m=>typeof simulatorToast==="function"?simulatorToast(m):console.log(m);
function saveSession(s){session=s;set(SESSION_KEY,s?JSON.stringify(s):"")}
async function refresh(){if(!session?.refresh_token||session.expires_at>Date.now()/1000+90)return;const c=cfg(),r=await fetch(c.url+"/auth/v1/token?grant_type=refresh_token",{method:"POST",headers:{"apikey":c.key,"Content-Type":"application/json"},body:JSON.stringify({refresh_token:session.refresh_token})}),d=await r.json();if(!r.ok){saveSession(null);throw Error(d.msg||"Session expired")}saveSession({...d,expires_at:Date.now()/1000+(d.expires_in||3600)})}
async function api(path,{method="GET",body,prefer,publicRead=false}={}){if(!ready())throw Error("Connect Supabase in Account first");if(session)await refresh();const c=cfg(),h={"apikey":c.key,"Authorization":"Bearer "+(!publicRead&&session?.access_token?session.access_token:c.key)};if(body!==undefined)h["Content-Type"]="application/json";if(prefer)h.Prefer=prefer;const r=await fetch(c.url+path,{method,headers:h,body:body===undefined?undefined:JSON.stringify(body)}),t=await r.text();let d;try{d=t?JSON.parse(t):null}catch{d=t}if(!r.ok)throw Error(d?.message||d?.hint||d?.msg||"Backend error "+r.status);return d}
async function auth(path,body){const c=cfg(),r=await fetch(c.url+"/auth/v1/"+path,{method:"POST",headers:{"apikey":c.key,"Content-Type":"application/json"},body:JSON.stringify(body)}),d=await r.json();if(!r.ok)throw Error(d.msg||d.message||d.error_description||"Authentication failed");if(d.access_token)saveSession({...d,expires_at:Date.now()/1000+(d.expires_in||3600)});return d}
function username(){return session?.user?.user_metadata?.display_name||session?.user?.email?.split("@")[0]||"Creator"}
function isMissingCommentErr(err){return /comment/i.test(err?.message||"")&&/(column|schema|exist)/i.test(err?.message||"")}
function appStats(a){
 const ratings=a.ratings||[];
 const avg=ratings.length?(ratings.reduce((s,r)=>s+Number(r.rating||0),0)/ratings.length):0;
 return {ratings,count:ratings.length,avg,avgLabel:ratings.length?avg.toFixed(1):"—",downloads:Number(a.downloads||0)};
}
function shell(){
 return '<section class="hosted-community" id="creatorNetwork">'+
  '<header class="hosted-head"><div><span class="hosted-kicker">ISIPLAY COMMUNITY</span><h3>Creator Network</h3><p>Discover, publish, review and climb the community leaderboard.</p></div><span class="hosted-logo">✦</span></header>'+
  '<nav class="hosted-tabs"><button type="button" class="active" data-tab="explore">Explore</button><button type="button" data-tab="leaderboard">Top</button><button type="button" data-tab="publish">Publish</button><button type="button" data-tab="studio">Studio</button><button type="button" data-tab="account">Account</button></nav>'+
  '<div class="hosted-status" data-status></div>'+
  '<div data-view="explore"><input class="hosted-input" type="search" placeholder="Search community apps or creators…" data-search><div data-creator-banner></div><div class="hosted-list" data-list>Loading…</div></div>'+
  '<div class="hidden" data-view="leaderboard"><div class="hosted-sort-row"><button type="button" class="active" data-lsort="trending">Trending</button><button type="button" data-lsort="rating">Top Rated</button><button type="button" data-lsort="downloads">Downloads</button></div><div class="hosted-list" data-leaderboard-list>Loading leaderboard…</div></div>'+
  '<div class="hidden" data-view="publish"><p class="hosted-help">Publish an app you created or installed. Published apps are visible to everyone.</p><label class="hosted-field">Your mini-app<select data-app-picker></select></label><label class="hosted-field">Description<input data-description maxlength="180" placeholder="What does your app do?"></label><label class="hosted-field">Category<select data-category><option>Productivity</option><option>Learning</option><option>Tools</option><option>Lifestyle</option><option>Entertainment</option></select></label><button type="button" class="hosted-primary" data-publish>Publish mini-app</button></div>'+
  '<div class="hidden" data-view="studio"><div data-studio></div></div>'+
  '<div class="hidden" data-view="account"><div data-account></div></div>'+
  '<div class="hosted-sheet-backdrop hidden" data-sheet-backdrop><div class="hosted-sheet" data-sheet role="dialog" aria-modal="true"></div></div>'+
  '<p class="hosted-foot">Supabase-powered beta · Browser-safe publishable key only.</p></section>';
}
function status(host){
 const n=host.querySelector("[data-status]");
 n.textContent=!ready()?"Backend not configured — open Account to connect Supabase.":session?.access_token?"Signed in as "+username():"Backend connected — sign in to publish and review apps.";
 n.classList.toggle("connected",ready()&&!!session);
}
function account(host){
 const node=host.querySelector("[data-account]");
 if(!ready()){
  node.innerHTML='<div class="hosted-config"><b>Connect Supabase</b><p>Create a project at supabase.com, run supabase/schema.sql in its SQL Editor, then paste the project URL and publishable key here.</p><label class="hosted-field">Project URL<input data-url type="url" value="'+esc(DEFAULT_SUPABASE_URL)+'" placeholder="https://your-project.supabase.co"></label><label class="hosted-field">Publishable / anon key<input data-key type="password" placeholder="sb_publishable_…"></label><button type="button" class="hosted-primary" data-connect>Connect backend</button><p class="hosted-help">Use only the publishable (or legacy anon) key. Never paste service_role or secret keys.</p></div>';
  node.querySelector("[data-connect]").onclick=async()=>{
   const u=node.querySelector("[data-url]").value.trim().replace(/\/+$/,""),k=node.querySelector("[data-key]").value.trim();
   if(!/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(u)||k.length<20)return note("Enter a valid Supabase URL and publishable key");
   set(URL_KEY,u);set(API_KEY,k);account(host);status(host);try{await load(host);note("Supabase connected")}catch(e){note(e.message)}
  };return;
 }
 if(session?.access_token){
  node.innerHTML='<div class="hosted-profile"><span class="hosted-avatar">'+esc(username()[0].toUpperCase())+'</span><div><b>'+esc(username())+'</b><small>'+esc(session.user.email)+'</small></div></div><form class="hosted-profile-form" data-profile-form><label class="hosted-field">Creator display name<input name="display_name" maxlength="32" minlength="1" required value="'+esc(username())+'"></label><button class="hosted-primary" type="submit">Save profile</button><p class="hosted-help" data-profile-message>Update the name shown beside your community apps.</p></form><button type="button" class="hosted-secondary" data-out>Sign out</button>';
  node.querySelector("[data-profile-form]").onsubmit=async e=>{
   e.preventDefault();const b=e.currentTarget.querySelector("button"),m=e.currentTarget.querySelector("[data-profile-message]"),name=e.currentTarget.elements.display_name.value.trim();
   if(!name||name.length>32)return;m.textContent="Saving…";b.disabled=true;
   try{
    await api("/rest/v1/profiles?id=eq."+encodeURIComponent(session.user.id),{method:"PATCH",body:{display_name:name},prefer:"return=minimal"});
    session.user.user_metadata={...(session.user.user_metadata||{}),display_name:name};saveSession(session);m.textContent="Profile saved.";status(host);await load(host);
   }catch(err){m.textContent=err.message}finally{b.disabled=false}
  };
  node.querySelector("[data-out]").onclick=async()=>{try{await api("/auth/v1/logout",{method:"POST"})}catch{}saveSession(null);account(host);status(host);studio(host);note("Signed out")};
  return;
 }
 node.innerHTML='<div class="hosted-auth-tabs"><button type="button" class="active" data-mode="signin">Sign in</button><button type="button" data-mode="signup">Create account</button></div><form data-auth-form><label class="hosted-field">Email<input name="email" type="email" required autocomplete="email"></label><label class="hosted-field">Password<input name="password" type="password" minlength="6" required autocomplete="current-password"></label><label class="hosted-field hidden" data-name-wrap>Creator name<input name="display" maxlength="32"></label><button class="hosted-primary" type="submit">Sign in</button><p class="hosted-help" data-auth-message>Sign in to publish and review apps.</p></form>';
 let mode="signin";
 node.querySelectorAll("[data-mode]").forEach(b=>b.onclick=()=>{mode=b.dataset.mode;node.querySelectorAll("[data-mode]").forEach(x=>x.classList.toggle("active",x===b));node.querySelector("[data-name-wrap]").classList.toggle("hidden",mode!=="signup");node.querySelector('[type="submit"]').textContent=mode==="signup"?"Create account":"Sign in"});
 node.querySelector("form").onsubmit=async e=>{
  e.preventDefault();const form=e.currentTarget,msg=form.querySelector("[data-auth-message]"),button=form.querySelector('[type="submit"]');button.disabled=true;
  try{
   const email=form.elements.email.value.trim(),password=form.elements.password.value;
   if(mode==="signup"){const name=form.elements.display.value.trim()||email.split("@")[0],d=await auth("signup",{email,password,data:{display_name:name}});if(!d.access_token){msg.textContent="Check your email to confirm your account, then sign in.";return}}
   else await auth("token?grant_type=password",{email,password});
   account(host);status(host);await load(host);
  }catch(err){msg.textContent=err.message}finally{button.disabled=false}
 };
}
async function load(host){
 const list=host.querySelector("[data-list]");list.textContent="Loading community apps…";
 const withComments="/rest/v1/mini_apps?select=id,name,description,category,icon,html,url,downloads,owner_id,profiles(display_name),ratings(rating,comment,user_id,created_at,profiles(display_name))&published=eq.true&order=created_at.desc&limit=80";
 const fallback="/rest/v1/mini_apps?select=id,name,description,category,icon,html,url,downloads,owner_id,profiles(display_name),ratings(rating,user_id)&published=eq.true&order=created_at.desc&limit=80";
 try{
  apps=await api(commentsSupported?withComments:fallback,{publicRead:true});
  paint(host);renderLeaderboard(host);
 }catch(e){
  if(commentsSupported&&isMissingCommentErr(e)){
   commentsSupported=false;
   try{apps=await api(fallback,{publicRead:true});paint(host);renderLeaderboard(host);return;}catch(err){list.textContent=err.message;return;}
  }
  list.textContent=e.message;
 }
}
function filterByCreator(host,ownerId,displayName){
 creatorFilter=ownerId?{id:ownerId,name:displayName||"Creator"}:null;
 host.querySelector('[data-tab="explore"]')?.click();
 paint(host);
}
function paintCreatorBanner(host){
 const banner=host.querySelector("[data-creator-banner]");if(!banner)return;
 if(!creatorFilter){banner.innerHTML="";return;}
 const created=apps.filter(a=>a.owner_id===creatorFilter.id);
 const dl=created.reduce((s,a)=>s+Number(a.downloads||0),0);
 const rs=created.flatMap(a=>a.ratings||[]);
 const avg=rs.length?(rs.reduce((s,r)=>s+Number(r.rating||0),0)/rs.length).toFixed(1):"—";
 banner.innerHTML='<div class="hosted-creator-card"><span class="hosted-avatar">'+esc(creatorFilter.name[0]?.toUpperCase()||"C")+'</span><div class="hosted-creator-meta"><b>'+esc(creatorFilter.name)+'</b><small>'+created.length+' app'+(created.length===1?"":"s")+' · ★ '+avg+' · ↓ '+dl+'</small></div><button type="button" class="hosted-clear-filter" data-clear-creator>× All</button></div>';
 banner.querySelector("[data-clear-creator]").onclick=()=>filterByCreator(host,null,null);
}
function paint(host){
 paintCreatorBanner(host);
 const q=host.querySelector("[data-search]").value.toLowerCase(),list=host.querySelector("[data-list]");
 const rows=apps.filter(a=>{
  if(creatorFilter&&a.owner_id!==creatorFilter.id)return false;
  return (a.name+" "+a.description+" "+a.category+" "+(a.profiles?.display_name||"")).toLowerCase().includes(q);
 });
 list.innerHTML=rows.map(a=>{
  const st=appStats(a),commentCount=st.ratings.filter(r=>r.comment&&r.comment.trim()).length;
  const creator=a.profiles?.display_name||"Creator";
  return '<article class="hosted-app-card">'+
   '<span class="hosted-app-icon">'+esc(a.icon||"✦")+'</span>'+
   '<div class="hosted-app-copy"><b>'+esc(a.name)+'</b>'+
   '<small>'+esc(a.category)+' · <button type="button" class="hosted-creator-link" data-creator="'+esc(a.owner_id)+'" data-creator-name="'+esc(creator)+'">'+esc(creator)+'</button></small>'+
   '<p>'+esc(a.description)+'</p>'+
   '<small>★ '+st.avgLabel+' ('+st.count+') · ↓ '+st.downloads+(commentCount?' · '+commentCount+' review'+(commentCount===1?"":"s"):'')+'</small></div>'+
   '<div class="hosted-card-actions"><button type="button" data-get="'+esc(a.id)+'">Get</button><button type="button" class="hosted-rate" data-details="'+esc(a.id)+'" aria-label="Reviews for '+esc(a.name)+'">Reviews</button></div></article>';
 }).join("")||'<p class="hosted-empty">'+(creatorFilter?'No published apps for this creator yet.':'No matching apps found.')+'</p>';
 list.querySelectorAll("[data-get]").forEach(b=>b.onclick=()=>install(b.dataset.get,host));
 list.querySelectorAll("[data-details]").forEach(b=>b.onclick=()=>openReviewSheet(b.dataset.details,host));
 list.querySelectorAll("[data-creator]").forEach(b=>b.onclick=()=>filterByCreator(host,b.dataset.creator,b.dataset.creatorName));
}
function renderLeaderboard(host){
 const node=host.querySelector("[data-leaderboard-list]");if(!node)return;
 if(!apps.length){node.innerHTML='<div class="hosted-empty">No community apps available for leaderboard yet.</div>';return;}
 const sorted=[...apps].sort((a,b)=>{
  const sa=appStats(a),sb=appStats(b);
  if(leaderSort==="rating")return (sb.avg-sa.avg)||(sb.count-sa.count)||(sb.downloads-sa.downloads);
  if(leaderSort==="downloads")return (sb.downloads-sa.downloads)||(sb.avg-sa.avg);
  return (sb.downloads*2+sb.ratings.reduce((s,r)=>s+Number(r.rating||0),0))-(sa.downloads*2+sa.ratings.reduce((s,r)=>s+Number(r.rating||0),0));
 });
 node.innerHTML=sorted.slice(0,25).map((a,i)=>{
  const st=appStats(a),creator=a.profiles?.display_name||"Creator";
  return '<article class="hosted-app-card"><span class="hosted-rank">#'+(i+1)+'</span><span class="hosted-app-icon">'+esc(a.icon||"✦")+'</span><div class="hosted-app-copy"><b>'+esc(a.name)+'</b><small>'+esc(a.category)+' · <button type="button" class="hosted-creator-link" data-creator="'+esc(a.owner_id)+'" data-creator-name="'+esc(creator)+'">'+esc(creator)+'</button></small><p>'+esc(a.description)+'</p><small>★ '+st.avgLabel+' ('+st.count+') · ↓ '+st.downloads+'</small></div><div class="hosted-card-actions"><button type="button" data-get="'+esc(a.id)+'">Get</button><button type="button" class="hosted-rate" data-details="'+esc(a.id)+'">★</button></div></article>';
 }).join("");
 node.querySelectorAll("[data-get]").forEach(b=>b.onclick=()=>install(b.dataset.get,host));
 node.querySelectorAll("[data-details]").forEach(b=>b.onclick=()=>openReviewSheet(b.dataset.details,host));
 node.querySelectorAll("[data-creator]").forEach(b=>b.onclick=()=>filterByCreator(host,b.dataset.creator,b.dataset.creatorName));
}
function closeSheet(host){
 host.querySelector("[data-sheet-backdrop]")?.classList.add("hidden");
}
function openReviewSheet(id,host){
 const a=apps.find(x=>x.id===id);if(!a)return;
 const backdrop=host.querySelector("[data-sheet-backdrop]"),sheet=host.querySelector("[data-sheet]");
 const st=appStats(a),creator=a.profiles?.display_name||"Creator";
 const mine=session?.user?.id?st.ratings.find(r=>r.user_id===session.user.id):null;
 let selectedStars=mine?Number(mine.rating):5;
 const dist=[5,4,3,2,1].map(star=>{
  const cnt=st.ratings.filter(r=>Number(r.rating)===star).length;
  const pct=st.count?Math.round((cnt/st.count)*100):0;
  return '<div class="hosted-dist-row"><span>'+star+'★</span><div class="hosted-dist-bar"><i style="width:'+pct+'%"></i></div><small>'+cnt+'</small></div>';
 }).join("");
 const reviewsWithText=st.ratings.filter(r=>r.comment&&r.comment.trim());
 const reviewsHTML=reviewsWithText.length?reviewsWithText.map(r=>{
  const reviewer=r.profiles?.display_name||(r.user_id===session?.user?.id?username():"Reviewer");
  const date=r.created_at?new Date(r.created_at).toLocaleDateString():"";
  return '<div class="hosted-review-item"><div class="hosted-review-top"><b>'+esc(reviewer)+'</b><span class="hosted-review-stars">'+'★'.repeat(Number(r.rating||0))+'</span></div><p>'+esc(r.comment)+'</p>'+(date?'<small>'+esc(date)+'</small>':'')+'</div>';
 }).join(""):'<p class="hosted-empty">No written reviews yet.'+(commentsSupported?' Be the first to leave one!':'')+'</p>';

 sheet.innerHTML='<div class="hosted-sheet-head"><div class="hosted-sheet-title"><span class="hosted-app-icon">'+esc(a.icon||"✦")+'</span><div><b>'+esc(a.name)+'</b><small>by <button type="button" class="hosted-creator-link" data-sheet-creator>'+esc(creator)+'</button></small></div></div><button type="button" class="hosted-sheet-close" data-sheet-close aria-label="Close">×</button></div>'+
  '<p class="hosted-sheet-desc">'+esc(a.description)+'</p>'+
  '<div class="hosted-rating-summary"><div class="hosted-rating-big"><strong>'+st.avgLabel+'</strong><small>'+st.count+' rating'+(st.count===1?"":"s")+'</small></div><div class="hosted-dist">'+dist+'</div></div>'+
  '<form class="hosted-review-form" data-review-form>'+
   '<div class="hosted-star-picker" role="group" aria-label="Choose rating">'+[1,2,3,4,5].map(n=>'<button type="button" data-star="'+n+'" class="'+(n<=selectedStars?"on":"")+'" aria-label="'+n+' star'+(n>1?"s":"")+'">★</button>').join("")+'</div>'+
   (commentsSupported?'<textarea name="comment" maxlength="250" rows="2" placeholder="Share a quick review (optional)…">'+esc(mine?.comment||"")+'</textarea><div class="hosted-char-row"><small data-char-count>'+((mine?.comment||"").length)+'/250</small></div>':'<p class="hosted-help">Star ratings enabled. Run updated supabase/schema.sql to store written comments.</p>')+
   '<button type="submit" class="hosted-primary">'+(session?.access_token?(mine?"Update review":"Submit review"):"Sign in to review")+'</button>'+
  '</form>'+
  '<h4 class="hosted-subhead">Community Reviews ('+reviewsWithText.length+')</h4>'+
  '<div class="hosted-reviews-list">'+reviewsHTML+'</div>';
 backdrop.classList.remove("hidden");
 sheet.querySelector("[data-sheet-close]").onclick=()=>closeSheet(host);
 sheet.querySelector("[data-sheet-creator]").onclick=()=>{closeSheet(host);filterByCreator(host,a.owner_id,creator);};
 const paintStars=()=>sheet.querySelectorAll("[data-star]").forEach(b=>b.classList.toggle("on",Number(b.dataset.star)<=selectedStars));
 sheet.querySelectorAll("[data-star]").forEach(b=>b.onclick=()=>{selectedStars=Number(b.dataset.star);paintStars();});
 const textarea=sheet.querySelector("textarea[name=comment]"),counter=sheet.querySelector("[data-char-count]");
 if(textarea&&counter)textarea.oninput=()=>{counter.textContent=textarea.value.length+"/250";};
 sheet.querySelector("[data-review-form]").onsubmit=async e=>{
  e.preventDefault();
  if(!session?.access_token){closeSheet(host);host.querySelector('[data-tab="account"]')?.click();return note("Sign in to submit a review");}
  const comment=textarea?textarea.value.trim():"";
  const btn=e.currentTarget.querySelector('[type="submit"]');btn.disabled=true;
  const savePayload=includeComment=>({mini_app_id:id,user_id:session.user.id,rating:selectedStars,...(includeComment?{comment}:{})});
  try{
   try{
    await api("/rest/v1/ratings?on_conflict=mini_app_id,user_id",{method:"POST",body:savePayload(commentsSupported),prefer:"resolution=merge-duplicates,return=minimal"});
   }catch(err){
    if(commentsSupported&&isMissingCommentErr(err)){
     commentsSupported=false;
     await api("/rest/v1/ratings?on_conflict=mini_app_id,user_id",{method:"POST",body:savePayload(false),prefer:"resolution=merge-duplicates,return=minimal"});
    }else throw err;
   }
   a.ratings=(a.ratings||[]).filter(r=>r.user_id!==session.user.id);
   a.ratings.push({rating:selectedStars,comment:commentsSupported?comment:"",user_id:session.user.id,created_at:new Date().toISOString(),profiles:{display_name:username()}});
   paint(host);renderLeaderboard(host);openReviewSheet(id,host);note("Review saved");
  }catch(err){note(err.message);btn.disabled=false;}
 };
}
async function install(id,host){
 const a=apps.find(x=>x.id===id);if(!a)return;
 try{
  if(installedMiniApps().some(x=>x.cloudId===id))return note("Already installed");
  const item={id:a.html?"mini-local-cloud-"+id:"mini-cloud-web-"+id,name:a.name,cloudId:id,local:!!a.html,html:a.html||undefined,url:a.url||undefined};
  if(!item.html&&!item.url)throw Error("Unsupported mini-app");
  const all=installedMiniApps();all.push(item);storage.set("mini-apps",JSON.stringify(all));addMiniAppIcon(item);
  await api("/rest/v1/rpc/increment_mini_app_download",{method:"POST",body:{app_id:id},publicRead:true}).catch(()=>{});
  a.downloads=Number(a.downloads||0)+1;paint(host);renderLeaderboard(host);note(a.name+" installed");
 }catch(e){note(e.message)}
}
function picker(host){const s=host.querySelector("[data-app-picker]"),items=installedMiniApps();s.innerHTML=items.map(a=>'<option value="'+esc(a.id)+'">'+esc(a.name)+'</option>').join("")||'<option value="">No installed apps</option>'}
async function studio(host){
 const node=host.querySelector("[data-studio]");
 if(!session?.access_token){node.innerHTML='<div class="hosted-empty">Sign in to manage your creator profile and published apps.</div>';return}
 node.innerHTML='<div class="hosted-studio-summary"><div><small>YOUR CREATOR HUB</small><b data-total-apps>—</b><span>Published apps</span></div><div><small>TOTAL DOWNLOADS</small><b data-total-downloads>—</b><span>Across your apps</span></div><div><small>AVERAGE RATING</small><b data-average-rating>—</b><span>Community score</span></div></div><div class="hosted-studio-heading"><b>Your published apps</b><button type="button" data-studio-refresh>Refresh</button></div><div class="hosted-studio-list" data-studio-list>Loading your apps…</div>';
 const list=node.querySelector("[data-studio-list]"),refreshBtn=node.querySelector("[data-studio-refresh]");
 const loadMine=async()=>{
  list.textContent="Loading your apps…";
  try{
   const mine=await api("/rest/v1/mini_apps?select=id,name,description,category,icon,published,downloads,created_at,ratings(rating)&owner_id=eq."+encodeURIComponent(session.user.id)+"&order=created_at.desc",{});
   const count=mine.length,downloads=mine.reduce((n,a)=>n+Number(a.downloads||0),0),ratings=mine.flatMap(a=>a.ratings||[]),avg=ratings.length?(ratings.reduce((n,r)=>n+r.rating,0)/ratings.length).toFixed(1):"—";
   node.querySelector("[data-total-apps]").textContent=count;node.querySelector("[data-total-downloads]").textContent=downloads.toLocaleString();node.querySelector("[data-average-rating]").textContent=avg;
   list.innerHTML=mine.map(a=>{
    const rs=a.ratings||[],rating=rs.length?(rs.reduce((n,r)=>n+r.rating,0)/rs.length).toFixed(1):"—";
    const confirming=pendingDeleteId===a.id;
    return '<article class="hosted-studio-card" data-item="'+esc(a.id)+'"><div class="hosted-studio-card-head"><span class="hosted-app-icon">'+esc(a.icon||"✦")+'</span><div><b>'+esc(a.name)+'</b><small>'+(a.published?'Published':'Unpublished')+' · '+Number(a.downloads||0)+' downloads · ★ '+rating+' ('+rs.length+')</small></div><button type="button" class="hosted-delete'+(confirming?' confirming':'')+'" data-delete="'+esc(a.id)+'" aria-label="Delete '+esc(a.name)+'">'+(confirming?'Confirm?':'Delete')+'</button></div><form class="hosted-edit-form" data-edit="'+esc(a.id)+'"><label class="hosted-field">App name<input name="name" maxlength="28" minlength="1" required value="'+esc(a.name)+'"></label><label class="hosted-field">Description<input name="description" maxlength="180" value="'+esc(a.description||"")+'"></label><label class="hosted-field">Category<select name="category">'+["Productivity","Learning","Tools","Lifestyle","Entertainment"].map(c=>'<option'+(a.category===c?' selected':'')+'>'+c+'</option>').join("")+'</select></label><label class="hosted-publish-toggle"><input name="published" type="checkbox"'+(a.published?' checked':'')+'> Listed in public Creator Network</label><button class="hosted-primary" type="submit">Save changes</button><span class="hosted-edit-message" aria-live="polite"></span></form></article>';
   }).join("")||'<p class="hosted-empty">You have not published any apps yet. Use the Publish tab to share your first mini-app.</p>';
   list.querySelectorAll("[data-edit]").forEach(form=>form.onsubmit=async e=>{
    e.preventDefault();const f=e.currentTarget,b=f.querySelector("button"),m=f.querySelector(".hosted-edit-message");b.disabled=true;m.textContent="Saving…";
    const body={name:f.elements.name.value.trim(),description:f.elements.description.value.trim(),category:f.elements.category.value,published:f.elements.published.checked};
    try{await api("/rest/v1/mini_apps?id=eq."+encodeURIComponent(f.dataset.edit)+"&owner_id=eq."+encodeURIComponent(session.user.id),{method:"PATCH",body,prefer:"return=minimal"});m.textContent="Saved.";await loadMine();await load(host)}catch(err){m.textContent=err.message}finally{b.disabled=false}
   });
   list.querySelectorAll("[data-delete]").forEach(button=>button.onclick=async()=>{
    const id=button.dataset.delete;
    if(pendingDeleteId!==id){pendingDeleteId=id;button.textContent="Confirm?";button.classList.add("confirming");setTimeout(()=>{if(pendingDeleteId===id){pendingDeleteId=null;if(button.isConnected){button.textContent="Delete";button.classList.remove("confirming");}}},3500);return;}
    pendingDeleteId=null;button.disabled=true;
    try{await api("/rest/v1/mini_apps?id=eq."+encodeURIComponent(id)+"&owner_id=eq."+encodeURIComponent(session.user.id),{method:"DELETE",prefer:"return=minimal"});note("App deleted");await loadMine();await load(host)}catch(err){note(err.message);button.disabled=false}
   });
  }catch(err){list.textContent=err.message}
 };
 refreshBtn.onclick=loadMine;await loadMine();
}
async function publish(host){
 if(!session?.access_token)return note("Sign in first");
 const item=installedMiniApps().find(a=>a.id===host.querySelector("[data-app-picker]").value);if(!item)return note("Create or install a mini-app first");
 const desc=host.querySelector("[data-description]").value.trim();if(!desc)return note("Add a description");
 const html=item.local?item.html:null;if(html&&new Blob([html]).size>20000)return note("HTML app is over 20 KB");
 if(!html&&!item.url)return note("This app cannot be published");
 const b=host.querySelector("[data-publish]");b.disabled=true;
 try{await api("/rest/v1/mini_apps",{method:"POST",body:{owner_id:session.user.id,name:item.name,description:desc,category:host.querySelector("[data-category]").value,icon:item.name[0].toUpperCase(),html,url:html?null:item.url,published:true},prefer:"return=minimal"});note("Published to the community!");await load(host);host.querySelector('[data-tab="explore"]').click()}catch(e){note(e.message)}finally{b.disabled=false}
}
function mount(){
 const content=$("#appContent");if(!content?.querySelector(".community-marketplace")||content.querySelector("#creatorNetwork"))return;
 const wrap=document.createElement("div");wrap.innerHTML=shell();const host=wrap.firstElementChild;activeHost=host;content.appendChild(host);
 host.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{
  host.querySelectorAll("[data-tab]").forEach(x=>x.classList.toggle("active",x===b));
  host.querySelectorAll("[data-view]").forEach(x=>x.classList.toggle("hidden",x.dataset.view!==b.dataset.tab));
  if(b.dataset.tab==="leaderboard")renderLeaderboard(host);
  if(b.dataset.tab==="publish")picker(host);
  if(b.dataset.tab==="account")account(host);
  if(b.dataset.tab==="studio")studio(host);
 });
 host.querySelectorAll("[data-lsort]").forEach(b=>b.onclick=()=>{
  leaderSort=b.dataset.lsort;
  host.querySelectorAll("[data-lsort]").forEach(x=>x.classList.toggle("active",x===b));
  renderLeaderboard(host);
 });
 host.querySelector("[data-sheet-backdrop]").addEventListener("click",e=>{if(e.target===e.currentTarget)closeSheet(host);});
 host.querySelector("[data-search]").oninput=()=>paint(host);
 host.querySelector("[data-publish]").onclick=()=>publish(host);
 status(host);if(ready())load(host);if(session?.access_token)studio(host);
}
const prior=window.renderAppStore;if(typeof prior==="function")window.renderAppStore=function(){prior();mount()};
})();
