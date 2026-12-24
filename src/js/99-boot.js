resize();startMenu();autoVs();requestAnimationFrame(loop);inviteRace();autoCo();
sqLoad();worldPending();wSend();cldUI();cldSync();try{const m=sessionStorage.getItem('vortex_msg');if(m){sessionStorage.removeItem('vortex_msg');setTimeout(()=>toast(m),700)}}catch(e){}
{const seen=store.get('vortex_seenver',''),played=store.get('vortex_best',0)>0||store.get('vortex_tutseen',0);if(!location.hash&&played&&seen!==CUR)setTimeout(()=>{if(mode==='start')openLog()},500);else if(!played){store.set('vortex_seenver',CUR);logBadge()}}
