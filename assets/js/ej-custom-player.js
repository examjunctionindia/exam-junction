/* EXAM JUNCTION screenshot-inspired custom HTML5 player.
   Provider iframe players retain their provider-native controls. */
(function () {
  "use strict";
  const esc = (s) => String(s || "").replace(/[&<>"]/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  const fmt = (seconds) => {
    if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
    const s = Math.floor(seconds), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
    return h ? h + ":" + String(m).padStart(2,"0") + ":" + String(r).padStart(2,"0") : m + ":" + String(r).padStart(2,"0");
  };
  function mount(video, options) {
    if (!video || video.dataset.ejCustomMounted === "1") return;
    video.dataset.ejCustomMounted = "1";
    options = options || {};
    video.controls = false;
    video.playsInline = true;
    video.style.cssText = "width:100%;height:100%;max-height:none;object-fit:contain;position:absolute;inset:0;background:#000";
    const shell = document.createElement("div");
    shell.className = "ejvp-shell";
    shell.innerHTML = `
      <header class="ejvp-header">
        <button class="ejvp-back" type="button" aria-label="Back">‹</button>
        <span class="ejvp-logo">EJ</span>
        <div class="ejvp-heading"><strong>${esc(options.title || "Video Lecture")}</strong><small>${esc(options.subtitle || "EXAM JUNCTION")}</small></div>
        <span class="ejvp-source">${esc(options.source || "MP4")}</span>
        <button class="ejvp-menu-btn" type="button" aria-label="More options">⋮</button>
      </header>
      <div class="ejvp-stage"><button class="ejvp-center" type="button" aria-label="Play video">▶</button><div class="ejvp-loading" hidden><i></i></div><div class="ejvp-error" hidden>Video load nahi ho pa raha. Retry karein.</div></div>
      <div class="ejvp-controls">
        <div class="ejvp-timeline"><span class="ejvp-current">0:00</span><input class="ejvp-seek" type="range" min="0" max="1000" value="0" aria-label="Seek video"><span class="ejvp-duration">0:00</span></div>
        <div class="ejvp-control-row">
          <button type="button" class="ejvp-control ejvp-play" aria-label="Play">▶</button>
          <button type="button" class="ejvp-control ejvp-back10" aria-label="Back 10 seconds">↶<small>10</small></button>
          <button type="button" class="ejvp-control ejvp-forward10" aria-label="Forward 10 seconds">↷<small>10</small></button>
          <button type="button" class="ejvp-control ejvp-mute" aria-label="Mute">🔊</button>
          <input class="ejvp-volume" type="range" min="0" max="1" step="0.05" value="1" aria-label="Volume">
          <button type="button" class="ejvp-control ejvp-speed">1x</button>
          <button type="button" class="ejvp-control ejvp-settings" aria-label="Settings">⚙</button>
          <button type="button" class="ejvp-control ejvp-fullscreen" aria-label="Fullscreen">⛶</button>
        </div>
      </div>
      <div class="ejvp-popover ejvp-settings-pop" hidden><strong>Player Settings</strong><label>Playback speed<select class="ejvp-speed-select"><option>0.5</option><option>0.75</option><option selected>1</option><option>1.25</option><option>1.5</option><option>2</option></select></label><div class="ejvp-quality"></div></div>
      <div class="ejvp-popover ejvp-menu-pop" hidden><button data-action="reload">↻ Reload Stream</button><button data-action="info">ⓘ Player Information</button><button data-action="copy">🔗 Copy Video Link</button>${options.downloadAllowed ? '<a class="ejvp-download" download href="' + esc(options.downloadUrl) + '">⬇ Download MP4</a>' : ""}</div>
      <div class="ejvp-popover ejvp-info-pop" hidden></div>`;
    const stage = shell.querySelector(".ejvp-stage");
    const oldParent = video.parentNode;
    oldParent.insertBefore(shell, video);
    stage.appendChild(video);
    const $ = (sel) => shell.querySelector(sel);
    const center=$(".ejvp-center"),play=$(".ejvp-play"),seek=$(".ejvp-seek"),current=$(".ejvp-current"),duration=$(".ejvp-duration"),loading=$(".ejvp-loading"),error=$(".ejvp-error"),speedSelect=$(".ejvp-speed-select");
    const closePops=()=>shell.querySelectorAll(".ejvp-popover").forEach(p=>p.hidden=true);
    const togglePlay=()=>{if(video.paused)video.play().catch(()=>{error.hidden=false});else video.pause()};
    center.addEventListener("click",togglePlay);play.addEventListener("click",togglePlay);
    video.addEventListener("play",()=>{play.textContent="Ⅱ";center.hidden=true;error.hidden=true});
    video.addEventListener("pause",()=>{play.textContent="▶";center.hidden=false});
    video.addEventListener("timeupdate",()=>{current.textContent=fmt(video.currentTime);if(video.duration){seek.value=String(Math.round(video.currentTime/video.duration*1000));}});
    video.addEventListener("loadedmetadata",()=>{duration.textContent=fmt(video.duration);error.hidden=true;});
    video.addEventListener("waiting",()=>loading.hidden=false);
    video.addEventListener("canplay",()=>loading.hidden=true);
    video.addEventListener("playing",()=>loading.hidden=true);
    video.addEventListener("error",()=>{loading.hidden=true;error.hidden=false;});
    seek.addEventListener("input",()=>{if(video.duration)video.currentTime=Number(seek.value)/1000*video.duration;});
    $(".ejvp-back10").addEventListener("click",()=>video.currentTime=Math.max(0,video.currentTime-10));
    $(".ejvp-forward10").addEventListener("click",()=>video.currentTime=Math.min(video.duration||Infinity,video.currentTime+10));
    $(".ejvp-volume").addEventListener("input",e=>{video.volume=Number(e.target.value);video.muted=video.volume===0;$(".ejvp-mute").textContent=video.muted?"🔇":"🔊";});
    $(".ejvp-mute").addEventListener("click",()=>{video.muted=!video.muted;$(".ejvp-mute").textContent=video.muted?"🔇":"🔊";});
    const applySpeed=()=>{video.playbackRate=Number(speedSelect.value);$(".ejvp-speed").textContent=video.playbackRate+"x";};
    speedSelect.addEventListener("change",applySpeed);
    $(".ejvp-speed").addEventListener("click",()=>{speedSelect.value=String(video.playbackRate===2?0.5:video.playbackRate+0.25);if(!Array.from(speedSelect.options).some(o=>o.value===speedSelect.value))speedSelect.value="1";applySpeed();});
    $(".ejvp-settings").addEventListener("click",()=>{closePops();$(".ejvp-settings-pop").hidden=false;});
    $(".ejvp-menu-btn").addEventListener("click",()=>{closePops();$(".ejvp-menu-pop").hidden=false;});
    $(".ejvp-fullscreen").addEventListener("click",async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await shell.requestFullscreen();}catch(_){}});
    $(".ejvp-back").addEventListener("click",async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();}catch(_){}video.pause();const wrap=shell.closest(".media-fullscreen");if(wrap)wrap.classList.add("hidden");});
    shell.querySelector(".ejvp-menu-pop").addEventListener("click",async e=>{
      const b=e.target.closest("[data-action]");if(!b)return;const action=b.dataset.action;
      if(action==="reload"){closePops();error.hidden=true;video.load();video.play().catch(()=>{});}
      if(action==="copy"){try{await navigator.clipboard.writeText(video.currentSrc||video.src||location.href);b.textContent="✓ Link Copied";}catch(_){b.textContent="Copy not available";}}
      if(action==="info"){closePops();const info=$(".ejvp-info-pop");info.innerHTML="<strong>Player Information</strong><p>Source: "+esc(options.source||"MP4")+"</p><p>Resolution: "+(video.videoWidth||"—")+" × "+(video.videoHeight||"—")+"</p><p>Duration: "+fmt(video.duration)+"</p><p>Browser: HTML5 Video</p>";info.hidden=false;}
    });
    const quality=$(".ejvp-quality");
    const hls=options.getHls&&options.getHls();
    if(hls&&hls.levels&&hls.levels.length>1){const label=document.createElement("label");label.textContent="Video quality";const select=document.createElement("select");select.innerHTML='<option value="-1">Auto</option>'+hls.levels.map((l,i)=>'<option value="'+i+'">'+(l.height?l.height+"p":"Level "+(i+1))+'</option>').join("");select.addEventListener("change",()=>{hls.currentLevel=Number(select.value);});label.append(select);quality.append(label);}
    video.addEventListener("click",togglePlay);
    document.addEventListener("keydown",e=>{if(!shell.isConnected||e.target.matches("input,select,textarea"))return;if(e.code==="Space"){e.preventDefault();togglePlay();}else if(e.code==="ArrowLeft")video.currentTime=Math.max(0,video.currentTime-10);else if(e.code==="ArrowRight")video.currentTime=Math.min(video.duration||Infinity,video.currentTime+10);});
    video.addEventListener("dblclick",()=>$(".ejvp-fullscreen").click());
    return shell;
  }
  window.EJCustomPlayer={mount};
})();