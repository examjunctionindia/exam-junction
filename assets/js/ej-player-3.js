/* EXAM JUNCTION Player 3 — YouTube player with Zoom-only orientation response. */
(()=>{"use strict";
const esc=s=>String(s||"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function loadYT(){if(window.YT&&window.YT.Player)return Promise.resolve(window.YT);if(window.__ejP3ApiPromise)return window.__ejP3ApiPromise;window.__ejP3ApiPromise=new Promise((resolve,reject)=>{let done=false;const finish=()=>{if(!done&&window.YT&&window.YT.Player){done=true;clearInterval(timer);resolve(window.YT)}};let timer=setInterval(finish,100);let script=document.querySelector('script[src*="youtube.com/iframe_api"]');if(!script){script=document.createElement("script");script.src="https://www.youtube.com/iframe_api";script.async=true;script.onerror=()=>{if(!done){done=true;clearInterval(timer);reject(new Error("YouTube API load failed"))}};document.head.append(script)}setTimeout(()=>{if(!done){done=true;clearInterval(timer);reject(new Error("YouTube API timeout"))}},15000)});return window.__ejP3ApiPromise}
function open({videoId,title="Video Lecture",subtitle="EXAM JUNCTION"}={}){
 if(!/^[\w-]{11}$/.test(videoId||"")){console.warn("Player 3: invalid YouTube video ID");return null}
 document.querySelectorAll(".ejp3-overlay").forEach(x=>x.remove());
 const root=document.createElement("section");root.className="ejp3-overlay";root.setAttribute("role","dialog");root.setAttribute("aria-label","EXAM JUNCTION Player 3");
 root.innerHTML='<div class="ejp3-frame"><div class="ejp3-stage"><div class="ejp3-media"><div class="ejp3-video"></div><div class="ejp3-shield" aria-hidden="true"></div><div class="ejp3-loading">Loading video…</div></div></div><div class="ejp3-controls"><div class="ejp3-time"><span class="ejp3-current">0:00</span><input type="range" min="0" max="1000" value="0" class="ejp3-seek" aria-label="Video progress"><span class="ejp3-duration">0:00</span></div><div class="ejp3-row"><button data-act="close" aria-label="Close player">×</button><button data-act="play" aria-label="Play or pause">▶</button><button data-act="back" aria-label="Back 10 seconds">↶10</button><button data-act="forward" aria-label="Forward 10 seconds">↷10</button><button data-act="mute" aria-label="Mute">◖))</button><button data-act="zoom" class="ejp3-zoom" aria-label="Zoom mode">⛶ Zoom</button></div></div></div>';
 
 const $=s=>root.querySelector(s),frame=$(".ejp3-frame"),controls=$(".ejp3-controls"),seek=$(".ejp3-seek"),loading=$(".ejp3-loading"),shield=$(".ejp3-shield");
 let player=null,ready=false,zoom=false,muted=false,closed=false,hideTimer=null,tickTimer=null,seeking=false;
 const fmt=n=>{n=Math.max(0,Math.floor(Number(n)||0));return Math.floor(n/60)+":"+String(n%60).padStart(2,"0")};
 const show=()=>{controls.classList.remove("is-hidden");clearTimeout(hideTimer);/* Keep EXAM JUNCTION controls visible while the phone is in landscape; tap should not make them disappear again. */if(zoom&&!root.classList.contains("is-landscape"))hideTimer=setTimeout(()=>{if(!closed)controls.classList.add("is-hidden")},3000)};
 shield.addEventListener("contextmenu",e=>e.preventDefault());
 /* Landscape video tap: reveal EXAM JUNCTION controls directly. The YouTube iframe remains non-interactive and its native controls are disabled. */
 shield.addEventListener("pointerdown",e=>{e.preventDefault();show();controls.classList.remove("is-hidden")},{passive:false});
 shield.addEventListener("touchend",e=>{e.preventDefault();show();controls.classList.remove("is-hidden")},{passive:false});
 const close=()=>{if(closed)return;closed=true;clearTimeout(hideTimer);clearInterval(tickTimer);try{player&&player.destroy()}catch(_){}document.removeEventListener("fullscreenchange",onFullscreen);screen.orientation?.removeEventListener?.("change",onOrientation);window.removeEventListener("resize",onOrientation);window.removeEventListener("orientationchange",onOrientation);root.remove();document.body.style.overflow=""};
 const onFullscreen=()=>{if(zoom&&!document.fullscreenElement){zoom=false;root.classList.remove("is-zoom");document.body.style.overflow="";show()}};
 const onOrientation=()=>{const landscape=!!(screen.orientation?.type||"").startsWith("landscape")||window.matchMedia("(orientation: landscape)").matches||window.innerWidth>window.innerHeight;zoom=landscape;root.classList.toggle("is-zoom",landscape);root.classList.toggle("is-landscape",landscape);document.body.style.overflow=landscape?"hidden":"";if(landscape)show();else{controls.classList.remove("is-hidden");clearTimeout(hideTimer)}};
 const leaveZoom=async()=>{zoom=false;root.classList.remove("is-zoom","is-landscape");document.body.style.overflow="";try{screen.orientation?.unlock?.()}catch(_){}try{if(document.fullscreenElement)await document.exitFullscreen()}catch(_){}show()};
 const enterZoom=async()=>{zoom=true;root.classList.add("is-zoom");document.body.style.overflow="hidden";onOrientation();show();try{if(root.requestFullscreen)await root.requestFullscreen()}catch(_){}/* Do not lock device orientation from the Zoom button. Landscape responds only to physical device rotation. */onOrientation();};
 
 root.addEventListener("click",e=>{if(e.target.closest(".ejp3-controls")){show();return}if(e.target.closest(".ejp3-shield")){e.preventDefault();show();return}});
 root.addEventListener("touchstart",e=>{if(e.target.closest(".ejp3-controls"))show()},{passive:true});
 root.addEventListener("click",e=>{const b=e.target.closest("[data-act]");if(!b)return;const a=b.dataset.act;show();if(a==="close"){close();return}if(a==="zoom"){zoom?leaveZoom():enterZoom();return}if(!ready)return;
 if(a==="play"){const st=player.getPlayerState();st===1?player.pauseVideo():player.playVideo()}
 if(a==="back")player.seekTo(Math.max(0,player.getCurrentTime()-10),true);
 if(a==="forward")player.seekTo(Math.min(player.getDuration()||0,player.getCurrentTime()+10),true);
 if(a==="mute"){muted=!muted;muted?player.mute():player.unMute();b.textContent=muted?"🔇":"◖))"}
 });
 seek.addEventListener("pointerdown",()=>{seeking=true});seek.addEventListener("pointerup",()=>{seeking=false});seek.addEventListener("input",()=>{const v=Number(seek.value)/10;seek.style.setProperty("--p3-progress",v+"%");if(ready&&player.getDuration())player.seekTo(Number(seek.value)/1000*player.getDuration(),true)});
 document.addEventListener("fullscreenchange",onFullscreen);screen.orientation?.addEventListener?.("change",onOrientation);window.addEventListener("resize",onOrientation);window.addEventListener("orientationchange",onOrientation);
 document.body.append(root);document.body.style.overflow="hidden";show();
 loadYT().then(YT=>{if(closed)return;player=new YT.Player($(".ejp3-video"),{width:"100%",height:"100%",videoId,playerVars:{autoplay:0,controls:0,disablekb:1,playsinline:1,rel:0,modestbranding:1,iv_load_policy:3,fs:0,enablejsapi:1},events:{onReady:e=>{ready=true;loading.hidden=true;const iframe=e.target.getIframe();iframe.setAttribute("title","EXAM JUNCTION Player 3 video");iframe.setAttribute("allow","autoplay; encrypted-media; picture-in-picture; fullscreen");},onStateChange:e=>{$('[data-act="play"]').textContent=e.data===1?"Ⅱ":"▶";if(e.data===3)loading.hidden=false;else loading.hidden=true},onError:()=>{loading.textContent="Video unavailable";loading.hidden=false}}});tickTimer=setInterval(()=>{if(closed||!ready||seeking)return;const d=player.getDuration()||0,t=player.getCurrentTime()||0,v=d?t/d*100:0;$(".ejp3-current").textContent=fmt(t);$(".ejp3-duration").textContent=fmt(d);seek.value=String(Math.round(v*10));seek.style.setProperty("--p3-progress",v+"%")},250)}).catch(()=>{if(!closed){loading.textContent="Player load nahi hua. Network check karke retry karein.";loading.hidden=false}});
 return {close,enterZoom,leaveZoom};
}
window.EJPlayer3={open};
})();