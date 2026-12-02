(()=>{"use strict";
function initializeVideos(){
  const reduced=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saveData=navigator.connection&&navigator.connection.saveData;
  document.querySelectorAll('.sc-background-video').forEach(video=>{
    const host=video.closest('.sc-video-host');
    if(!host)return;
    if(reduced||saveData){video.removeAttribute('autoplay');video.preload='none';return;}
    const playing=()=>host.classList.add('sc-video-playing');
    const fail=()=>host.classList.remove('sc-video-playing');
    video.addEventListener('playing',playing);
    video.addEventListener('error',fail);
    const source=video.querySelector('source');
    if(source)source.addEventListener('error',fail);
    const p=video.play();
    if(p&&typeof p.catch==='function')p.catch(fail);
    document.addEventListener('visibilitychange',()=>{
      if(document.hidden){video.pause();return;}
      const retry=video.play();if(retry&&typeof retry.catch==='function')retry.catch(()=>{});
    });
  });
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initializeVideos,{once:true});
else initializeVideos();
})();