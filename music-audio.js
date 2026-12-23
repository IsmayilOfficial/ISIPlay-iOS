/* Background Web Audio synth Music engine + upgraded Music UI synced with Dynamic Island & Lock Screen. */
(()=>{
  "use strict";

  const TRACKS=[
    {
      title:"Neon Skyline",
      artist:"ISIPlay Radio",
      duration:198,
      art:"linear-gradient(145deg,#2c477a,#c27c9d)",
      tempo:2200,
      wave:"triangle",
      chords:[[174.61,220,261.63,329.63],[164.81,196,246.94,293.66],[146.83,174.61,220,261.63],[130.81,164.81,196,246.94]]
    },
    {
      title:"Midnight Drive",
      artist:"ISIPlay Radio",
      duration:224,
      art:"linear-gradient(145deg,#10182c,#526b8e)",
      tempo:2600,
      wave:"sine",
      chords:[[110,164.81,220,261.63],[87.31,130.81,174.61,220],[130.81,196,261.63,329.63],[98,146.83,196,246.94]]
    },
    {
      title:"Soft Focus",
      artist:"ISIPlay Radio",
      duration:176,
      art:"linear-gradient(145deg,#d4a17d,#866d9c)",
      tempo:2800,
      wave:"sine",
      chords:[[146.83,220,277.18,369.99],[123.47,185,220,293.66],[98,146.83,185,246.94],[110,164.81,220,277.18]]
    },
    {
      title:"Ocean Lights",
      artist:"ISIPlay Radio",
      duration:205,
      art:"linear-gradient(145deg,#398e9a,#182e55)",
      tempo:2400,
      wave:"triangle",
      chords:[[155.56,196,233.08,311.13],[130.81,155.56,196,233.08],[103.83,155.56,207.65,261.63],[116.54,174.61,233.08,293.66]]
    }
  ];

  function loadFavs(){try{const f=JSON.parse(storage.get("music-favs","[]"));return Array.isArray(f)?f:[];}catch{return [];}}
  let index=Math.max(0,Math.min(TRACKS.length-1,Number(storage.get("music-track","0"))||0));
  let elapsed=Math.max(0,Number(storage.get("music-time","0"))||0);
  let playing=false;
  let shuffle=storage.get("music-shuffle","0")==="1";
  let repeat=storage.get("music-repeat","0")==="1";
  let volume=Math.max(0,Math.min(100,Number(storage.get("music-volume","65"))||65));
  let muted=storage.get("music-muted","0")==="1";
  let favs=loadFavs();

  const subscribers=new Set();
  let tickInterval=null;
  let audioCtx=null;
  let masterGain=null;
  let chordInterval=null;
  let chordStep=0;

  function fmtTime(sec){
    const s=Math.max(0,Math.floor(sec||0));
    return Math.floor(s/60)+":"+String(s%60).padStart(2,"0");
  }
  function saveState(){
    storage.set("music-track",String(index));
    storage.set("music-time",String(Math.floor(elapsed)));
    storage.set("music-playing",playing?"1":"0");
    storage.set("music-shuffle",shuffle?"1":"0");
    storage.set("music-repeat",repeat?"1":"0");
    storage.set("music-volume",String(volume));
    storage.set("music-muted",muted?"1":"0");
    storage.set("music-favs",JSON.stringify(favs));
  }
  function getState(){
    return {
      index,
      track:TRACKS[index],
      tracks:TRACKS,
      elapsed,
      duration:TRACKS[index].duration,
      playing,
      shuffle,
      repeat,
      volume,
      muted,
      favs
    };
  }
  function notify(){
    syncIsland();
    const st=getState();
    subscribers.forEach(fn=>{try{fn(st);}catch{}});
  }

  function ensureAudio(){
    const AudioCtx=window.AudioContext||window.webkitAudioContext;
    if(!AudioCtx)return false;
    try{
      if(!audioCtx){
        audioCtx=new AudioCtx();
        masterGain=audioCtx.createGain();
        const filter=audioCtx.createBiquadFilter();
        filter.type="lowpass";
        filter.frequency.value=1050;
        filter.Q.value=0.7;
        masterGain.connect(filter);
        filter.connect(audioCtx.destination);
      }
      if(audioCtx.state==="suspended")audioCtx.resume().catch(()=>{});
      updateGain();
      return true;
    }catch{return false;}
  }
  function updateGain(){
    if(!masterGain||!audioCtx)return;
    const target=muted?0:(volume/100)*0.16;
    masterGain.gain.setTargetAtTime(target,audioCtx.currentTime,0.08);
  }
  function playChord(track,notes,durSec){
    if(!audioCtx||!masterGain)return;
    const now=audioCtx.currentTime;
    notes.forEach((freq,i)=>{
      const osc=audioCtx.createOscillator();
      const g=audioCtx.createGain();
      osc.type=i===0?"sine":track.wave;
      osc.frequency.value=freq*(i===3?2:1);
      osc.detune.value=(i-1.5)*4;
      const peak=i===0?0.38:0.18;
      g.gain.setValueAtTime(0.0001,now);
      g.gain.exponentialRampToValueAtTime(peak,now+0.28);
      g.gain.exponentialRampToValueAtTime(peak*0.65,now+durSec*0.55);
      g.gain.exponentialRampToValueAtTime(0.0001,now+durSec+0.35);
      osc.connect(g);
      g.connect(masterGain);
      osc.start(now+i*0.04);
      osc.stop(now+durSec+0.42);
    });
    // Gentle soft top pluck note for melodic movement
    const pluck=audioCtx.createOscillator();
    const pg=audioCtx.createGain();
    pluck.type="sine";
    pluck.frequency.value=notes[notes.length-1]*2;
    pg.gain.setValueAtTime(0.0001,now+durSec*0.48);
    pg.gain.exponentialRampToValueAtTime(0.11,now+durSec*0.51);
    pg.gain.exponentialRampToValueAtTime(0.0001,now+durSec*0.92);
    pluck.connect(pg);
    pg.connect(masterGain);
    pluck.start(now+durSec*0.46);
    pluck.stop(now+durSec*0.96);
  }
  function startSynthLoop(){
    stopSynthLoop();
    if(!ensureAudio())return;
    const track=TRACKS[index];
    const beat=()=>{
      if(!playing||!audioCtx)return;
      const chord=track.chords[chordStep%track.chords.length];
      playChord(track,chord,track.tempo/1000);
      chordStep++;
    };
    beat();
    chordInterval=setInterval(beat,track.tempo);
  }
  function stopSynthLoop(){
    if(chordInterval){clearInterval(chordInterval);chordInterval=null;}
  }

  function startTicker(){
    if(tickInterval)clearInterval(tickInterval);
    tickInterval=setInterval(()=>{
      if(!playing){clearInterval(tickInterval);tickInterval=null;return;}
      elapsed++;
      if(elapsed>=TRACKS[index].duration){
        if(repeat){elapsed=0;}
        else{nextTrack(true);return;}
      }
      saveState();
      notify();
    },1000);
  }

  function play(){
    playing=true;
    saveState();
    startSynthLoop();
    startTicker();
    notify();
  }
  function pause(){
    playing=false;
    stopSynthLoop();
    if(tickInterval){clearInterval(tickInterval);tickInterval=null;}
    saveState();
    notify();
  }
  function toggle(){playing?pause():play();}
  function changeTrack(dir,autoPlay){
    if(shuffle&&TRACKS.length>1){
      let n=index;
      while(n===index)n=Math.floor(Math.random()*TRACKS.length);
      index=n;
    }else{
      index=(index+dir+TRACKS.length)%TRACKS.length;
    }
    elapsed=0;chordStep=0;
    if(autoPlay||playing){playing=true;startSynthLoop();startTicker();}
    saveState();notify();
  }
  function nextTrack(auto){changeTrack(1,auto);}
  function prevTrack(){
    if(elapsed>3){elapsed=0;saveState();notify();}
    else changeTrack(-1,playing);
  }
  function selectTrack(i){
    index=Math.max(0,Math.min(TRACKS.length-1,Number(i)||0));
    elapsed=0;chordStep=0;
    playing=true;
    startSynthLoop();startTicker();
    saveState();notify();
  }
  function seek(sec){
    elapsed=Math.max(0,Math.min(TRACKS[index].duration,Math.floor(Number(sec)||0)));
    saveState();notify();
  }
  function setVolume(v){
    volume=Math.max(0,Math.min(100,Number(v)||0));
    if(volume>0&&muted)muted=false;
    updateGain();saveState();notify();
  }
  function toggleMute(){muted=!muted;updateGain();saveState();notify();}
  function toggleShuffle(){shuffle=!shuffle;saveState();notify();}
  function toggleRepeat(){repeat=!repeat;saveState();notify();}
  function toggleFav(i){
    const idx=Number(i);
    if(favs.includes(idx))favs=favs.filter(x=>x!==idx);
    else favs.push(idx);
    saveState();notify();
  }

  function syncIsland(){
    if(!window.isiplayIsland)return;
    if(!playing){window.isiplayIsland.clear("music");return;}
    const t=TRACKS[index];
    window.isiplayIsland.set("music",{
      title:t.title,
      subtitle:t.artist,
      compactText:fmtTime(elapsed),
      app:"music",
      actions:[
        {id:"prev",label:"|◀"},
        {id:"toggle",label:"Pause",primary:true},
        {id:"next",label:"▶|"}
      ],
      onAction(act){
        if(act==="toggle")toggle();
        else if(act==="next")nextTrack(true);
        else if(act==="prev")prevTrack();
      }
    });
  }

  function renderMusicApp(){
    const content=document.getElementById("appContent");
    if(!content)return;
    const draw=st=>{
      if(currentApp!=="music"||!content.isConnected)return;
      const t=st.track;
      const isFav=st.favs.includes(st.index);
      // Avoid full re-render on 1s ticks if DOM already mounted
      const prog=content.querySelector(".mus-progress");
      if(prog&&content.dataset.musicIdx===String(st.index)&&content.dataset.musicPlaying===String(st.playing)&&content.dataset.musicFavs===st.favs.join(",")&&content.dataset.musicShuffle===String(st.shuffle)&&content.dataset.musicRepeat===String(st.repeat)&&content.dataset.musicMuted===String(st.muted)){
        if(document.activeElement!==prog)prog.value=String(st.elapsed);
        const elLabel=content.querySelector(".mus-elapsed");
        if(elLabel)elLabel.textContent=fmtTime(st.elapsed);
        return;
      }
      content.dataset.musicIdx=String(st.index);
      content.dataset.musicPlaying=String(st.playing);
      content.dataset.musicFavs=st.favs.join(",");
      content.dataset.musicShuffle=String(st.shuffle);
      content.dataset.musicRepeat=String(st.repeat);
      content.dataset.musicMuted=String(st.muted);

      content.innerHTML=
        '<div class="mus-app">'+
        '<div class="mus-head"><h2>Music</h2><span class="mus-eq '+(st.playing?"on":"")+'" aria-hidden="true"><i></i><i></i><i></i><i></i></span></div>'+
        '<div class="mus-art" style="background:'+t.art+'"><span>♫</span></div>'+
        '<div class="mus-title-row"><div><b>'+t.title+'</b><small>'+t.artist+' · Ambient Synth</small></div><button type="button" class="mus-fav '+(isFav?"on":"")+'" data-mus-fav="'+st.index+'" aria-label="Favorite">'+(isFav?"♥":"♡")+'</button></div>'+
        '<input class="mus-progress" type="range" min="0" max="'+t.duration+'" value="'+st.elapsed+'" aria-label="Track position">'+
        '<div class="mus-times"><span class="mus-elapsed">'+fmtTime(st.elapsed)+'</span><span>'+fmtTime(t.duration)+'</span></div>'+
        '<div class="mus-controls">'+
        '<button type="button" class="mus-ctl '+(st.shuffle?"active":"")+'" data-mus-act="shuffle" aria-label="Shuffle">⤨</button>'+
        '<button type="button" class="mus-ctl" data-mus-act="prev" aria-label="Previous">◀|</button>'+
        '<button type="button" class="mus-play" data-mus-act="toggle" aria-label="Play or pause">'+(st.playing?"Ⅱ":"▶")+'</button>'+
        '<button type="button" class="mus-ctl" data-mus-act="next" aria-label="Next">|▶</button>'+
        '<button type="button" class="mus-ctl '+(st.repeat?"active":"")+'" data-mus-act="repeat" aria-label="Repeat">↻</button>'+
        '</div>'+
        '<div class="mus-vol-row"><button type="button" class="mus-mute" data-mus-act="mute" aria-label="Mute">'+(st.muted||st.volume===0?"🔇":"🔊")+'</button><input class="mus-vol" type="range" min="0" max="100" value="'+(st.muted?0:st.volume)+'" aria-label="Volume"><span>'+(st.muted?0:st.volume)+'%</span></div>'+
        '<h3 class="settings-heading">Up Next</h3>'+
        '<div class="mus-queue">'+st.tracks.map((item,i)=>'<button type="button" class="mus-q-row '+(i===st.index?"current":"")+'" data-mus-track="'+i+'"><span class="mus-q-num">'+(i===st.index&&st.playing?"♫":i+1)+'</span><span class="mus-q-meta"><b>'+item.title+(st.favs.includes(i)?' <em class="mus-q-heart">♥</em>':"")+'</b><small>'+item.artist+'</small></span><small>'+fmtTime(item.duration)+'</small></button>').join("")+'</div>'+
        '<p class="mus-note">Real-time Web Audio ambient synthesis · Keeps playing in the background.</p>'+
        '</div>';

      content.querySelector(".mus-progress").addEventListener("input",e=>seek(e.target.value));
      content.querySelector(".mus-vol").addEventListener("input",e=>setVolume(e.target.value));
      content.querySelector("[data-mus-fav]").addEventListener("click",e=>toggleFav(e.currentTarget.dataset.musFav));
      content.querySelectorAll("[data-mus-act]").forEach(btn=>btn.addEventListener("click",()=>{
        const a=btn.dataset.musAct;
        if(a==="toggle")toggle();
        if(a==="next")nextTrack(playing);
        if(a==="prev")prevTrack();
        if(a==="shuffle")toggleShuffle();
        if(a==="repeat")toggleRepeat();
        if(a==="mute")toggleMute();
      }));
      content.querySelectorAll("[data-mus-track]").forEach(btn=>btn.addEventListener("click",()=>selectTrack(btn.dataset.musTrack)));
    };

    content.dataset.musicIdx="";
    draw(getState());
    const unsub=subscribe(st=>{
      if(currentApp!=="music"||!content.isConnected){subscribers.delete(unsub);return;}
      draw(st);
    });
  }
  function subscribe(fn){subscribers.add(fn);return ()=>subscribers.delete(fn);}

  window.isiplayMusic={play,pause,toggle,next:()=>nextTrack(true),prev:prevTrack,seek,setVolume,toggleMute,toggleShuffle,toggleRepeat,selectTrack,toggleFav,getState,subscribe,fmtTime};
  window.renderMusicApp=renderMusicApp;

  const prevOpen=window.openApp;
  if(typeof prevOpen==="function"){
    window.openApp=function(name){
      prevOpen(name);
      if(name==="music")renderMusicApp();
    };
  }
})();
