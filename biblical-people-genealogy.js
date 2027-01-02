(()=>{
const db=window.NLDG_BIBLICAL_GENEALOGY;
if(!db)return;
const asArray=value=>Array.isArray(value)?value:(value==null||value===''?[]:[value]);
const rawRecords=asArray(db.records);
const records=rawRecords.filter(r=>r&&typeof r==='object'&&r.id&&r.name).map(r=>({...r,parents:asArray(r.parents),spouses:asArray(r.spouses),aliases:asArray(r.aliases),connections:asArray(r.connections).filter(Boolean)}));
const byId=new Map(records.map(r=>[r.id,r]));
const children=new Map();
records.forEach(r=>r.parents.forEach(p=>{if(!children.has(p))children.set(p,[]);children.get(p).push(r.id)}));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const normalize=s=>String(s??'').trim().toLocaleLowerCase('en-US');
const name=id=>byId.get(id)?.name||id||'';
const pick=(...ids)=>ids.find(id=>byId.has(id))||ids[0];
const unique=a=>[...new Set(a.filter(v=>v!=null&&v!==''))];
const isCollective=r=>/group|clan|nation/i.test(r.kind||'');
const stats={total:records.length,people:records.filter(r=>!isCollective(r)).length,collective:records.filter(isCollective).length,variants:records.filter(r=>r.certainty!=='explicit').length};
document.querySelectorAll('[data-genealogy-stat="total"]').forEach(el=>el.textContent=stats.total);
document.querySelectorAll('[data-genealogy-stat="people"]').forEach(el=>el.textContent=stats.people);
document.querySelectorAll('[data-genealogy-stat="collective"]').forEach(el=>el.textContent=stats.collective);
document.querySelectorAll('[data-genealogy-stat="variants"]').forEach(el=>el.textContent=stats.variants);
const grid=document.getElementById('biblical-people-grid');
const search=document.getElementById('biblical-people-search');
const lineFilter=document.getElementById('biblical-line-filter');
const kindFilter=document.getElementById('biblical-kind-filter');
const summary=document.getElementById('biblical-people-summary');
const tools=document.querySelector('.bp-tools');
if(!grid||!search||!summary){console.warn('Biblical people search controls are missing from the page.');return;}
unique(records.map(r=>r.line)).forEach(v=>lineFilter?.insertAdjacentHTML('beforeend',`<option value="${esc(v)}">${esc(v)}</option>`));
unique(records.map(r=>r.kind)).forEach(v=>kindFilter?.insertAdjacentHTML('beforeend',`<option value="${esc(v)}">${esc(v)}</option>`));
const actions=document.createElement('div');actions.className='bp-search-actions';
const searchButton=document.createElement('button');searchButton.type='button';searchButton.className='button primary';searchButton.textContent='Search';searchButton.id='biblical-people-search-button';
const clearButton=document.createElement('button');clearButton.type='button';clearButton.className='button secondary';clearButton.textContent='Clear';clearButton.id='biblical-people-clear-button';
actions.append(searchButton,clearButton);tools?.appendChild(actions);
const connectionText=r=>r.connections.map(c=>`${c.type||'connection'}: ${name(c.target)}`);
function familyText(r){const p=r.parents.map(name),s=r.spouses.map(name),c=(children.get(r.id)||[]).map(name);return [p.length?`Parent${p.length>1?'s':''}: ${p.join(', ')}`:'',s.length?`Spouse${s.length>1?'s':''}: ${s.join(', ')}`:'',c.length?`${c.length>1?'Children':'Child'}: ${c.join(', ')}`:'',...connectionText(r)].filter(Boolean).join(' · ');}
function certainty(r){if(r.certainty==='explicit')return ['Scripture-stated','explicit'];if(r.certainty==='probable')return ['Probable relationship','probable'];if(r.certainty==='textual variant')return ['Textual variant','variant'];if(r.certainty==='unresolved identification')return ['Identity not forced','variant'];return [r.certainty||'Review note','variant'];}
function highlightedName(value,query){const text=String(value??''),needle=String(query??'').trim();if(!needle)return esc(text);const index=normalize(text).indexOf(normalize(needle));if(index<0)return esc(text);return `${esc(text.slice(0,index))}<mark class="bp-name-match">${esc(text.slice(index,index+needle.length))}</mark>${esc(text.slice(index+needle.length))}`;}
function card(r,query=''){const [badge,cls]=certainty(r),family=familyText(r);return `<article class="bp-card" id="person-${esc(r.id)}"><div class="bp-card-top"><span class="bp-line">${esc(r.line)}</span><span class="bp-certainty ${cls}">${esc(badge)}</span></div><h3>${highlightedName(r.name,query)}</h3>${r.aliases.length?`<p class="bp-alias">Also/variant: ${r.aliases.map(esc).join(', ')}</p>`:''}<p class="bp-kind">${esc(r.kind)}${r.gender&&r.gender!=='unknown'?` · ${esc(r.gender)}`:''}</p>${family?`<p class="bp-family">${esc(family)}</p>`:''}<p class="bp-ref">${esc(r.ref)}</p>${r.note?`<p class="bp-note">${esc(r.note)}</p>`:''}</article>`;}
function makeIndex(record,index){const connectionHay=[],relatedNames=[...record.parents.map(name),...record.spouses.map(name),...(children.get(record.id)||[]).map(name)];record.connections.forEach(c=>{if(!c)return;connectionHay.push(c.type||'',name(c.target),c.ref||'',c.note||'');if(c.target)relatedNames.push(name(c.target));});return {record,index,nameKey:normalize(record.name),aliasKeys:record.aliases.map(normalize).filter(Boolean),relatedKeys:relatedNames.map(normalize).filter(Boolean),searchText:[record.name,record.line,record.kind,record.ref,record.note,record.certainty,...record.aliases,...relatedNames,...connectionHay].filter(Boolean).join(' ').toLocaleLowerCase('en-US')};}
function relevanceScore(item,q){if(!q)return 100;if(item.nameKey===q)return 0;if(item.nameKey.startsWith(q))return 1;if(item.aliasKeys.some(a=>a===q))return 2;if(item.aliasKeys.some(a=>a.startsWith(q)))return 3;if(item.nameKey.includes(q))return 4;if(item.aliasKeys.some(a=>a.includes(q)))return 5;if(item.relatedKeys.some(a=>a===q))return 6;if(item.relatedKeys.some(a=>a.includes(q)))return 7;return 8;}
const indexedRecords=records.map(makeIndex);let lastQuery='',renderTimer=0,composing=false;
// Exact record view sits outside the search result cap and preserves all source caveats.
const profileParams=new URLSearchParams(location.search),profileId=profileParams.get('person');
if(profileId){
 const profile=document.createElement('section');profile.className='bp-profile';profile.setAttribute('aria-label','Selected biblical person');
 let back=new URL('studies.html',location.href),label='← Back to Bible Studies';
 const returnStudies={'/james-series.html':'James','/ruth-study.html':'Ruth','/esther-study.html':'Esther','/genesis-study.html':'Genesis','/exodus-study.html':'Exodus','/leviticus-study.html':'Leviticus','/numbers-study.html':'Numbers','/deuteronomy-study.html':'Deuteronomy','/joshua-study.html':'Joshua','/judges-study.html':'Judges','/first-samuel-study.html':'1 Samuel','/second-samuel-study.html':'2 Samuel','/first-kings-study.html':'1 Kings','/second-kings-study.html':'2 Kings','/first-chronicles-study.html':"1 Chronicles",'/second-chronicles-study.html':"2 Chronicles",'/ezra-study.html':"Ezra",'/nehemiah-study.html':"Nehemiah",'/job-study.html':"Job",'/psalms-study.html':"Psalms",'/proverbs-study.html':"Proverbs",'/ecclesiastes-study.html':"Ecclesiastes",'/song-of-songs-study.html':"Song of Songs",'/isaiah-study.html':"Isaiah",'/jeremiah-study.html':"Jeremiah",'/lamentations-study.html':"Lamentations",'/ezekiel-study.html':"Ezekiel",'/daniel-study.html':"Daniel",'/hosea-study.html':"Hosea",'/joel-study.html':"Joel",'/amos-study.html':"Amos",'/obadiah-study.html':"Obadiah",'/jonah-study.html':"Jonah",'/micah-study.html':"Micah",'/nahum-study.html':"Nahum",'/habakkuk-study.html':"Habakkuk",'/zephaniah-study.html':"Zephaniah",'/haggai-study.html':"Haggai",'/zechariah-study.html':"Zechariah",'/malachi-study.html':"Malachi",'/matthew-study.html':"Matthew",'/mark-study.html':"Mark",'/luke-study.html':"Luke",'/john-study.html':"John",'/acts-study.html':"Acts",'/romans-study.html':"Romans",'/first-corinthians-study.html':"1 Corinthians",'/second-corinthians-study.html':"2 Corinthians","/galatians-study.html":"Galatians","/ephesians-study.html":"Ephesians","/philippians-study.html":"Philippians","/colossians-study.html":"Colossians","/first-thessalonians-study.html":"1 Thessalonians","/second-thessalonians-study.html":"2 Thessalonians","/first-timothy-study.html":"1 Timothy","/second-timothy-study.html":"2 Timothy","/titus-study.html":"Titus","/philemon-study.html":"Philemon","/hebrews-study.html":"Hebrews","/first-peter-study.html":"1 Peter","/second-peter-study.html":"2 Peter","/first-john-study.html":"1 John","/second-john-study.html":"2 John","/third-john-study.html":"3 John","/jude-study.html":"Jude","/revelation-study.html":"Revelation"};
 try{const candidate=new URL(profileParams.get('return')||'',location.href);if(candidate.origin===location.origin&&!candidate.username&&!candidate.password&&candidate.pathname==='/scripture-in-time.html'){back=candidate;label='← Return to Scripture in Time';}else if(candidate.origin===location.origin&&!candidate.username&&!candidate.password&&Object.hasOwn(returnStudies,candidate.pathname)){
  back=candidate;label=`← Back to ${returnStudies[candidate.pathname]} study`;
 }}catch{}
 const returnLink=()=>{const a=document.createElement('a');a.className='button secondary';a.href=back.href;a.textContent=label;return a;};
 profile.append(returnLink());
 const selected=byId.get(profileId),body=document.createElement('div');
 if(selected){body.innerHTML=card(selected);body.firstElementChild.id='selected-person-'+selected.id; 
  const studies=window.NLDGPersonStudies?.forPerson(selected.id)||[];
  const legacyGad=selected.id==='gad'?[{href:'genesis-study.html?lesson=7',title:'Genesis · Lesson 7'},{href:'genesis-study.html?lesson=8',title:'Genesis · Lesson 8'}]:[];
  const related=studies.length?studies:legacyGad;
  if(related.length){const section=document.createElement('section'),heading=document.createElement('h3');heading.textContent='Related Bible Studies';section.append(heading);
   for(const row of related){const p=document.createElement('p'),a=document.createElement('a');a.href=row.href;a.textContent=row.title+' →';p.append(a);if(row.passage){const detail=document.createElement('small');detail.textContent=' · '+row.passage+' · '+row.kind;p.append(detail);}section.append(p);}
   const first=studies[0],a=document.createElement('a');a.href=first?'scripture-in-time.html?'+new URLSearchParams(typeof first.year==='number'?{year:first.year}:{story:first.year}):'scripture-in-time.html?story=jacob';a.textContent='Explore in Scripture in Time →';section.append(a);body.append(section);}
  const relations=unique([...selected.parents,...selected.spouses,...(children.get(selected.id)||[]),...selected.connections.map(c=>c.target)]).filter(id=>byId.has(id));
  if(relations.length){const nav=document.createElement('nav');nav.setAttribute('aria-label','Related people');relations.forEach(id=>{const a=document.createElement('a'),url=new URL(location.href);url.searchParams.set('person',id);a.href=url.href;a.textContent=name(id);a.className='button secondary';nav.append(a,document.createTextNode(' '));});body.append(nav);}
 }else body.textContent='This person could not be found. Use the reference search below.';
 profile.append(body,returnLink());(tools||grid).before(profile);
 // Show the requested record immediately, after images and fonts settle.
 profile.tabIndex=-1;
 const showProfile=()=>{
  const navigation=window.performance?.getEntriesByType?.('navigation')[0];
  if(navigation?.type==='back_forward')return;
  const header=document.querySelector('.site-header');
  profile.style.scrollMarginTop=((header?.getBoundingClientRect().height||0)+16)+'px';
  profile.focus({preventScroll:true});
  profile.scrollIntoView({block:'start',behavior:'auto'});
 };
 if(document.readyState==='complete')requestAnimationFrame(showProfile);
 else window.addEventListener('load',()=>requestAnimationFrame(showProfile),{once:true});
}
function render({focusResults=false}={}){try{const rawQuery=search.value.trim(),q=normalize(rawQuery),line=lineFilter?.value||'all',kind=kindFilter?.value||'all',matched=[];for(let i=0;i<indexedRecords.length;i+=1){const item=indexedRecords[i],r=item.record;if(q&&!item.searchText.includes(q))continue;if(line!=='all'&&r.line!==line)continue;if(kind!=='all'&&r.kind!==kind)continue;matched.push({item,score:relevanceScore(item,q)});}if(q)matched.sort((a,b)=>a.score-b.score||a.item.record.name.localeCompare(b.item.record.name,'en',{sensitivity:'base'})||a.item.index-b.item.index);const filtered=q||line!=='all'||kind!=='all',cap=filtered?60:30,visible=matched.slice(0,cap).map(x=>x.item.record);grid.innerHTML=visible.map(r=>card(r,rawQuery)).join('');if(!matched.length)summary.textContent=`No matches found${q?` for “${rawQuery}”`:''}. Try an alternate spelling, relative, book, or Scripture reference.`;else if(matched.length>visible.length)summary.textContent=`Showing the first ${visible.length} of ${matched.length} matching records, ranked by name relevance.`;else if(!filtered)summary.textContent=`Showing the first ${visible.length} of ${records.length} records. Type a name or use Search to query the complete Genesis–Revelation database.`;else summary.textContent=`Showing ${matched.length} matching record${matched.length===1?'':'s'} of ${records.length} total, ranked by name relevance.`;lastQuery=q;if(focusResults&&typeof summary.scrollIntoView==='function')summary.scrollIntoView({behavior:'auto',block:'nearest'});}catch(error){console.error('Biblical people search failed:',error);summary.textContent='The database search hit an error. Please refresh the page and try again.';}}
function scheduleRender(delay=180){if(composing)return;if(renderTimer)window.clearTimeout(renderTimer);renderTimer=window.setTimeout(()=>{renderTimer=0;render();},delay);}
function runSearch(){if(renderTimer){window.clearTimeout(renderTimer);renderTimer=0;}render({focusResults:true});}
search.addEventListener('input',()=>scheduleRender());search.addEventListener('search',()=>scheduleRender(0));search.addEventListener('change',()=>scheduleRender(0));search.addEventListener('compositionstart',()=>{composing=true;});search.addEventListener('compositionend',()=>{composing=false;scheduleRender(0);});search.addEventListener('keyup',event=>{if(event.key==='Enter')return;const current=normalize(search.value);if(current!==lastQuery)scheduleRender(120);});search.addEventListener('keydown',event=>{if(event.key==='Enter'){event.preventDefault();runSearch();}});lineFilter?.addEventListener('change',runSearch);kindFilter?.addEventListener('change',runSearch);searchButton.addEventListener('click',runSearch);clearButton.addEventListener('click',()=>{if(renderTimer){window.clearTimeout(renderTimer);renderTimer=0;}search.value='';if(lineFilter)lineFilter.value='all';if(kindFilter)kindFilter.value='all';render();search.focus();});
try{const params=new URLSearchParams(window.location.search),initialQuery=params.get('q');if(initialQuery)search.value=initialQuery;}catch(error){console.warn('Could not read biblical people search query string.',error);}render();
function renderLine(id,ids,title){const host=document.getElementById(id);if(!host)return;host.innerHTML=`<h3>${esc(title)}</h3><div class="bp-line-chain">${ids.map(x=>`<a href="#person-${esc(x)}">${esc(name(x))}</a>`).join('<span aria-hidden="true">→</span>')}</div>`;}
function renderGroup(id,ids,title){const host=document.getElementById(id);if(!host)return;host.innerHTML=`<h3>${esc(title)}</h3><div class="bp-line-chain bp-line-group">${ids.map(x=>`<a href="#person-${esc(x)}">${esc(name(x))}</a>`).join('')}</div>`;}
renderLine('seth-line',['adam','seth','enosh','kenan','mahalalel','jared','enoch-sethite','methuselah','lamech-sethite','noah'],'Adam to Noah through Seth');
renderLine('shem-line',['noah','shem','arpachshad','shelah','eber','peleg','reu','serug','nahor-ancestor','terah','abram'],'Noah to Abraham through Shem');
renderLine('patriarch-line',['abram','isaac','jacob'],'Abraham to Isaac to Jacob / Israel');
renderGroup('tribes-line',['reuben','simeon','levi','judah','dan','naphtali','gad','asher','issachar','zebulun','joseph','benjamin'],'The twelve sons of Jacob / Israel');
renderLine('davidic-line',['perez','hezron-perez','ram-ruth','amminadab','nahshon','salmon','boaz','obed','jesse','david'],'Perez to David in Ruth 4');
renderGroup('saul-house',['saul','jonathan-saul','ishvi-saul','malchishua','abinadab-saul','merab','michal','ishbosheth','mephibosheth-jonathan'],'Saul’s named royal house across Samuel and Chronicles');
renderLine('davidic-kings-line',['david','solomon','rehoboam',pick('abijam','abijah-judah'),'asa',pick('jehoshaphat-king','jehoshaphat'),'jehoram-judah','ahaziah-judah','joash-judah',pick('amaziah','amaziah-judah'),pick('uzziah','azariah-uzziah'),pick('jotham','jotham-judah'),pick('ahaz','ahaz-judah'),'hezekiah','manasseh-judah','amon-judah','josiah'],'Davidic royal line through Josiah');
renderLine('aaronic-line',['aaron','eleazar-aaron','phinehas','abishua-priest','bukki-priest','uzzi-priest','zerahiah-priest','meraioth-priest','amariah-priest-1','ahitub-priest-1','zadok-ahitub','ahimaaz-zadok'],'Aaronic priestly succession highlighted in Chronicles');
renderLine('postexile-priest-line',['jeshua-jozadak','joiakim-high-priest','eliashib-high-priest','joiada-high-priest','jonathan-high-priest','jaddua-high-priest'],'Post-exile high-priest succession in Nehemiah 12');
renderGroup('wisdom-voices',['job','eliphaz-job','bildad','zophar','elihu-job','agur','lemuel'],'Named voices in Job and Proverbs');
renderGroup('jesus-household',['mary-mother-jesus','joseph-mary','jesus','james-brother-jesus','joseph-brother-jesus','simon-brother-jesus','judas-brother-jesus'],'Jesus’ named household across the Gospels');
renderGroup('gospel-apostles',['simon-peter','andrew-apostle','james-zebedee','john-zebedee','philip-apostle','bartholomew','thomas-apostle','matthew-apostle','james-alphaeus','thaddaeus','judas-of-james','simon-zealot','judas-iscariot'],'Apostolic names across the Gospel lists · Thaddaeus / Judas of James remain visibly unresolved');
})();
