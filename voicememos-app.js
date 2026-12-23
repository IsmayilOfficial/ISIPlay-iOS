/* Modular Voice Memos upgrade: real microphone recording with synthesized WAV demo-tone fallback and playback speed control. */
(()=>{
  "use strict";

  /* Generate a gentle real playable WAV Blob when microphone permission is unavailable or declined */
  function createDemoToneWav(durationSec){
    const sampleRate=16000;
    const secs=Math.max(1,Math.min(30,Number(durationSec)||3));
    const numSamples=Math.floor(sampleRate*secs);
    const buffer=new ArrayBuffer(44+numSamples*2);
    const view=new DataView(buffer);

    const writeStr=(offset,str)=>{for(let i=0;i<str.length;i++)view.setUint8(offset+i,str.charCodeAt(i));};
    writeStr(0,"RIFF");
    view.setUint32(4,36+numSamples*2,true);
    writeStr(8,"WAVE");
    writeStr(12,"fmt ");
    view.setUint32(16,16,true);
    view.setUint16(20,1,true);
    view.setUint16(22,1,true);
    view.setUint32(24,sampleRate,true);
    view.setUint32(28,sampleRate*2,true);
    view.setUint16(32,2,true);
    view.setUint16(34,16,true);
    writeStr(36,"data");
    view.setUint32(40,numSamples*2,true);

    // Warm mellow Cmaj7 -> Am7 -> Fmaj7 -> G6 motif
    const chords=[
      [261.63,329.63,392.00,493.88],
      [220.00,261.63,329.63,392.00],
      [174.61,220.00,261.63,329.63],
      [196.00,246.94,293.66,329.63]
    ];

    for(let i=0;i<numSamples;i++){
      const t=i/sampleRate;
      const chordIdx=Math.floor(t/1.25)%chords.length;
      const chord=chords[chordIdx];
      const localT=t%1.25;
      const env=Math.min(1,localT/0.08)*Math.exp(-localT*1.15);
      const fadeOut=t>secs-0.25?Math.max(0,(secs-t)/0.25):1;
      const fadeIn=t<0.06?t/0.06:1;
      let sample=0;
      for(let k=0;k<chord.length;k++){
        sample+=Math.sin(2*Math.PI*chord[k]*t)*(0.24/(k*0.25+1));
      }
      // Subtle soft pulse simulating speech cadence on demo waveform
      const cadence=0.65+0.35*Math.sin(2*Math.PI*1.8*t);
      const val=Math.max(-1,Math.min(1,sample*env*fadeIn*fadeOut*cadence*0.65));
      view.setInt16(44+i*2,Math.round(val*32767),true);
    }

    return new Blob([buffer],{type:"audio/wav"});
  }

  function esc(v){return typeof escapeHTML==="function"?escapeHTML(v):String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}

  const SPEED_OPTIONS=[1,1.5,2];

  window.initVoiceMemos=function(){
    if(typeof stopActiveVoiceMemo==="function")stopActiveVoiceMemo();
    const root=document.getElementById("appContent");
    if(!root)return;
    const recBtn=root.querySelector("#memoRecordBtn");
    const stopBtn=root.querySelector("#memoStopBtn");
    const timerEl=root.querySelector("#memoTimer");
    const statusEl=root.querySelector("#memoStatusLabel");
    const dotEl=root.querySelector("#memoRecDot");
    const canvas=root.querySelector("#memoWaveform");
    const listEl=root.querySelector("#memoList");
    const noteEl=root.querySelector("#memoSourceNote");
    if(!recBtn||!stopBtn||!canvas||!listEl)return;

    const ctx=canvas.getContext("2d");
    let playingId=null,playingUrl=null,editingId=null,confirmDeleteId=null;
    let playbackRate=Number(storage.get("memo-speed","1"))||1;
    if(!SPEED_OPTIONS.includes(playbackRate))playbackRate=1;

    // Add compact speed toggle pill inside recorder controls
    const controls=root.querySelector(".memo-controls");
    if(controls&&!controls.querySelector("#memoSpeedBtn")){
      const spd=document.createElement("button");
      spd.type="button";
      spd.id="memoSpeedBtn";
      spd.className="memo-speed-btn";
      spd.textContent=playbackRate+"×";
      spd.setAttribute("aria-label","Playback speed");
      spd.addEventListener("click",()=>{
        const nextIdx=(SPEED_OPTIONS.indexOf(playbackRate)+1)%SPEED_OPTIONS.length;
        playbackRate=SPEED_OPTIONS[nextIdx];
        storage.set("memo-speed",String(playbackRate));
        spd.textContent=playbackRate+"×";
        if(typeof activeMemoAudio!=="undefined"&&activeMemoAudio){
          try{activeMemoAudio.playbackRate=playbackRate;}catch{}
        }
      });
      controls.appendChild(spd);
    }

    const getMemos=()=>typeof readSavedList==="function"?readSavedList("voice-memos"):[];
    const saveMemos=memos=>storage.set("voice-memos",JSON.stringify(memos));
    const fmt=sec=>typeof formatMemoTime==="function"?formatMemoTime(sec):("00:"+String(Math.floor(sec)).padStart(2,"0"));

    function drawIdleWave(){
      const W=canvas.width,H=canvas.height;
      ctx.clearRect(0,0,W,H);
      ctx.fillStyle="rgba(255,59,48,0.28)";
      for(let i=0;i<36;i++){
        const h=4+Math.abs(Math.sin(i*0.55))*9;
        ctx.fillRect(i*7+4,(H-h)/2,4,h);
      }
    }

    function drawLiveWave(analyser,dataArr,elapsed){
      const W=canvas.width,H=canvas.height;
      ctx.clearRect(0,0,W,H);
      ctx.fillStyle="#ff3b30";
      const bars=36;
      for(let i=0;i<bars;i++){
        let amp=0.18;
        if(analyser&&dataArr){
          const idx=Math.floor((i/bars)*dataArr.length);
          amp=Math.max(0.08,dataArr[idx]/255);
        }else{
          amp=0.16+0.68*Math.abs(Math.sin(elapsed*6.2+i*0.55)*Math.cos(elapsed*2.3+i*0.21));
        }
        const h=Math.max(4,amp*(H-8));
        ctx.fillRect(i*7+4,(H-h)/2,4,h);
      }
    }
    drawIdleWave();

    function stopPlayback(){
      if(typeof activeMemoAudio!=="undefined"&&activeMemoAudio){
        try{activeMemoAudio.pause();}catch{}
        activeMemoAudio=null;
      }
      if(playingUrl){try{URL.revokeObjectURL(playingUrl);}catch{}playingUrl=null;}
      playingId=null;
    }

    function renderMemos(){
      const memos=getMemos();
      if(!memos.length){
        listEl.innerHTML='<p class="empty-state">No voice memos yet. Tap Record to capture live audio or a playable demo clip.</p>';
        return;
      }
      listEl.innerHTML=memos.map((m,i)=>{
        const id=m.id||("legacy-"+i);
        const isPlaying=playingId===id;
        const isEditing=editingId===id;
        const isConfirming=confirmDeleteId===id;
        const sourceTag=m.source==="demo"?"Demo Tone":m.hasAudio?"Microphone":"Demo Tone";
        const titleHTML=isEditing
          ?'<form class="memo-rename-form" data-rename-form="'+esc(id)+'"><input name="title" maxlength="40" value="'+esc(m.title)+'" required><button type="submit">Save</button></form>'
          :'<b>'+esc(m.title)+'</b>';
        return '<div class="memo-row" data-memo-id="'+esc(id)+'">'+
          '<button type="button" class="memo-play-btn '+(isPlaying?"playing":"")+'" data-play-memo="'+esc(id)+'" aria-label="'+(isPlaying?"Pause":"Play")+' '+esc(m.title)+'">'+(isPlaying?"Ⅱ":"▶")+'</button>'+
          '<div class="memo-meta">'+titleHTML+
            '<small>'+fmt(m.duration)+' · '+new Date(m.time).toLocaleDateString()+' · '+sourceTag+'</small>'+
            (isPlaying?'<div class="memo-progress"><i style="width:0%" data-memo-prog="'+esc(id)+'"></i></div>':'')+
          '</div>'+
          '<div class="memo-row-actions">'+
            '<button type="button" data-edit-memo="'+esc(id)+'" aria-label="Rename memo">✎</button>'+
            '<button type="button" class="memo-del '+(isConfirming?"confirming":"")+'" data-del-memo="'+esc(id)+'" aria-label="'+(isConfirming?"Confirm delete":"Delete memo")+'">'+(isConfirming?"Del?":"×")+'</button>'+
          '</div>'+
        '</div>';
      }).join("");

      listEl.querySelectorAll("[data-play-memo]").forEach(btn=>btn.onclick=async()=>{
        const id=btn.dataset.playMemo;
        const memo=getMemos().find((m,i)=>(m.id||("legacy-"+i))===id);
        if(!memo)return;
        if(playingId===id){stopPlayback();renderMemos();return;}
        stopPlayback();

        let blob=null;
        if(typeof memoDB!=="undefined"&&memo.hasAudio){
          blob=await memoDB.get(id);
        }
        // Synthesize a playable demo tone seamlessly if a clip is demo-only or missing its blob
        if(!blob){
          blob=createDemoToneWav(memo.duration||3);
        }
        playingUrl=URL.createObjectURL(blob);
        const audio=new Audio(playingUrl);
        try{audio.playbackRate=playbackRate;}catch{}
        activeMemoAudio=audio;
        playingId=id;
        renderMemos();
        audio.ontimeupdate=()=>{
          const bar=listEl.querySelector('[data-memo-prog="'+CSS.escape(id)+'"]');
          if(bar&&audio.duration)bar.style.width=Math.min(100,(audio.currentTime/audio.duration)*100)+"%";
        };
        audio.onended=()=>{stopPlayback();if(currentApp==="voicememos")renderMemos();};
        audio.play().catch(()=>{stopPlayback();renderMemos();if(typeof simulatorToast==="function")simulatorToast("Tap again to allow audio playback");});
      });

      listEl.querySelectorAll("[data-edit-memo]").forEach(btn=>btn.onclick=()=>{
        editingId=editingId===btn.dataset.editMemo?null:btn.dataset.editMemo;
        confirmDeleteId=null;
        renderMemos();
        const input=listEl.querySelector(".memo-rename-form input");
        if(input){input.focus();input.select();}
      });

      listEl.querySelectorAll("[data-rename-form]").forEach(form=>form.onsubmit=e=>{
        e.preventDefault();
        const id=form.dataset.renameForm,name=form.elements.title.value.trim();
        if(!name)return;
        const memos=getMemos(),idx=memos.findIndex((m,i)=>(m.id||("legacy-"+i))===id);
        if(idx>=0){memos[idx].title=name;saveMemos(memos);}
        editingId=null;
        renderMemos();
        if(typeof simulatorToast==="function")simulatorToast("Memo renamed");
      });

      listEl.querySelectorAll("[data-del-memo]").forEach(btn=>btn.onclick=async()=>{
        const id=btn.dataset.delMemo;
        if(confirmDeleteId!==id){
          confirmDeleteId=id;
          renderMemos();
          return;
        }
        confirmDeleteId=null;
        if(playingId===id)stopPlayback();
        const memos=getMemos().filter((m,i)=>(m.id||("legacy-"+i))!==id);
        saveMemos(memos);
        if(typeof memoDB!=="undefined")await memoDB.del(id);
        renderMemos();
        if(typeof simulatorToast==="function")simulatorToast("Memo deleted");
      });
    }

    recBtn.onclick=async()=>{
      if(typeof activeMemoSession!=="undefined"&&activeMemoSession)return;
      stopPlayback();
      const s={cancelled:false,stream:null,audioCtx:null,analyser:null,recorder:null,chunks:[],timer:null,raf:0,startedAt:Date.now(),hasAudio:false,source:"demo"};
      activeMemoSession=s;
      recBtn.disabled=true;
      statusEl.textContent="Starting…";
      try{
        if(navigator.mediaDevices?.getUserMedia&&typeof MediaRecorder!=="undefined"){
          const stream=await navigator.mediaDevices.getUserMedia({audio:true});
          if(s.cancelled){stream.getTracks().forEach(t=>t.stop());return;}
          s.stream=stream;s.hasAudio=true;s.source="mic";
          const AudioCtx=window.AudioContext||window.webkitAudioContext;
          if(AudioCtx){
            s.audioCtx=new AudioCtx();
            const src=s.audioCtx.createMediaStreamSource(stream);
            s.analyser=s.audioCtx.createAnalyser();
            s.analyser.fftSize=128;
            src.connect(s.analyser);
          }
          const recorder=new MediaRecorder(stream);
          s.recorder=recorder;
          recorder.ondataavailable=ev=>{if(ev.data&&ev.data.size>0)s.chunks.push(ev.data);};
          recorder.start();
          noteEl.textContent="Recording live microphone audio · Saved in browser storage.";
        }else{
          noteEl.textContent="Microphone unavailable · Recording playable demo tone fallback.";
        }
      }catch{
        s.hasAudio=false;
        s.source="demo";
        noteEl.textContent="Mic permission declined · Recording playable demo tone fallback.";
      }
      if(s.cancelled)return;
      recBtn.disabled=false;
      recBtn.classList.add("hidden");
      stopBtn.classList.remove("hidden");
      dotEl.classList.add("active");
      statusEl.textContent=s.source==="mic"?"Recording audio…":"Recording (demo tone)…";
      s.startedAt=Date.now();

      const pushRecordingIsland=elapsedSec=>{
        window.isiplayIsland?.set("recording",{
          title:"Voice Memos",
          subtitle:s.source==="mic"?"Recording audio":"Demo tone recording",
          compactText:fmt(elapsedSec),
          app:"voicememos",
          actions:[{id:"stop",label:"Stop",danger:true}],
          onAction:act=>{if(act==="stop"){if(stopBtn.isConnected)stopBtn.click();else if(typeof stopActiveVoiceMemo==="function")stopActiveVoiceMemo();}}
        });
      };
      pushRecordingIsland(0);

      const dataArr=s.analyser?new Uint8Array(s.analyser.frequencyBinCount):null;
      s.timer=setInterval(()=>{
        const elapsed=(Date.now()-s.startedAt)/1000;
        if(timerEl.isConnected)timerEl.textContent=fmt(elapsed);
        pushRecordingIsland(elapsed);
      },250);

      const loop=()=>{
        if(!activeMemoSession||activeMemoSession!==s||currentApp!=="voicememos")return;
        if(s.analyser&&dataArr)s.analyser.getByteFrequencyData(dataArr);
        drawLiveWave(s.analyser,dataArr,(Date.now()-s.startedAt)/1000);
        s.raf=requestAnimationFrame(loop);
      };
      s.raf=requestAnimationFrame(loop);
    };

    stopBtn.onclick=async()=>{
      const s=activeMemoSession;
      if(!s)return;
      const duration=Math.max(1,Math.round((Date.now()-s.startedAt)/1000));
      const id="memo-"+Date.now().toString(36);
      const saveRecord=async(hasBlob,source)=>{
        const memos=getMemos();
        memos.unshift({id,title:"Recording "+(memos.length+1),duration,time:Date.now(),hasAudio:hasBlob,source});
        saveMemos(memos);
        if(currentApp==="voicememos"){
          stopBtn.classList.add("hidden");
          recBtn.classList.remove("hidden");
          dotEl.classList.remove("active");
          statusEl.textContent="Ready to record";
          timerEl.textContent="00:00";
          drawIdleWave();
          renderMemos();
        }
        if(typeof simulatorToast==="function"){
          simulatorToast(source==="mic"?"Audio memo saved":"Playable demo memo saved");
        }
      };

      clearInterval(s.timer);
      cancelAnimationFrame(s.raf);
      window.isiplayIsland?.clear("recording");

      if(s.recorder&&s.recorder.state!=="inactive"){
        s.recorder.onstop=async()=>{
          const blob=new Blob(s.chunks,{type:s.recorder.mimeType||"audio/webm"});
          let stored=false,source="mic";
          if(blob.size>0&&typeof memoDB!=="undefined"){
            stored=await memoDB.put(id,blob);
          }else{
            const demoBlob=createDemoToneWav(duration);
            stored=typeof memoDB!=="undefined"?await memoDB.put(id,demoBlob):false;
            source="demo";
          }
          try{s.stream?.getTracks().forEach(t=>t.stop());}catch{}
          try{s.audioCtx?.close();}catch{}
          activeMemoSession=null;
          await saveRecord(stored,source);
        };
        try{s.recorder.stop();}catch{
          activeMemoSession=null;
          const demoBlob=createDemoToneWav(duration);
          const stored=typeof memoDB!=="undefined"?await memoDB.put(id,demoBlob):false;
          await saveRecord(stored,"demo");
        }
      }else{
        try{s.stream?.getTracks().forEach(t=>t.stop());}catch{}
        try{s.audioCtx?.close();}catch{}
        activeMemoSession=null;
        const demoBlob=createDemoToneWav(duration);
        const stored=typeof memoDB!=="undefined"?await memoDB.put(id,demoBlob):false;
        await saveRecord(stored,"demo");
      }
    };

    renderMemos();
  };
})();
