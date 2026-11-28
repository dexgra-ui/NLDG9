(function(){
const STUDIES='nldg-ministry-assistant-sessions-v7',GOALS='nldg-journey-goals-v1',REFLECTIONS='nldg-journey-reflections-v1',MEMORY='nldg-journey-memory-v1',PRAYERS='nldg-prayers-v1';
const read=(k,f=[])=>{try{return JSON.parse(localStorage.getItem(k)||JSON.stringify(f))}catch{return f}},write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}},esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const studies=()=>read(STUDIES,[]),goals=()=>read(GOALS,[]),browserReflections=()=>read(REFLECTIONS,[]),memory=()=>read(MEMORY,[]),prayers=()=>read(PRAYERS,[]);
let reflectionAccess={mode:'loading',userId:null,entries:[]};
let browserReflectionsVisible=false;
const visibleReflections=()=>reflectionAccess.mode==='account'?reflectionAccess.entries:(reflectionAccess.mode==='guest'&&browserReflectionsVisible?browserReflections():[]);
function renderReflectionAccess(){
 const panel=document.getElementById('reflection-access-panel');
 const form=document.getElementById('reflection-form');
 const refresh=document.getElementById('refresh-account-reflections');
 if(!panel||!form)return;
 const mode=reflectionAccess.mode;
 form.hidden=mode!=='account'&&mode!=='guest';
 if(refresh)refresh.hidden=mode!=='account';
 const save=form.querySelector('button[type="submit"]');
 if(save)save.textContent=mode==='account'?'Save Reflection to My Account':'Save Reflection in This Browser';
 if(mode==='account'){
   panel.textContent=reflectionAccess.entries.length
     ?'Showing reflections saved to this account. Refresh to see changes made on another device.'
     :browserReflections().length
       ?'No account reflections yet. Your older browser reflections are separate; review and import only your own entries below.'
       :'No account reflections yet. New reflections will be saved to your account and available on other devices.';
 }else if(mode==='guest'){
   panel.textContent='Signed out: new reflections are saved only in this browser. They are not backed up or shared with another device.';
 }else if(mode==='error'){
   panel.innerHTML='<p>Could not verify reflection account access. Private reflections are hidden. <button type="button" class="button secondary" data-reflection-retry>Try again</button></p>';
 }else panel.textContent='Checking account access before showing personal reflections…';
}
const studyById=(id,list=studies())=>list.find(x=>x.id===id);
function studyName(id,list){const s=studyById(id,list);return s?(s.title||s.study?.ref||'Saved study'):''}
function renderStudyLinks(list){document.querySelectorAll('.journey-study-link').forEach(select=>{const value=select.value;select.innerHTML='<option value="">Link to a saved study (optional)</option>'+list.map(s=>`<option value="${esc(s.id)}">${esc(s.title||s.study?.ref||'Saved study')}</option>`).join('');select.value=value})}
function render(){
 const s=studies(),g=goals(),r=visibleReflections(),m=memory(),p=prayers(),recent=s.slice().sort((a,b)=>new Date(b.updated||b.created)-new Date(a.updated||a.created))[0],active=p.filter(x=>!x.answered),answered=p.filter(x=>x.answered);
 renderStudyLinks(s);
 document.querySelector('#journey-continue').innerHTML=recent?`<span>Continue your journey</span><h3>${esc(recent.title||recent.study?.ref||'Bible study')}</h3><p>${esc(recent.study?.ref||'Saved study')}</p><a class="button primary" href="study-library.html">Continue Study</a>`:`<span>Continue your journey</span><h3>Start a Bible study</h3><p>Your latest study will appear here.</p><a class="button primary" href="ministry-assistant.html">Open Bible Study</a>`;
 document.querySelector('#journey-prayer').innerHTML=`<span>Prayer focus</span><h3>${active.length} active request${active.length===1?'':'s'}</h3><p>${active[0]?esc(active[0].title):'Bring a concern before God and record it in your journal.'}</p><a class="button secondary" href="#prayer-form">Open Prayer Journal</a>`;
 document.querySelector('#journey-goal').innerHTML=`<span>Current goals</span><h3>${g.filter(x=>!x.complete).length} in progress</h3><p>Keep moving in steady, faithful steps.</p><a class="button secondary" href="#goal-form">Add a Goal</a>`;
 document.querySelector('#journey-memory').innerHTML=`<span>Scripture memory</span><h3>${m.length} verse${m.length===1?'':'s'}</h3><p>${m[0]?esc(m[0].reference):'Add a verse you want to carry with you.'}</p><a class="button secondary" href="#memory-form">Review Verses</a>`;
 renderReflectionAccess();renderGoals(g,s);renderReflections(r,s);renderMemory(m);renderTestimonies(answered,s);renderTimeline(s,g,r,m,p)
}
function linkedStudy(id,list){const name=studyName(id,list);return name?`<p class="journey-linked">Linked study: ${esc(name)}</p>`:''}
function renderGoals(list,s){document.querySelector('#journey-goals').innerHTML=list.length?list.map(x=>`<article><small>${esc(x.category)}</small><h3>${esc(x.title)}</h3>${linkedStudy(x.studyId,s)}<div class="journey-progress"><span style="width:${Math.max(0,Math.min(100,x.progress||0))}%"></span></div><p>${Math.max(0,Math.min(100,Number(x.progress)||0))}% complete</p><div class="journey-actions"><button data-goal-progress="${esc(x.id)}">Update progress</button><button data-goal-complete="${esc(x.id)}">${x.complete?'Reopen':'Complete'}</button><button data-goal-delete="${esc(x.id)}">Delete</button></div></article>`).join(''):'<p class="journey-empty">No goals yet.</p>'}
function renderReflections(list,s){
 const container=document.querySelector('#journey-reflections');
 if(!container)return;
 if(reflectionAccess.mode==='loading'||reflectionAccess.mode==='error'){
   container.innerHTML='<p class="journey-empty">Personal reflections are hidden until account access is verified.</p>';return;
 }
 if(reflectionAccess.mode==='guest'&&!browserReflectionsVisible){
   container.innerHTML='<p class="journey-empty">Older browser reflections may belong to someone else using this device. <button type="button" class="button secondary" data-reflection-show-browser>Show browser reflections</button></p>';
   return;
 }
 const account=reflectionAccess.mode==='account';
 container.innerHTML=list.length?list.slice(0,50).map(x=>'<article><small>'+new Date(x.created).toLocaleDateString()+'</small><h3>'+esc(x.title)+'</h3>'+linkedStudy(x.studyId,s)+'<p>'+esc(x.learned)+'</p>'+(x.response?'<p><strong>Response:</strong> '+esc(x.response)+'</p>':'')+'<div class="journey-actions"><button type="button" data-reflection-delete="'+esc(x.id)+'">'+(account?'Delete account reflection':'Delete browser reflection')+'</button></div></article>').join(''):'<p class="journey-empty">No reflections in this '+(account?'account':'browser')+' yet.</p>';
}
function renderMemory(list){document.querySelector('#journey-memory-list').innerHTML=list.length?list.map(x=>`<article><small>${esc(x.translation||'')}</small><h3>${esc(x.reference)}</h3><p>${esc(x.text)}</p><p>Confidence: ${Math.max(1,Math.min(5,Number(x.confidence)||1))}/5${x.lastReviewed?` · Reviewed ${new Date(x.lastReviewed).toLocaleDateString()}`:''}</p><div class="journey-actions"><button data-memory-review="${esc(x.id)}">Review</button><button data-memory-reset="${esc(x.id)}">Reset confidence</button><button data-memory-delete="${esc(x.id)}">Delete</button></div></article>`).join(''):'<p class="journey-empty">No memory verses yet.</p>'}
function renderTestimonies(list,s){document.querySelector('#journey-testimonies').innerHTML=list.length?list.sort((a,b)=>(b.answeredAt||0)-(a.answeredAt||0)).map(x=>`<article><small>${esc(x.category||'Prayer')} · Answered ${new Date(x.answeredAt||x.createdAt).toLocaleDateString()}</small><h3>${esc(x.title)}</h3>${x.details?`<p>${esc(x.details)}</p>`:''}${x.scripture?`<p><strong>Scripture:</strong> ${esc(x.scripture)}</p>`:''}${linkedStudy(x.studyId,s)}<div class="journey-actions"><button data-prayer-reopen="${esc(x.id)}">Mark Active</button></div></article>`).join(''):'<p class="journey-empty">Answered prayers will appear here as testimonies.</p>'}
function renderTimeline(s,g,r,m,p){const items=[...s.map(x=>({date:x.updated||x.created,title:x.title||x.study?.ref||'Bible study',type:'Study'})),...g.map(x=>({date:x.updated||x.created,title:x.title,type:x.complete?'Goal completed':'Goal'})),...r.map(x=>({date:x.created,title:x.title,type:'Reflection'})),...m.map(x=>({date:x.lastReviewed||x.created,title:x.reference,type:x.lastReviewed?'Scripture reviewed':'Memory verse'})),...p.map(x=>({date:x.answeredAt||x.createdAt,title:x.title,type:x.answered?'Answered prayer':'Prayer'}))].filter(x=>x.date).sort((a,b)=>new Date(b.date)-new Date(a.date)).slice(0,16);document.querySelector('#journey-timeline').innerHTML=items.length?items.map(x=>`<article class="timeline-entry"><small>${esc(x.type)} · ${new Date(x.date).toLocaleDateString()}</small><h3>${esc(x.title)}</h3></article>`).join(''):'<p class="journey-empty">Your journey timeline will grow as you study, pray, reflect, and set goals.</p>'}

const message=(formId,success,action='save')=>{
  const element=document.getElementById(formId+'-status');
  if(element)element.textContent=success?'Saved on this device.':`Could not ${action}. Your existing records were not changed. Please check browser storage and try again.`;
};
for(const id of ['goal-form','reflection-form','memory-form']){
  const form=document.getElementById(id);
  if(form&&!document.getElementById(id+'-status')){
    const notice=document.createElement('p');
    notice.id=id+'-status';notice.setAttribute('role','status');notice.setAttribute('aria-live','polite');
    form.insertAdjacentElement('afterend',notice);
  }
}
document.querySelector('#goal-form')?.addEventListener('submit',e=>{
  e.preventDefault();
  const list=goals();list.unshift({id:crypto.randomUUID(),title:e.target.title.value.trim(),category:e.target.category.value,studyId:e.target.studyId.value,progress:Number(e.target.progress.value)||0,complete:false,created:new Date().toISOString(),updated:new Date().toISOString()});
  const saved=write(GOALS,list);if(saved){e.target.reset();render()}message('goal-form',saved);
});
document.querySelector('#reflection-form')?.addEventListener('submit',async e=>{
  e.preventDefault();
  const mode=reflectionAccess.mode;
  if(mode!=='account'&&mode!=='guest'){message('reflection-form',false);return;}
  const form=e.target;
  const value=name=>form.elements.namedItem(name)?.value||'';
  const entry={title:value('title').trim(),studyId:value('studyId'),learned:value('learned').trim(),response:value('response').trim(),created:new Date().toISOString()};
  const status=document.getElementById('reflection-form-status');
  if(mode==='guest'){
    const list=browserReflections();
    list.unshift({id:crypto.randomUUID(),...entry});
    const saved=write(REFLECTIONS,list);
    if(saved){browserReflectionsVisible=true;form.reset();render();}
    if(status)status.textContent=saved?'Reflection saved in this browser only.':'Could not save the browser reflection. Your text remains in the form.';
    return;
  }
  const button=form.querySelector('button[type="submit"]');
  if(button)button.disabled=true;
  if(status)status.textContent='Saving your reflection to your account…';
  try{
    await window.NLDG_ACCOUNT_REFLECTIONS.create(entry);
    form.reset();
    if(status)status.textContent='Account reflection saved and verified. It is available on another signed-in device.';
  }catch(error){
    console.error('Account reflection save failed',error);
    if(status)status.textContent='Could not verify account reflection save. Your text remains in the form.';
  }finally{if(button)button.disabled=false;}
});
document.querySelector('#memory-form')?.addEventListener('submit',e=>{
  e.preventDefault();
  const list=memory();list.unshift({id:crypto.randomUUID(),reference:e.target.reference.value.trim(),text:e.target.text.value.trim(),translation:e.target.translation.value,confidence:1,created:new Date().toISOString(),lastReviewed:null});
  const saved=write(MEMORY,list);if(saved){e.target.reset();render()}message('memory-form',saved);
});
document.addEventListener('click',e=>{
  const t=e.target;if(!t?.dataset)return;
  if(t.dataset.goalProgress){
    const list=goals(),x=list.find(v=>v.id===t.dataset.goalProgress);if(!x)return;
    const p=prompt('Progress percentage:',x.progress||0);
    if(p!==null){x.progress=Math.max(0,Math.min(100,Number(p)||0));x.complete=x.progress===100;x.updated=new Date().toISOString();const saved=write(GOALS,list);if(saved)render();message('goal-form',saved,'update your goal');}
  }
  if(t.dataset.goalComplete){
    const list=goals(),x=list.find(v=>v.id===t.dataset.goalComplete);if(!x)return;
    x.complete=!x.complete;x.progress=x.complete?100:Math.min(x.progress||0,99);x.updated=new Date().toISOString();
    const saved=write(GOALS,list);if(saved)render();message('goal-form',saved,'update your goal');
  }
  if(t.dataset.goalDelete){const saved=write(GOALS,goals().filter(x=>x.id!==t.dataset.goalDelete));if(saved)render();message('goal-form',saved,'remove your goal');}
  if(t.dataset.reflectionShowBrowser&&reflectionAccess.mode==='guest'){browserReflectionsVisible=true;render();return;}
  if(t.dataset.reflectionRetry){window.NLDG_ACCOUNT_REFLECTIONS?.refresh();return;}
  if(t.dataset.reflectionDelete){
    const status=document.getElementById('reflection-form-status');
    if(reflectionAccess.mode==='account'){
      if(!window.confirm('Delete this reflection from your account across devices?'))return;
      t.disabled=true;
      if(status)status.textContent='Deleting account reflection…';
      window.NLDG_ACCOUNT_REFLECTIONS.remove(t.dataset.reflectionDelete)
        .then(()=>{if(status)status.textContent='This reflection is no longer in your account. Refresh other devices to see the change.';})
        .catch(error=>{console.error('Account reflection deletion failed',error);if(status)status.textContent='Could not verify account reflection deletion. Refresh and check the account before retrying.';})
        .finally(()=>{t.disabled=false;});
    }else if(reflectionAccess.mode==='guest'&&browserReflectionsVisible){
      if(!window.confirm('Delete this browser-only reflection?'))return;
      const saved=write(REFLECTIONS,browserReflections().filter(x=>x.id!==t.dataset.reflectionDelete));
      if(saved)render();
      if(status)status.textContent=saved?'Browser reflection deleted.':'Could not delete this browser reflection.';
    }
    return;
  }
  if(t.dataset.memoryReview){
    const list=memory(),x=list.find(v=>v.id===t.dataset.memoryReview);if(!x)return;
    x.lastReviewed=new Date().toISOString();x.confidence=Math.min(5,(x.confidence||1)+1);
    const saved=write(MEMORY,list);if(saved)render();message('memory-form',saved,'update your memory verse');
  }
  if(t.dataset.memoryReset){
    const list=memory(),x=list.find(v=>v.id===t.dataset.memoryReset);if(!x)return;
    x.confidence=1;x.lastReviewed=null;const saved=write(MEMORY,list);if(saved)render();message('memory-form',saved,'update your memory verse');
  }
  if(t.dataset.memoryDelete){const saved=write(MEMORY,memory().filter(x=>x.id!==t.dataset.memoryDelete));if(saved)render();message('memory-form',saved,'remove your memory verse');}
  if(t.dataset.prayerReopen&&window.NLDG_PERSONAL){
    const saved=window.NLDG_PERSONAL.togglePrayer(t.dataset.prayerReopen);
    const status=document.getElementById('prayer-save-status');
    if(status)status.textContent=saved?'Prayer status saved on this device.':'Could not update the prayer; please try again.';
    if(saved)render();
  }
});
document.getElementById('refresh-account-reflections')?.addEventListener('click',async e=>{
  if(reflectionAccess.mode!=='account')return;
  const button=e.currentTarget,status=document.getElementById('reflection-form-status');
  button.disabled=true;
  if(status)status.textContent='Checking your account for the latest reflections…';
  try{
    await window.NLDG_ACCOUNT_REFLECTIONS.refresh();
    const state=window.NLDG_ACCOUNT_REFLECTIONS.getState();
    if(status)status.textContent=state.mode==='account'?'Account reflections refreshed. '+state.entries.length+' reflection(s) saved.':'Account reflections could not be verified.';
  }catch(error){
    console.error('Account reflection refresh failed',error);
    if(status)status.textContent='Could not refresh account reflections.';
  }finally{button.disabled=false;}
});
document.addEventListener('nldg:account-reflections-state',event=>{
  reflectionAccess=event.detail;
  if(reflectionAccess.mode!=='guest')browserReflectionsVisible=false;
  render();
});
document.addEventListener('nldg:prayers-changed',render);
window.addEventListener('storage',event=>{if(event.key===REFLECTIONS&&reflectionAccess.mode==='guest')render();});
render()
})();