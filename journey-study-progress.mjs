// Shared per-series reading progress. Public lessons remain readable when
// account storage is unavailable; only private progress editing is locked.
// Do not block public rendering on a remote module or authentication request.
const guideReady=import('./journey-unified-guide.mjs?v=unified-guide-20261128-10').catch(()=>null);
const deadline=1200;
async function waitForAccess(){
  let timer, listener, finished=false;
  try{
    await Promise.race([
      (async()=>{
        await guideReady;
        if(finished)return;
        const cloud=window.NLDG_UNIFIED_JOURNEY;
        if(!cloud||cloud.getState().mode!=='loading')return;
        await new Promise(resolve=>{
          listener=event=>{if(event.detail.mode!=='loading')resolve();};
          document.addEventListener('nldg:unified-journey-state',listener);
          if(cloud.getState().mode!=='loading')resolve();
        });
      })(),
      new Promise(resolve=>{timer=setTimeout(resolve,deadline);})
    ]);
  }finally{
    finished=true;
    clearTimeout(timer);
    if(listener)document.removeEventListener('nldg:unified-journey-state',listener);
  }
}

const empty=()=>({completed:[]});
export async function openStudyProgress(storageKey){
  await waitForAccess();
  const cloud=window.NLDG_UNIFIED_JOURNEY;
  const initial=cloud?.getState()||{mode:'loading'};
  const owner=initial.mode==='account'?initial.userId:initial.mode==='guest'?'guest':null;
  const current=()=>window.NLDG_UNIFIED_JOURNEY?.getState()||{mode:'loading'};
  const read=()=>{
    const access=current();
    if(access.mode==='account'&&access.userId===owner){
      const payload=cloud.getRecord('series_progress',storageKey)?.payload;
      return payload&&typeof payload==='object'?structuredClone(payload):empty();
    }
    if(access.mode==='guest'&&owner==='guest'){
      try{
        const data=JSON.parse(localStorage.getItem(storageKey)||'{"completed":[]}');
        return data&&typeof data==='object'&&!Array.isArray(data)?data:empty();
      }catch{return empty();}
    }
    return empty();
  };
  const save=async data=>{
    const access=current();
    const activeOwner=access.mode==='account'?access.userId:access.mode==='guest'?'guest':null;
    if(!owner||owner!==activeOwner)throw Error('Account access changed. Reload this lesson before saving progress.');
    if(!data||typeof data!=='object'||!Array.isArray(data.completed))throw Error('Invalid lesson progress.');
    if(access.mode==='account'){
      await cloud.saveRecord('series_progress',storageKey,data);
      return true;
    }
    localStorage.setItem(storageKey,JSON.stringify(data));
    return true;
  };
  const message=()=>owner&&owner!=='guest'
    ?'Progress is saved to your account and available across signed-in devices.'
    :owner==='guest'?'Progress is saved only in this browser.'
    :'Progress saving is unavailable. You can still read this lesson. Refresh after account access is ready.';
  const watch=()=>{
    document.addEventListener('nldg:unified-journey-state',event=>{
      const value=event.detail;
      if(value.mode==='error'){
        document.querySelectorAll('#toggle,#toggle-complete').forEach(button=>{button.disabled=true;});
        return; // Network failures must not cause an infinite reload loop.
      }
      if(value.mode!=='account'&&value.mode!=='guest')return;
      const changed=value.mode==='account'?value.userId:'guest';
      if(owner&&changed!==owner){
        document.querySelectorAll('#toggle,#toggle-complete').forEach(button=>{button.disabled=true;});
        location.reload();
      }
    });
  };
  return {read,save,message,watch,mode:initial.mode,owner};
}
