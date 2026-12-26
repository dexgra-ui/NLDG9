import { journeyClient } from './journey-supabase-client.mjs';

// Unified My Journey account foundation. Account rows are authoritative when signed
// in; browser-only data is inspected but NEVER automatically sent to an account.
// This preview is not a replacement for the existing Stage 2A note storage.
const TABLE='journey_account_records';
const STORAGE=[
  {category:'profile',label:'Study guide preferences',key:'nldg-profile-v2',type:'single'},
  {category:'favorite',label:'Favorites',key:'nldg-favorites-v1',type:'ids'},
  {category:'history',label:'Recently visited resources',key:'nldg-history-v1',type:'list'},
  {category:'collection',label:'Saved collections',key:'nldg-collections-v1',type:'list'},
  {category:'completion',label:'Completed studies',key:'nldg-completed-v1',type:'ids'},
  {category:'prayer',label:'Prayer requests',key:'nldg-prayers-v1',type:'list'},
  {category:'plan',label:'Reading plans',key:'nldg-plans-v1',type:'single'},
  {category:'streak',label:'Reading streak',key:'nldg-streak-v1',type:'single'},
  {category:'study_state',label:'Individual study progress',key:'nldg-study-state',type:'map'},
  {category:'goal',label:'Personal spiritual goals',key:'nldg-journey-goals-v1',type:'list'},
  {category:'reflection',label:'Reflection Journal',key:'nldg-journey-reflections-v1',type:'list'},
  {category:'memory',label:'Scripture memory',key:'nldg-journey-memory-v1',type:'list'},
  {category:'lesson_reflection',label:'Guided lesson reflections',key:'nldg-lesson-reflections-v1',type:'map'},
  {category:'study_session',label:'Bible study assistant sessions',key:'nldg-ministry-assistant-sessions-v7',type:'list'},
  {category:'series_progress',label:'Series completion and lesson progress',key:'nldg-series-after-benediction',type:'single'},
  {category:'series_progress',label:'Series completion and lesson progress',key:'nldg-series-preferences-idols',type:'single'},
  {category:'series_progress',label:'Series completion and lesson progress',key:'nldg-faith-hurting-en',type:'single'},
  {category:'series_progress',label:'Series completion and lesson progress',key:'nldg-faith-hurting-es',type:'single'}
];
const CATEGORY_LABELS=Object.fromEntries(STORAGE.map(x=>[x.category,x.label]));
const MAX_RECORDS=3500,MAX_SIZE=150000;
const panel=document.getElementById('unified-journey-guide');
const status=document.getElementById('unified-guide-status');
const body=document.getElementById('unified-guide-body');
const review=document.getElementById('unified-import-review');
const reviewList=document.getElementById('unified-import-list');
const importStatus=document.getElementById('unified-import-status');
const note=(target,text)=>{if(target)target.textContent=text;};
const escape=val=>String(val??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const validHref=url=>{
  const str=String(url||'');
  return /^(?:\/)?[a-z0-9][a-z0-9/_-]*\.html(?:\?[a-z0-9_=&%.-]+)?(?:#[a-z0-9_-]+)?$/i.test(str)
    ?str:'study-library.html';
};
const validId=id=>typeof id==='string'&&id.length>0&&id.length<=200;
const normalizedJson=value=>{
  if(Array.isArray(value))return value.map(normalizedJson);
  if(value&&typeof value==='object')
    return Object.fromEntries(Object.keys(value).sort().map(key=>[key,normalizedJson(value[key])]));
  return value;
};
const sameJson=(a,b)=>JSON.stringify(normalizedJson(a))===JSON.stringify(normalizedJson(b));
function localValue(key){
  try{const raw=localStorage.getItem(key);return raw===null?null:JSON.parse(raw);}
  catch{return null;}
}
function wrapValue(value){return value&&typeof value==='object'&&!Array.isArray(value)?structuredClone(value):{value};}
function toRecords(item){
  const value=localValue(item.key);
  if(value===null)return[];
  const create=(id,data)=>({
    category:item.category,record_id:String(id),
    payload:{sourceKey:item.key,...wrapValue(data)}
  });
  const safeValue=value&&typeof value==='object'&&!Array.isArray(value);
  if(item.type==='single'){
    if(!safeValue||!Object.keys(value).length)return[];
    return[create(item.key,value)];
  }
  if(item.type==='ids'){
    if(!Array.isArray(value))return[];
    return [...new Set(value.filter(v=>typeof v==='string'))].map(v=>create(v,{id:v}));
  }
  if(item.type==='list'){
    if(!Array.isArray(value))return[];
    return value.filter(v=>v&&typeof v==='object'&&!Array.isArray(v)&&typeof v.id==='string')
      .map(v=>create(v.id,v));
  }
  if(item.type==='map'){
    if(!safeValue)return[];
    return Object.entries(value).filter(([,v])=>v&&typeof v==='object'&&!Array.isArray(v))
      .map(([key,v])=>create(key,v));
  }
  return[];
}
function discoveredSources(){
  const result=[...STORAGE];
  // Book and series keys are generated dynamically by the individual
  // lessons, so fixed-name inventories miss them.
  try{
    for(let i=0;i<localStorage.length;i++){
      const key=localStorage.key(i);
      if(!key||result.some(entry=>entry.key===key))continue;
      if(/^nldg-book-[a-z0-9-]{1,150}$/.test(key)||/^nldg-series-[a-z0-9-]{1,150}$/.test(key))
        result.push({category:'series_progress',label:'Book and series lesson progress',key,type:'single'});
    }
  }catch(error){console.warn('Could not inventory every book-series browser key',error);}
  return result;
}
function inventory(){
  const groups=new Map();
  for(const item of discoveredSources()){
    if(!groups.has(item.category))groups.set(item.category,{category:item.category,label:item.label,entries:[],invalid:0});
    const group=groups.get(item.category);
    for(const entry of toRecords(item)){
      try{
        if(!validId(entry.record_id)||JSON.stringify(entry.payload).length>MAX_SIZE)throw Error('invalid');
        // Store the original in browser. Do not modify it during inspection.
        if(!group.entries.some(x=>x.record_id===entry.record_id))group.entries.push(entry);
      }catch{group.invalid++;}
    }
  }
  return [...groups.values()].filter(x=>x.entries.length||x.invalid);
}
let generation=0,writing=false,rerun=false;
let reviewedFileGroups=null; // in-memory only; never persisted or uploaded on selection
const activeInventory=()=>reviewedFileGroups||inventory();
function parseReviewedBackup(text){
  if(typeof text!=='string'||text.length>5_000_000)throw Error('Backup exceeds 5 MB.');
  const data=JSON.parse(text);
  if(data?.format!=='nldg-my-journey-backup-v1'||!Array.isArray(data.categories))
    throw Error('This is not a supported My Journey backup.');
  const allowed=new Set(STORAGE.map(item=>item.category));
  const groups=new Map();
  let total=0;
  for(const category of data.categories){
    if(!allowed.has(category?.category)||!Array.isArray(category.records))continue;
    if(!groups.has(category.category))
      groups.set(category.category,{category:category.category,
        label:CATEGORY_LABELS[category.category]||category.category,entries:[],invalid:0});
    const group=groups.get(category.category);
    for(const row of category.records){
      total++;
      if(total>MAX_RECORDS)throw Error('Backup contains too many entries to import at once.');
      if(row?.category!==category.category||!validId(row.record_id)||
         !row.payload||typeof row.payload!=='object'||Array.isArray(row.payload)||
         JSON.stringify(row.payload).length>MAX_SIZE){
        group.invalid++;continue;
      }
      if(!group.entries.some(x=>x.record_id===row.record_id))
        group.entries.push({category:category.category,record_id:row.record_id,payload:row.payload});
    }
  }
  const result=[...groups.values()].filter(group=>group.entries.length||group.invalid);
  if(!result.length)throw Error('No eligible study records found in this backup.');
  return result;
}
let current={mode:'loading',userId:null,email:null,records:[],message:'Checking account…'};
const publish=next=>{
  current=next;
  document.dispatchEvent(new CustomEvent('nldg:unified-journey-state',{detail:next}));
  render();
};
async function owner(){
  const {data,error}=await journeyClient.auth.getUser();
  if(error&&error.name!=='AuthSessionMissingError')throw error;
  return data?.user||null;
}
async function load(){
  if(writing){rerun=true;return;}
  const ticket=++generation;
  publish({mode:'loading',userId:null,email:null,records:[],message:'Checking your private My Journey account…'});
  try{
    const user=await owner();
    if(ticket!==generation)return;
    if(!user){
      publish({mode:'guest',userId:null,email:null,records:[],message:'You can study without signing in. Your browser-only information stays on this device.'});
      return;
    }
    const records=[];
    for(let page=0;page<8;page++){
      const {data,error}=await journeyClient.from(TABLE)
        .select('category,record_id,payload,version,updated_at')
        .eq('user_id',user.id)
        .order('category',{ascending:true})
        .order('record_id',{ascending:true})
        .range(page*500,page*500+499);
      if(ticket!==generation)return;
      if(error)throw error;
      records.push(...(data||[]));
      if(records.length>MAX_RECORDS)throw Error('Account contains more records than this preview can safely display.');
      if(!data||data.length<500)break;
      if(page===7)throw Error('Account requires paginated review.');
    }
    publish({mode:'account',userId:user.id,email:user.email||null,records,message:'Account study guide available.'});
  }catch(error){
    if(ticket!==generation)return;
    console.error('Unified My Journey account read failed',error);
    publish({mode:'error',userId:null,email:null,records:[],message:'Account information could not be verified. Private records are hidden; browser data has not been changed.'});
  }
}
function grouped(records){
  return records.reduce((map,r)=>{(map[r.category]??=[]).push(r);return map;},{});
}
function guideData(){
  const data=grouped(current.records);
  const latest=(data.history||[]).slice().sort((a,b)=>Number(b.payload?.visitedAt||0)-Number(a.payload?.visitedAt||0))[0];
  const state=(data.study_state||[]).filter(x=>x.payload?.completed!==true).slice().sort((a,b)=>Number(b.payload?.updated||0)-Number(a.payload?.updated||0))[0];
  const resume=state||latest;
  const title=resume?.payload?.title||resume?.payload?.name||'Your next Bible study';
  const url=validHref(resume?.payload?.url);
  const favorites=(data.favorite||[]).slice(0,3);
  const focus=(data.plan||[]).find(x=>x.record_id==='study-focus')?.payload?.focus||'';
  return {title,url,favorites,focus,counts:{
    completed:(data.completion||[]).length,
    reflections:(data.reflection||[]).length+(data.lesson_reflection||[]).length,
    prayers:(data.prayer||[]).length,
    bookmarked:(data.favorite||[]).length
  }};
}
function addAction(parent,text,href){
  const link=document.createElement('a');
  link.className='button secondary';
  link.href=href;
  link.textContent=text;
  parent.append(link);
}
function render(){
  if(!panel)return;
  note(status,current.message);
  if(body)body.replaceChildren();
  const reviewer=document.getElementById('unified-import-launch');
  const refresh=document.getElementById('unified-guide-refresh');
  const backupUpload=document.getElementById('unified-backup-upload');
  if(reviewer)reviewer.hidden=current.mode!=='account';
  if(refresh)refresh.hidden=current.mode!=='account';
  if(backupUpload)backupUpload.hidden=current.mode!=='account';
  if(review&&current.mode!=='account'){
    review.hidden=true;reviewList?.replaceChildren();reviewedFileGroups=null;
    const fileInput=document.getElementById('unified-backup-file');
    if(fileInput)fileInput.value='';
  }
  if(!body)return;
  if(current.mode==='loading'||current.mode==='error'){
    const p=document.createElement('p');p.textContent='We are keeping private study information hidden until account access is confirmed.';body.append(p);return;
  }
  if(current.mode==='guest'){
    const p=document.createElement('p');p.textContent='Sign in above to build a personal study guide you can open on another device. Browser-only entries will never transfer without your review and permission.';body.append(p);
    return;
  }
  const guide=guideData();
  const welcome=document.createElement('div');welcome.className='unified-guide-welcome';
  const heading=document.createElement('h3');heading.textContent=guide.focus?'Your study focus: '+String(guide.focus).slice(0,150):'Your next step in Scripture';
  const intro=document.createElement('p');intro.textContent='A study guide for reading, reflecting, praying, and returning to what matters.';
  welcome.append(heading,intro);
  const cards=document.createElement('div');cards.className='unified-guide-cards';
  const continueCard=document.createElement('article');continueCard.className='unified-guide-card';
  const label=document.createElement('small');label.textContent='CONTINUE YOUR STUDY';
  const title=document.createElement('h4');title.textContent=guide.title;
  const desc=document.createElement('p');desc.textContent='Return to the study you opened or last worked on.';
  continueCard.append(label,title,desc);
  addAction(continueCard,'Continue reading',guide.url);
  const reflectCard=document.createElement('article');reflectCard.className='unified-guide-card';
  reflectCard.innerHTML='<small>PAUSE & REFLECT</small><h4>What is God teaching me?</h4><p>Write down what stood out, questions worth exploring, and your next step.</p>';
  addAction(reflectCard,'Open reflection journal','#reflection-form');
  const prayCard=document.createElement('article');prayCard.className='unified-guide-card';
  prayCard.innerHTML='<small>PRAY WITH PURPOSE</small><h4>Carry your reflections into prayer.</h4><p>Return to the requests and people you are praying for.</p>';
  addAction(prayCard,'Open prayer journal','#prayer-form');
  cards.append(continueCard,reflectCard,prayCard);
  const counts=document.createElement('p');counts.className='unified-guide-counts';
  counts.textContent=guide.counts.completed+' completed • '+guide.counts.bookmarked+' favorites • '+guide.counts.reflections+' reflections • '+guide.counts.prayers+' prayers in this account preview';
  body.append(welcome,cards,counts);
  const focusForm=document.createElement('form');
  focusForm.id='unified-study-focus-form';focusForm.className='unified-study-focus-form';
  const focusLabel=document.createElement('label');
  focusLabel.textContent='What Scripture or theme are you focusing on?';
  const focusInput=document.createElement('input');
  focusInput.type='text';focusInput.name='focus';focusInput.maxLength=240;
  focusInput.placeholder='e.g., The Sermon on the Mount';focusInput.required=true;
  focusInput.value=String(guide.focus).slice(0,240);
  const focusButton=document.createElement('button');
  focusButton.type='submit';focusButton.className='button secondary';
  focusButton.textContent='Save my study focus';
  const focusStatus=document.createElement('p');
  focusStatus.id='unified-study-focus-status';focusStatus.setAttribute('role','status');
  focusForm.append(focusLabel,focusInput,focusButton,focusStatus);
  focusForm.addEventListener('submit',async event=>{
    event.preventDefault();
    const focus=focusInput.value.trim();
    if(!focus||focus.length>240)return;
    focusButton.disabled=true;focusStatus.textContent='Saving focus to your account…';
    try{
      await saveRecord('plan','study-focus',{focus});
      note(document.getElementById('unified-study-focus-status'),'Account focus saved and verified. Refresh another signed-in device to see it.');
    }catch(error){
      console.error('Study guide focus did not save',error);
      focusStatus.textContent='Could not confirm the account save. If another device changed this focus, refresh your guide and retry.';
    }finally{focusButton.disabled=false;}
  });
  const questions=document.createElement('div');questions.className='unified-guide-questions';
  const qh=document.createElement('h4');qh.textContent='Study with intention';
  const qp=document.createElement('p');qp.textContent='What does this passage reveal about God? What questions do I need to explore? How will I respond in faith and action?';
  questions.append(qh,qp);
  body.append(focusForm,questions);
  const recentReflections=(current.records||[]).filter(r=>r.category==='reflection'||r.category==='lesson_reflection')
    .slice().sort((a,b)=>Date.parse(b.updated_at||0)-Date.parse(a.updated_at||0));
  const recentReflection=recentReflections[0]?.payload;
  const recentMemory=(current.records||[]).filter(r=>r.category==='memory')
    .slice().sort((a,b)=>Date.parse(b.updated_at||0)-Date.parse(a.updated_at||0))[0]?.payload;
  if(recentReflection||recentMemory||guide.favorites.length){
    const notebook=document.createElement('section');notebook.className='unified-guide-notebook';
    const nh=document.createElement('h4');nh.textContent='From your study notebook';notebook.append(nh);
    if(recentReflection){
      const p=document.createElement('p');const label=document.createElement('strong');
      label.textContent='Recent reflection: ';
      const text=recentReflection.learned||recentReflection.answers?.stoodOut||recentReflection.title||'Return to your reflection journal.';
      p.append(label,document.createTextNode(String(text).slice(0,260)));notebook.append(p);
    }
    if(recentMemory){
      const p=document.createElement('p'),label=document.createElement('strong');label.textContent='Scripture memory: ';
      p.append(label,document.createTextNode(String(recentMemory.reference||recentMemory.title||'Saved verse').slice(0,170)));notebook.append(p);
    }
    if(guide.favorites.length){
      const p=document.createElement('p');p.textContent='Saved studies to revisit:';notebook.append(p);
      const links=document.createElement('div');links.className='unified-guide-favorites';
      for(const favorite of guide.favorites){
        const item=(window.NLDG_CONTENT||[]).find(x=>x.id===favorite.record_id);
        const link=document.createElement('a');
        link.href=validHref(item?.url||favorite.payload?.url);
        link.textContent=String(item?.title||favorite.record_id).slice(0,100);
        links.append(link);
      }
      notebook.append(links);
    }
    body.append(notebook);
  }
  const blurb=document.createElement('p');blurb.className='unified-guide-footnote';
  blurb.textContent='Account transfer preview: only information you explicitly transferred appears above. Editing across every study page is still being integrated. Existing account journal notes remain in the separate, working Notes area below.';
  body.append(blurb);
}
function showImport(){
  if(current.mode!=='account'||!review||!reviewList)return;
  const groups=activeInventory();
  reviewList.replaceChildren();
  if(!groups.length){note(importStatus,'No eligible browser-only study records were found on this website address.');review.hidden=true;return;}
  for(const group of groups){
    const row=document.createElement('label');row.className='unified-import-option';
    const input=document.createElement('input');input.type='checkbox';input.value=group.category;input.name='journey-transfer-category';
    const span=document.createElement('span');
    span.textContent=group.label+' — '+group.entries.length+' item(s)'+(group.invalid?' ('+group.invalid+' too large or invalid; will not transfer)':'');
    row.append(input,span);reviewList.append(row);
  }
  review.hidden=false;
  note(importStatus,reviewedFileGroups
    ?'Review the selected backup categories. This may contain another person’s records; confirm ownership. Nothing uploads until you approve.'
    :'Review the browser categories. This browser may contain another family member’s records. Nothing is selected or transferred automatically.');
}
async function importSelected(categories){
  if(current.mode!=='account'||!current.userId)throw Error('Sign in before transferring.');
  if(writing)throw Error('An account transfer is already in progress.');
  const chosen=new Set(categories);
  const groups=activeInventory().filter(group=>chosen.has(group.category));
  if(!groups.length)throw Error('Select at least one available category.');
  const selected=groups.flatMap(group=>group.entries);
  if(selected.length>MAX_RECORDS)throw Error('Too many records selected. Transfer fewer categories at once.');
  writing=true;
  const before=current,uid=current.userId;
  let confirmed=0;
  try{
    const user=await owner();
    if(!user||user.id!==uid)throw Error('Your sign-in changed. No browser records were modified.');
    for(let offset=0;offset<selected.length;offset+=50){
      const batch=selected.slice(offset,offset+50).map(row=>({user_id:uid,...row}));
      const {error}=await journeyClient.from(TABLE).upsert(batch,{onConflict:'user_id,category,record_id',ignoreDuplicates:true});
      if(error)throw error;
      // Verify each imported batch via owner-scoped readback. Never claim
      // successful transfer merely because the write request returned 2xx.
      const check=await journeyClient.from(TABLE)
        .select('category,record_id').eq('user_id',uid)
        .in('category',[...new Set(batch.map(row=>row.category))])
        .in('record_id',[...new Set(batch.map(row=>row.record_id))]);
      if(check.error)throw check.error;
      for(const row of batch){
        if(!(check.data||[]).some(saved=>saved.category===row.category&&saved.record_id===row.record_id))
          throw Error('Some transferred records could not be verified. Browser originals remain intact.');
      }
      confirmed+=batch.length;
    }
  }finally{
    writing=false;
    if(rerun)rerun=false;
    await load();
  }
  if(current.mode!=='account'||current.userId!==before.userId)
    throw Error('Account changed during transfer. Browser originals remain intact.');
  return {confirmed,selected:selected.length};
}
const getRecord=(category,recordId)=>current.mode==='account'
  ?current.records.find(r=>r.category===category&&r.record_id===recordId)||null
  :null;
const getItems=category=>current.mode==='account'
  ?current.records.filter(r=>r.category===category).map(r=>({
    ...(r.payload&&typeof r.payload==='object'?r.payload:{}),
    id:r.record_id,recordId:r.record_id,version:r.version,updatedAt:r.updated_at
  }))
  :[];
async function removeRecord(category,recordId){
  if(current.mode!=='account'||!current.userId)throw Error('Sign in to remove account content.');
  if(!STORAGE.some(x=>x.category===category)||!validId(recordId))throw Error('Invalid account record.');
  if(writing)throw Error('Another account change is in progress.');
  const uid=current.userId;
  writing=true;
  try{
    const user=await owner();
    if(!user||user.id!==uid)throw Error('Account changed. Refresh before deleting.');
    const {data,error}=await journeyClient.from(TABLE).delete()
      .eq('user_id',uid).eq('category',category).eq('record_id',recordId)
      .select('record_id');
    if(error)throw error;
    if(!Array.isArray(data))throw Error('The account did not confirm the delete request.');
    // An already-removed record may return zero rows. Confirm with readback.
  }finally{writing=false;}
  await load();
  if(current.mode!=='account'||current.userId!==uid||
    current.records.some(r=>r.category===category&&r.record_id===recordId))
    throw Error('Could not confirm account deletion. Refresh and check before retrying.');
  return true;
}
async function saveRecord(category,recordId,payload){
  if(current.mode!=='account'||!current.userId)throw Error('Sign in to save your study focus.');
  const permitted=new Set(STORAGE.map(item=>item.category));
  if(!permitted.has(category)||!validId(recordId)||!payload||typeof payload!=='object'||Array.isArray(payload))
    throw Error('Invalid study record.');
  if(JSON.stringify(payload).length>MAX_SIZE)throw Error('This study record is too large to save.');
  if(writing)throw Error('Another account change is in progress.');
  const uid=current.userId;
  const previous=current.records.find(r=>r.category===category&&r.record_id===recordId);
  const nextVersion=previous?Number(previous.version)+1:1;
  const nextRow={user_id:uid,category,record_id:recordId,payload,version:nextVersion,updated_at:new Date().toISOString()};
  writing=true;
  try{
    const user=await owner();
    if(!user||user.id!==uid)throw Error('Account changed. Reload your study guide.');
    if(previous){
      const {data,error}=await journeyClient.from(TABLE).update({
        payload:nextRow.payload,version:nextVersion,updated_at:nextRow.updated_at
      }).eq('user_id',uid).eq('category',category).eq('record_id',recordId)
        .eq('version',previous.version).select('record_id,version');
      if(error)throw error;
      if(!Array.isArray(data)||data.length!==1||Number(data[0].version)!==nextVersion)
        throw Error('This record changed on another device. Refresh before trying again.');
    }else{
      const {data,error}=await journeyClient.from(TABLE).insert(nextRow).select('record_id,version');
      if(error)throw error;
      if(!Array.isArray(data)||data.length!==1||Number(data[0].version)!==nextVersion)
        throw Error('The account did not confirm the new study record.');
    }
  }finally{writing=false;}
  await load();
  if(current.mode!=='account'||current.userId!==uid||
      !current.records.some(r=>r.category===category&&r.record_id===recordId&&Number(r.version)===nextVersion&&
        sameJson(r.payload,payload)))
    throw Error('Could not confirm saved study focus from account storage.');
  return true;
}
function exportBrowserBackup(){
  const groups=inventory();
  const out={format:'nldg-my-journey-backup-v1',exportedAt:new Date().toISOString(),
    warning:'Private personal study information. Store this file securely.',
    categories:groups.map(group=>({category:group.category,records:group.entries}))};
  const blob=new Blob([JSON.stringify(out,null,2)],{type:'application/json;charset=utf-8'});
  const url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download=['nldg','my-journey','browser-backup'].join('-')+'.json';
  document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),5000);
  return groups.reduce((n,g)=>n+g.entries.length,0);
}
document.getElementById('unified-backup-file')?.addEventListener('change',async event=>{
  const input=event.target;
  const file=input.files?.[0];
  if(!file)return;
  if(current.mode!=='account'){note(importStatus,'Sign in before reviewing a private study backup.');input.value='';return;}
  if(file.size>5_000_000){
    note(importStatus,'Backup exceeds the 5 MB review limit. No records were uploaded.');
    input.value='';return;
  }
  try{
    const groups=parseReviewedBackup(await file.text());
    reviewedFileGroups=groups;
    note(importStatus,'Backup reviewed: '+groups.reduce((n,g)=>n+g.entries.length,0)+' eligible record(s). Choose categories before uploading.');
    showImport();
  }catch(error){
    console.error('My Journey backup review failed',error);
    reviewedFileGroups=null;
    note(importStatus,'Could not review this backup file. No account data was changed. Confirm it is a My Journey JSON backup.');
    if(review)review.hidden=true;
  }finally{input.value='';}
});
document.getElementById('unified-import-launch')?.addEventListener('click',()=>{
  reviewedFileGroups=null;
  showImport();
});
document.getElementById('unified-import-cancel')?.addEventListener('click',()=>{
  if(review)review.hidden=true;
  note(importStatus,'Transfer cancelled. Browser data remains unchanged.');
});
document.getElementById('unified-import-confirm')?.addEventListener('click',async e=>{
  if(current.mode!=='account')return;
  const categories=[...reviewList.querySelectorAll('input:checked')].map(x=>x.value);
  if(!categories.length){note(importStatus,'Select one or more categories first.');return;}
  const selected=activeInventory().filter(g=>categories.includes(g.category));
  const total=selected.reduce((n,g)=>n+g.entries.length,0);
  if(!window.confirm('Transfer '+total+' selected browser record(s) into the currently signed-in account? Confirm these belong to you. Existing account records will NOT be overwritten; the browser originals will remain here.'))return;
  const button=e.currentTarget;button.disabled=true;
  note(importStatus,'Transferring and checking your selected records…');
  try{
    const result=await importSelected(categories);
    note(importStatus,result.confirmed+' account records verified. Existing account records kept their values; browser originals remain unchanged. Refresh another signed-in device to check.');
    if(review)review.hidden=true;
    reviewedFileGroups=null;
  }catch(error){
    console.error('My Journey transfer did not fully verify',error);
    note(importStatus,'The transfer was not fully verified. Some records may have saved; refresh your account before retrying. Your browser originals were not changed.');
  }finally{button.disabled=false;}
});
document.getElementById('unified-backup-browser')?.addEventListener('click',()=>{
  if(!window.confirm('Download a private backup containing available notes, reflections, prayers, study history and profile information from this browser? Only do this if the records are yours. Keep the file secure.'))return;
  const count=exportBrowserBackup();
  note(importStatus,'Exported a private backup of '+count+' eligible browser records. Keep the file secure; existing browser data has not changed.');
});
document.getElementById('unified-guide-refresh')?.addEventListener('click',()=>load());
document.addEventListener('nldg:account-notes-lock',()=>{
  generation++;
  publish({mode:'loading',userId:null,email:null,records:[],message:'Updating account access…'});
});
const refreshIfClean=()=>{
  if(current.mode!=='account')return;
  const field=document.querySelector('#unified-study-focus-form input[name="focus"]');
  const saved=String(guideData().focus||'');
  // Preserve unsaved typing when iOS foreground/auth events fire.
  if(field&&field.value.trim()!==saved.trim())return;
  load();
};
journeyClient.auth.onAuthStateChange((event,session)=>{
  if(event==='SIGNED_OUT'||(event==='SIGNED_IN'&&session?.user?.id!==current.userId)){
    generation++;
    publish({mode:'loading',userId:null,email:null,records:[],message:'Updating account access…'});
    setTimeout(load,0);
  }
  else if(event==='INITIAL_SESSION'||event==='USER_UPDATED')setTimeout(load,0);
  else if(event==='SIGNED_IN')setTimeout(refreshIfClean,400);
});
document.addEventListener('visibilitychange',()=>{
  if(!document.hidden&&current.mode==='account')setTimeout(refreshIfClean,400);
});
window.NLDG_UNIFIED_JOURNEY={
  getState:()=>current,refresh:load,inventory,importSelected,saveRecord,removeRecord,getRecord,getItems,parseReviewedBackup
};
render();load();
