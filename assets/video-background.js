(()=>{"use strict";
function init(){
const video=document.querySelector('.sc-background-video');if(!video)return;
const layer=document.createElement('div');layer.className='sc-fixed-layer';layer.setAttribute('aria-hidden','true');
document.body.prepend(layer);layer.appendChild(video);document.body.classList.add('sc-fixed-active');
video.muted=true;video.defaultMuted=true;video.loop=true;video.playsInline=true;
const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if(reduced||(navigator.connection&&navigator.connection.saveData)){video.autoplay=false;video.pause();return;}
video.addEventListener('playing',()=>layer.classList.add('sc-video-playing'));
const fail=()=>layer.classList.remove('sc-video-playing');
video.addEventListener('error',fail);video.querySelector('source')?.addEventListener('error',fail);
function play(){if(document.hidden)return;const p=video.play();if(p&&p.catch)p.catch(fail);}
play();document.addEventListener('visibilitychange',()=>{if(document.hidden)video.pause();else play();});
document.addEventListener('pointerdown',()=>{if(video.paused)play();},{passive:true});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();