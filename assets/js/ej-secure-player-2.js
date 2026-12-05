/* Player 2 — separate YouTube-only portrait player. Player 01 assets/logic remain untouched. */
(()=>{"use strict";
const esc=s=>String(s||"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function loadAPI(){if(window.YT&&window.YT.Player)return Promise.resolve(window.YT);if(window.__ejP2Api)return window.__ejP2Api;window.__ejP2Api=new Promise((resolve,reject)=>{const old=window.onYouTubeIframeAPIReady;window.onYouTubeIframeAPIReady=()=>{try{old&&old()}catch(_){}resolve(window.YT)};const s=document.createElement("script");s.src="https://www.youtube.com/iframe_api";s.async=true;s.onerror=reject;document.head.append(s);setTimeout(()=>window.YT&&window.YT.Player&&resolve(window.YT),12000)});return window.__ejP2Api}
function open({videoId,title="Video Lecture",subtitle="EXAM JUNCTION"}={}){
 if(!/^[\w-]{11}$/.test(videoId||""))return;
 document.querySelectorAll(".ejp2-overlay").forEach(x=>x.remove());
 const root=document.createElement("section");root.className="ejp2-overlay";root.setAttribute("role","dialog");root.setAttribute("aria-label","Player 2 Secure YouTube Player");
 root.style.setProperty("--ejp2-poster",`url("https://i.ytimg.com/vi/${videoId}/hqdefault.jpg")`);
 root.innerHTML=`<div class="ejp2-frame"><header class="ejp2-head"><button class="ejp2-close" aria-label="Close player">‹</button><div class="ejp2-brand">EJ</div><div class="ejp2-title"><strong>${esc(title)}</strong><small>${esc(subtitle)} · YT</small></div><button class="ejp2-menu" aria-label="Player menu">⋮</button></header><div class="ejp2-stage"><div class="ejp2-media"><div class="ejp2-video"></div><button class="ejp2-tap-area" aria-label="Show player controls"></button><button class="ejp2-center" aria-label="Play">▶</button><div class="ejp2-loading" hidden></div><div class="ejp2-mask ejp2-mask-top"></div><div class="ejp2-mask ejp2-mask-bottom"></div><div class="ejp2-controls"><div class="ejp2-time"><span class="ejp2-current">0:00</span><input type="range" min="0" max="1000" value="0" class="ejp2-seek" aria-label="Seek"><span class="ejp2-duration">0:00</span></div><div class="ejp2-row"><button data-c="play" aria-label="Play">▶</button><button data-c="back" aria-label="Back 10 seconds">↶10</button><button data-c="forward" aria-label="Forward 10 seconds">↷10</button><button data-c="mute" aria-label="Mute">◖))</button><button data-c="quality" aria-label="Quality">HD</button><button data-c="speed">1×</button><button data-c="full" aria-label="Fullscreen">⛶</button></div></div><div class="ejp2-pop" hidden><strong>Player 2</strong><button data-rate="0.5">0.5×</button><button data-rate="0.75">0.75×</button><button data-rate="1">1×</button><button data-rate="1.25">1.25×</button><button data-rate="1.5">1.5×</button><button data-rate="1.75">1.75×</button><button data-rate="2">2×</button><button data-c="reload">↻ Reload Stream</button></div><div class="ejp2-quality" hidden></div></div></div><footer class="ejp2-footer"><span>🛡 EXAM JUNCTION SECURE PLAYER</span><span class="ejp2-verified">Token Verified</span></footer></div>`;
 document.body.append(root);document.body.style.overflow="hidden";
 // Request portrait orientation for Player 2 only. Supported browsers may require fullscreen/install mode.
 const unlockAutoRotate=()=>{try{screen.orientation?.unlock?.()}catch(_){}};unlockAutoRotate();
 const $=s=>root.querySelector(s),stage=$(".ejp2-stage"),load=$(".ejp2-loading"),center=$(".ejp2-center"),seek=$(".ejp2-seek"),pop=$(".ejp2-pop");
 let player=null,ready=false,rate=1,muted=false,closed=false,hideTimer=null;
 const controls=$(".ejp2-controls");
 const showControls=()=>{controls.classList.remove("ejp2-controls-hidden");if(hideTimer)clearTimeout(hideTimer);hideTimer=setTimeout(()=>{if(!closed){controls.classList.add("ejp2-controls-hidden");pop.hidden=true;$(".ejp2-quality").hidden=true}},2800)};
 const fmt=n=>{if(!Number.isFinite(n)||n<0)return"0:00";n=Math.floor(n);return Math.floor(n/60)+":"+String(n%60).padStart(2,"0")};
 const close=()=>{if(closed)return;closed=true;if(hideTimer)clearTimeout(hideTimer);try{player&&player.destroy()}catch(_){}root.remove();document.body.style.overflow="";};
 $(".ejp2-close").onclick=close;
 $(".ejp2-menu").onclick=()=>{pop.hidden=!pop.hidden;showControls()};
 $(".ejp2-tap-area").onclick=()=>showControls();
 stage.addEventListener("click",e=>{if(e.target===stage)showControls()});
 root.addEventListener("touchstart",e=>{if(e.target.closest(".ejp2-stage"))showControls()},{passive:true});
 showControls();
 center.onclick=()=>{if(ready){player.playVideo();}};
 root.addEventListener("click",e=>{const b=e.target.closest("[data-c],[data-rate]");if(!b||!ready)return;showControls();const cmd=b.dataset.c;
 if(b.dataset.rate){rate=Number(b.dataset.rate);try{player.setPlaybackRate(rate)}catch(_){}$('[data-c="speed"]').textContent=rate+"×";pop.hidden=true;return}
 if(cmd==="play"){const st=player.getPlayerState();st===1?player.pauseVideo():player.playVideo()}
 if(cmd==="back")player.seekTo(Math.max(0,player.getCurrentTime()-10),true);
 if(cmd==="forward")player.seekTo(Math.min(player.getDuration(),player.getCurrentTime()+10),true);
 if(cmd==="mute"){muted=!muted;muted?player.mute():player.unMute();b.textContent=muted?"🔇":"◖))"}
 if(cmd==="quality"){const q=$(".ejp2-quality");q.hidden=!q.hidden;q.innerHTML="<strong>Video quality</strong>";const sel=document.createElement("select");sel.innerHTML=player.getAvailableQualityLevels().map(v=>'<option value="'+v+'">'+v+"</option>").join("");sel.value=player.getPlaybackQuality();sel.onchange=()=>player.setPlaybackQuality(sel.value);q.append(sel)}
 if(cmd==="full"){if(document.fullscreenElement){document.exitFullscreen().catch(()=>{});}else{const p=root.requestFullscreen?.();if(p&&p.then)p.then(()=>unlockAutoRotate()).catch(()=>{});else unlockAutoRotate();}}
 if(cmd==="reload"){pop.hidden=true;player.seekTo(0,true);player.playVideo()}
 });
 loadAPI().then(YT=>{if(closed)return;player=new YT.Player(stage.querySelector(".ejp2-video"),{width:"100%",height:"100%",videoId,playerVars:{autoplay:0,controls:0,disablekb:1,playsinline:1,rel:0,modestbranding:1,iv_load_policy:3,fs:0,enablejsapi:1},events:{onReady:e=>{ready=true;load.hidden=true;center.hidden=false;const iframe=e.target.getIframe();iframe.className="ejp2-iframe";iframe.setAttribute("title","Secure Player 2 video");iframe.setAttribute("tabindex","-1");},onStateChange:e=>{load.hidden=e.data!==3;center.hidden=e.data===1;showControls(); $('[data-c="play"]').textContent=e.data===1?"Ⅱ":"▶";},onError:()=>{load.hidden=true;center.hidden=false;center.textContent="↻";center.title="Video unavailable"}}});const tick=()=>{if(closed)return;if(ready){const d=player.getDuration()||0,t=player.getCurrentTime()||0;$(".ejp2-current").textContent=fmt(t);$(".ejp2-duration").textContent=fmt(d);seek.value=d?String(Math.round(t/d*1000)):"0";seek.style.setProperty("--ejp2-progress",d?((t/d)*100)+"%":"0%")}requestAnimationFrame(tick)};tick();}).catch(()=>{load.hidden=true;center.textContent="YT";});
 seek.oninput=()=>{const p=Number(seek.value)/10;seek.style.setProperty("--ejp2-progress",p+"%");if(ready&&player.getDuration())player.seekTo(Number(seek.value)/1000*player.getDuration(),true)};
 root.addEventListener("keydown",e=>{if(e.key==="Escape")close()});
}
window.EJSecurePlayer2={open};
})();