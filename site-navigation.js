(()=>{
const escapeHtml=value=>String(value??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#039;');
function initializeNavigation(){
  const header=document.querySelector('.site-header');
  const nav=header?.querySelector('nav');
  const main=document.querySelector('main');
  if(!header||!nav)return;

  const page=(location.pathname.split('/').pop()||'index.html').toLowerCase();
  const bilingualStandalonePages=new Set([
    'study-genesis-genealogy-foundations.html','study-genealogy-of-jesus.html','study-widows-mite.html','study-grief-of-aging.html','study-scripture-context.html',
    'study-identity.html','study-storm.html','study-grace-accountability.html','study-peacemakers.html','study-escapism.html'
  ]);
  if(document.documentElement.lang!=='es'&&bilingualStandalonePages.has(page)&&!window.NLDG_I18N_LOADED&&![...document.scripts].some(script=>script.src.includes('nldg-i18n.js'))){
    const i18n=document.createElement('script');
    i18n.src='nldg-i18n.js?v=1.10.0';
    i18n.async=false;
    document.head.appendChild(i18n);
  }
  const links=[
    ['Home','index.html','home'],
    ['Start Here','new-believers.html','start'],
    ['Bible Studies','studies.html','studies'],
    ['Devotionals','devotionals.html','devotionals'],
    ['Articles','articles.html','articles'],
    ['Podcast','podcast.html','podcast'],
    ['Prayer','prayer.html','prayer'],
    ['Beyond the Label','newsletter.html','newsletter'],
    ['News & Updates','news.html','news'],
    ['Resource Center','resource-center.html','resources'],
    ['Our Ministry','about.html','about'],
    ['Contact','contact.html','contact'],
    ['My Journey','dashboard.html','journey'],
    ['Search','search.html','search'],
    ['🎮 Games','play.html','games','play-link']
  ];
  const startPages=new Set(['new-believers.html','new-believer-step.html','new-believer-complete.html','new-believer-mentor.html','new-believer-mentor-session.html','new-believer-toolkit.html','new-believer-toolkit-packet.html']);
  const resourcePages=new Set(['resource-center.html','resources.html','teaching-library.html','biblical-maps.html']);
  const studyPages=new Set(['studies.html','study-library.html','dashboard.html','community.html','ministry-tools.html','ministry-assistant.html','topics.html','scripture-index.html','book-by-book.html','current-events-series.html','james-series.html','after-benediction-series.html','preferences-idols-series.html','first-john-study.html','philippians-study.html','ruth-study.html','technology-ai.html','sunday-school.html','sunday-school-lesson.html','women-of-faith.html','men-of-faith.html','marriage-family.html','marriage-family-study.html','difficult-questions.html','difficult-questions-study.html','leadership.html','leadership-study.html','walking-with-jesus.html','walking-with-jesus-study.html','growing-with-jesus.html','following-jesus-for-yourself.html','other-ancient-writings.html']);
  const gamePages=new Set(['play.html','games.html','host-test-checklist.html','multi-team-game-v095.html','scripture-or-suspicion.html','who-am-i.html','finish-the-verse.html','bible-jeopardy.html','memory-match.html','lightning-round.html','faith-wheel.html','bible-tic-tac-toe.html']);

  let section='home';
  if(startPages.has(page))section='start';
  else if(resourcePages.has(page)||page.startsWith('biblical-map-'))section='resources';
  else if(studyPages.has(page)||page.startsWith('study-')||page.startsWith('lesson-')||page.startsWith('women-of-faith-')||page.startsWith('men-of-faith-')||page.startsWith('marriage-family-')||page.startsWith('difficult-questions-')||page.startsWith('leadership-')||page.startsWith('walking-with-jesus-')||page.startsWith('growing-with-jesus-')||page.startsWith('following-jesus-for-yourself-'))section='studies';
  else if(gamePages.has(page)||page.includes('game'))section='games';
  else if(page.startsWith('devotional'))section='devotionals';
  else if(page==='prayer.html'||page.startsWith('prayer-'))section='prayer';
  else if(page.startsWith('article'))section='articles';
  else if(page.startsWith('newsletter')||location.pathname.includes('/newsletter/'))section='newsletter';
  else if(page.startsWith('podcast'))section='podcast';
  else if(page.startsWith('news'))section='news';
  else if(page.startsWith('search')||page==='site-map.html')section='search';
  else if(page.startsWith('contact'))section='contact';
  else if(page.startsWith('about')||page.startsWith('mission')||page==='privacy.html'||page==='terms.html')section='about';

  nav.id='primary-navigation';
  nav.setAttribute('aria-label','Primary navigation');
  nav.innerHTML=links.map(([label,href,linkSection,className])=>{
    const active=page==='dashboard.html'?linkSection==='journey':section===linkSection;
    const classes=[className,active?'active':''].filter(Boolean).join(' ');
    return `<a href="${href}"${classes?` class="${classes}"`:''}${active?' aria-current="page"':''}>${label}</a>`;
  }).join('');

  if(main){
    main.id=main.id||'main-content';
    if(!document.querySelector('.skip-link')){
      const skip=document.createElement('a');
      skip.className='skip-link';
      skip.href=`#${main.id}`;
      skip.textContent='Skip to main content';
      document.body.insertBefore(skip,document.body.firstChild);
    }
  }

  if(main&&(document.body.classList.contains('gwj-study-page')||document.body.classList.contains('fyj-study-page'))){
    const removeYouthDataEntryTools=()=>{
      main.querySelectorAll('.discipleship-tools').forEach(tool=>tool.remove());
      main.querySelectorAll('form, input, textarea, select, [contenteditable="true"], input[type="file"]').forEach(control=>{
        const form=control.closest('form');
        if(form)form.remove();else control.remove();
      });
    };
    removeYouthDataEntryTools();
    const youthStudyObserver=new MutationObserver(removeYouthDataEntryTools);
    youthStudyObserver.observe(main,{childList:true,subtree:true});
    queueMicrotask(removeYouthDataEntryTools);
    setTimeout(removeYouthDataEntryTools,0);
  }

  const menu=header.querySelector('.menu');
  const setOpen=(open,returnFocus=false)=>{
    document.body.classList.toggle('nav-open',open);
    if(menu){
      menu.setAttribute('aria-expanded',String(open));
      menu.setAttribute('aria-label',open?'Close site menu':'Open site menu');
      menu.textContent=open?'Close':'Menu';
      if(returnFocus)menu.focus();
    }
    if(open)setTimeout(()=>nav.querySelector('a')?.focus(),0);
  };
  if(menu){
    menu.setAttribute('aria-controls',nav.id);
    menu.setAttribute('aria-expanded','false');
    menu.setAttribute('aria-label','Open site menu');
    menu.addEventListener('click',()=>setOpen(!document.body.classList.contains('nav-open')));
  }
  nav.addEventListener('click',event=>{if(event.target.closest('a'))setOpen(false)});
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&document.body.classList.contains('nav-open'))setOpen(false,true)});
  document.addEventListener('click',event=>{if(document.body.classList.contains('nav-open')&&!header.contains(event.target))setOpen(false)});

  const isWomenOfFaithPage=page==='women-of-faith.html'||page.startsWith('women-of-faith-');
  const isMenOfFaithPage=page==='men-of-faith.html'||page.startsWith('men-of-faith-');
  const isMarriageFamilyPage=page==='marriage-family.html'||page.startsWith('marriage-family-');
  const isDifficultQuestionsPage=page==='difficult-questions.html'||page.startsWith('difficult-questions-');
  const isLeadershipPage=page==='leadership.html'||page.startsWith('leadership-');
  const isGrowingWithJesusPage=page==='growing-with-jesus.html'||page.startsWith('growing-with-jesus-');
  const isFollowingJesusForYourselfPage=page==='following-jesus-for-yourself.html'||page.startsWith('following-jesus-for-yourself-');
  let context;
  if(section==='start')context={label:'New Believers navigation',links:[
    ['Learner Path','new-believers.html',['new-believers.html','new-believer-step.html','new-believer-complete.html'].includes(page)],
    ['Mentor Guide','new-believer-mentor.html',['new-believer-mentor.html','new-believer-mentor-session.html'].includes(page)],
    ['Discipleship Toolkit','new-believer-toolkit.html',['new-believer-toolkit.html','new-believer-toolkit-packet.html'].includes(page)]
  ]};
  if(section==='studies')context={label:'Bible Studies navigation',links:[
    ['Study Home','studies.html',['studies.html','book-by-book.html','current-events-series.html','james-series.html','after-benediction-series.html','preferences-idols-series.html','first-john-study.html','philippians-study.html','ruth-study.html','technology-ai.html','sunday-school.html','sunday-school-lesson.html'].includes(page)||page.startsWith('study-')||page.startsWith('lesson-')],
    ['Ancient Writings','other-ancient-writings.html',page==='other-ancient-writings.html'],
    ['Kids','growing-with-jesus.html',isGrowingWithJesusPage],
    ['Youth','following-jesus-for-yourself.html',isFollowingJesusForYourselfPage],
    ['Men of Faith','men-of-faith.html',isMenOfFaithPage],
    ['Women of Faith','women-of-faith.html',isWomenOfFaithPage],
    ['Marriage & Family','marriage-family.html',isMarriageFamilyPage],
    ['Difficult Questions','difficult-questions.html',isDifficultQuestionsPage],
    ['Leadership','leadership.html',isLeadershipPage],
    ['Leadership Toolkit','leadership-toolkit.html',['leadership-toolkit.html','leadership-toolkit-packet.html'].includes(page)],
    ['My Library','study-library.html',['study-library.html','topics.html','scripture-index.html'].includes(page)],
    ['My Journey','dashboard.html',['dashboard.html','community.html'].includes(page)],
    ['Ministry Tools','ministry-tools.html',['ministry-tools.html','ministry-assistant.html'].includes(page)]
  ]};
  if(section==='devotionals')context={label:'Devotionals navigation',links:[
    ['Devotionals Home','devotionals.html',page==='devotionals.html'],
    ['My Journey','dashboard.html',false]
  ]};
  if(section==='resources')context={label:'Resource Center navigation',links:[
    ['Resource Center','resource-center.html',['resource-center.html','resources.html'].includes(page)],
    ['Biblical Maps','biblical-maps.html',page==='biblical-maps.html'||page.startsWith('biblical-map-')],
    ['Teaching Library','teaching-library.html',page==='teaching-library.html'],
    ['Mentor Guide','new-believer-mentor.html',false],
    ['Discipleship Toolkit','new-believer-toolkit.html',false]
  ]};
  if(section==='games')context={label:'Game Center navigation',links:[
    ['Game Center','play.html',page==='play.html'||page==='multi-team-game-v095.html'||['scripture-or-suspicion.html','who-am-i.html','finish-the-verse.html','bible-jeopardy.html','memory-match.html','lightning-round.html','faith-wheel.html','bible-tic-tac-toe.html'].includes(page)],
    ['Church Presentation','games.html?presentation=1',page==='games.html'],
    ['Host Checklist','host-test-checklist.html',page==='host-test-checklist.html']
  ]};
  if(section==='about')context={label:'Ministry information navigation',links:[
    ['Our Ministry','about.html',page==='about.html'],
    ['Our Mission','mission.html',page==='mission.html'],
    ['Contact & Feedback','contact.html',page==='contact.html']
  ]};

  if(context&&!document.querySelector('.section-navigation')){
    const sectionNav=document.createElement('nav');
    sectionNav.className='section-navigation';
    sectionNav.setAttribute('aria-label',context.label);
    sectionNav.innerHTML=`<div class="section-navigation-inner">${context.links.map(([label,href,active])=>`<a href="${href}"${active?' class="active" aria-current="page"':''}>${label}</a>`).join('')}</div>`;
    header.insertAdjacentElement('afterend',sectionNav);
    const scroller=sectionNav.querySelector('.section-navigation-inner');
    scroller.id='section-navigation-links';
    scroller.tabIndex=0;
    scroller.setAttribute('aria-label',`${context.label} links`);
    const controls=document.createElement('div');
    controls.className='section-navigation-controls';
    controls.hidden=true;
    controls.innerHTML='<button type="button" aria-label="Scroll navigation left" aria-controls="section-navigation-links">←</button><button type="button" aria-label="Scroll navigation right" aria-controls="section-navigation-links">→</button>';
    sectionNav.appendChild(controls);
    const [previous,next]=controls.querySelectorAll('button');
    const updateControls=()=>{
      controls.hidden=scroller.scrollWidth<=scroller.clientWidth+2;
      previous.disabled=scroller.scrollLeft<=1;
      next.disabled=scroller.scrollLeft+scroller.clientWidth>=scroller.scrollWidth-2;
    };
    const scroll=direction=>scroller.scrollBy({left:direction*scroller.clientWidth*.75,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
    previous.addEventListener('click',()=>scroll(-1));
    next.addEventListener('click',()=>scroll(1));
    scroller.addEventListener('scroll',updateControls,{passive:true});
    scroller.addEventListener('keydown',event=>{
      if(event.target!==scroller||!['ArrowLeft','ArrowRight'].includes(event.key))return;
      event.preventDefault();
      scroll(event.key==='ArrowLeft'?-1:1);
    });
    if('ResizeObserver' in window)new ResizeObserver(updateControls).observe(scroller);
    window.addEventListener('load',updateControls,{once:true});
    updateControls();
  }

  const sectionRoots={
    start:['Start Here','new-believers.html'],studies:['Bible Studies','studies.html'],devotionals:['Devotionals','devotionals.html'],prayer:['Prayer','prayer.html'],articles:['Articles','articles.html'],resources:['Resource Center','resource-center.html'],podcast:['Podcast','podcast.html'],newsletter:['Beyond the Label','newsletter.html'],news:['News & Updates','news.html'],search:['Search','search.html'],about:['Our Ministry','about.html'],contact:['Contact','contact.html'],games:['Games','play.html']
  };
  const navigationLandingPages=new Set([
    'new-believers.html','new-believer-mentor.html','new-believer-toolkit.html',
    'studies.html','book-by-book.html','current-events-series.html','james-series.html',
    'after-benediction-series.html','preferences-idols-series.html','first-john-study.html',
    'philippians-study.html','ruth-study.html','technology-ai.html',
    'sunday-school.html','women-of-faith.html','men-of-faith.html','marriage-family.html',
    'difficult-questions.html','leadership.html','walking-with-jesus.html','growing-with-jesus.html','following-jesus-for-yourself.html','other-ancient-writings.html',
    'study-library.html','dashboard.html','ministry-tools.html','topics.html','scripture-index.html',
    'devotionals.html','prayer.html','articles.html','newsletter.html','resource-center.html','teaching-library.html','biblical-maps.html',
    'podcast.html','news.html','search.html','site-map.html',
    'about.html','mission.html','contact.html','play.html','games.html','host-test-checklist.html'
  ]);
  const studyLandingDetailParams=new Map([
    ['current-events-series.html','week'],['james-series.html','week'],
    ['after-benediction-series.html','lesson'],['preferences-idols-series.html','lesson'],
    ['first-john-study.html','lesson'],['philippians-study.html','lesson'],['ruth-study.html','lesson']
  ]);
  const detailParam=studyLandingDetailParams.get(page);
  const isNavigationLandingPage=navigationLandingPages.has(page)&&(!detailParam||!new URLSearchParams(location.search).get(detailParam));
  const isStudyExperiencePage=section==='studies';
  if(main&&(isNavigationLandingPage||isStudyExperiencePage)){
    main.querySelectorAll('.breadcrumbs,.platform-breadcrumbs').forEach(item=>item.remove());
  }else if(main&&page!=='index.html'){
    main.querySelector('.breadcrumbs')?.remove();
    const current=(document.querySelector('h1')?.textContent||document.title.split('|')[0]||'Current page').trim();
    const trail=[['Home','index.html']];
    const root=sectionRoots[section];
    if(root&&page!==root[1])trail.push(root);
    if(page.startsWith('biblical-map-'))trail.push(['Biblical Maps','biblical-maps.html']);
    if(page==='new-believer-mentor-session.html')trail.push(['Mentor Guide','new-believer-mentor.html']);
    if(page==='new-believer-toolkit-packet.html')trail.push(['Discipleship Toolkit','new-believer-toolkit.html']);
    if(page==='sunday-school-lesson.html')trail.push(['Sunday School','sunday-school.html']);
    if(page!=='women-of-faith.html'&&page.startsWith('women-of-faith-'))trail.push(['Women of Faith','women-of-faith.html']);
    if(page!=='men-of-faith.html'&&page.startsWith('men-of-faith-'))trail.push(['Men of Faith','men-of-faith.html']);
    if(page==='marriage-family-study.html')trail.push(['Marriage & Family','marriage-family.html']);
    if(page==='difficult-questions-study.html')trail.push(['Difficult Questions','difficult-questions.html']);
    if(page==='leadership-study.html'||page==='leadership-toolkit.html'||page==='leadership-toolkit-packet.html')trail.push(['Leadership','leadership.html']);
    if(page==='leadership-toolkit-packet.html')trail.push(['Leadership Toolkit','leadership-toolkit.html']);
    const seriesOverviewTitles={
      'current-events-series.html':'Faith & Truth in Today’s World','james-series.html':'James',
      'after-benediction-series.html':'After the Benediction','preferences-idols-series.html':'When Preferences Become Idols',
      'first-john-study.html':'1 John','philippians-study.html':'Philippians','ruth-study.html':'Ruth'
    };
    if(detailParam&&location.search)trail.push([seriesOverviewTitles[page],page]);
    const crumbs=document.createElement('nav');
    crumbs.className='breadcrumbs';
    crumbs.setAttribute('aria-label','Breadcrumb');
    crumbs.innerHTML=`${trail.map(([label,href])=>`<a href="${href}">${escapeHtml(label)}</a><span aria-hidden="true">›</span>`).join('')}<span aria-current="page">${escapeHtml(current)}</span>`;
    main.prepend(crumbs);
  }

  document.querySelectorAll('a[href="resources.html"],a[href="./resources.html"]').forEach(link=>link.href='resource-center.html');

  const footerLinks=document.querySelector('.footer-links');
  if(footerLinks){
    footerLinks.setAttribute('aria-label','Footer navigation');
    const footerLink=(label,href,attributes='')=>`<a href="${escapeHtml(href)}"${page===href?' aria-current="page"':''}${attributes}>${escapeHtml(label)}</a>`;
    const feedbackUrl=`contact.html?from=${encodeURIComponent(location.pathname+location.search)}#website-feedback`;
    const groups=[
      ['explore','Explore',[
        ['Start Here','new-believers.html'],['Bible Studies','studies.html'],
        ['Devotionals','devotionals.html'],['Articles','articles.html'],['Podcast','podcast.html'],
        ['Resources','resource-center.html'],['Games','play.html'],['My Journey','dashboard.html']
      ].map(item=>footerLink(...item)).join('')],
      ['connect','Connect',[
        footerLink('Prayer','prayer.html'),footerLink('Our Ministry','about.html'),
        footerLink('News & Updates','news.html'),footerLink('Beyond the Label','newsletter.html'),
        footerLink('Contact','contact.html',' data-contact-page="true"'),
        footerLink('Shop','https://no-labels-designed-by-god-shop.fourthwall.com/',' data-shop-link="true"')
      ].join('')],
      ['follow','Follow',[
        ['Facebook ↗','https://www.facebook.com/NoLabelsDesignedbyGod','Follow No Labels, Designed by God on Facebook',''],
        ['Substack ↗','https://substack.com/@nolabelsdesignedbygod','Read No Labels, Designed by God on Substack',''],
        ['Bluesky ↗','https://bsky.app/profile/mayhemreigns.bsky.social','Bluesky · Dexter A. Graham (opens in a new tab)',' data-bluesky-link="true"'],
        ['Threads ↗','https://www.threads.com/@nolabelsdesignedbygod','Threads · No Labels, Designed by God (opens in a new tab)',' data-threads-link="true"']
      ].map(([label,href,aria,marker])=>footerLink(label,href,` target="_blank" rel="noopener noreferrer" aria-label="${escapeHtml(aria)}"${marker}`)).join('')],
      ['help','Help & legal',[
        footerLink('Search','search.html'),footerLink('Site Map','site-map.html'),
        footerLink('Report a problem / suggest a topic',feedbackUrl,' data-page-feedback="true"'),
        footerLink('Privacy Policy','privacy.html'),footerLink('Terms of Use','terms.html')
      ].join('')]
    ];
    footerLinks.innerHTML=groups.map(([id,label,content])=>`<div class="footer-link-group" data-footer-group="${id}"><h2 id="footer-${id}-title">${escapeHtml(label)}</h2><nav aria-labelledby="footer-${id}-title">${content}</nav></div>`).join('');
  }

  const trademarkDisplayName='No Labels, Designed by God™';
  const brandName=header.querySelector('.brand strong');
  if(brandName)brandName.textContent=trademarkDisplayName;
  const brandSubtitle=header.querySelector('.brand small');
  if(brandSubtitle)brandSubtitle.textContent='A family ministry built to last.';
  document.querySelectorAll('.footer-invitation strong,.site-intro-title').forEach(el=>{el.textContent=trademarkDisplayName;});
  document.querySelectorAll('.ministry-footer > small').forEach(el=>{
    el.textContent=`© ${new Date().getFullYear()} No Labels Designed by God LLC. All rights reserved. No Labels Designed by God™ is a claimed trademark.`;
  });
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',initializeNavigation,{once:true});else initializeNavigation();
})();
