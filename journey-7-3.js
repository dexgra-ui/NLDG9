(function(){
const STUDIES='nldg-ministry-assistant-sessions-v7',GOALS='nldg-journey-goals-v1',REFLECTIONS='nldg-journey-reflections-v1',MEMORY='nldg-journey-memory-v1',PRAYERS='nldg-prayers-v1';
const read=(k,f=[])=>{try{return JSON.parse(localStorage.getItem(k)||JSON.stringify(f))}catch{return f}},write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}},esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Account state starts locked; never render browser-owned private entries while
// the shared device's signed-in identity is still being resolved.
let account={mode:'loading',records:[]};
const cloud=()=>window.NLDG_UNIFIED_JOURNEY;
const items=(category,key)=>account.mode==='account'
  ?(cloud()?.getItems(category)||[])
  :account.mode==='guest'?read(key,[]):[];
const studies=()=>items('study_session',STUDIES),goals=()=>items('goal',GOALS),
  reflections=()=>items('reflection',REFLECTIONS),memory=()=>items('memory',MEMORY),
  prayers=()=>items('prayer',PRAYERS);
const eligible=()=>account.mode==='account'||account.mode==='guest';
const cloudSave=(category,id,entry)=>cloud().saveRecord(category,id,entry);
const cloudDelete=(category,id)=>cloud().removeRecord(category,id);
const setMessage=(id,text)=>{const el=document.getElementById(id+'-status');if(el)el.textContent=text;};
const sourceSuffix=()=>account.mode==='account'?'in your account, available across signed-in devices.':'in this browser only.';
const studyById=(id,list=studies())=>list.find(x=>x.id===id);
function studyName(id,list){const s=studyById(id,list);return s?(s.title||s.study?.ref||'Saved study'):''}
function renderStudyLinks(list){document.querySelectorAll('.journey-study-link').forEach(select=>{const value=select.value;select.innerHTML='<option value="">Link to a saved study (optional)</option>'+list.map(s=>`<option value="${esc(s.id)}">${esc(s.title||s.study?.ref||'Saved study')}</option>`).join('');select.value=value})}
function render(){
 for(const id of ['goal-form','reflection-form','memory-form']){
   const form=document.getElementById(id);
   if(form){
     form.hidden=!eligible();
     const submit=form.querySelector('button[type="submit"]');
     if(submit)submit.disabled=!eligible();
   }
 }
 const s=studies(),g=goals(),r=reflections(),m=memory(),p=prayers(),recent=s.slice().sort((a,b)=>new Date(b.updated||b.created)-new Date(a.updated||a.created))[0],active=p.filter(x=>!x.answered),answered=p.filter(x=>x.answered);
 renderStudyLinks(s);
 document.querySelector('#journey-continue').innerHTML=recent?`<span>Continue your journey</span><h3>${esc(recent.title||recent.study?.ref||'Bible study')}</h3><p>${esc(recent.study?.ref||'Saved study')}</p><a class="button primary" href="study-library.html">Continue Study</a>`:`<span>Continue your journey</span><h3>Start a Bible study</h3><p>Your latest study will appear here.</p><a class="button primary" href="ministry-assistant.html">Open Bible Study</a>`;
 document.querySelector('#journey-prayer').innerHTML=`<span>Prayer focus</span><h3>${active.length} active request${active.length===1?'':'s'}</h3><p>${active[0]?esc(active[0].title):'Bring a concern before God and record it in your journal.'}</p><a class="button secondary" href="#prayer-form">Open Prayer Journal</a>`;
 document.querySelector('#journey-goal').innerHTML=`<span>Current goals</span><h3>${g.filter(x=>!x.complete).length} in progress</h3><p>Keep moving in steady, faithful steps.</p><a class="button secondary" href="#goal-form">Add a Goal</a>`;
 document.querySelector('#journey-memory').innerHTML=`<span>Scripture memory</span><h3>${m.length} verse${m.length===1?'':'s'}</h3><p>${m[0]?esc(m[0].reference):'Add a verse you want to carry with you.'}</p><a class="button secondary" href="#memory-form">Review Verses</a>`;
 renderGoals(g,s);renderReflections(r,s);renderMemory(m);renderTestimonies(answered,s);renderTimeline(s,g,r,m,p)
}
function linkedStudy(id,list){const name=studyName(id,list);return name?`<p class="journey-linked">Linked study: ${esc(name)}</p>`:''}
function renderGoals(list,s){document.querySelector('#journey-goals').innerHTML=list.length?list.map(x=>`<article><small>${esc(x.category)}</small><h3>${esc(x.title)}</h3>${linkedStudy(x.studyId,s)}<div class="journey-progress"><span style="width:${Math.max(0,Math.min(100,x.progress||0))}%"></span></div><p>${Math.max(0,Math.min(100,Number(x.progress)||0))}% complete</p><div class="journey-actions"><button data-goal-progress="${esc(x.id)}">Update progress</button><button data-goal-complete="${esc(x.id)}">${x.complete?'Reopen':'Complete'}</button><button data-goal-delete="${esc(x.id)}">Delete</button></div></article>`).join(''):'<p class="journey-empty">No goals yet.</p>'}
function renderReflections(list,s){document.querySelector('#journey-reflections').innerHTML=list.length?list.slice(0,8).map(x=>`<article><small>${new Date(x.created).toLocaleDateString()}</small><h3>${esc(x.title)}</h3>${linkedStudy(x.studyId,s)}<p>${esc(x.learned)}</p>${x.response?`<p><strong>Response:</strong> ${esc(x.response)}</p>`:''}<div class="journey-actions"><button data-reflection-delete="${esc(x.id)}">Delete</button></div></article>`).join(''):'<p class="journey-empty">Your reflections will appear here.</p>'}
function renderMemory(list){document.querySelector('#journey-memory-list').innerHTML=list.length?list.map(x=>`<article><small>${esc(x.translation||'')}</small><h3>${esc(x.reference)}</h3><p>${esc(x.text)}</p><p>Confidence: ${Math.max(1,Math.min(5,Number(x.confidence)||1))}/5${x.lastReviewed?` · Reviewed ${new Date(x.lastReviewed).toLocaleDateString()}`:''}</p><div class="journey-actions"><button data-memory-review="${esc(x.id)}">Review</button><button data-memory-reset="${esc(x.id)}">Reset confidence</button><button data-memory-delete="${esc(x.id)}">Delete</button></div></article>`).join(''):'<p class="journey-empty">No memory verses yet.</p>'}
function renderTestimonies(list,s){document.querySelector('#journey-testimonies').innerHTML=list.length?list.sort((a,b)=>(b.answeredAt||0)-(a.answeredAt||0)).map(x=>`<article><small>${esc(x.category||'Prayer')} · Answered ${new Date(x.answeredAt||x.createdAt).toLocaleDateString()}</small><h3>${esc(x.title)}</h3>${x.details?`<p>${esc(x.details)}</p>`:''}${x.scripture?`<p><strong>Scripture:</strong> ${esc(x.scripture)}</p>`:''}${linkedStudy(x.studyId,s)}<div class="journey-actions"><button data-prayer-reopen="${esc(x.id)}">Mark Active</button></div></article>`).join(''):'<p class="journey-empty">Answered prayers will appear here as testimonies.</p>'}
function renderTimeline(s,g,r,m,p){const items=[...s.map(x=>({date:x.updated||x.created,title:x.title||x.study?.ref||'Bible study',type:'Study'})),...g.map(x=>({date:x.updated||x.created,title:x.title,type:x.complete?'Goal completed':'Goal'})),...r.map(x=>({date:x.created,title:x.title,type:'Reflection'})),...m.map(x=>({date:x.lastReviewed||x.created,title:x.reference,type:x.lastReviewed?'Scripture reviewed':'Memory verse'})),...p.map(x=>({date:x.answeredAt||x.createdAt,title:x.title,type:x.answered?'Answered prayer':'Prayer'}))].filter(x=>x.date).sort((a,b)=>new Date(b.date)-new Date(a.date)).slice(0,16);document.querySelector('#journey-timeline').innerHTML=items.length?items.map(x=>`<article class="timeline-entry"><small>${esc(x.type)} · ${new Date(x.date).toLocaleDateString()}</small><h3>${esc(x.title)}</h3></article>`).join(''):'<p class="journey-empty">Your journey timeline will grow as you study, pray, reflect, and set goals.</p>'}


const message=(formId,success,action='save')=>{
 setMessage(formId,success?'Saved '+sourceSuffix():
  'Could not '+action+'. Your previous records remain unchanged. Please refresh and try again.');
};
for(const id of ['goal-form','reflection-form','memory-form']){
 const form=document.getElementById(id);
 if(form&&!document.getElementById(id+'-status')){
   const notice=document.createElement('p');
   notice.id=id+'-status';notice.setAttribute('role','status');notice.setAttribute('aria-live','polite');
   form.insertAdjacentElement('afterend',notice);
 }
}
function submitRecord(formId,category,key,makeEntry){
 const form=document.getElementById(formId);
 form?.addEventListener('submit',async event=>{
   event.preventDefault();
   if(!eligible()){setMessage(formId,'Account access is not ready. Nothing was saved.');return;}
   const entry=makeEntry(event.target);
   if(!entry){setMessage(formId,'Please complete the required fields.');return;}
   const button=form.querySelector('button[type="submit"]');
   if(button)button.disabled=true;
   try{
     if(account.mode==='account'){
       setMessage(formId,'Saving to your account…');
       await cloudSave(category,entry.id,entry);
     }else{
       const list=read(key,[]);
       list.unshift(entry);
       if(!write(key,list))throw Error('Browser storage unavailable');
       render();
     }
     form.reset();
     message(formId,true);
   }catch(error){
     console.error('My Journey '+category+' save failed',error);
     setMessage(formId,'Could not verify saving. Your text is still in the form.');
   }finally{if(button)button.disabled=false;}
 });
}
submitRecord('goal-form','goal',GOALS,form=>{
 const title=form.elements.namedItem('title')?.value.trim();
 return title?{id:crypto.randomUUID(),title,category:form.elements.namedItem('category').value,
   studyId:form.elements.namedItem('studyId').value,
   progress:Number(form.elements.namedItem('progress').value)||0,
   complete:false,created:new Date().toISOString(),updated:new Date().toISOString()}:null;
});
submitRecord('reflection-form','reflection',REFLECTIONS,form=>{
 const title=form.elements.namedItem('title')?.value.trim(),learned=form.elements.namedItem('learned')?.value.trim();
 return title&&learned?{id:crypto.randomUUID(),title,
   studyId:form.elements.namedItem('studyId').value,learned,
   response:form.elements.namedItem('response').value.trim(),created:new Date().toISOString()}:null;
});
submitRecord('memory-form','memory',MEMORY,form=>{
 const reference=form.elements.namedItem('reference')?.value.trim();
 const text=form.elements.namedItem('text')?.value.trim();
 return reference&&text?{id:crypto.randomUUID(),reference,text,
   translation:form.elements.namedItem('translation').value,
   confidence:1,created:new Date().toISOString(),lastReviewed:null}:null;
});
async function mutate(category,key,id,change,statusId){
 if(!eligible()){setMessage(statusId,'Account access is not ready.');return;}
 const records=category==='goal'?goals():category==='reflection'?reflections():memory();
 const current=records.find(x=>x.id===id);
 if(!current)return;
 try{
   if(account.mode==='account'){
     if(change===null)await cloudDelete(category,id);
     else await cloudSave(category,id,change({...current}));
   }else{
     const list=read(key,[]);
     const next=change===null?list.filter(x=>x.id!==id):
       list.map(x=>x.id===id?change({...x}):x);
     if(!write(key,next))throw Error('Browser storage unavailable');
     render();
   }
   setMessage(statusId,change===null?'Deleted '+sourceSuffix():'Updated '+sourceSuffix());
 }catch(error){
   console.error('My Journey '+category+' change failed',error);
   setMessage(statusId,'Could not verify this change. Refresh your account and try again.');
 }
}
document.addEventListener('click',event=>{
 const target=event.target.closest('[data-goal-progress],[data-goal-complete],[data-goal-delete],[data-reflection-delete],[data-memory-review],[data-memory-reset],[data-memory-delete],[data-prayer-reopen]');
 if(!target)return;
 const d=target.dataset;
 if(d.goalProgress){
   const x=goals().find(row=>row.id===d.goalProgress);
   if(!x)return;
   const raw=window.prompt('Progress percentage:',x.progress||0);
   if(raw===null)return;
   const value=Math.max(0,Math.min(100,Number(raw)||0));
   mutate('goal',GOALS,x.id,row=>({...row,progress:value,complete:value===100,updated:new Date().toISOString()}),'goal-form');
 }
 if(d.goalComplete){
   mutate('goal',GOALS,d.goalComplete,row=>{
     const complete=!row.complete;
     return {...row,complete,progress:complete?100:Math.min(row.progress||0,99),updated:new Date().toISOString()};
   },'goal-form');
 }
 if(d.goalDelete&&window.confirm('Delete this personal goal?')){
   mutate('goal',GOALS,d.goalDelete,null,'goal-form');
 }
 if(d.reflectionDelete&&window.confirm('Delete this personal reflection?')){
   mutate('reflection',REFLECTIONS,d.reflectionDelete,null,'reflection-form');
 }
 if(d.memoryReview){
   mutate('memory',MEMORY,d.memoryReview,row=>({...row,confidence:Math.min(5,(row.confidence||1)+1),lastReviewed:new Date().toISOString()}),'memory-form');
 }
 if(d.memoryReset){
   mutate('memory',MEMORY,d.memoryReset,row=>({...row,confidence:1,lastReviewed:null}),'memory-form');
 }
 if(d.memoryDelete&&window.confirm('Delete this Scripture memory entry?')){
   mutate('memory',MEMORY,d.memoryDelete,null,'memory-form');
 }
 if(d.prayerReopen&&window.NLDG_PERSONAL){
   if(account.mode==='account'){
     const existing=prayers().find(row=>row.id===d.prayerReopen);
     if(existing)cloudSave('prayer',existing.id,{...existing,answered:false,answeredAt:null})
       .then(()=>setMessage('prayer-save','Prayer status saved to your account.'))
       .catch(error=>{console.error('Prayer reopen failed',error);setMessage('prayer-save','Could not confirm prayer update.');});
   }else if(account.mode==='guest'){
     const saved=window.NLDG_PERSONAL.togglePrayer(d.prayerReopen);
     const status=document.getElementById('prayer-save-status');
     if(status)status.textContent=saved?'Prayer updated in this browser.':'Could not update prayer.';
     if(saved)render();
   }
 }
});
document.addEventListener('nldg:unified-journey-state',event=>{
 account=event.detail;
 render();
});
document.addEventListener('nldg:prayers-changed',()=>{if(account.mode==='guest')render();});
window.addEventListener('storage',()=>{if(account.mode==='guest')render();});
const initialAccount=cloud()?.getState();
if(initialAccount)account=initialAccount;
render();
})();