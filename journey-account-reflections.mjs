import { journeyClient } from './journey-supabase-client.mjs';

// Stage 2B: account-scoped Reflection Journal only. Guided lesson reflections
// remain browser-only until their separate, reviewed migration stage.
// Browser originals are never imported, overwritten or erased implicitly.
const TABLE='journey_private_entries';
const KIND='reflection';
const LOCAL_KEY='nldg-journey-reflections-v1';
const MAX_IMPORT=50;
const localEntries=()=>{
  try{
    const data=JSON.parse(localStorage.getItem(LOCAL_KEY)||'[]');
    return Array.isArray(data)?data.filter(item=>item&&typeof item==='object'):[];
  }catch{return [];}
};
const field=(value,max=20000)=>{
  const text=String(value??'');
  if(text.length>max)throw Error('Reflection text is too long. Your original text remains in the form or browser.');
  return text;
};
const normalize=entry=>{
  const title=field(entry?.title,240).trim();
  if(!title)throw Error('Please enter a reflection title.');
  const rawDate=entry?.created;
  const parsed=rawDate?new Date(rawDate):new Date();
  return {
    title,
    learned:field(entry?.learned),
    response:field(entry?.response),
    studyId:field(entry?.studyId,240),
    created:Number.isNaN(parsed.valueOf())?new Date().toISOString():parsed.toISOString()
  };
};
const fromRow=row=>{
  const body=row.body&&typeof row.body==='object'&&!Array.isArray(row.body)?row.body:{};
  const created=Date.parse(body.created);
  return {
    id:String(row.entry_id),
    title:String(body.title??''),
    studyId:String(body.studyId??''),
    learned:String(body.learned??''),
    response:String(body.response??''),
    created:Number.isFinite(created)?new Date(created).toISOString():row.updated_at,
    updatedAt:row.updated_at
  };
};
let generation=0,mutationCount=0,queuedRefresh=false,refreshTimer=null;
let state={mode:'loading',userId:null,entries:[],message:'Checking reflection account access…'};
const publish=next=>{
  state=next;
  document.dispatchEvent(new CustomEvent('nldg:account-reflections-state',{detail:next}));
};
async function user(){
  const {data,error}=await journeyClient.auth.getUser();
  if(error&&error.name!=='AuthSessionMissingError')throw error;
  return data?.user??null;
}
async function load(){
  const request=++generation;
  publish({mode:'loading',userId:null,entries:[],message:'Checking reflection account access…'});
  try{
    const account=await user();
    if(request!==generation)return;
    if(!account){
      publish({mode:'guest',userId:null,entries:[],message:'Browser reflections are private to this device unless imported.'});
      return;
    }
    const {data,error}=await journeyClient.from(TABLE)
      .select('entry_id,body,updated_at')
      .eq('user_id',account.id).eq('kind',KIND)
      .order('updated_at',{ascending:false});
    if(request!==generation)return;
    if(error)throw error;
    publish({mode:'account',userId:account.id,entries:(data||[]).map(fromRow),message:'Account reflections loaded.'});
  }catch(error){
    if(request!==generation)return;
    console.error('Account reflections unavailable',error);
    publish({mode:'error',userId:null,entries:[],message:'Could not verify your reflection account. No browser reflections were uploaded or deleted.'});
  }
}
async function owner(){
  if(state.mode!=='account'||!state.userId)throw Error('Sign in and load account reflections first.');
  const account=await user();
  if(!account||account.id!==state.userId)throw Error('Account changed. Refresh and try again.');
  return account.id;
}
async function withWrite(work,verify){
  mutationCount++;
  try{
    const uid=await owner(),request=generation;
    await work(uid);
    if(request!==generation)throw Error('Account changed during reflection save or delete.');
    await load();
    if(state.mode!=='account'||state.userId!==uid)throw Error('Account could not be verified after the change.');
    if(!verify(state.entries))throw Error('The account did not confirm the reflection change. Check account reflections before retrying.');
    return true;
  }finally{
    mutationCount--;
    if(!mutationCount&&queuedRefresh){
      queuedRefresh=false;
      setTimeout(()=>{if(state.mode==='account')load();},0);
    }
  }
}
async function create(values){
  const id='reflection-'+crypto.randomUUID();
  const body=normalize(values);
  return withWrite(async uid=>{
    const {error}=await journeyClient.from(TABLE).insert({
      user_id:uid,entry_id:id,kind:KIND,body
    });
    if(error)throw error;
  },entries=>entries.some(entry=>entry.id===id));
}
async function remove(id){
  const entryId=String(id);
  if(!entryId.startsWith('reflection-')||entryId.length>200)throw Error('Invalid account reflection identifier.');
  return withWrite(async uid=>{
    const {data,error}=await journeyClient.from(TABLE).delete()
      .eq('user_id',uid).eq('kind',KIND).eq('entry_id',entryId)
      .select('entry_id');
    if(error)throw error;
    if(!Array.isArray(data))throw Error('Account deletion could not be verified.');
    // A stale second device may delete zero rows because the reflection was
    // already removed elsewhere; the fresh owner-scoped read must show absence.
  },entries=>!entries.some(entry=>entry.id===entryId));
}
async function importSelected(ids){
  if(!Array.isArray(ids)||!ids.length||ids.length>MAX_IMPORT)throw Error('Select 1–50 reflections to import.');
  const browser=new Map(localEntries().filter(item=>typeof item.id==='string'&&item.id.length<=150)
    .map(item=>[item.id,item]));
  const selected=[...new Set(ids)].map(id=>browser.get(id));
  if(!selected.length||selected.some(entry=>!entry))throw Error('One or more selected browser reflections cannot be found.');
  const rows=selected.map(entry=>({entry_id:'reflection-local-'+entry.id,body:normalize(entry)}));
  return withWrite(async uid=>{
    const {error}=await journeyClient.from(TABLE).upsert(
      rows.map(row=>({user_id:uid,entry_id:row.entry_id,kind:KIND,body:row.body})),
      {onConflict:'user_id,entry_id',ignoreDuplicates:true}
    );
    if(error)throw error;
  },entries=>rows.every(row=>entries.some(entry=>entry.id===row.entry_id)));
}
window.NLDG_ACCOUNT_REFLECTIONS={getState:()=>state,refresh:load,create,remove,importSelected,localEntries};

const importTools=document.getElementById('reflection-import-tools');
const importDescription=document.getElementById('reflection-import-description');
const importReviewButton=document.getElementById('reflection-import-review-button');
const importReview=document.getElementById('reflection-import-review');
const importList=document.getElementById('reflection-import-list');
const importConfirm=document.getElementById('reflection-import-confirm');
const importCancel=document.getElementById('reflection-import-cancel');
const importStatus=document.getElementById('reflection-import-status');
const announce=message=>{if(importStatus)importStatus.textContent=message;};
function closeReview(){
  if(importReview)importReview.hidden=true;
  if(importList)importList.replaceChildren();
}
function renderImport(){
  if(!importTools)return;
  const account=state.mode==='account';
  importTools.hidden=!account;
  if(!account){closeReview();return;}
  const browser=localEntries();
  if(importDescription)importDescription.textContent=browser.length
    ?browser.length+' reflection(s) saved in this browser are separate from your account. Review and import only your own reflections. The originals stay on this device.'
    :'No existing browser-only Reflection Journal entries were found. New reflections can be saved directly to your account.';
  if(importReviewButton)importReviewButton.hidden=!browser.length;
}
importReviewButton?.addEventListener('click',()=>{
  if(state.mode!=='account')return;
  closeReview();
  const entries=localEntries();
  for(const entry of entries){
    if(typeof entry.id!=='string'||entry.id.length>150)continue;
    const label=document.createElement('label');
    const checkbox=document.createElement('input');
    checkbox.type='checkbox';checkbox.value=entry.id;checkbox.name='reflection-import-id';
    const title=document.createElement('span');
    title.textContent=' '+String(entry.title||'Untitled reflection');
    label.append(checkbox,title);
    const line=document.createElement('div');line.append(label);importList.append(line);
  }
  importReview.hidden=false;
  announce('Select only reflections you wrote. Import never removes browser originals or replaces existing account records.');
});
importCancel?.addEventListener('click',()=>{closeReview();announce('Import cancelled; nothing changed.');});
importConfirm?.addEventListener('click',async()=>{
  if(state.mode!=='account')return;
  const ids=[...importList.querySelectorAll('input:checked')].map(input=>input.value);
  if(!ids.length){announce('Select at least one reflection.');return;}
  if(ids.length>MAX_IMPORT){announce('Import at most 50 reflections at a time.');return;}
  if(!window.confirm('Import '+ids.length+' selected browser reflection(s) into this account? Only import your own entries. Browser originals remain on this device.'))return;
  importConfirm.disabled=true;
  announce('Importing selected reflections to your account…');
  try{
    await importSelected(ids);
    closeReview();
    announce('Account reflections imported and verified. Browser originals remain unchanged.');
  }catch(error){
    console.error('Reflection import failed',error);
    announce('Could not verify the import. Browser reflections remain untouched. Refresh and try again.');
  }finally{importConfirm.disabled=false;}
});
document.addEventListener('nldg:account-reflections-state',renderImport);
const lock=()=>{generation++;publish({mode:'loading',userId:null,entries:[],message:'Updating account access…'});};
document.addEventListener('nldg:account-notes-lock',lock);
const backgroundRefresh=()=>{if(mutationCount){queuedRefresh=true;return;}if(state.mode==='account')load();};
const scheduleRefresh=()=>{
  if(refreshTimer!==null)clearTimeout(refreshTimer);
  refreshTimer=setTimeout(()=>{refreshTimer=null;backgroundRefresh();},400);
};
journeyClient.auth.onAuthStateChange((event,session)=>{
  if(event==='SIGNED_OUT'||(event==='SIGNED_IN'&&session?.user?.id!==state.userId)){
    lock();setTimeout(load,0);return;
  }
  if(event==='INITIAL_SESSION'||event==='USER_UPDATED'){
    setTimeout(()=>{if(mutationCount)queuedRefresh=true;else load();},0);
  }else if(event==='SIGNED_IN')scheduleRefresh();
});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&state.mode==='account')scheduleRefresh();});
window.addEventListener('focus',()=>{if(state.mode==='account')scheduleRefresh();});
load();
