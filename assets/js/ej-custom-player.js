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
  async function closePlayerOverlay(shell, pausePlayback) {
    try { if (typeof pausePlayback === "function") pausePlayback(); } catch (_) {}
    const wrap = shell && shell.closest(".media-fullscreen");
    try { if (document.fullscreenElement) await document.exitFullscreen(); } catch (_) {}
    if (wrap) {
      wrap.classList.add("hidden");
      wrap.classList.remove("ej-player-overlay");
      return;
    }
    // Fallback for a player opened outside the lecture overlay.
    if (history.length > 1) history.back();
  }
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
    $(".ejvp-back").addEventListener("click",()=>closePlayerOverlay(shell,()=>video.pause()));
    shell.querySelector(".ejvp-menu-pop").addEventListener("click",async e=>{
      const b=e.target.closest("[data-action]");if(!b)return;const action=b.dataset.action;
      if(action==="reload"){closePops();error.hidden=true;if(video.__ejNativeFallbackFrame){video.__ejNativeFallbackFrame.src=video.__ejNativeFallbackFrame.src;return;}video.load();video.play().catch(()=>{});}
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

  function loadYouTubeAPI(){
    if(window.YT&&window.YT.Player)return Promise.resolve(window.YT);
    if(window.__ejYTApiPromise)return window.__ejYTApiPromise;
    window.__ejYTApiPromise=new Promise((resolve,reject)=>{
      const previous=window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady=()=>{try{if(typeof previous==="function")previous();}catch(_){}resolve(window.YT);};
      const script=document.createElement("script");script.src="https://www.youtube.com/iframe_api";script.async=true;
      script.onerror=()=>reject(new Error("YouTube API load failed"));document.head.append(script);
      setTimeout(()=>{if(window.YT&&window.YT.Player)resolve(window.YT);},10000);
    });
    return window.__ejYTApiPromise;
  }
  function mountYouTube(iframe,options){
    if(!iframe||iframe.dataset.ejYtMounted==="1")return iframe.__ejYTController||null;
    iframe.dataset.ejYtMounted="1";options=options||{};
    const shell=document.createElement("div");shell.className="ejyt-shell";
    shell.innerHTML=`
      <header class="ejyt-header"><button class="ejyt-back" type="button" aria-label="Back">‹</button><span class="ejyt-logo">EJ</span><div class="ejyt-heading"><strong>${esc(options.title||"Video Lecture")}</strong><small>${esc(options.subtitle||"EXAM JUNCTION")} <b>YT</b></small></div><button class="ejyt-menu-btn" type="button" aria-label="More options">⋮</button></header>
      <div class="ejyt-stage"><div class="ejyt-video-slot"></div><div class="ejyt-loading" hidden></div></div>
      <div class="ejyt-controls"><div class="ejyt-time-row"><span class="ejyt-current">00:00</span><button class="ejyt-rate-chip" type="button">1x</button><span class="ejyt-duration">00:00</span></div><input class="ejyt-seek" type="range" min="0" max="1000" value="0" aria-label="Seek video"><div class="ejyt-control-row"><button class="ejyt-control ejyt-play" aria-label="Play" type="button">▶</button><button class="ejyt-control ejyt-back10" type="button" aria-label="Back 10 seconds">↶<small>10</small></button><button class="ejyt-control ejyt-forward10" type="button" aria-label="Forward 10 seconds">↷<small>10</small></button><button class="ejyt-control ejyt-mute" type="button" aria-label="Mute">◖))</button><button class="ejyt-control ejyt-quality-btn" type="button" aria-label="Video quality" title="Video quality">HD</button><button class="ejyt-control ejyt-settings" type="button" aria-label="Settings">⚙</button><button class="ejyt-control ejyt-full" type="button" aria-label="Fullscreen">⛶</button></div></div>
      <div class="ejyt-pop ejyt-menu" hidden><button data-yt-action="reload">↻ Reload Stream</button></div>
      <div class="ejyt-pop ejyt-settings-pop ejyt-speed-pop" hidden><strong>PLAYBACK SPEED</strong><div class="ejyt-speed-options"><button type="button" data-speed="0.5">0.5×</button><button type="button" data-speed="0.75">0.75×</button><button type="button" data-speed="1">1×</button><button type="button" data-speed="1.25">1.25×</button><button type="button" data-speed="1.5">1.5×</button><button type="button" data-speed="1.75">1.75×</button><button type="button" data-speed="2">2×</button></div></div><div class="ejyt-pop ejyt-quality-pop" hidden><strong>Video Quality</strong><div class="ejyt-quality-options"></div></div>`;
    const parent=iframe.parentNode;parent.insertBefore(shell,iframe);shell.querySelector(".ejyt-video-slot").append(iframe);
    // YouTube renders paused/end-screen cards inside its cross-origin iframe.
    // Keep a clean, full 16:9 thumbnail cover above the iframe whenever paused,
    // so those provider overlays never leak through fullscreen/back transitions.
    const poster=document.createElement("img");poster.className="ejyt-video-poster";poster.alt="Video preview";poster.draggable=false;
    poster.src="https://i.ytimg.com/vi/"+encodeURIComponent(options.videoId)+"/hqdefault.jpg";
    poster.onerror=()=>{if(!poster.dataset.fallback){poster.dataset.fallback="1";poster.src="https://i.ytimg.com/vi/"+encodeURIComponent(options.videoId)+"/mqdefault.jpg";}};
    shell.querySelector(".ejyt-video-slot").append(poster);
    // A YouTube Shorts/9:16 iframe is letterboxed inside a 16:9 viewport.
    // Anchor a small black cover to the actual iframe viewport (not the bottom
    // of the tall fullscreen stage), so the provider's bottom Hide chip stays
    // covered after Back/fullscreen/zoom transitions.
    const hideMask=document.createElement("div");hideMask.className="ejyt-hide-mask";hideMask.setAttribute("aria-hidden","true");
    shell.querySelector(".ejyt-stage").append(hideMask);
    // The Hide-chip cover is only needed after Zoom/fullscreen. Keep it fully
    // disabled in the normal Watch player so it never covers the centered
    // 9:16 picture during regular playback.
    const isZoomed=()=>{
      const fs=document.fullscreenElement;
      const nativeZoom=!!(fs&&(fs===shell||shell.contains(fs)));
      const watchZoom=!!shell.closest(".media-fullscreen.ej-player-overlay:not(.hidden)");
      return nativeZoom||watchZoom;
    };
    const updateHideMask=()=>{
      const zoomed=isZoomed();
      hideMask.style.display=zoomed?"block":"none";
      if(!zoomed)return;
      const stageRect=shell.querySelector(".ejyt-stage").getBoundingClientRect();
      const frameRect=iframe.getBoundingClientRect();
      if(!stageRect.width||!stageRect.height||!frameRect.width||!frameRect.height)return;
      // Keep the cover limited to the small Hide-chip area at the lower
      // center of the portrait picture. Do not black out a full-width strip,
      // which visibly cuts the 9:16 video image.
      const portraitWidth=frameRect.height*9/16;
      const maskWidth=Math.min(76,portraitWidth);
      const maskHeight=30;
      hideMask.style.left=(frameRect.left-stageRect.left+(frameRect.width-maskWidth)/2)+"px";
      hideMask.style.width=maskWidth+"px";
      hideMask.style.height=maskHeight+"px";
      hideMask.style.top=(frameRect.bottom-stageRect.top-maskHeight-3)+"px";
    };
    requestAnimationFrame(updateHideMask);
    window.addEventListener("resize",updateHideMask);
    document.addEventListener("fullscreenchange",()=>requestAnimationFrame(updateHideMask));
    const tapLayer=document.createElement("div");tapLayer.className="ejyt-tap-layer";tapLayer.setAttribute("aria-label","Video seek area");tapLayer.setAttribute("role","presentation");const tapFeedback=document.createElement("span");tapFeedback.className="ejyt-tap-feedback";tapLayer.append(tapFeedback);shell.querySelector(".ejyt-stage").append(tapLayer);const customPlay=document.createElement("button");customPlay.className="ejyt-custom-play";customPlay.type="button";customPlay.setAttribute("aria-label","Play video");customPlay.innerHTML="<span aria-hidden=\"true\">▶</span>";shell.querySelector(".ejyt-stage").append(customPlay);
    iframe.classList.add("ejyt-iframe");iframe.setAttribute("title",options.title||"YouTube video");
    iframe.src="https://www.youtube-nocookie.com/embed/"+encodeURIComponent(options.videoId)+"?controls=0&playsinline=1&rel=0&modestbranding=1&enablejsapi=1&origin="+encodeURIComponent(location.origin);
    const $=s=>shell.querySelector(s),play=$(".ejyt-play"),seek=$(".ejyt-seek"),current=$(".ejyt-current"),duration=$(".ejyt-duration"),loading=$(".ejyt-loading"),rate=$(".ejyt-rate");
    let yt=null,ready=false,playing=false,muted=false,timer=null;
    const format=t=>{t=Math.max(0,Math.floor(Number(t)||0));const h=Math.floor(t/3600),m=Math.floor(t%3600/60),s=t%60;return h?String(h)+":"+String(m).padStart(2,"0")+":"+String(s).padStart(2,"0"):String(m).padStart(2,"0")+":"+String(s).padStart(2,"0")};
    const popClose=()=>shell.querySelectorAll(".ejyt-pop").forEach(p=>p.hidden=true);
    const setPlaying=value=>{playing=value;play.textContent=value?"Ⅱ":"▶";customPlay.hidden=value;poster.hidden=value;loading.hidden=true;};
    const refresh=()=>{if(!yt||!ready)return;try{const t=yt.getCurrentTime()||0,d=yt.getDuration()||0;current.textContent=format(t);duration.textContent=format(d);if(d>0)seek.value=String(Math.round(t/d*1000));const state=yt.getPlayerState();if(state===1)setPlaying(true);else if(state===2||state===0)setPlaying(false);}catch(_){}};
    const doPlay=()=>{if(!yt||!ready){loading.hidden=false;return;}loading.hidden=false;customPlay.hidden=true;try{if(playing)yt.pauseVideo();else yt.playVideo();}catch(_){loading.hidden=true;customPlay.hidden=!playing;}};
    // Capture all video-area taps before they reach the cross-origin iframe.
    let tapStart=null,tapFeedbackTimer=null;
    tapLayer.addEventListener("pointerdown",e=>{e.preventDefault();tapStart={x:e.clientX,y:e.clientY,time:Date.now()};try{tapLayer.setPointerCapture(e.pointerId);}catch(_){}});
    tapLayer.addEventListener("pointerup",e=>{e.preventDefault();if(!tapStart)return;const start=tapStart;tapStart=null;if(Date.now()-start.time>450||Math.abs(e.clientX-start.x)>24||Math.abs(e.clientY-start.y)>24)return;if(!yt||!ready)return;const rect=tapLayer.getBoundingClientRect(),x=(e.clientX-rect.left)/rect.width;if(x>=0.35&&x<=0.65){doPlay();return;}const isBack=x<0.35;if(!yt||!ready)return;const now=yt.getCurrentTime()||0,end=yt.getDuration()||Infinity,target=isBack?Math.max(0,now-10):Math.min(end,now+10);try{yt.seekTo(target,true);tapFeedback.style.left=isBack?"25%":"75%";tapFeedback.textContent=isBack?"−10 sec":"+10 sec";tapFeedback.classList.remove("show");void tapFeedback.offsetWidth;tapFeedback.classList.add("show");clearTimeout(tapFeedbackTimer);tapFeedbackTimer=setTimeout(()=>tapFeedback.classList.remove("show"),650);}catch(_){}});
    tapLayer.addEventListener("pointercancel",()=>{tapStart=null;});tapLayer.addEventListener("contextmenu",e=>e.preventDefault());
    play.addEventListener("click",doPlay);customPlay.addEventListener("click",e=>{e.preventDefault();e.stopPropagation();doPlay();});
    seek.addEventListener("input",()=>{if(yt&&ready){const d=yt.getDuration()||0;if(d)yt.seekTo(Number(seek.value)/1000*d,true);}});
    $(".ejyt-back10").addEventListener("click",()=>{if(yt&&ready)yt.seekTo(Math.max(0,(yt.getCurrentTime()||0)-10),true);});
    $(".ejyt-forward10").addEventListener("click",()=>{if(yt&&ready)yt.seekTo(Math.min(yt.getDuration()||Infinity,(yt.getCurrentTime()||0)+10),true);});
    $(".ejyt-mute").addEventListener("click",()=>{if(!yt||!ready)return;muted=!muted;if(muted)yt.mute();else yt.unMute();$(".ejyt-mute").textContent=muted?"◖×":"◖))";});
    const speedOptions=shell.querySelectorAll("[data-speed]");
    const applyRate=value=>{if(!yt||!ready)return;const speed=Number(value);yt.setPlaybackRate(speed);$(".ejyt-rate-chip").textContent=speed+"×";speedOptions.forEach(btn=>{const active=Number(btn.dataset.speed)===speed;btn.classList.toggle("is-selected",active);btn.setAttribute("aria-checked",active?"true":"false");});};
    speedOptions.forEach(btn=>btn.addEventListener("click",()=>applyRate(btn.dataset.speed)));
    const openSpeed=()=>{popClose();$(".ejyt-settings-pop").hidden=false;const currentRate=yt&&ready?yt.getPlaybackRate():1;$(".ejyt-rate-chip").textContent=currentRate+"×";speedOptions.forEach(btn=>btn.classList.toggle("is-selected",Number(btn.dataset.speed)===Number(currentRate)));};
    $(".ejyt-rate-chip").addEventListener("click",openSpeed);
    $(".ejyt-settings").addEventListener("click",openSpeed);
    const qualityBtn=$(".ejyt-quality-btn"),qualityPop=$(".ejyt-quality-pop"),qualityOptions=$(".ejyt-quality-options");
    const qualityLabel=q=>({highres:"4320p",hd2160:"2160p",hd1440:"1440p",hd1080:"1080p",hd720:"720p",large:"480p",medium:"360p",small:"240p",tiny:"144p",auto:"Auto"}[q]||q);
    const renderQualityOptions=()=>{qualityOptions.innerHTML="";if(!yt||!ready){qualityOptions.innerHTML="<small>Quality unavailable</small>";return;}const levels=yt.getAvailableQualityLevels()||[];const choices=["default",...levels.filter(q=>q!=="auto"&&q!=="unknown")];choices.forEach(q=>{const btn=document.createElement("button");btn.type="button";btn.textContent=q==="default"?"Auto":qualityLabel(q);btn.addEventListener("click",()=>{try{yt.setPlaybackQuality(q==="default"?"default":q);qualityBtn.textContent=q==="default"?"HD":qualityLabel(q);popClose();}catch(_){}});qualityOptions.append(btn);});};
    qualityBtn.addEventListener("click",()=>{popClose();renderQualityOptions();qualityPop.hidden=false;});
    $(".ejyt-menu-btn").addEventListener("click",()=>{popClose();$(".ejyt-menu").hidden=false;});
    shell.querySelector(".ejyt-menu").addEventListener("click",e=>{const b=e.target.closest("[data-yt-action]");if(!b)return;if(b.dataset.ytAction==="reload"&&yt&&ready){popClose();loading.hidden=false;yt.seekTo(0,true);yt.playVideo();}});
    $(".ejyt-full").addEventListener("click",async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await shell.requestFullscreen();}catch(_){shell.scrollIntoView({behavior:"smooth",block:"center"});}});
    $(".ejyt-back").addEventListener("click",()=>closePlayerOverlay(shell,()=>{if(yt&&ready)yt.pauseVideo();}));
    const controller={play:()=>yt&&yt.playVideo(),pause:()=>yt&&yt.pauseVideo(),reload:()=>yt&&yt.seekTo(0,true),getPlayer:()=>yt};
    iframe.__ejYTController=controller;
    loadYouTubeAPI().then(YT=>{yt=new YT.Player(iframe,{videoId:options.videoId,playerVars:{controls:0,playsinline:1,rel:0,modestbranding:1,showinfo:0,disablekb:1,iv_load_policy:3,origin:location.origin},events:{onReady:()=>{ready=true;loading.hidden=true;duration.textContent=format(yt.getDuration());try{const data=yt.getVideoData()||{};const infoTitle=$(".ejyt-info-title"),infoChannel=$(".ejyt-info-channel");if(data.title)infoTitle.textContent=data.title;if(data.author)infoChannel.textContent=data.author;}catch(_){}},onStateChange:e=>{if(e.data===YT.PlayerState.PLAYING)setPlaying(true);else if(e.data===YT.PlayerState.PAUSED||e.data===YT.PlayerState.ENDED)setPlaying(false);},onError:()=>{loading.hidden=true;}}});}).catch(()=>{loading.hidden=true;});
    timer=setInterval(refresh,500);
    return controller;
  }


  function mountEmbed(iframe,options){
    if(!iframe||iframe.dataset.ejEmbedMounted==="1")return;
    iframe.dataset.ejEmbedMounted="1";options=options||{};
    // Direct MP4/HLS sources can be controlled by our HTML5 player. Do not
    // wrap a browser-native MP4 page in an iframe with the misleading
    // "controls provided by source" message.
    const mediaUrl=options.videoUrl||iframe.src||"";
    let mediaPath="";
    try{mediaPath=new URL(mediaUrl,location.href).pathname.toLowerCase()}catch(_){}
    if(/\.mp4$/.test(mediaPath)&&options.nativeSource!==true){
      const video=document.createElement("video");video.className="viewer";video.preload="metadata";video.playsInline=true;video.setAttribute("playsinline","");video.referrerPolicy="strict-origin-when-cross-origin";video.src=mediaUrl;video.style.cssText="width:100%;height:100%;max-height:none;object-fit:contain;position:absolute;inset:0;background:#000";
      iframe.replaceWith(video);
      const controller=mount(video,{title:options.title,subtitle:options.subtitle,source:options.source||"MP4",downloadAllowed:options.downloadAllowed===true,downloadUrl:options.downloadUrl||mediaUrl});
      // If this host plays the MP4 only as a top-level browser media page,
      // fall back to Chrome's native MP4 viewer inside the player stage.
      // Keep the current custom player untouched; this is an error-only fallback.
      let nativeFallbackUsed=false;
      video.addEventListener("error",()=>{
        if(nativeFallbackUsed||!video.error||video.error.code!==4)return;
        nativeFallbackUsed=true;
        const nativeFrame=document.createElement("iframe");
        nativeFrame.title=options.title||"MP4 video";
        nativeFrame.allow="autoplay; fullscreen; picture-in-picture";
        nativeFrame.allowFullscreen=true;
        nativeFrame.referrerPolicy="strict-origin-when-cross-origin";
        nativeFrame.style.cssText="width:100%;height:100%;position:absolute;inset:0;border:0;background:#000";
        nativeFrame.src=mediaUrl;
        video.__ejNativeFallbackFrame=nativeFrame;
        const playerShell=video.closest(".ejvp-shell");
        if(!playerShell)return;
        playerShell.querySelector(".ejvp-stage").replaceChildren(nativeFrame);
        playerShell.querySelector(".ejvp-controls").hidden=true;
        playerShell.querySelector(".ejvp-center").hidden=true;
        playerShell.querySelector(".ejvp-loading").hidden=true;
        playerShell.querySelector(".ejvp-error").hidden=true;
      });
      video.load();
      return {directMedia:true,video,reload:()=>{if(video.__ejNativeFallbackFrame)video.__ejNativeFallbackFrame.src=video.__ejNativeFallbackFrame.src;else video.load();}};
    }
    const shell=document.createElement("div");shell.className="ejyt-shell ejyt-embed-shell";
    shell.innerHTML=`<header class="ejyt-header"><button class="ejyt-back" type="button" aria-label="Back">‹</button><span class="ejyt-logo">EJ</span><div class="ejyt-heading"><strong>${esc(options.title||"Video Lecture")}</strong><small>${esc(options.subtitle||"EXAM JUNCTION")} <b>${esc(options.source||"VIDEO")}</b></small></div><button class="ejyt-menu-btn" type="button" aria-label="More options">⋮</button></header><div class="ejyt-stage ejyt-embed-stage"><div class="ejyt-video-slot"></div></div><div class="ejyt-controls ejyt-embed-actions"><div class="ejyt-control-row"><button class="ejyt-control" data-embed-action="reload" type="button" aria-label="Reload stream">↻</button><button class="ejyt-control" data-embed-action="open" type="button" aria-label="Open source video">↗</button><button class="ejyt-control" data-embed-action="full" type="button" aria-label="Fullscreen">⛶</button></div></div><div class="ejyt-pop ejyt-menu" hidden><button data-embed-action="reload">↻ Reload Stream</button><button data-embed-action="open">↗ Open Original Video</button><button data-embed-action="copy">🔗 Copy Video Link</button></div>`;
    const oldParent=iframe.parentNode;oldParent.insertBefore(shell,iframe);shell.querySelector(".ejyt-video-slot").append(iframe);
    iframe.classList.add("ejyt-iframe");iframe.style.cssText="width:100%;height:100%;position:absolute;inset:0;border:0;background:#000";
    const $=s=>shell.querySelector(s),pop=$(".ejyt-menu");
    const reload=()=>{const src=options.reloadUrl||iframe.src;if(src){iframe.src="about:blank";setTimeout(()=>{iframe.src=src;},80);}};
    shell.querySelectorAll("[data-embed-action]").forEach(btn=>btn.addEventListener("click",async()=>{const action=btn.dataset.embedAction;if(action==="reload")reload();if(action==="open"&&options.videoUrl)window.open(options.videoUrl,"_blank","noopener,noreferrer");if(action==="full"){try{if(document.fullscreenElement)await document.exitFullscreen();else await shell.requestFullscreen();}catch(_){shell.scrollIntoView({behavior:"smooth",block:"center"});}}}));
    $(".ejyt-menu-btn").addEventListener("click",()=>{pop.hidden=!pop.hidden;});
    pop.addEventListener("click",async e=>{const btn=e.target.closest("[data-embed-action]");if(!btn)return;const action=btn.dataset.embedAction;if(action==="reload")reload();if(action==="open"&&options.videoUrl)window.open(options.videoUrl,"_blank","noopener,noreferrer");if(action==="copy"){try{await navigator.clipboard.writeText(options.videoUrl||iframe.src);btn.textContent="✓ Link Copied";}catch(_){btn.textContent="Copy unavailable";}}pop.hidden=true;});
    $(".ejyt-back").addEventListener("click",()=>closePlayerOverlay(shell,()=>{try{iframe.contentWindow.postMessage(JSON.stringify({event:"command",func:"pauseVideo",args:[]}),"*");}catch(_){}}));
    return {reload};
  }

  // Android hardware Back: close Watch on the first press, including when
  // Chrome first exits native fullscreen. Keep the lecture URL unchanged.
  (function installPlayerBackHandler(){
    let activeWrap=null, historyEntry=false, pageUrl="", closing=false, intentionalFullscreenExit=false;
    const pauseOverlay=wrap=>{
      if(!wrap)return;
      wrap.querySelectorAll("video").forEach(v=>{try{v.pause();}catch(_){}});
      wrap.querySelectorAll("iframe").forEach(frame=>{
        try{
          if(frame.__ejYTController&&typeof frame.__ejYTController.pause==="function")frame.__ejYTController.pause();
          else frame.contentWindow.postMessage(JSON.stringify({event:"command",func:"pauseVideo",args:[]}),"*");
        }catch(_){}
      });
      wrap.classList.remove("ej-player-overlay");
      wrap.classList.add("hidden");
    };
    const closeActive=()=>{
      if(!activeWrap||closing)return;
      closing=true;
      const wrap=activeWrap;
      pauseOverlay(wrap);
      activeWrap=null;
      try{if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});}catch(_){}
      // The player history marker is only a Back trap. Replace it in place
      // when closing from fullscreenchange so no second Back is needed.
      if(historyEntry){
        historyEntry=false;
        try{history.replaceState({...((history.state&&typeof history.state==="object")?history.state:{}),ejPlayerBack:false},"",pageUrl||location.href);}catch(_){}
      }
      closing=false;
    };
    const syncOpen=()=>{
      const opened=document.querySelector(".media-fullscreen.ej-player-overlay:not(.hidden)");
      if(opened&&!activeWrap){
        activeWrap=opened;
        pageUrl=location.href;
        if(!historyEntry){
          history.pushState({...((history.state&&typeof history.state==="object")?history.state:{}),ejPlayerBack:true},"",pageUrl);
          historyEntry=true;
        }
      }else if(!opened&&activeWrap&&!closing){
        activeWrap=null;
        if(historyEntry){historyEntry=false;try{history.replaceState(history.state||{},"",pageUrl||location.href);}catch(_){}}
      }
    };
    new MutationObserver(syncOpen).observe(document.documentElement,{subtree:true,attributes:true,attributeFilter:["class"]});
    document.addEventListener("click",e=>{
      if(activeWrap&&document.fullscreenElement&&e.target.closest(".ejyt-full,.ejvp-fullscreen,[data-embed-action='full']")){
        intentionalFullscreenExit=true;
        setTimeout(()=>{intentionalFullscreenExit=false;},600);
      }
    },true);
    window.addEventListener("popstate",()=>{
      if(activeWrap){
        // This Back press consumed the player-only history entry; close now.
        historyEntry=false;
        closeActive();
      }
    });
    document.addEventListener("fullscreenchange",()=>{
      if(intentionalFullscreenExit){intentionalFullscreenExit=false;return;}
      // Android Chrome may exit native fullscreen before emitting popstate.
      if(activeWrap&&!document.fullscreenElement)closeActive();
    });
  })();

  window.EJCustomPlayer={mount,mountYouTube,mountEmbed};
})();