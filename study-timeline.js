// Shared by the timeline and English lessons. Years are viewing points, not dates of composition.
(()=>{
 const books={'second-kings':'2 Kings','second-chronicles':'2 Chronicles',isaiah:'Isaiah',amos:'Amos',hosea:'Hosea',micah:'Micah',jeremiah:'Jeremiah',ezekiel:'Ezekiel',zephaniah:'Zephaniah',nahum:'Nahum',habakkuk:'Habakkuk',lamentations:'Lamentations'};
 const links=[];
 function add(book,number,passage,year,label,kind,names){
  links.push({book,number,passage,year,label,kind,names:names.split('|'),key:book+'-'+number,
   title:books[book]+' · Lesson '+number,href:book+'-study.html?lesson='+number});
 }
 const direct='Direct account',era='Contemporary ministry',background='Historical background';
 add('second-kings',7,'17:1–6',722,'Samaria falls',direct,'Hoshea|Shalmaneser V');
 add('second-kings',7,'18–19',701,'Assyria invades Judah',direct,'Hezekiah|Isaiah|Sennacherib');
 add('isaiah',3,'36–37',701,'Assyria threatens Jerusalem',direct,'Isaiah|Hezekiah|Sennacherib');
 add('second-chronicles',7,'32',701,'Hezekiah prepares Jerusalem',direct,'Hezekiah|Sennacherib|Isaiah');
 add('micah',3,'3',701,'Micah challenges Judah’s leaders',era,'Micah');
 add('micah',1,'1',722,'Samaria and Jerusalem in Micah’s message',background,'Micah');
 add('isaiah',1,'6',742,'Isaiah’s call in the year Uzziah died',direct,'Isaiah|Uzziah');
 add('isaiah',2,'7',735,'Isaiah meets Ahaz',direct,'Isaiah|Ahaz|Pekah');
 add('second-kings',6,'14:23–29',760,'Israel under Jeroboam II',background,'Jeroboam II');
 add('second-kings',6,'15',745,'Three kings in Samaria',direct,'Zechariah|Shallum|Menahem');
 add('second-kings',6,'16',732,'Damascus falls',direct,'Ahaz|Tiglath-Pileser III');
 add('second-chronicles',6,'26–27',750,'Uzziah and Jotham share responsibility',direct,'Uzziah|Jotham');
 add('second-chronicles',6,'28',735,'Ahaz faces Israel and Aram',direct,'Ahaz|Pekah');
 add('amos',1,'1:1',760,'Amos in the days of Uzziah and Jeroboam',era,'Amos|Uzziah|Jeroboam II');
 add('amos',4,'5:10–24',760,'Prosperity and injustice in Israel',background,'Amos');
 add('amos',6,'7:10–17',755,'Amos confronts opposition at Bethel',era,'Amos|Jeroboam II');
 add('hosea',1,'1:1',755,'Hosea and the two kingdoms',era,'Hosea');
 add('hosea',5,'5:13',732,'Israel turns to Assyria for help',background,'Hosea');
 add('hosea',7,'11',722,'Assyria and the loss of Israel’s independence',background,'Hosea');
 add('second-kings',8,'21:1–18',687,'Manasseh succeeds Hezekiah',direct,'Manasseh');
 add('second-chronicles',8,'33:1–20',687,'Compare the account of Manasseh’s reign',background,'Manasseh');
 add('second-kings',8,'21:19–26',642,'Amon follows his father',direct,'Amon');
 add('second-chronicles',8,'34:1–7',640,'A child becomes king',direct,'Josiah');
 add('zephaniah',1,'1:1–18',640,'The reign named in Zephaniah’s opening',background,'Josiah');
 add('jeremiah',1,'1:1–10',627,'Jeremiah receives his call',direct,'Jeremiah');
 add('second-kings',8,'22',622,'Huldah interprets the scroll',direct,'Josiah|Huldah');
 add('second-chronicles',8,'34:14–33',622,'The people renew the covenant',direct,'Josiah|Huldah');
 add('nahum',2,'2',612,'Nineveh in Nahum’s poetry',background,'');
 add('zephaniah',2,'2:13–15',612,'What becomes of a city that feels invincible?',background,'');
 add('second-kings',8,'23:29–37',609,'Josiah dies and Egypt intervenes',direct,'Josiah|Jehoahaz|Jehoiakim');
 add('jeremiah',8,'46:1–12',605,'Egypt’s defeat at Carchemish',direct,'Nebuchadnezzar II|Jehoiakim');
 add('habakkuk',1,'1:1–11',605,'Why would God raise up Babylon?',background,'');
 add('jeremiah',7,'36',604,'Jehoiakim burns the scroll',direct,'Jeremiah|Jehoiakim');
 add('second-kings',8,'24:8–17',597,'Jerusalem surrenders',direct,'Jehoiachin|Zedekiah|Nebuchadnezzar II');
 add('jeremiah',5,'29:1–14',597,'Read the letter sent after the deportation',background,'Jeremiah|Jehoiachin');
 add('ezekiel',1,'1–3',593,'God’s glory appears among the exiles',direct,'Ezekiel');
 add('ezekiel',3,'24:1–14',588,'A siege recorded from exile',direct,'Ezekiel');
 add('jeremiah',6,'32',588,'Why buy a field during a siege?',background,'Jeremiah|Zedekiah');
 add('second-kings',8,'25:1–21',586,'Jerusalem and the temple fall',direct,'Zedekiah|Nebuchadnezzar II');
 add('second-chronicles',8,'36:11–21',586,'The temple burns and survivors go into exile',direct,'Zedekiah');
 add('jeremiah',7,'39',586,'Jeremiah and the fall of Jerusalem',direct,'Jeremiah|Zedekiah');
 add('lamentations',1,'1',586,'Hear Jerusalem’s grief',background,'');
 add('lamentations',3,'3:1–39',586,'What does hope sound like in grief?',background,'');
 const params=new URLSearchParams(location.search);
 const origin=links.find(x=>x.key===params.get('from'));
 const makeLink=(href,text)=>{
  const a=document.createElement('a');a.href=href;a.textContent=text;return a;
 };
 function timelineURL(year,source,person,mode){
  const q=new URLSearchParams({year});
  if(source){q.set('from',source.key);q.set('start',params.get('start')&&params.has('timeline')&&source===origin?params.get('start'):year)}
  if(person)q.set('person',person);
  if(mode)q.set('view','snapshot');
  return 'scripture-in-time.html?'+q;
 }
 function remember(a,key){
  a.addEventListener('click',()=>{
   try{sessionStorage.setItem('timeline-offset:'+key,String(a.getBoundingClientRect().top))}catch{}
  });
 }
 function showLesson(){
  const s=window.NLDG_BOOK_STUDY;
  const rows=links.filter(x=>x.book+'-study'===s.slug&&x.number===Number(params.get('lesson')));
  const context=document.querySelector('#book-view .scripture-panel');
  if(!rows.length||!context||document.getElementById('time-context'))return;
  const css=document.createElement('style');
  css.textContent='#time-context summary{cursor:pointer;font-weight:700;padding:.55rem 0}#time-context a,.time-return{display:block;padding:.7rem 0;line-height:1.5;text-decoration:underline;text-underline-offset:3px}#time-context{scroll-margin-top:8rem}@media print{#time-context,.time-return{display:none!important}}';
  document.head.append(css);
  const box=document.createElement('details');box.id='time-context';box.className='lesson-panel';
  const summary=document.createElement('summary');summary.textContent='Explore the historical context · Scripture in Time';
  box.append(summary);
  const note=document.createElement('p');note.textContent='Choose a point on the timeline. Ministry and background links show the wider setting. Dates are approximate.';
  box.append(note);
  for(const x of rows){
   const a=makeLink(timelineURL(x.year,x),x.year+' BC · '+x.label+' →');
   a.id='time-'+x.year;remember(a,x.key+'-'+x.year);
   const sub=document.createElement('small');sub.textContent=x.kind+' · '+books[x.book]+' '+x.passage;
   box.append(a,sub);
  }
  context.after(box);
  const year=Number(params.get('timeline'));
  if(Number.isInteger(year)&&year>=586&&year<=760){
   const a=makeLink(timelineURL(year,origin,params.get('person'),params.get('view')==='snapshot'),'← Back to Scripture in Time · '+year+' BC');
   a.className='time-return';document.getElementById('book-hero').prepend(a);
  }
  const returning=rows.find(x=>location.hash==='#time-'+x.year);
  if(returning){
   box.open=true;
   const a=document.getElementById('time-'+returning.year);
   const restore=()=>{
    let offset;
    try{offset=sessionStorage.getItem('timeline-offset:'+returning.key+'-'+returning.year)}catch{}
    const top=offset!==null&&Number(offset)>=0&&Number(offset)<innerHeight?Number(offset):innerHeight/2;
    a.focus({preventScroll:true});window.scrollBy({top:a.getBoundingClientRect().top-top,behavior:'instant'});
   };
   if(document.readyState==='complete')setTimeout(restore,400);
   else window.addEventListener('load',()=>setTimeout(restore,400),{once:true});
  }
 }
 function showTimeline(info,year,person,snapshot){
  const matches=links.filter(x=>person?x.names.includes(person):x.year===year);
  if(!matches.length)return;
  const group=document.createElement('section');group.className='time-studies';
  const heading=document.createElement('small');heading.textContent='Related Bible studies';group.append(heading);
  for(const x of matches){
   const q=new URLSearchParams({timeline:year});
   if(origin){q.set('from',origin.key);q.set('start',params.get('start')||params.get('year'))}
   if(person)q.set('person',person);
   if(snapshot)q.set('view','snapshot');
   const a=makeLink(x.href+'&'+q,x.title+' →');
   const sub=document.createElement('span');
   sub.textContent=(person?'c. '+x.year+' BC · ':'')+x.kind+' · '+books[x.book]+' '+x.passage;
   a.append(sub);group.append(a);
  }
  info.querySelector('#people').previousElementSibling.before(group);
 }
 if(window.NLDG_BOOK_STUDY){showLesson();return}
 window.studyTimeline={showTimeline};
 if(origin){
  const point=links.find(x=>x.key===origin.key&&x.year===Number(params.get('start')||params.get('year')))||origin;
  const a=makeLink(origin.href+'#time-'+point.year,'← Return to '+origin.title);
  a.className='origin-link';document.querySelector('main').prepend(a);
 }
})();
