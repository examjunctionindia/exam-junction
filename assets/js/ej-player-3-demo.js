/* Player 3 — isolated 9:16 player demo. Player 1 and Player 2 are not referenced. */
(()=>{"use strict";
const $=(s,r=document)=>r.querySelector(s);
function create({videoUrl="",title="EXAM JUNCTION · Player 3"}={}){
 const old=$(".ejp3-player");if(old)old.remove();
 const p=document.createElement("section");p.className="ejp3-player";p.setAttribute("aria-label","Player 3");
 p.innerHTML='<div class="ejp3-backdrop"></div><div class="ejp3-video-wrap"><div class="ejp3-placeholder"><div><strong>EXAM JUNCTION</strong><small>Player 3 · 9:16 Portrait</small></div></div></div><div class="ejp3-header"><button class="ejp3-close" aria-label="Close">×</button><div class="ejp3-title"></div><span class="ejp3-mode">NORMAL</span></div><div class="ejp3-controls"><div class="ejp3-time"><span class="ejp3-current">0:00</span><input class="ejp3-seek" type="range" min="0" max="1000" value="0" aria-label="Video progress"><span class="ejp3-duration">0:00</span></div><div class="ejp3-row"><button data-act="play">▶</button><button data-act="back">↶10</button><button data-act="forward">↷10</button><button data-act="mute">◖))</button><button data-act="zoom" class="ejp3-zoom">⛶ Zoom</button></div></div>';
 $(".ejp3-title",p).textContent=title;
 const wrap=$(".ejp3-video-wrap",p),placeholder=$(".ejp3-placeholder",p),controls=$(".ejp3-controls",p),seek=$(".ejp3-seek",p),mode=$(".ejp3-mode",p);
 let video=null,zoom=false,hideTimer=null,muted=false,closed=false;
 if(videoUrl){try{const u=new URL(videoUrl);if(u.protocol==="https:"){video=document.createElement("video");video.className="ejp3-video";video.src=u.href;video.playsInline=true;video.preload="metadata";video.controls=false;wrap.append(video);placeholder.hidden=true;}}catch(_){}}
 const fmt=n=>{n=Math.max(0,Math.floor(Number(n)||0));return Math.floor(n/60)+":"+String(n%60).padStart(2,"0")};
 const show=()=>{controls.classList.remove("is-hidden");clearTimeout(hideTimer);if(zoom)hideTimer=setTimeout(()=>controls.classList.add("is-hidden"),3000)};
 const close=async()=>{if(closed)return;closed=true;clearTimeout(hideTimer);if(video){video.pause();video.removeAttribute("src");video.load()}if(document.fullscreenElement===p){try{await document.exitFullscreen()}catch(_){}}p.remove();document.body.style.overflow="";};
 const leaveZoom=async()=>{zoom=false;p.classList.remove("is-zoom");mode.textContent="NORMAL";document.body.style.overflow="";try{if(document.fullscreenElement)await document.exitFullscreen()}catch(_){}show()};
 const enterZoom=async()=>{zoom=true;p.classList.add("is-zoom");mode.textContent="ZOOM · AUTO ROTATE";document.body.style.overflow="hidden";show();try{if(p.requestFullscreen)await p.requestFullscreen()}catch(_){}};
 $(".ejp3-close",p).onclick=close;
 p.addEventListener("click",e=>{if(e.target.closest("button,input")){show();return}show()});
 p.addEventListener("touchstart",show,{passive:true});
 p.addEventListener("click",async e=>{const b=e.target.closest("[data-act]");if(!b)return;const a=b.dataset.act;
 if(a==="zoom"){zoom?await leaveZoom():await enterZoom();return}
 if(!video)return;
 if(a==="play"){if(video.paused)video.play().catch(()=>{});else video.pause()}
 if(a==="back")video.currentTime=Math.max(0,video.currentTime-10);
 if(a==="forward")video.currentTime=Math.min(video.duration||0,video.currentTime+10);
 if(a==="mute"){muted=!muted;video.muted=muted;b.textContent=muted?"🔇":"◖))"}
 });
 seek.addEventListener("input",()=>{if(video&&video.duration){video.currentTime=(Number(seek.value)/1000)*video.duration;seek.style.setProperty("--p3-progress",(Number(seek.value)/10)+"%")}});
 if(video){video.addEventListener("timeupdate",()=>{$(".ejp3-current",p).textContent=fmt(video.currentTime);$(".ejp3-duration",p).textContent=fmt(video.duration);const v=video.duration?video.currentTime/video.duration*100:0;seek.value=String(Math.round(v*10));seek.style.setProperty("--p3-progress",v+"%")});video.addEventListener("play",()=>{$('[data-act="play"]',p).textContent="Ⅱ"});video.addEventListener("pause",()=>{$('[data-act="play"]',p).textContent="▶"})}
 document.addEventListener("fullscreenchange",()=>{if(zoom&&!document.fullscreenElement){zoom=false;p.classList.remove("is-zoom");mode.textContent="NORMAL";document.body.style.overflow=""}});
 document.body.append(p);show();return {close,enterZoom,leaveZoom};
}
window.EJPlayer3Demo={open:create};
})();