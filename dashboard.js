(function(){
  const api=window.NLDG_PERSONAL;
  if(!api)return;
  const library=()=>window.NLDG_CONTENT||[];
  const byId=id=>library().find(item=>item.id===id);
  const defaultCard=item=>`<article class="unified-content-card"><span class="content-type">${item.type}</span><h3>${item.title}</h3><p>${item.description||''}</p><a href="${item.url}">Open resource →</a></article>`;
  const card=item=>(window.NLDG_CONTENT_CARD||defaultCard)(item);
  const empty=message=>`<article class="dashboard-empty"><p>${message}</p></article>`;
  const badges=['First Study Completed','Seven-Day Reading Streak','Scripture Explorer','Prayer Warrior','Faithful Learner','Family Leader'];
  const escapeHtml=value=>String(value??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#039;');
  const safeLocalHref=value=>{const url=String(value||'');return /^(?:\/?)[a-z0-9][a-z0-9/_-]*\.html(?:\?[a-z0-9_=&%.-]+)?(?:#[a-z0-9_-]+)?$/i.test(url)?url:'study-library.html';};
  const announce=(id,message)=>{const element=document.getElementById(id);if(element)element.textContent=message;};
  let bookLibraryPromise=null;
  // Do not read browser notes into My Journey until account access is resolved.
  let noteAccess={mode:'loading',notes:[],message:'Checking account notes…'};
  let localNotesVisible=false;
  let unifiedAccess={mode:'loading',records:[]};
  const unified=()=>window.NLDG_UNIFIED_JOURNEY;
  const accountMode=()=>unifiedAccess.mode;
  const accountItems=category=>accountMode()==='account'?(unified()?.getItems(category)||[]):[];
  const accountRecord=(category,id)=>accountMode()==='account'?unified()?.getRecord(category,id):null;
  const viewed=(category,guest)=>accountMode()==='account'?accountItems(category):
    accountMode()==='guest'?guest():[];
  const viewedIds=(category,guest)=>accountMode()==='account'?accountItems(category).map(x=>x.id):
    accountMode()==='guest'?guest():[];
  const showPrivate=()=>accountMode()==='account'||accountMode()==='guest';
  const makeStatus=(id,message)=>announce(id,message);
  function renderNoteAccess(){
    const panel=document.getElementById('note-access-panel');
    const body=document.getElementById('note-private-area');
    if(!panel||!body)return;
    const {mode}=noteAccess;
    const refreshButton=document.getElementById('refresh-account-notes');
    if(refreshButton)refreshButton.hidden=mode!=='account';
    if(mode==='account'){
      body.hidden=false;
      const localCount=Array.isArray(api.notes())?api.notes().length:0;
      panel.textContent=noteAccess.notes.length
        ?'Showing notes saved to your account. These can be opened on another device using the same email sign-in.'
        :localCount
          ?`No account notes yet. ${localCount} older browser note(s) are still only on this device. Review and import your own notes below to make them available across devices.`
          :'No account notes yet. Save a new note here to make it available when you sign in on another device.';
    }else if(mode==='guest'){
      body.hidden=!localNotesVisible;
      if(localNotesVisible)panel.textContent='Showing notes saved in this browser only. They are not backed up to an account and may be visible to anyone using this browser profile.';
      else panel.innerHTML='<p>Browser-only notes may be visible to other people using this device. <button type="button" class="button secondary" data-reveal-browser-notes>Show browser notes</button></p>';
    }else{
      body.hidden=true;
      if(mode==='error')panel.innerHTML='<p>Account access could not be verified. Personal notes are hidden to protect them. <button type="button" class="button secondary" data-retry-account-notes>Try again</button></p>';
      else panel.textContent='Checking account access before showing personal notes…';
    }
  }
  function exportAccountNotes(list){
    const text=list.map(note=>[String(note.title||'Untitled note'),String(note.journal||''),String(note.prayer||''),String(note.questions||''),String(note.scriptures||'')].join('\n')).join('\n\n---\n\n');
    const blob=new Blob([text||'No saved account notes.'],{type:'text/plain;charset=utf-8'});
    const url=URL.createObjectURL(blob),a=document.createElement('a');
    a.href=url;a.download='nldg-my-journey-account-notes.txt';document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }

  function profilePhoto(profile){
    const image=document.getElementById('profile-photo-preview');
    const placeholder=document.getElementById('profile-photo-placeholder');
    if(profile.photo){image.src=profile.photo;image.hidden=false;placeholder.hidden=true;}
    else{image.hidden=true;placeholder.hidden=false;}
  }

  function ensureBookProgressSection(){
    const current=document.getElementById('book-progress-grid');
    if(current)return current.closest('section');
    const growth=document.getElementById('growth-tracker')?.closest('section');
    if(!growth)return null;
    const section=document.createElement('section');
    section.className='book-progress-section';
    section.innerHTML='<div class="section-heading"><p class="kicker">Book-by-Book Progress</p><h2>Your journey through all 66 books</h2><p>Completion from each Book-by-Book study stays on this device and now appears here in one place.</p></div><div id="book-progress-summary" class="dashboard-stats" aria-label="Book-by-Book Bible study progress"></div><div id="book-progress-grid" class="unified-content-grid"></div>';
    growth.insertAdjacentElement('afterend',section);
    return section;
  }

  function loadBookLibrary(){
    if(bookLibraryPromise)return bookLibraryPromise;
    bookLibraryPromise=fetch('book-by-book.html')
      .then(response=>{
        if(!response.ok)throw new Error(`Book library request failed with ${response.status}`);
        return response.text();
      })
      .then(html=>{
        const doc=new DOMParser().parseFromString(html,'text/html');
        const books=[...doc.querySelectorAll('.book-card')].map(card=>{
          const title=card.querySelector('h2')?.textContent?.trim()||'';
          const label=card.querySelector('span')?.textContent||'';
          const lessons=Number(label.match(/·\s*(\d+)\s+lessons?/i)?.[1]||0);
          const url=card.querySelector('a[href]')?.getAttribute('href')?.trim()||'';
          if(!title||!lessons||!/^[a-z0-9-]+\.html$/i.test(url))return null;
          const slug=url.replace(/\.html$/i,'');
          return {title,lessons,url,key:url==='james-series.html'?'nldg-series-james':`nldg-book-${slug}`};
        }).filter(Boolean);
        if(!books.length)throw new Error('Book library contained no study cards.');
        return books;
      })
      .catch(error=>{bookLibraryPromise=null;throw error;});
    return bookLibraryPromise;
  }

  function bookProgress(book){
    let completed=[];
    try{
      const saved=accountMode()==='account'
        ?accountRecord('series_progress',book.key)?.payload
        :accountMode()==='guest'?JSON.parse(localStorage.getItem(book.key)||'{"completed":[]}'):{};
      completed=Array.isArray(saved?.completed)?saved.completed:[];
    }catch(e){completed=[];}
    const valid=new Set(completed.map(Number).filter(value=>Number.isInteger(value)&&value>=1&&value<=book.lessons));
    let next=1;
    while(next<=book.lessons&&valid.has(next))next+=1;
    const count=valid.size;
    const complete=count>=book.lessons;
    const parameter=book.url==='james-series.html'?'week':'lesson';
    return {...book,completed:count,complete,nextUrl:complete?book.url:`${book.url}?${parameter}=${Math.min(next,book.lessons)}`};
  }

  async function renderBookProgress(){
    const section=ensureBookProgressSection();
    if(!section)return;
    const summary=section.querySelector('#book-progress-summary');
    const grid=section.querySelector('#book-progress-grid');
    if(!summary||!grid)return;
    if(!summary.childElementCount)summary.innerHTML='<article><span>Book Library</span><strong>Loading…</strong></article>';
    if(!grid.childElementCount)grid.innerHTML=empty('Loading your Book-by-Book progress…');
    try{
      const books=await loadBookLibrary();
      const progress=books.map(bookProgress);
      const started=progress.filter(item=>item.completed>0);
      const finished=progress.filter(item=>item.complete);
      const totalLessons=progress.reduce((sum,item)=>sum+item.lessons,0);
      const completedLessons=progress.reduce((sum,item)=>sum+item.completed,0);
      const percent=totalLessons?Math.round((completedLessons/totalLessons)*100):0;
      summary.innerHTML=`<article><span>Books Started</span><strong>${started.length} of ${books.length}</strong></article><article><span>Books Completed</span><strong>${finished.length}</strong></article><article><span>Lessons Completed</span><strong>${completedLessons} of ${totalLessons}</strong></article><article><span>Overall Progress</span><strong>${percent}%</strong></article>`;
      if(!started.length){
        grid.innerHTML=empty('Your Book-by-Book progress will appear here after you complete a lesson. <a href="book-by-book.html">Choose a book to begin →</a>');
        return;
      }
      grid.innerHTML=started.map(item=>{
        const itemPercent=Math.round((item.completed/item.lessons)*100);
        return `<article class="unified-content-card active-plan-card"><span class="content-type">${item.complete?'Completed':'In progress'}</span><h3>${escapeHtml(item.title)}</h3><p>${item.completed} of ${item.lessons} lessons completed</p><progress max="${item.lessons}" value="${item.completed}" aria-label="${escapeHtml(item.title)} progress"></progress><small>${itemPercent}% complete</small><a href="${escapeHtml(item.nextUrl)}">${item.complete?'Review book':'Continue study'} →</a></article>`;
      }).join('');
    }catch(error){
      summary.innerHTML='<article><span>Book Library</span><strong>Unavailable</strong></article>';
      grid.innerHTML=empty('Book-by-Book progress could not be loaded right now. <a href="book-by-book.html">Open the Book-by-Book library →</a>');
    }
  }

  function render(){
    const profile=accountMode()==='account'
      ?accountRecord('profile','nldg-profile-v2')?.payload||{}
      :accountMode()==='guest'?api.profile():{};
    const favorites=viewedIds('favorite',()=>api.favorites());
    const history=viewed('history',()=>api.history());
    const completed=viewedIds('completion',()=>api.completed());
    const notes=noteAccess.mode==='account'?noteAccess.notes:(noteAccess.mode==='guest'&&localNotesVisible?api.notes():[]);
    const prayers=viewed('prayer',()=>api.prayers());
    const planState=accountMode()==='account'
      ?accountRecord('plan','nldg-plans-v1')?.payload||{active:null,completed:[]}
      :accountMode()==='guest'?api.planState():{active:null,completed:[]};
    const verified=showPrivate();
    const profileForm=document.getElementById('profile-form');
    profileForm.hidden=!verified;
    document.getElementById('prayer-form').hidden=!verified;
    if(!verified)document.getElementById('dashboard-greeting').textContent='Your journey with God.';
    if(!profileForm.dataset.dirty){
      document.getElementById('profile-name').value=profile.name||'';
      document.getElementById('profile-interests').value=(profile.interests||[]).join(', ');
      document.getElementById('profile-translation').value=profile.translation||'NIV';
      document.getElementById('profile-theme').value=profile.theme||'system';
      document.getElementById('profile-goal').value=profile.readingGoal||3;
    }
    profilePhoto(profile);
    document.getElementById('dashboard-greeting').textContent=verified&&profile.name?`Welcome back, ${profile.name}.`:'Your journey with God.';
    const streakDays=accountMode()==='account'
      ?accountRecord('streak','nldg-streak-v1')?.payload?.dates?.length||0
      :accountMode()==='guest'?api.streak():0;
    document.getElementById('stat-streak').textContent=verified?`${streakDays} day${streakDays===1?'':'s'}`:'—';
    document.getElementById('stat-completed').textContent=completed.length;
    document.getElementById('stat-notes').textContent=(noteAccess.mode==='account'||(noteAccess.mode==='guest'&&localNotesVisible))?notes.length:'—';
    document.getElementById('stat-prayers').textContent=prayers.filter(item=>!item.answered).length;
    renderGrowth();
    renderBookProgress();
    const recent=history.slice(0,4).map(item=>byId(item.id)).filter(Boolean);
    document.getElementById('continue-grid').innerHTML=recent.length?recent.map(card).join(''):empty('Open a study or resource and it will appear here.');
    document.getElementById('favorites-grid').innerHTML=favorites.map(byId).filter(Boolean).map(card).join('')||empty('Save studies, articles, devotionals, podcasts, games, and resources.');
    document.getElementById('completed-grid').innerHTML=completed.map(byId).filter(Boolean).map(card).join('')||empty('Completed studies will appear here.');
    document.getElementById('recommendations-grid').innerHTML=accountMode()==='guest'
      ?api.recommendations(4).map(card).join('')
      :empty('Explore studies at your own pace. <a href="study-library.html">Browse the Study Library →</a>');
    renderPlans(planState);
    renderNoteAccess();
    const submitNote=document.querySelector('#quick-note-form button[type="submit"]');
    if(submitNote)submitNote.textContent=noteAccess.mode==='account'?'Save Note to My Account':'Save Note on This Browser';
    renderNotes(notes);
    renderPrayers(prayers);
    renderAchievements();
    document.getElementById('history-list').innerHTML=history.length?history.slice(0,12).map(entry=>`<a href="${escapeHtml(safeLocalHref(entry.url))}"><span>${escapeHtml(entry.type)}</span><strong>${escapeHtml(entry.title)}</strong><small>${new Date(entry.visitedAt).toLocaleString()}</small></a>`).join(''):empty('Recently viewed content will appear here.');
    document.getElementById('prayer-study').innerHTML='<option value="">Link to a study (optional)</option>'+library().filter(item=>item.type==='Study').map(item=>`<option value="${escapeHtml(item.id)}">${escapeHtml(item.title)}</option>`).join('');
  }
  function renderGrowth(){
    const tracker=document.getElementById('growth-tracker');
    if(!tracker||!api.growth)return;
    if(accountMode()!=='guest'){
      tracker.innerHTML='<p class="journey-helper">Engagement indicators are browser-only until unified activity tracking is connected. They are not a measure of faith.</p>';return;
    }
    tracker.innerHTML=api.growth().map(area=>`<article><div><strong>${area.name}</strong><span>${area.value}% engaged</span></div><div class="growth-track" role="progressbar" aria-label="${area.name} engagement" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${area.value}"><span style="width:${area.value}%"></span></div></article>`).join('');
  }
  function renderPlans(state){
    const active=document.getElementById('active-plan');
    const plans=document.getElementById('reading-plans');
    if(state.active){
      const plan=api.plans().find(item=>item.id===state.active.id);
      if(!plan){active.innerHTML=empty('Your saved reading plan is not available in this version. Its browser data has been kept.');}
      else{
        const days=Array.isArray(state.active.completedDays)?state.active.completedDays:[];
        const percent=Math.round((days.length/plan.days)*100);
        active.innerHTML=`<article class="active-plan-card"><span>${percent}% complete</span><h3>${plan.title}</h3><p>Day ${Math.min(state.active.day,plan.days)} of ${plan.days}. ${plan.description}</p><progress max="${plan.days}" value="${days.length}"></progress><button class="button primary" data-plan-day="${state.active.day}">Complete Today’s Reading</button></article>`;
      }
    }else active.innerHTML=empty('Choose a reading plan below to begin.');
    plans.innerHTML=api.plans().map(plan=>`<article class="plan-card"><span>${plan.days} days</span><h3>${plan.title}</h3><p>${plan.description}</p><button class="button secondary" data-start-plan="${plan.id}">Start Plan</button></article>`).join('');
  }

  function renderNotes(list){
    document.getElementById('notes-list').innerHTML=list.length?list.map(note=>`<article><span>${new Date(note.updatedAt).toLocaleDateString()}</span><h3>${escapeHtml(note.title)}</h3>${note.journal?`<p>${escapeHtml(note.journal)}</p>`:''}${note.prayer?`<p><strong>Prayer:</strong> ${escapeHtml(note.prayer)}</p>`:''}${note.questions?`<p><strong>Questions:</strong> ${escapeHtml(note.questions)}</p>`:''}${note.scriptures?`<p><strong>Scriptures:</strong> ${escapeHtml(note.scriptures)}</p>`:''}<button data-delete-note="${escapeHtml(note.id)}">${noteAccess.mode==='account'?'Delete account note':'Delete browser note'}</button></article>`).join(''):empty('Your personal journal entries will appear here.');
  }
  function renderPrayers(list){
    document.getElementById('prayer-list').innerHTML=list.length?list.map(prayer=>`<article class="${prayer.answered?'answered':''}"><span>${escapeHtml(prayer.category)}${prayer.answered?' • Answered':''}</span><h3>${escapeHtml(prayer.title)}</h3>${prayer.details?`<p>${escapeHtml(prayer.details)}</p>`:''}${prayer.scripture?`<p><strong>Scripture:</strong> ${escapeHtml(prayer.scripture)}</p>`:''}${prayer.studyId&&byId(prayer.studyId)?`<a href="${escapeHtml(safeLocalHref(byId(prayer.studyId).url))}">Linked study: ${escapeHtml(byId(prayer.studyId).title)}</a>`:''}<div><button data-answer-prayer="${escapeHtml(prayer.id)}">${prayer.answered?'Mark Active':'Mark Answered'}</button><button data-delete-prayer="${escapeHtml(prayer.id)}">Delete</button></div></article>`).join(''):empty('Add prayer requests and mark them answered as God works.');
  }
  function renderAchievements(){
    if(accountMode()!=='guest'){
      document.getElementById('achievement-grid').innerHTML='<p class="journey-helper">Your study journey is about formation, not earning points. Achievements from this browser are not yet part of the account.</p>';return;
    }
    const earned=new Set(api.achievements());
    document.getElementById('achievement-grid').innerHTML=badges.map(badge=>`<article class="${earned.has(badge)?'earned':''}"><span>${earned.has(badge)?'🏅':'🔒'}</span><h3>${badge}</h3><p>${earned.has(badge)?'Achievement earned.':'Keep growing to unlock this badge.'}</p></article>`).join('');
  }

  const profileForm=document.getElementById('profile-form');
  profileForm.addEventListener('input',()=>{profileForm.dataset.dirty='true';});
  profileForm.addEventListener('change',()=>{profileForm.dataset.dirty='true';});
  profileForm.addEventListener('submit',event=>{
    event.preventDefault();
    if(!showPrivate()){announce('profile-status','Account access is not verified. Your profile was not changed.');return;}
    const form=event.target;
    const button=form.querySelector('button[type="submit"]');
    const save=async photo=>{
      const existing=accountMode()==='account'
        ?accountRecord('profile','nldg-profile-v2')?.payload||{}
        :api.profile();
      const value={...existing,name:document.getElementById('profile-name').value.trim(),
        photo:photo??existing.photo??'',
        interests:document.getElementById('profile-interests').value.split(',').map(v=>v.trim()).filter(Boolean),
        translation:document.getElementById('profile-translation').value,
        theme:document.getElementById('profile-theme').value,
        readingGoal:Number(document.getElementById('profile-goal').value)||3,updatedAt:Date.now()};
      button.disabled=true;
      announce('profile-status',accountMode()==='account'?'Saving your profile to your account…':'Saving profile in this browser…');
      try{
        if(accountMode()==='account')await unified().saveRecord('profile','nldg-profile-v2',value);
        else if(!api.saveProfile(value))throw Error('Browser profile save failed');
        delete form.dataset.dirty;
        render();
        announce('profile-status','Profile saved '+(accountMode()==='account'?'to your account.':'in this browser only.'));
      }catch(error){
        console.error('My Journey profile save failed',error);
        announce('profile-status','Could not verify profile save. Your entered information remains in the form. Oversized photos may require a smaller image.');
      }finally{button.disabled=false;}
    };
    const file=document.getElementById('profile-photo').files[0];
    if(file){
      const reader=new FileReader();
      reader.onload=()=>{void save(reader.result);};
      reader.onerror=()=>announce('profile-status','Could not read that photo. Your profile was not changed.');
      reader.readAsDataURL(file);
    }else void save(null);
  });
  document.getElementById('quick-note-form').addEventListener('submit',async event=>{
    event.preventDefault();
    const mode=noteAccess.mode;
    if(mode!=='account'&&!(mode==='guest'&&localNotesVisible)){
      announce('note-save-status','Account access is not ready. Your note has not been saved.');return;
    }
    const values={title:document.getElementById('note-title').value,journal:document.getElementById('note-journal').value,prayer:document.getElementById('note-prayer').value,questions:document.getElementById('note-questions').value,scriptures:document.getElementById('note-scriptures').value};
    if(mode==='guest'){
      const saved=api.saveNote(values);
      announce('note-save-status',saved?'Note saved in this browser only.':'Could not save your browser note. Your text remains in the form.');
      if(saved){event.target.reset();render();}
      return;
    }
    const button=event.target.querySelector('button[type="submit"]');
    if(button)button.disabled=true;
    announce('note-save-status','Saving your note to your account…');
    try{
      await window.NLDG_ACCOUNT_NOTES.create(values);
      event.target.reset();announce('note-save-status','Account note saved and verified. You can access it using this same email on another device.');
    }catch(error){
      console.error('Account note save failed',error);
      announce('note-save-status','Could not save this note to your account. Your text remains in the form; please try again.');
    }finally{if(button)button.disabled=false;}
  });
  document.getElementById('prayer-form').addEventListener('submit',async event=>{
    event.preventDefault();
    if(!showPrivate()){announce('prayer-save-status','Account access is not verified. Nothing was saved.');return;}
    const form=event.target;
    const value={title:document.getElementById('prayer-title').value,
      category:document.getElementById('prayer-category').value,
      scripture:document.getElementById('prayer-scripture').value,
      studyId:document.getElementById('prayer-study').value,
      details:document.getElementById('prayer-details').value,
      answered:false,createdAt:Date.now()};
    const button=form.querySelector('button[type="submit"]');
    button.disabled=true;
    announce('prayer-save-status','Saving your prayer…');
    try{
      if(accountMode()==='account'){
        const id='prayer-'+crypto.randomUUID();
        await unified().saveRecord('prayer',id,{...value,id});
      }else{
        if(!api.addPrayer(value))throw Error('Browser prayer save failed');
      }
      form.reset();render();
      announce('prayer-save-status',accountMode()==='account'?'Prayer saved to your account.':'Prayer saved in this browser only.');
    }catch(error){
      console.error('My Journey prayer save failed',error);
      announce('prayer-save-status','Could not verify prayer save. Your text remains in the form.');
    }finally{button.disabled=false;}
  });
  document.getElementById('export-notes').addEventListener('click',()=>{
    if(noteAccess.mode==='account')exportAccountNotes(noteAccess.notes);
    else if(noteAccess.mode==='guest'&&localNotesVisible)api.exportNotes();
  });
  document.getElementById('refresh-account-notes')?.addEventListener('click',async event=>{
    if(noteAccess.mode!=='account')return;
    const button=event.currentTarget;
    button.disabled=true;
    announce('note-save-status','Checking the account for the latest notes…');
    try{
      await window.NLDG_ACCOUNT_NOTES.refresh();
      const latest=window.NLDG_ACCOUNT_NOTES.getState();
      announce('note-save-status',latest.mode==='account'
        ?`Account notes refreshed. ${latest.notes.length} note(s) currently saved.`
        :'Could not verify account notes. Please sign in again or try refreshing.');
    }catch(error){
      console.error('Account note refresh failed',error);
      announce('note-save-status','Could not refresh account notes. Please try again.');
    }finally{button.disabled=false;}
  });
  async function updateReadingPlan(action,value){
    if(!showPrivate()){announce('plan-save-status','Account access is not ready; no plan was changed.');return;}
    try{
      if(accountMode()==='guest'){
        const result=action==='start'?api.startPlan(value):api.markPlanDay(value);
        if(!result)throw Error('Browser plan save failed');
      }else{
        const original=accountRecord('plan','nldg-plans-v1')?.payload||{active:null,completed:[]};
        const state=structuredClone(original);
        if(action==='start'){
          const plan=api.plans().find(item=>item.id===value);
          if(!plan)throw Error('Reading plan is unavailable');
          state.active={id:plan.id,day:1,completedDays:[],startedAt:Date.now(),updatedAt:Date.now()};
        }else{
          if(!state.active)throw Error('There is no active reading plan');
          const plan=api.plans().find(item=>item.id===state.active.id);
          if(!plan)throw Error('Reading plan is unavailable');
          const day=Number(value);
          if(!Number.isInteger(day)||day<1||day>plan.days||day!==state.active.day)
            throw Error('Reading progress changed; refresh and try again');
          const days=new Set(state.active.completedDays||[]);
          days.add(day);
          state.active.completedDays=[...days].sort((a,b)=>a-b);
          state.active.day=Math.min(day+1,plan.days);
          state.active.updatedAt=Date.now();
          if(days.size>=plan.days){
            state.completed=[...(state.completed||[]),{...state.active,completedAt:Date.now()}];
            state.active=null;
          }
        }
        await unified().saveRecord('plan','nldg-plans-v1',state);
      }
      announce('plan-save-status','Reading plan saved '+(accountMode()==='account'?'to your account.':'in this browser only.'));
      render();
    }catch(error){
      console.error('My Journey reading plan update failed',error);
      announce('plan-save-status','Could not verify reading plan changes. Refresh the account before retrying.');
    }
  }
  async function changePrayer(id,remove=false){
    if(!showPrivate()){announce('prayer-save-status','Account access is not ready.');return;}
    if(remove&&!window.confirm('Delete this prayer request?'))return;
    try{
      if(accountMode()==='account'){
        const current=accountItems('prayer').find(x=>x.id===id);
        if(!current)return;
        if(remove)await unified().removeRecord('prayer',id);
        else await unified().saveRecord('prayer',id,{
          ...current,answered:!current.answered,
          answeredAt:current.answered?null:Date.now()
        });
      }else{
        const result=remove?api.removePrayer(id):api.togglePrayer(id);
        if(!result)throw Error('Browser prayer change failed');
      }
      render();
      announce('prayer-save-status',(remove?'Prayer deleted':'Prayer status updated')+
        (accountMode()==='account'?' in your account.':' in this browser only.'));
    }catch(error){
      console.error('My Journey prayer change failed',error);
      announce('prayer-save-status','Could not verify your prayer change. Refresh the account and try again.');
    }
  }
  document.addEventListener('click',event=>{
    const target=event.target;
    if(target.matches('[data-start-plan]')){void updateReadingPlan('start',target.dataset.startPlan);}
    if(target.matches('[data-plan-day]')){void updateReadingPlan('day',target.dataset.planDay);}
    if(target.matches('[data-reveal-browser-notes]')&&noteAccess.mode==='guest'){localNotesVisible=true;render();return;}
    if(target.matches('[data-retry-account-notes]')){window.NLDG_ACCOUNT_NOTES?.refresh();return;}
    if(target.matches('[data-delete-note]')){
      if(noteAccess.mode==='account'){
        if(!window.confirm('Delete this note from your account? This will remove it across devices.'))return;
        target.disabled=true;
        announce('note-save-status','Deleting your account note…');
        window.NLDG_ACCOUNT_NOTES.remove(target.dataset.deleteNote)
          .then(()=>announce('note-save-status','This note is no longer in your account. It will disappear on other devices after refreshing.'))
          .catch(error=>{console.error('Account note deletion failed',error);announce('note-save-status','Could not confirm account note deletion. Refresh to check the account note, then try again.');})
          .finally(()=>{target.disabled=false;});
      }else if(noteAccess.mode==='guest'&&localNotesVisible){
        const ok=api.removeNote(target.dataset.deleteNote);
        announce('note-save-status',ok?'Browser note removed.':'Could not remove your browser note. Please try again.');
        if(ok)render();
      }
    }
    if(target.matches('[data-answer-prayer]')){void changePrayer(target.dataset.answerPrayer);}
    if(target.matches('[data-delete-prayer]')){void changePrayer(target.dataset.deletePrayer,true);}
  });
  ['favorites','completed','notes','prayers','plans','profile'].forEach(name=>document.addEventListener(`nldg:${name}-changed`,render));
  document.addEventListener('nldg:unified-journey-state',event=>{
    unifiedAccess=event.detail;
    document.body.dataset.journeyAccount=unifiedAccess.mode;
    render();
    setTimeout(syncAccountCardButtons,0);
  });
  function syncAccountCardButtons(){
    if(accountMode()!=='account')return;
    for(const card of document.querySelectorAll('.unified-content-card')){
      const id=card.dataset.contentId;
      if(!id)continue;
      const fav=card.querySelector('.favorite-toggle:not(.complete-toggle)');
      const completed=card.querySelector('.complete-toggle');
      if(fav){const label=accountItems('favorite').some(x=>x.id===id)?'★ Saved':'☆ Save';if(fav.textContent!==label)fav.textContent=label;}
      if(completed){const label=accountItems('completion').some(x=>x.id===id)?'✓ Completed':'Mark Complete';if(completed.textContent!==label)completed.textContent=label;}
    }
  }
  document.addEventListener('click',event=>{
    const button=event.target.closest('.unified-content-card .favorite-toggle');
    if(!button||accountMode()==='guest')return;
    // Capture before the legacy browser-only button listener fires.
    event.preventDefault();event.stopImmediatePropagation();
    if(accountMode()!=='account')return;
    const card=button.closest('.unified-content-card');
    const id=card?.dataset.contentId;
    if(!id)return;
    const category=button.classList.contains('complete-toggle')?'completion':'favorite';
    button.disabled=true;
    (async()=>{
      try{
        const entry=accountItems(category).find(x=>x.id===id);
        if(entry)await unified().removeRecord(category,id);
        else await unified().saveRecord(category,id,{id});
        syncAccountCardButtons();
      }catch(error){
        console.error('Account library marker failed',error);
        announce('profile-status','Could not verify that saved study change. Refresh your account and try again.');
      }finally{button.disabled=false;}
    })();
  },true);
  document.addEventListener('nldg:account-notes-state',event=>{
    noteAccess=event.detail;
    if(noteAccess.mode!=='guest')localNotesVisible=false;
    render();
  });
  window.addEventListener('nldg-library-ready',render);
  window.addEventListener('storage',()=>{if(accountMode()==='guest')render();});
  const buttonObserver=new MutationObserver(()=>{if(accountMode()==='account')syncAccountCardButtons();});
  buttonObserver.observe(document.body,{childList:true,subtree:true});
  // Dynamic module import can resolve before a classic dashboard script loads.
  const initialAccount=unified()?.getState();
  if(initialAccount){
    unifiedAccess=initialAccount;
    document.body.dataset.journeyAccount=initialAccount.mode;
  }
  render();
})();