// Shared by the timeline and English lessons. Years are viewing points, not dates of composition.
(()=>{
 const books={"acts": "Acts", "romans": "Romans", "first-corinthians": "1 Corinthians", "second-corinthians": "2 Corinthians", "galatians": "Galatians", "ephesians": "Ephesians", "philippians": "Philippians", "colossians": "Colossians", "first-thessalonians": "1 Thessalonians", "second-thessalonians": "2 Thessalonians", "first-timothy": "1 Timothy", "second-timothy": "2 Timothy", "titus": "Titus", "philemon": "Philemon", "hebrews": "Hebrews", "james": "James", "first-peter": "1 Peter", "second-peter": "2 Peter", "first-john": "1 John", "second-john": "2 John", "third-john": "3 John", "jude": "Jude", "revelation": "Revelation",matthew:'Matthew',mark:'Mark',luke:'Luke',john:'John',genesis:'Genesis',exodus:'Exodus',leviticus:'Leviticus',numbers:'Numbers',deuteronomy:'Deuteronomy',joshua:'Joshua',judges:'Judges',ruth:'Ruth','first-samuel':'1 Samuel','second-samuel':'2 Samuel','first-chronicles':'1 Chronicles',psalms:'Psalms','first-kings':'1 Kings','second-kings':'2 Kings','second-chronicles':'2 Chronicles',isaiah:'Isaiah',amos:'Amos',hosea:'Hosea',micah:'Micah',jeremiah:'Jeremiah',ezekiel:'Ezekiel',zephaniah:'Zephaniah',nahum:'Nahum',habakkuk:'Habakkuk',lamentations:'Lamentations',daniel:'Daniel',ezra:'Ezra',nehemiah:'Nehemiah',esther:'Esther',haggai:'Haggai',zechariah:'Zechariah',malachi:'Malachi'};
 const links=[];
 function add(book,number,passage,year,label,kind,names){
  links.push({book,number,passage,year,label,kind,names:names.split('|'),key:book+'-'+number,
   title:books[book]+(book==='james'?' · Week ':' · Lesson ')+number,href:book==='james'?'james-series.html?week='+number:`${book}-study.html?lesson=${number}`});
 }
 const direct='Direct account',era='Contemporary ministry',background='Historical background';
 // The early story markers locate readings within a reign. Only the reign is shown for undated episodes.
 const readingPeriod=y=>y===1050?'Saul’s accession':y>1010?'Saul’s reign':y>970?'David’s reign':y>930?'Solomon’s reign':'';
 const mosesBooks=['exodus','leviticus','numbers','deuteronomy'];
 const readingDate=y=>letterById.get(y)?.bookName||(actsFor(y)?"Acts":gospelFor(y)?'Life of Jesus':episodeFor(y)?.[1]==='genesis'?'Genesis':mosesBooks.includes(episodeFor(y)?.[1])?'Moses · Egypt to Moab':episodeFor(y)?'Before Saul':readingPeriod(y)||y+' BC');
 add('first-samuel',3,'8–10',1050,'Israel asks for a king',direct,'Samuel|Saul');
 add('first-samuel',4,'11–15',1040,'Who holds the king accountable?',direct,'Samuel|Saul|Jonathan');
 add('first-samuel',5,'16–17',1025,'David is anointed while Saul still rules',direct,'Samuel|Saul|David|Goliath|Jesse');
 add('psalms',2,'23',1025,'Read the shepherd image beside David’s early story','Shared image','David');
 add('first-samuel',6,'18–20',1020,'Jonathan protects David',direct,'Jonathan|David|Saul');
 add('first-samuel',7,'24–26',1015,'David spares Saul and listens to Abigail',direct,'David|Abigail|Saul');
 add('first-samuel',8,'31',1010,'Saul and Jonathan die at Gilboa',direct,'Saul|Jonathan');
 add('first-chronicles',2,'10–11',1010,'From the death of Saul to David’s kingship',direct,'Saul|David|Jonathan');
 add('second-samuel',1,'1–2',1010,'David mourns and Judah anoints him',direct,'David|Jonathan|Saul|Joab|Abner');
 add('second-samuel',1,'5:1–10',1003,'The tribes gather at Hebron',direct,'David');
 add('first-chronicles',2,'11–12',1003,'Israel recognizes David as king',direct,'David');
 add('second-samuel',2,'6',1000,'The ark comes to Jerusalem',direct,'David|Michal');
 add('first-chronicles',3,'13–16',1000,'Compare the two attempts to move the ark',direct,'David');
 add('second-samuel',2,'7',998,'A house for God or a house for David?',direct,'David|Nathan');
 add('first-chronicles',4,'17',998,'Nathan brings a promise to David',direct,'Nathan|David');
 add('second-samuel',3,'9',995,'David remembers Jonathan’s family',direct,'David|Mephibosheth|Jonathan');
 add('second-samuel',4,'11–12',990,'Nathan confronts David',direct,'Nathan|David|Bathsheba|Uriah');
 add('psalms',4,'51',990,'Read the prayer alongside Nathan’s confrontation','Psalm heading','David|Nathan|Bathsheba');
 add('second-samuel',5,'13–14',985,'Tamar speaks and the household fractures',direct,'Tamar|Absalom|David|Amnon');
 add('second-samuel',6,'15–18',980,'Absalom’s revolt and David’s grief',direct,'Absalom|David|Joab|Zadok|Abiathar');
 add('second-samuel',7,'19–20',980,'What remains after the king returns?',background,'David|Mephibosheth');
 add('second-samuel',8,'24',975,'David buys a threshing floor',direct,'David|Gad');
 add('first-chronicles',6,'21',975,'The altar and the future temple site',direct,'David');
 add('first-chronicles',7,'22',975,'David prepares for another builder',background,'David|Solomon');
 add('first-chronicles',8,'28–29',970,'David hands the work to Solomon',direct,'David|Solomon');
 add('first-kings',1,'1–2',970,'Bathsheba and Nathan speak up',direct,'Bathsheba|Nathan|David|Solomon|Adonijah|Zadok|Abiathar|Joab');
 add('first-kings',1,'3',969,'Solomon asks for a listening heart',direct,'Solomon');
 add('second-chronicles',1,'1',969,'Wisdom for governing a people',direct,'Solomon');
 add('first-kings',2,'5–6',966,'The temple foundation is laid',direct,'Solomon|Hiram');
 add('second-chronicles',1,'2–3',966,'Builders, materials and a remembered place',direct,'Solomon|Hiram');
 add('first-kings',2,'6:37–38',959,'The temple is completed',direct,'Solomon');
 add('second-chronicles',1,'5–7',959,'Read the dedication after construction',background,'Solomon');
 add('first-kings',3,'10',945,'The queen of Sheba visits',direct,'Solomon|Queen of Sheba');
 add('second-chronicles',2,'9',945,'A visitor examines Solomon’s wisdom',direct,'Queen of Sheba|Solomon');
 add('first-kings',3,'11',931,'Solomon’s loyalties and the coming division',direct,'Solomon|Ahijah|Jeroboam I');
 add('first-kings',4,'12:1–24',930,'The people ask for a lighter burden',direct,'Rehoboam|Jeroboam I');
 add('second-chronicles',2,'10–11',930,'A kingdom divides at Shechem',direct,'Rehoboam|Jeroboam I');
 add('first-kings',4,'14:25–28',925,'Shishak takes Jerusalem’s treasures',direct,'Rehoboam');
 add('second-chronicles',2,'12',925,'Judah responds to invasion',direct,'Rehoboam');
 add('second-chronicles',3,'13–14',913,'Abijah and the conflict between kingdoms',background,'Abijah|Jeroboam I');
 add('first-kings',5,'15:9–31',910,'Asa in Judah and Nadab in Israel',direct,'Asa|Nadab|Baasha');
 add('first-kings',5,'16:8–28',885,'A seven-day reign and a divided allegiance',direct,'Elah|Zimri|Tibni|Omri');
 add('second-chronicles',3,'16',890,'What did Asa’s alliance cost?',background,'Asa|Baasha');
 add('first-kings',5,'16:29–34',874,'Ahab comes to the throne',direct,'Ahab');
 add('first-kings',6,'17–18',860,'Elijah, the widow and Mount Carmel',background,'Elijah|Ahab|Jezebel|Obadiah (Ahab’s official)');
 add('first-kings',7,'19',860,'From exhaustion to a shared calling',background,'Elijah|Elisha');
 add('first-kings',8,'22',853,'Whose counsel will the kings hear?',direct,'Ahab|Jehoshaphat|Micaiah');
 add('second-chronicles',4,'18–19',853,'Jehoshaphat joins Ahab',direct,'Ahab|Jehoshaphat|Micaiah');
 add('second-kings',1,'1–2',852,'Elijah and Elisha at the Jordan',background,'Elijah|Elisha|Ahaziah (Israel)');
 add('second-kings',2,'3–4',850,'A royal campaign and a widow’s debt',background,'Joram (Israel)|Elisha|Jehoshaphat');
 add('second-kings',3,'5',850,'Naaman and the captive girl',background,'Elisha|Naaman|Gehazi');
 add('second-kings',4,'6–7',850,'A besieged city hears good news',background,'Elisha');
 add('second-chronicles',5,'21–22',848,'Two royal houses become entangled',background,'Jehoram (Judah)|Ahaziah (Judah)|Athaliah');
 add('second-kings',5,'9–10',841,'Jehu overthrows the house of Ahab',direct,'Jehu|Joram (Israel)|Ahaziah (Judah)|Jezebel');
 add('second-chronicles',5,'22:10–23:21',841,'A child is hidden in the temple',direct,'Athaliah|Joash (Judah)');
 add('second-kings',6,'11–12',835,'Joash is crowned',direct,'Joash (Judah)|Athaliah|Jehosheba|Jehoiada');
 add('second-chronicles',5,'23–24',835,'Jehoiada and the young king',direct,'Joash (Judah)|Athaliah');
 add('second-kings',6,'13:1–9',814,'Israel under pressure from Aram',background,'Jehoahaz (Israel)');
 add('second-kings',6,'13:10–25',798,'The king visits Elisha',background,'Jehoash (Israel)|Elisha');
 add('second-chronicles',6,'25',796,'Amaziah and the danger of pride',background,'Amaziah|Jehoash (Israel)');
 add('second-kings',6,'14:23–29',793,'Jeroboam II and Israel’s recovery',background,'Jeroboam II|Jonah');
 add('second-chronicles',6,'26',791,'Uzziah and the responsibilities of power',background,'Uzziah');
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
 add('zephaniah',1,'1:1–18',640,'The reign named in Zephaniah’s opening',background,'Josiah|Zephaniah');
 add('jeremiah',1,'1:1–10',627,'Jeremiah receives his call',direct,'Jeremiah');
 add('second-kings',8,'22',622,'Huldah interprets the scroll',direct,'Josiah|Huldah');
 add('second-chronicles',8,'34:14–33',622,'The people renew the covenant',direct,'Josiah|Huldah');
 add('nahum',2,'2',612,'Nineveh in Nahum’s poetry',background,'Nahum');
 add('zephaniah',2,'2:13–15',612,'What becomes of a city that feels invincible?',background,'');
 add('second-kings',8,'23:29–37',609,'Josiah dies and Egypt intervenes',direct,'Josiah|Jehoahaz|Jehoiakim');
 add('jeremiah',8,'46:1–12',605,'Egypt’s defeat at Carchemish',direct,'Nebuchadnezzar II|Jehoiakim');
 add('habakkuk',1,'1:1–11',605,'Why would God raise up Babylon?',background,'Habakkuk');
 add('jeremiah',7,'36',604,'Jehoiakim burns the scroll',direct,'Jeremiah|Jehoiakim|Baruch');
 add('second-kings',8,'24:8–17',597,'Jerusalem surrenders',direct,'Jehoiachin|Zedekiah|Nebuchadnezzar II');
 add('jeremiah',5,'29:1–14',597,'Read the letter sent after the deportation',background,'Jeremiah|Jehoiachin');
 add('ezekiel',1,'1–3',593,'God’s glory appears among the exiles',direct,'Ezekiel');
 add('ezekiel',3,'24:1–14',588,'A siege recorded from exile',direct,'Ezekiel');
 add('jeremiah',6,'32',588,'Why buy a field during a siege?',background,'Jeremiah|Zedekiah');
 add('second-kings',8,'25:1–21',586,'Jerusalem and the temple fall',direct,'Zedekiah|Nebuchadnezzar II');
 add('second-chronicles',8,'36:11–21',586,'The temple burns and survivors go into exile',direct,'Zedekiah');
 add('jeremiah',7,'39',586,'Jeremiah and the fall of Jerusalem',direct,'Jeremiah|Zedekiah|Ebed-Melech');
 add('lamentations',1,'1',586,'Hear Jerusalem’s grief',background,'');
 add('lamentations',3,'3:1–39',586,'What does hope sound like in grief?',background,'');
 const narrative='Narrative setting';
 add('daniel',1,'1',605,'Learning to live at a foreign court',narrative,'Daniel|Nebuchadnezzar II|Hananiah, Mishael and Azariah');
 add('ezekiel',6,'37:1–14',586,'What hope remains after the city falls?',background,'Ezekiel');
 add('ezekiel',8,'40–48',573,'A vision of restoration in exile',direct,'Ezekiel');
 add('second-kings',8,'25:27–30',561,'Jehoiachin leaves prison',direct,'Jehoiachin|Amel-Marduk');
 add('jeremiah',8,'52:31–34',561,'A place at the king’s table',direct,'Jehoiachin|Amel-Marduk');
 add('daniel',5,'5',539,'The writing on the wall',narrative,'Daniel|Belshazzar');
 add('daniel',6,'6',539,'Faithfulness under a new government',narrative,'Daniel');
 add('isaiah',4,'44:24–45:7',539,'Why does Isaiah name Cyrus?',background,'Cyrus II');
 add('ezra',1,'1–2',538,'Permission to return and rebuild',direct,'Cyrus II|Zerubbabel|Jeshua');
 add('second-chronicles',8,'36:22–23',538,'Where Chronicles ends and Ezra begins',direct,'Cyrus II');
 add('ezra',2,'3',538,'The altar and the foundation after the return',background,'Zerubbabel|Jeshua');
 add('ezra',4,'5:1–5',520,'The work begins again',direct,'Haggai|Zechariah|Zerubbabel|Jeshua|Darius I');
 add('haggai',1,'1',520,'Whose house comes first?',direct,'Haggai|Zerubbabel|Jeshua');
 add('haggai',2,'2:1–9',520,'Those who remember the first temple',direct,'Haggai|Zerubbabel|Jeshua');
 add('zechariah',1,'1:1–6',520,'A call to return to God',direct,'Zechariah');
 add('zechariah',3,'3',519,'A vision of the high priest',narrative,'Zechariah|Jeshua');
 add('zechariah',4,'4',519,'What will sustain Zerubbabel?',narrative,'Zechariah|Zerubbabel');
 add('zechariah',5,'7–8',518,'Should the community keep fasting?',direct,'Zechariah');
 add('ezra',4,'6:13–22',515,'The rebuilt temple is dedicated',direct,'Darius I');
 add('esther',1,'1',483,'A royal banquet in Susa',narrative,'Xerxes I');
 add('esther',2,'2',479,'Esther becomes queen',narrative,'Esther|Mordecai|Xerxes I');
 add('esther',3,'3',474,'Haman’s decree',narrative,'Haman|Mordecai');
 add('esther',4,'4',474,'Esther chooses to speak',narrative,'Esther|Mordecai');
 add('esther',9,'9:20–32',473,'Remembering deliverance through Purim',narrative,'Esther|Mordecai');
 add('ezra',5,'7–8',458,'Ezra’s journey to Jerusalem',direct,'Ezra|Artaxerxes I');
 add('malachi',2,'1:6–2:9',450,'Worship in the rebuilt temple',background,'');
 add('malachi',4,'2:17–3:12',450,'Justice and faithfulness after the return',background,'');
 add('nehemiah',1,'1',445,'News from Jerusalem reaches Susa',background,'Nehemiah');
 add('nehemiah',2,'2',445,'Nehemiah asks to rebuild the city',direct,'Nehemiah|Artaxerxes I|Sanballat and Tobiah');
 add('nehemiah',5,'5',445,'Debt and hunger among the builders',background,'Nehemiah');
 add('nehemiah',6,'6:15–19',445,'The wall is finished',direct,'Nehemiah|Sanballat and Tobiah');
 add('nehemiah',7,'8',445,'Ezra reads and the people respond',background,'Ezra|Nehemiah');
 add('nehemiah',8,'13:4–14',432,'Nehemiah returns to the royal court',direct,'Nehemiah|Artaxerxes I');
 // The years locate historical background, not dates of Gospel scenes.
 add('john',4,'10:22–30',164,'Why the Festival of Dedication matters',background,'Maccabean revolt');
 add('matthew',1,'2:1–8',37,'Herod takes Jerusalem',background,'Herod the Great|Roman power');
 add('luke',1,'1:5–13',37,'The reign named in Luke’s opening',background,'Herod the Great');
 add('john',1,'2:18–22',20,'Herod begins expanding the temple',background,'Temple expansion');
 // These episodes are identified by passages, without an assumed BC year.
 const episodes=[
  ['creation','genesis',1,'1:1–2:3','Who bears God’s image?','Heavens and earth','Humankind','Listen for the rhythm of evening and morning. On the sixth day, God gives both women and men the work of caring for creation. On the seventh, God rests. How might that rhythm change what we expect from the people who work alongside us?','Genesis 1:26-31','Genesis 2:1-3'],
  ['garden','genesis',2,'2:4–3:24','Where are you?','Eden','Adam|Eve','The man and woman once stood together without shame. Now they hide among the trees. Listen to their answers when God calls. Where does blame enter the conversation, and what does God do for them before they leave the garden?','Genesis 2:18-25','Genesis 3:8-13','Genesis 3:20-24'],
  ['cain','genesis',3,'4:1–6:8','Where is your brother?','East of Eden','Cain|Abel|Seth|Enoch (son of Jared)','God speaks to Cain before he harms Abel and again afterward. Read the two conversations together. Whose voice does God hear when Abel can no longer speak? What does God do to keep the killing from continuing?','Genesis 4:3-16','Genesis 4:23-24'],
  ['noah','genesis',4,'6:9–9:29','A covenant with every living creature','The ark and the earth','Noah|Shem|Ham|Japheth','The flood account opens with an earth filled with violence. After the waters recede, God speaks to Noah and his family. Count the times God includes other living creatures in the promise. How wide is the circle of God’s care?','Genesis 6:9-13','Genesis 8:15-22','Genesis 9:8-17'],
  ['babel','genesis',5,'10:1–12:9','Who will make a name?','Shinar, Haran and Canaan','Abraham|Sarah|Lot','The builders at Babel want to make a name for themselves and stay together. God calls Abram to leave home and promises to make his name great. Who is meant to benefit from the blessing Abram receives?','Genesis 11:1-9','Genesis 12:1-9'],
  ['abraham','genesis',6,'12:10–25:18','A promise and a family in pain','Canaan and the wilderness of Beersheba','Abraham|Sarah|Hagar|Ishmael|Isaac|Lot|Melchizedek','Sarah laughs when Isaac is born. Soon Hagar weeps in the wilderness, afraid her son will die. Read both scenes in the same chapter. What does God hear, and what future does God promise for each child?','Genesis 17:18-21','Genesis 21:1-7','Genesis 21:14-21'],
  ['jacob','genesis',7,'25:19–36:43','The brother Jacob fears','The Jabbok and the road to Esau','Jacob|Esau|Rebekah|Leah|Rachel|Dinah|Laban|Bilhah|Zilpah','Jacob hears that Esau is coming with four hundred men. After a night of wrestling, he limps toward the brother he wronged. Compare what Jacob feared with what Esau actually does. What do you notice about who runs and who bows?','Genesis 32:6-12','Genesis 32:22-32','Genesis 33:1-11'],
  ['joseph','genesis',8,'37–50','What will Joseph do now?','Canaan and Egypt','Joseph|Judah|Benjamin|Jacob|Tamar (Judah’s daughter-in-law)|Reuben|Potiphar|Asenath|Ephraim|Manasseh','After Jacob dies, the brothers fear Joseph will finally take revenge. Joseph names the harm they intended and promises to feed their children. Before he dies, he asks the family to carry his bones out of Egypt. What future does he expect them to have?','Genesis 45:1-11','Genesis 50:15-26','Exodus 13:19'],
  ['midwives','exodus',1,'1:1–2:25','Two midwives defy Pharaoh','Egypt','Shiphrah|Puah|Moses|Jochebed|Amram|Pharaoh’s daughter|Miriam','Pharaoh wants the midwives to decide which babies live. They fear God and let the boys live. Why do you think the storyteller gives us the names of the midwives while calling the king simply Pharaoh?','Exodus 1:15-22','Exodus 2:23-25'],
  ['bush','exodus',2,'3:1–4:31','God calls Moses by name','Horeb','Moses|Aaron|Zipporah|Jethro','God says he has heard the cries of the enslaved. Moses hears that he will be the one sent to Pharaoh. How does God answer when Moses asks who he is to do this?','Exodus 3:1-12','Exodus 4:10-16'],
  ['bricks','exodus',3,'5:1–11:10','More bricks, less straw','Egypt','Moses|Aaron','The first meeting with Pharaoh makes life harder for the workers. Listen to the foremen confronting Moses and Aaron. Where does Moses take their anger, and what does he dare to ask?','Exodus 5:6-23','Exodus 6:1-9'],
  ['passover','exodus',4,'12:1–15:21','A meal, a crossing and a song','Egypt and the sea','Moses|Miriam','Children will ask what this meal means. The account holds Israel’s freedom alongside the grief of Egyptian households. How would you tell the story without leaving either out?','Exodus 12:21-30','Exodus 14:21-31','Exodus 15:19-21'],
  ['manna','exodus',5,'15:22–18:27','Enough for every household','Wilderness of Sin','Moses|Aaron','Some gather more manna and others less. When they measure it, everyone has enough. What changes on the sixth day, and what would it take to trust that provision on the seventh?','Exodus 16:13-21','Exodus 16:22-30'],
  ['sinai','exodus',6,'19:1–24:18','A covenant for a freed people','Mount Sinai','Moses|Aaron|Hur','Before giving commands, God reminds Israel of the journey out of slavery. How does that memory shape the way a household must treat a stranger, a widow or a borrower?','Exodus 19:3-8','Exodus 20:1-3','Exodus 22:21-27'],
  ['calf','exodus',7,'32:1–34:35','Who brought you out of Egypt?','Mount Sinai','Moses|Aaron','When Moses is slow to return, the people ask Aaron for something they can see. Compare what they say about the calf with the words Moses uses when he pleads for them. Who gets credit for their freedom?','Exodus 32:1-14','Exodus 34:4-9'],
  ['tent','exodus',8,'25:1–31:18; 35:1–40:38','A dwelling in the camp','Sinai','Moses|Bezalel|Oholiab','The instructions for the tent come before the calf. The work resumes after the covenant is renewed. Why does Moses finally have to ask people to stop giving?','Exodus 25:1-9','Exodus 36:2-7','Exodus 40:34-38'],
  ['offerings','leviticus',1,'1–7','When an offering costs too much','Tent of meeting','Moses','Follow the options for someone who cannot afford a sheep, then someone who cannot afford birds. What do these provisions tell us about who can come forward?','Leviticus 5:5-13'],
  ['priests','leviticus',2,'8–10','Aaron falls silent','Tent of meeting','Aaron|Nadab|Abihu','The people shout for joy as Aaron’s ministry begins. Soon two of his sons die and Aaron is silent. What responsibility does the passage place on those who teach others about holiness?','Leviticus 9:22-24','Leviticus 10:1-11'],
  ['cleansing','leviticus',3,'11–15','A path back into camp','Outside the camp','Moses|Aaron','A priest goes outside the camp to examine someone who has healed. Follow the stages of return. How might we confuse ritual uncleanness with personal guilt?','Leviticus 13:45-46','Leviticus 14:1-9','Leviticus 15:16-18'],
  ['atonement','leviticus',4,'16–17','What is carried away?','Sanctuary and wilderness','Aaron|Moses','Aaron first makes atonement for himself and his household. Later he confesses the people’s wrongs over a live goat. What does the whole community see leave the camp?','Leviticus 16:6-10','Leviticus 16:20-22','Leviticus 16:29-34'],
  ['boundaries','leviticus',5,'18; 20','Responsibility within families','Sinai','Moses','These chapters address sexual boundaries and disturbing penalties. Read the repeated descriptions of family relationships slowly. Whose vulnerability might someone with power overlook? No one needs to disclose a personal experience.','Leviticus 18:1-6','Leviticus 20:7-8'],
  ['glean','leviticus',6,'19','Leave the edges of the field','Sinai','Moses','A farmer can obey the command to love a neighbor before meeting the person who will eat the grain. What must the farmer leave behind? Who else is included when the command returns later in the chapter?','Leviticus 19:9-18','Leviticus 19:33-34'],
  ['jubilee','leviticus',7,'23; 25','What belongs to whom?','Mount Sinai','Moses','The price of a field depends on the harvests remaining before Jubilee. What changes for a struggling family when the land cannot be sold away forever?','Leviticus 25:8-17','Leviticus 25:23-28','Leviticus 25:35-38'],
  ['remembered','leviticus',8,'26–27','When the land lies empty','Mount Sinai','Moses','The warnings imagine a people scattered and a land finally resting. What does God promise to remember even while the people are far from home?','Leviticus 26:33-35','Leviticus 26:40-45'],
  ['camp','numbers',1,'1–10','When the cloud lifts','Sinai','Moses|Aaron','The camp has an order for setting out, yet no one controls the timetable. What might it feel like to be ready to move and then stay in place for months?','Numbers 2:1-2','Numbers 9:15-23','Numbers 10:11-13'],
  ['elders','numbers',2,'11–12','A burden too heavy for one','Wilderness camp','Moses|Joshua|Eldad|Medad','Moses tells God that he cannot carry the people alone. Later Joshua wants two men in the camp to stop prophesying. How does Moses respond to help that comes from an unexpected place?','Numbers 11:10-17','Numbers 11:24-30'],
  ['scouts','numbers',3,'13–14','One land, two conclusions','Kadesh','Moses|Caleb|Joshua','The scouts bring back fruit and describe fortified cities. Where do their observations give way to assumptions about how others see them? Listen for the difference in Joshua and Caleb’s response.','Numbers 13:25-33','Numbers 14:6-10','Numbers 14:26-34'],
  ['korah','numbers',4,'15–19','Aaron stands in the gap','Wilderness camp','Moses|Aaron|Korah|Dathan|Abiram','Korah challenges the authority of Moses and Aaron. When a plague breaks out, Aaron runs toward the people who blamed him. What does he do with his authority in that moment?','Numbers 16:1-5','Numbers 16:41-50'],
  ['meribah','numbers',5,'20','Water from the rock','Kadesh','Moses|Aaron|Miriam','The chapter begins with Miriam’s death. Soon the community has no water. Compare what God tells Moses to do with what he says and does before the people. Who receives water, and who is held accountable?','Numbers 20:1-13'],
  ['bronze','numbers',6,'21','A sign in the wilderness','Road toward the Red Sea','Moses','The people ask Moses to pray for the snakes to be removed. Read the answer closely. How does the help they receive differ from the request they make?','Numbers 21:4-9'],
  ['balaam','numbers',7,'22–25','What the donkey sees','Road to Moab','Balaam|Balak','A king hires Balaam to curse Israel. On the way, the donkey sees danger before the seer does. How does that reversal prepare us for the words Balak will hear?','Numbers 22:21-35','Numbers 23:7-12'],
  ['daughters','numbers',8,'26–36','Five daughters bring a case','Plains of Moab','Moses|Mahlah|Noah|Hoglah|Milcah|Tirzah','Five sisters stand before the leaders and ask why their father’s name should disappear because he had no son. What does Moses do before answering, and how does their question change the rule for other families?','Numbers 27:1-11','Numbers 36:1-12'],
  ['retelling','deuteronomy',1,'1–4','Moses retells the journey','East of the Jordan','Moses|Joshua|Caleb','Moses tells the next generation about the fear at the border. Listen for the words he puts in the people’s mouths. What story had they begun to tell themselves about God’s intentions?','Deuteronomy 1:19-33','Deuteronomy 4:9-10'],
  ['listen','deuteronomy',2,'5–6','Faith in the rhythm of a day','Moab','Moses','Moses names ordinary moments for teaching children about love for God. Where in your daily routine might a child hear why your family lives the way it does?','Deuteronomy 6:4-9','Deuteronomy 6:20-25'],
  ['forget','deuteronomy',3,'7–11','The danger of a full table','Moab','Moses','In the wilderness Israel worried about hunger. Moses asks what might happen when people eat their fill. Which story about their success would erase the memory of dependence on God?','Deuteronomy 8:10-18'],
  ['generosity','deuteronomy',4,'12–16','When the year of release draws near','Moab','Moses','A lender can calculate how soon a debt will be released. Moses names the temptation to turn away a neighbor because of that calculation. What would an open hand look like here?','Deuteronomy 15:1-11','Deuteronomy 16:10-12'],
  ['kinglaw','deuteronomy',5,'16:18–18:22','What a king must learn','Moab','Moses','Before Israel has a king, Moses describes one copying and reading the law. What is that daily practice meant to keep the king from believing about himself and his people?','Deuteronomy 16:18-20','Deuteronomy 17:14-20'],
  ['wages','deuteronomy',6,'19–25','Before the sun goes down','Moab','Moses','A worker is counting on today’s wages. Why does the timing of payment matter? Follow the chapter into the field and notice who gets a second chance to gather food.','Deuteronomy 24:14-22'],
  ['life','deuteronomy',7,'26–30','A choice close at hand','Moab','Moses','Moses speaks about returning after failure before he calls the people to choose life. What does he mean when he says the word is already near them?','Deuteronomy 30:1-6','Deuteronomy 30:11-20'],
  ['nebo','deuteronomy',8,'31–34','Moses sees the land','Moab and Mount Nebo','Moses|Joshua','Moses encourages Joshua in front of the people. Later Israel grieves for Moses before following Joshua. What does the community need to remember as its leadership changes?','Deuteronomy 31:1-8','Deuteronomy 34:1-12'],

  ['courage','joshua',1,'1:1–18','Joshua takes the lead','East of the Jordan','Joshua|Moses','Moses has died. Israel still has a river to cross. Listen for who tells Joshua to be courageous at the beginning and at the end of the chapter. What does the community promise to do?','Joshua 1:1-9','Joshua 1:16-18'],
  ['rahab','joshua',2,'2:1–24','Rahab asks for a promise','Jericho','Rahab|Joshua','From her rooftop, Rahab tells the spies what her city has heard. Then she asks them to protect her family. How does her account of God shape the report the spies bring back?','Joshua 2:8-14','Joshua 2:22-24'],
  ['jordan','joshua',3,'3:1–5:15','What do these stones mean?','Jordan River and Gilgal','Joshua','Twelve people carry stones from the riverbed. Imagine a child at Gilgal asking why the stones are there. What would the answer teach a generation that never crossed the river?','Joshua 3:14-17','Joshua 4:19-24'],
  ['jericho','joshua',4,'6:1–7:26','Jericho and the cost of disobedience','Jericho and the Valley of Achor','Joshua|Rahab|Achan','Rahab’s household survives the destruction of Jericho. The next chapter tells of the deaths of Achan and his family. Whose suffering do we pass over when we tell only the story of the walls falling?','Joshua 6:17-25','Joshua 7:19-26'],
  ['gibeon','joshua',5,'8:1–9:27','A covenant and a difficult promise','Mount Ebal and Gilgal','Joshua','Israel hears the law read aloud. Soon afterward, the leaders examine worn provisions and make a treaty without asking the Lord. What obligation remains when they discover the deception?','Joshua 8:30-35','Joshua 9:12-21'],
  ['campaigns','joshua',6,'10:1–12:24','The campaigns in the south and north','Gibeon and Hazor','Joshua','Gibeon calls for help, and Israel marches through the night. Read the summary of victory beside the land still to be occupied in chapter 13. How do the two accounts fit together? These wars give no modern nation a mandate to seize land.','Joshua 10:6-11','Joshua 11:23','Joshua 13:1'],
  ['inheritance','joshua',7,'13:1–22:34','Land, refuge and belonging','Shiloh and the Jordan','Joshua|Caleb|Eleazar','After the land is divided and cities of refuge are set apart, an altar by the Jordan nearly starts a war. What fear about their children’s future leads the eastern tribes to build it? What changes when the others listen?','Joshua 18:1-6','Joshua 20:1-9','Joshua 22:21-34'],
  ['shechem','joshua',8,'23:1–24:33','A choice at Shechem','Shechem','Joshua|Eleazar','Before asking Israel to choose whom to serve, Joshua recounts what God has done. Compare the generation that remembers with the one that follows in Judges. What would you want the next generation to hear?','Joshua 24:13-18','Joshua 24:29-31','Judges 2:6-10'],
  ['cycle','judges',1,'1:1–3:6','After Joshua','Israel’s tribes','Joshua|Caleb|Achsah','Judges opens by looking back at a generation that knew God’s work. When memory fades, a pattern sets in. What moves God to send help in Judges 2:18?','Judges 1:12-15','Judges 2:6-19'],
  ['deliverers','judges',2,'3:7–31','The first deliverers','Judah and Benjamin','Othniel|Ehud|Shamgar','Compare the space given to Ehud with the single verse about Shamgar. What can we tell about their different circumstances? The book gives no shared calendar for their work.','Judges 3:7-11','Judges 3:12-31'],
  ['deborah','judges',3,'4–5','Deborah, Barak and Jael','Ephraim and the north','Deborah|Barak|Jael|Sisera','Deborah hears disputes and summons Barak. Barak gathers fighters. Jael acts in her tent. Read the story in chapter 4 beside the song in chapter 5. Whose contribution might you miss if you read only the battle scene?','Judges 4:4-10','Judges 4:17-22','Judges 5:6-9','Judges 5:24-27'],
  ['gideon','judges',4,'6–8','Gideon','Ophrah and the Jezreel Valley','Gideon|Joash','Gideon begins by hiding grain from raiders. Later the people ask him to establish a dynasty. Compare his answer with what he does next. What changes when fear gives way to power?','Judges 6:11-16','Judges 6:25-32','Judges 8:22-28'],
  ['abimelech','judges',5,'9','Abimelech and Jotham','Shechem','Abimelech|Jotham','Gideon declined the offer of hereditary rule. His son Abimelech pursues it through violence. Listen to the trees in Jotham’s fable. What is he warning the people of Shechem about?','Judges 8:22-23','Judges 9:1-21'],
  ['jephthah','judges',6,'10:6–12:15','Jephthah and his daughter','Gilead, east of the Jordan','Jephthah|Jephthah’s daughter|Ibzan|Elon|Abdon','The elders call back a man they once rejected. Read the order of events carefully. God’s Spirit comes upon Jephthah before he makes his vow. Who pays the price for a promise God never requested?','Judges 11:1-11','Judges 11:29-40'],
  ['samson','judges',7,'13–16','Samson','Zorah and Philistine territory','Samson|Manoah|Manoah’s wife|Delilah','Judges 10 names both Philistine and Ammonite pressure. Jephthah fights in the east, while Samson’s story unfolds in the west. The text leaves their precise overlap open. What does Samson’s mother understand that Manoah misses?','Judges 10:7-9','Judges 13:2-5','Judges 13:21-24','Judges 16:15-22'],
  ['fracture','judges',8,'17–21','A community fractures','Ephraim and Benjamin','Micah of Ephraim|The Levite’s concubine','These closing stories include sexual violence and civil war. Read the repeated refrain about Israel’s lack of a king alongside the community’s choices. Whose suffering do the leaders fail to address? These chapters close the book without dating the events after Samson.','Judges 17:1-6','Judges 19:25-30','Judges 21:25'],
  ['ruth','ruth',1,'1','Ruth stays with Naomi','Moab to Bethlehem','Naomi|Ruth|Orpah','Ruth 1 places this family in the days of the judges without naming a particular judge. Naomi and Ruth arrive as the barley harvest begins. What does each woman risk by making this journey?','Ruth 1:1-5','Ruth 1:14-22'],
  ['gleaning','ruth',2,'2','Safety in the fields','Bethlehem','Ruth|Boaz|Naomi','Ruth asks to glean. Watch the practical instructions Boaz gives his workers. How do food, water and protection change what this harvest means for two widows?','Ruth 2:2-12','Ruth 2:15-23','Deuteronomy 24:19-22'],
  ['threshing','ruth',3,'3','Ruth makes a request','The threshing floor','Naomi|Ruth|Boaz','Naomi proposes a plan. Listen closely to the request Ruth makes in her own words. How does it echo the blessing Boaz spoke over her in the field?','Ruth 2:12','Ruth 3:1-13'],
  ['gate','ruth',4,'4:1–12','A decision at the gate','Bethlehem','Boaz|The nearer relative|Ruth','Boaz gathers witnesses. What changes for the nearer relative when he understands that redeeming the land also involves Ruth and the family’s future?','Ruth 4:1-12'],
  ['obed','ruth',5,'4:13–22','From Obed to David','Bethlehem','Ruth|Boaz|Naomi|Obed','The neighbors celebrate a child in Naomi’s arms. The genealogy then names Obed’s son Jesse and grandson David. Follow that family connection into 1 Samuel 16. The genealogy does not place David in this scene.','Ruth 4:13-22','1 Samuel 16:1-13'],
  ['shiloh','first-samuel',1,'1–3','Hannah, Eli and Samuel','Shiloh','Hannah|Eli|Samuel|Peninnah|Elkanah|Hophni|Phinehas (son of Eli)','Eli misreads Hannah’s silent prayer. Years later he helps Samuel recognize a voice in the night. What can a leader still learn about listening?','1 Samuel 1:9-18','1 Samuel 2:18-21','1 Samuel 3:1-10'],
  ['mizpah','first-samuel',2,'4–7','From the ark to Mizpah','Shiloh and Mizpah','Eli|Samuel','The elders bring the ark into battle. Later Samuel gathers the people at Mizpah. Compare what Israel puts its trust in on these two occasions. What will the elders ask for next?','1 Samuel 4:1-11','1 Samuel 7:3-17','1 Samuel 8:4-9']
 ];
 const episodeFor=id=>episodes.find(e=>e[0]===id);
 for(const [id,book,n,passage,title,place,names] of episodes)add(book,n,passage,id,title,direct,names);
 // Each reference has a lesson number followed by the chapter and verses.
 const gospelBooks=['matthew','mark','luke','john'];
 const gospelScenes=[
  ["gospel-beginnings","Four openings","Where does the story begin?","Read the first lines aloud. Matthew names a family. Mark takes us into the wilderness. Luke addresses a reader. John takes us back to the beginning. What does each opening invite you to look for?",["1:1:1-6","1:1:1-8","1:1:1-4","1:1:1-14"]],
  ["gospel-bethlehem","Birth","Who hears the news first?","In Matthew, Joseph has to decide what to do about Mary. In Luke, shepherds leave their flocks to see a child. What are these people afraid of, and what does each do after hearing the news?",["1:1:18-25","","1:2:1-20",""]],
  ["gospel-baptism","The Jordan","A voice at the Jordan","Compare the words from heaven in Matthew, Mark and Luke. Who is addressed? John gives us the Baptist’s recollection of the Spirit descending. What does he want his listeners to understand about Jesus?",["1:3:13-17","1:1:9-11","1:3:21-22","1:1:29-34"]],
  ["gospel-testing","Wilderness","What would it mean to prove yourself?","Mark tells the story in two verses. Matthew and Luke give us a conversation, but they end with different temptations. What does Jesus refuse to do with the power available to him?",["1:4:1-11","1:1:12-13","2:4:1-13",""]],
  ["gospel-disciples","First disciples","What makes someone follow?","Notice the nets in Matthew and Mark, the overflowing boats in Luke, and the introductions between friends and family in John. Whose invitation helped you take your first step toward Jesus?",["1:4:18-22","1:1:16-20","2:5:1-11","1:1:35-51"]],
  ["gospel-cana","Cana","Who knew where the wine came from?","The steward tastes the wine. The servants know where it came from. The disciples see a sign. Retell the wedding from the viewpoint of someone who carried the water. What might the other guests have missed?",["","","","1:2:1-11"]],
  ["gospel-nicodemus","Nicodemus","A teacher comes at night","Nicodemus arrives with a confident statement about what he knows. Before long he is asking how any of this can happen. Which question would you want to ask Jesus if you could sit beside him?",["","","","2:3:1-17"]],
  ["gospel-samaria","Living water","The woman who left her water jar","Jesus begins by asking for a drink. Later the woman invites her town to come and see. What changes between the disciples returning with food and the townspeople arriving to listen?",["","","","2:4:7-30"]],
  ["gospel-nazareth","Nazareth","When the room turns against Jesus","Luke places the synagogue reading near the beginning of Jesus’ ministry. Matthew and Mark describe a hometown reception later. What do the neighbors think they already know about Jesus?",["4:13:53-58","3:6:1-6","2:4:16-30",""]],
  ["gospel-blessings","Beatitudes","Who hears a blessing?","Read Matthew’s blessings beside Luke’s blessings and woes. Notice the setting, the people Jesus addresses and the words each writer uses for hunger. Whose circumstances might we overlook when we read too quickly?",["2:5:1-12","","3:6:17-26",""]],
  ["gospel-roof","Through the roof","Whose faith does Jesus see?","Mark and Luke describe the obstacle the friends face. Matthew moves quickly to what Jesus says. What does Jesus offer first, and why does that trouble some of the people listening?",["3:9:1-8","1:2:1-12","2:5:17-26",""]],
  ["gospel-sower","The sower","What happens after we hear?","Compare the explanations Jesus gives for the seed among thorns. Which ordinary worries can crowd out a word we once welcomed? Give an example of what tending the soil might mean this week.",["4:13:1-23","2:4:1-20","3:8:4-15",""]],
  ["gospel-feeding","Five thousand","Who notices the hunger?","All four accounts describe the meal. John introduces a boy with bread and fish. In the other three, listen for what Jesus asks the disciples to do. Who notices the need, who gives and who distributes the food?",["5:14:13-21","3:6:30-44","3:9:10-17","3:6:1-15"]],
  ["gospel-confession","Peter’s answer","What kind of Messiah?","Peter answers a question about Jesus’ identity. Then Jesus describes suffering. Compare Peter’s reaction in Matthew and Mark with the call to discipleship in Luke. What had Peter understood, and what was still hard to hear?",["5:16:13-25","4:8:27-38","3:9:18-24",""]],
  ["gospel-mountain","The mountain","What are the disciples told to do?","Peter wants to build shelters. A voice interrupts him. Luke also tells us what Moses and Elijah discuss with Jesus. How does that conversation prepare us for the journey down the mountain?",["5:17:1-9","5:9:2-10","3:9:28-36",""]],
  ["gospel-neighbor","The Samaritan","Who became a neighbor?","A lawyer asks Jesus to identify his neighbor. At the end of the story, who gets to decide what being a neighbor looks like? Follow the injured man from the roadside to the inn and name what each act of care costs.",["","","4:10:25-37",""]],
  ["gospel-lostsons","Two sons","Who is still outside the celebration?","Start with the complaint that prompts the parables. Then watch the father go out to each son. What would the older brother have to believe about his place in the family to walk inside?",["","","5:15:11-32",""]],
  ["gospel-shepherd","The shepherd","Whose voice do the sheep recognize?","Read the end of John 9 before the shepherd teaching. A man has been driven out, and Jesus goes looking for him. How does that encounter change the way you hear the contrast between a shepherd and a hired hand?",["","","","4:10:1-18"]],
  ["gospel-lazarus","Lazarus","Two sisters bring the same grief","Martha and Mary each tell Jesus that their brother would still be alive if he had been there. Read his response to each sister. When have you needed someone to stay with you in grief before offering an explanation?",["","","","5:11:17-44"]],
  ["gospel-entry","Into Jerusalem","What does the crowd hope for?","Listen for the words the crowds use as Jesus approaches Jerusalem. Compare the king they welcome with Luke’s picture of Jesus weeping over the city. What might peace look like to each of them?",["6:21:1-11","6:11:1-11","6:19:28-44","5:12:12-19"]],
  ["gospel-templecourts","Temple courts","Where does the temple scene belong?","John places this scene just after Cana. Matthew, Mark and Luke tell it after the entry into Jerusalem. Mark separates the arrival and the action by a night. Read what comes immediately before and after in each book. What does each placement highlight?",["6:21:12-17","6:11:15-19","6:19:45-48","1:2:13-22"]],
  ["gospel-watchful","Keep watch","What does it mean to stay awake?","Matthew describes a household, Mark a doorkeeper and Luke the worries that weigh people down. What would someone see you doing if you were living out the kind of watchfulness Jesus describes?",["7:24:36-51","7:13:32-37","7:21:34-36",""]],
  ["gospel-supper","At the table","Who serves at the table?","Matthew and Mark describe bread and a cup. Luke also records an argument about greatness. John shows Jesus getting up to wash feet. What would change at our tables if the person with the most authority took the servant’s place?",["8:26:20-30","7:14:17-26","8:22:14-27","6:13:1-17"]],
  ["gospel-prayernight","Prayer","What does Jesus ask for?","The first three readings take us to Jesus praying as his disciples struggle to stay awake. John gives us a prayer for his followers before they cross the valley. Read these prayers side by side. What does Jesus want for those he loves?",["8:26:36-46","7:14:32-42","8:22:39-46","7:17:6-26"]],
  ["gospel-arrest","Arrest","How does Jesus respond to force?","Watch the hands in these accounts. Someone draws a sword, someone is wounded and Jesus intervenes. Which details does each writer preserve? What do they suggest about defending Jesus by force?",["8:26:47-56","7:14:43-52","8:22:47-53","7:18:1-12"]],
  ["gospel-pilate","Before Pilate","Who has the power to act?","Trace the decisions Pilate makes in each account. Where do fear, political pressure and personal responsibility enter the story? Name the specific people and authorities involved. These texts give us no grounds to blame Jewish people collectively.",["8:27:11-26","8:15:1-15","8:23:13-25","7:18:33-40"]],
  ["gospel-cross","The cross","Who stays near the cross?","Read each account on its own before comparing them. Listen to Jesus’ words and notice the people each writer places nearby. What does each witness help you see about Jesus in his suffering?",["8:27:32-56","8:15:21-41","8:23:32-49","7:19:16-30"]],
  ["gospel-tomb","Empty tomb","Who goes to the tomb?","Notice who arrives, what they expect and how they respond. Pause at Mark 16:8 before moving to another account. What does that moment of fear leave the reader wanting to say or do?",["8:28:1-10","8:16:1-8","8:24:1-12","8:20:1-18"]],
  ["gospel-emmaus","Emmaus","When do they recognize him?","Two travelers tell a stranger what they had hoped for. Watch the order in which Jesus listens, opens Scripture and breaks bread. What sends them back along the road they have just traveled?",["","","8:24:13-35",""]],
  ["gospel-sent","Sent out","What do the disciples carry with them?","In Matthew, some doubt even as they worship. In Luke, Jesus opens their minds to Scripture. John describes locked doors and a greeting of peace. What does Jesus give his followers before asking them to go?",["8:28:16-20","","8:24:36-53","8:20:19-23"]]
 ].map(([id,label,title,prompt,passages])=>{
  const refs=passages.map((raw,i)=>{
   if(!raw)return null;
   const [lesson,chapter,verses]=raw.split(':');
   const passage=chapter+':'+verses;
   add(gospelBooks[i],Number(lesson),passage,id,label,'Gospel reading','');
   return {passage,position:Number(chapter)*1000+parseInt(verses,10)};
  });
  return {id,label,title,prompt,refs};
 });
 const gospelFor=id=>gospelScenes.find(s=>s.id===id);
 // Reading order in Acts. Letter pairings are thematic.
 const actsScenes=[
  ["witness", "Waiting together", "Jerusalem", "1", "1:1-14", "What do we do while we wait?", "The disciples ask about the kingdom. Jesus answers with a promise and names places where they will bear witness. Look at who stays to pray together.", "ephesians", "6", "4:1-6", "What can a group practice together before it knows where it will be sent?"],
  ["pentecost", "Pentecost", "Jerusalem", "1", "2:1-21", "Who hears in their own language?", "People from many places recognize the sounds of home in a crowded city. Some are amazed. Others dismiss what they hear. Listen for the people Peter names when he explains who can speak.", "first-corinthians", "6", "12:4-13", "How does Paul’s picture of many gifts given for the common good help us hear the crowd at Pentecost?"],
  ["bread", "Breaking bread", "Jerusalem", "1", "2:37-47", "Who has enough at the table?", "Follow the movement from Peter’s public invitation to meals in ordinary homes. What would people need to know about one another to recognize a need and share what they have?", "first-corinthians", "5", "11:17-22", "In Corinth one person goes hungry while another has plenty. What could a congregation learn by looking closely at its meals?"],
  ["gate", "At the gate", "Jerusalem", "2", "3:1-16", "Who stops to look?", "Peter and John are on their way to pray. They stop, make eye contact and take a man by the hand. When a crowd gathers, Peter redirects its attention. Whose power does he name?", "romans", "7", "12:9-16", "Which of these practices could change how we respond to someone we pass every week?"],
  ["widows", "Overlooked widows", "Jerusalem", "3", "6:1-7", "Whose complaint changes the church?", "Greek-speaking believers report that their widows are being missed in the daily distribution. Trace who speaks, who listens and who chooses the seven. What changes in the way food reaches people?", "first-corinthians", "6", "12:21-26", "How could a church discover that members it depends on are being overlooked?"],
  ["stephen", "Stephen", "Jerusalem", "3", "7:54-8:4", "What does Stephen ask for?", "Stephen prays for the people killing him. Friends bury him and grieve deeply. Stay with their loss before following the scattered believers into the next chapter.", "romans", "7", "12:14-21", "How can we take grief seriously while refusing revenge?"],
  ["philip", "On the road", "Road toward Gaza", "3", "8:26-40", "Who asks the first question?", "Philip hears a traveler reading Isaiah. He asks a question and waits for an invitation to sit beside him. By the water, the traveler has a question of his own.", "romans", "8", "15:7-13", "What does welcome look like when the person we meet helps set the direction of the conversation?"],
  ["damascus", "Ananias and Saul", "Damascus", "4", "9:1-22", "Who will go to Saul?", "Ananias knows what Saul has done to believers. He voices his concern before entering the house. Notice what he calls Saul when he lays hands on him.", "galatians", "2", "1:13-24", "What does Paul emphasize when he tells his own story, and what do we learn from seeing Ananias in Acts?"],
  ["cornelius", "Cornelius", "Caesarea", "4", "10:24-48", "Who is learning in this house?", "Cornelius gathers friends and relatives. Peter begins by describing what God has shown him. Before he finishes speaking, the Spirit interrupts. Whose thinking has to change?", "ephesians", "4", "2:13-22", "What would it mean for the people in that room to think of one another as members of one household?"],
  ["antioch", "A church takes root", "Antioch in Syria", "5", "11:19-30", "What does Barnabas see?", "Some of the people who carry the news to Antioch go unnamed. Barnabas sees grace at work and goes to find Saul. Later the disciples send relief to Judea according to their means.", "second-corinthians", "5", "8:10-15", "What makes giving fair when households have different resources?"],
  ["sending", "Sent from Antioch", "Antioch in Syria", "5", "13:1-5", "Who sends the travelers?", "A group of prophets and teachers worships and fasts together. The Spirit calls Barnabas and Saul, and the community lays hands on them. What does the church release when it sends two of its leaders?", "philippians", "1", "1:3-6", "How can people who stay home share in the work of those who travel?"],
  ["cyprus", "Across Cyprus", "Salamis to Paphos", "5", "13:4-12", "What catches the governor’s attention?", "At Paphos a governor wants to hear the word of God. A man in his circle tries to turn him away. Read the final verse carefully. What does Luke say astonishes the governor?", "first-corinthians", "1", "2:1-5", "What does Paul want his listeners to place their confidence in?"],
  ["pisidia", "A second Sabbath", "Antioch in Pisidia", "5", "13:42-52", "Who comes back to hear more?", "This Antioch is in Pisidia, across the sea from the sending church. Follow the growing audience from one Sabbath to the next. Notice the different responses within the same city.", "romans", "1", "1:14-17", "Whom does Paul expect the good news to reach?"],
  ["lystra", "A crowd changes", "Lystra and Derbe", "6", "14:8-23", "Why go back?", "A crowd mistakes Paul and Barnabas for gods. Later Paul is stoned and left outside the city. After going on to Derbe, the two return to strengthen the disciples. What might those new communities need to hear?", "second-corinthians", "2", "4:7-12", "What does the image of a fragile clay jar add to the story of a wounded messenger?"],
  ["council", "The council", "Jerusalem", "6", "15:1-29", "What should newcomers carry?", "A dispute about circumcision brings people to Jerusalem. Listen for testimony, Scripture and the voices involved in sending a decision. What burden do the leaders decide against imposing?", "galatians", "2", "2:1-10", "Compare Paul’s account of Titus with the debate in Acts. What is at stake in each passage? The comparison leaves open whether these accounts describe the same visit."],
  ["philippi", "Lydia and the jailer", "Philippi", "6", "16:11-40", "Who opens a door?", "Lydia invites the travelers home. Later a jailer washes their wounds and serves a meal. Between these scenes, an enslaved girl’s owners lose an income. What do we know about her future, and what does the story leave unanswered?", "philippians", "6", "4:14-18", "How does the church’s later generosity echo the welcome offered in Philippi?"],
  ["thessalonica", "Jason’s house", "Thessalonica", "7", "17:1-9", "Who pays the price of hospitality?", "A crowd goes looking for Paul and Silas. When the travelers cannot be found, Jason and other believers are taken before the authorities. What risks fall on the hosts?", "first-thessalonians", "2", "2:1-8", "How does Paul describe the relationship behind the public preaching?"],
  ["berea", "Searching together", "Berea", "7", "17:10-15", "Can eagerness and questions coexist?", "The Bereans welcome the message and examine the Scriptures daily. Watch who helps Paul leave when opponents arrive and who remains behind.", "first-thessalonians", "6", "5:19-22", "What practice would help a group test what it hears without shutting down honest questions?"],
  ["athens", "At the Areopagus", "Athens", "7", "17:16-34", "Where does Paul begin?", "Paul is troubled by what he sees in the city. Yet his speech begins with an observation about the people and an inscription he has read. Where does he find common ground, and where do his listeners disagree?", "first-corinthians", "4", "9:19-23", "How does Paul describe the effort to meet people where they are?"],
  ["corinth", "Work and welcome", "Corinth", "7", "18:1-18", "What happens between Sabbaths?", "Paul shares a trade with Priscilla and Aquila. The workshop, synagogue and a neighboring house all become part of the story. Where do working relationships open a door for ministry?", "romans", "8", "16:3-5", "How does Paul remember this couple and the community in their home?"],
  ["apollos", "Teaching a teacher", "Ephesus", "7", "18:23-28", "How do you correct a gifted speaker?", "Priscilla and Aquila hear Apollos speak boldly. They take him aside and explain the way of God more fully. When he leaves, believers help him find a welcome in Achaia.", "first-corinthians", "1", "3:4-9", "What does Paul’s picture of planting and watering say to people competing over teachers?"],
  ["ephesus", "A public change", "Ephesus", "7", "19:8-20", "What changes in public?", "The story moves from a synagogue to a lecture hall and then to a public reckoning over costly possessions. Who chooses to give something up, and why does that distinction matter?", "ephesians", "7", "4:22-32", "Which ordinary habits does the letter ask its readers to replace, and what takes their place?"],
  ["theater", "The theater", "Ephesus", "7", "19:23-41", "What is Demetrius afraid of losing?", "A silversmith brings his colleagues together. Listen for the shift from income to civic pride. Many people in the theater do not even know why they gathered. Who helps quiet the crowd?", "first-corinthians", "8", "16:5-9", "Paul describes opportunity and opposition in Ephesus. What can we compare without assuming he is referring to this particular disturbance?"],
  ["troas", "A meal upstairs", "Troas", "7", "20:1-12", "What brings comfort after a frightening night?", "The group meets to break bread before Paul leaves. A young man falls from a window, and the gathering stops. Read the last line from the perspective of the people who take him home.", "second-corinthians", "1", "1:3-7", "When have you experienced comfort through the presence of a community?"],
  ["miletus", "A farewell", "Miletus", "7", "20:17-38", "What will the elders remember?", "Paul calls the elders from Ephesus. He reminds them of tears, work and care for the weak. At the end they kneel together. What does their grief tell us about the relationship?", "first-thessalonians", "2", "2:9-12", "Compare the memories of work and care Paul shares with another church."],
  ["arrested", "Paul is seized", "Jerusalem", "8", "21:27-40", "What did the crowd actually see?", "An assumption about who entered the temple spreads through the city. The commander hears conflicting reports. Separate what witnesses saw from what they concluded.", "ephesians", "7", "4:25-32", "How might a commitment to truthful speech change the course of a rumor?"],
  ["appeal", "The appeal", "Caesarea", "8", "25:1-12", "Who gets to decide the venue?", "Festus asks whether Paul is willing to go to Jerusalem. Paul claims his right to appeal to Caesar. What does he say he is willing to face, and what does he refuse?", "philippians", "2", "1:12-20", "How does Paul describe witness under confinement? The letter does not name this hearing."],
  ["storm", "A storm at sea", "Mediterranean Sea", "8", "27:13-38", "Who gets fed in a crisis?", "A prisoner speaks up when hope is gone. Paul urges everyone aboard to eat and gives thanks in front of them. What practical steps accompany his words of reassurance?", "second-corinthians", "6", "11:23-28", "Read Paul’s list of dangers as a separate account of hardship. Which burdens would a list of travel stops miss?"],
  ["malta", "A fire in the rain", "Malta", "8", "28:1-10", "Who welcomes the survivors?", "The islanders build a fire for strangers arriving wet and cold. Later Paul prays for a sick man, and the islanders provide supplies for the voyage. Trace the care moving in both directions.", "romans", "7", "12:9-16", "What does hospitality look like when the first people to offer it are strangers?"],
  ["rome", "An open door", "Rome", "8", "28:11-31", "Why end the story here?", "Believers travel out to meet Paul. In Rome he lives under guard and welcomes visitors. Acts closes with the message still going out. What is left unresolved about Paul, and what is clear about the work?", "philemon", "2", "8-16", "Read a prisoner’s appeal for Onesimus. What would it cost to receive someone as a brother? The place of writing is left open here."]
 ].map(([key,label,place,lesson,passage,title,prompt,book,number,ref,question])=>{
  const id='acts-'+key;
  add('acts',Number(lesson),passage,id,label,direct,'');
  add(book,Number(number),ref,id,label,'Companion reading','');
  return {id,label,place,passage,title,prompt,letter:books[book],ref,question};
 });
 const actsFor=id=>actsScenes.find(s=>s.id===id);
 // Passage order, with one stop per English lesson. Names and groups are selected for comparison.
 const letters=[
  ["romans", 1, "1:1–32", "Good news", "Paul,Jesus"],
  ["romans", 2, "2:1–3:20", "No boasting", "Jews,Gentiles"],
  ["romans", 3, "3:21–5:21", "Faith", "Abraham,David,Jesus"],
  ["romans", 4, "6:1–7:25", "New life", "Jesus"],
  ["romans", 5, "8:1–39", "The Spirit", "Jesus,Believers"],
  ["romans", 6, "9:1–11:36", "Mercy", "Israel,Gentiles"],
  ["romans", 7, "12:1–13:14", "Living sacrifice", "Believers"],
  ["romans", 8, "14:1–16:27", "Welcome", "Paul,Phoebe,Priscilla,Aquila"],
  ["first-corinthians", 1, "1:1–4:21", "Divisions", "Paul,Apollos"],
  ["first-corinthians", 2, "5:1–6:20", "Belonging", "Believers"],
  ["first-corinthians", 3, "7:1–40", "Marriage", "Paul,Spouses"],
  ["first-corinthians", 4, "8:1–11:1", "Freedom", "Paul,Believers"],
  ["first-corinthians", 5, "11:2–34", "The meal", "Jesus,Believers"],
  ["first-corinthians", 6, "12:1–31", "One body", "Believers"],
  ["first-corinthians", 7, "13:1–14:40", "Love", "Believers"],
  ["first-corinthians", 8, "15:1–16:24", "Resurrection", "Jesus,Paul,Peter"],
  ["second-corinthians", 1, "1:1–2:17", "Comfort", "Paul,Timothy"],
  ["second-corinthians", 2, "3:1–4:18", "Clay jars", "Paul,Moses"],
  ["second-corinthians", 3, "5:1–21", "Reconciliation", "Jesus,Paul"],
  ["second-corinthians", 4, "6:1–7:16", "Restored trust", "Paul,Titus"],
  ["second-corinthians", 5, "8:1–9:15", "Generosity", "Titus,Macedonians"],
  ["second-corinthians", 6, "10:1–13:14", "Weakness", "Paul,Jesus"],
  ["galatians", 1, "1:1–10", "One gospel", "Paul,Jesus"],
  ["galatians", 2, "1:11–2:10", "Paul’s call", "Paul,Barnabas,Titus,Peter"],
  ["galatians", 3, "2:11–21", "The table", "Paul,Peter,Barnabas"],
  ["galatians", 4, "3:1–29", "The promise", "Abraham,Jesus"],
  ["galatians", 5, "4:1–31", "Inheritance", "Paul,Abraham,Sarah,Hagar"],
  ["galatians", 6, "5:1–15", "Freedom", "Paul,Believers"],
  ["galatians", 7, "5:16–26", "Spirit and flesh", "Believers"],
  ["galatians", 8, "6:1–18", "Bear burdens", "Paul,Believers"],
  ["ephesians", 1, "1:1–14", "Blessing", "Paul,Jesus"],
  ["ephesians", 2, "1:15–23", "Open eyes", "Jesus,Believers"],
  ["ephesians", 3, "2:1–10", "Grace", "Jesus,Believers"],
  ["ephesians", 4, "2:11–22", "Peace", "Jews,Gentiles,Jesus"],
  ["ephesians", 5, "3:1–21", "The mystery", "Paul,Gentiles"],
  ["ephesians", 6, "4:1–16", "One body", "Believers"],
  ["ephesians", 7, "4:17–5:20", "New habits", "Believers"],
  ["ephesians", 8, "5:21–6:9", "Households", "Spouses,Children,Parents"],
  ["ephesians", 9, "6:10–24", "Stand firm", "Paul,Tychicus"],
  ["philippians", 1, "1:1–11", "Partnership", "Paul,Timothy"],
  ["philippians", 2, "1:12–30", "In chains", "Paul,Jesus"],
  ["philippians", 3, "2:1–18", "Humility", "Jesus,Believers"],
  ["philippians", 4, "2:19–3:11", "Coworkers", "Paul,Timothy,Epaphroditus"],
  ["philippians", 5, "3:12–4:9", "Press onward", "Paul,Euodia,Syntyche"],
  ["philippians", 6, "4:10–23", "Contentment", "Paul,Epaphroditus"],
  ["colossians", 1, "1:1–14", "Fruit", "Paul,Timothy,Epaphras"],
  ["colossians", 2, "1:15–23", "Christ first", "Jesus"],
  ["colossians", 3, "1:24–2:5", "Hope", "Paul,Jesus"],
  ["colossians", 4, "2:6–23", "Roots", "Believers,Jesus"],
  ["colossians", 5, "3:1–17", "New clothes", "Believers"],
  ["colossians", 6, "3:18–4:18", "Shared work", "Paul,Tychicus,Onesimus"],
  ["first-thessalonians", 1, "1:1–10", "A witness", "Paul,Silas,Timothy"],
  ["first-thessalonians", 2, "2:1–16", "Gentle care", "Paul,Believers"],
  ["first-thessalonians", 3, "2:17–3:13", "A visit", "Paul,Timothy"],
  ["first-thessalonians", 4, "4:1–12", "Daily life", "Believers"],
  ["first-thessalonians", 5, "4:13–18", "Grief and hope", "Jesus,Believers"],
  ["first-thessalonians", 6, "5:1–28", "Stay awake", "Believers"],
  ["second-thessalonians", 1, "1:1–12", "Endurance", "Paul,Silas,Timothy"],
  ["second-thessalonians", 2, "2:1–12", "Alarm", "Believers,Jesus"],
  ["second-thessalonians", 3, "2:13–17", "Stand firm", "Believers"],
  ["second-thessalonians", 4, "3:1–12", "Work", "Believers"],
  ["second-thessalonians", 5, "3:13–18", "Correction", "Paul,Believers"],
  ["first-timothy", 1, "1:1–20", "Mercy", "Paul,Timothy"],
  ["first-timothy", 2, "2:1–15", "Prayer", "Jesus,Believers"],
  ["first-timothy", 3, "3:1–16", "Character", "Overseers,Deacons"],
  ["first-timothy", 4, "4:1–16", "Training", "Timothy,Believers"],
  ["first-timothy", 5, "5:1–16", "Care", "Widows,Families"],
  ["first-timothy", 6, "5:17–6:2", "Fairness", "Elders,Enslaved people"],
  ["first-timothy", 7, "6:3–21", "Generosity", "Timothy,The wealthy"],
  ["second-timothy", 1, "1:1–18", "A gift", "Paul,Timothy,Lois,Eunice"],
  ["second-timothy", 2, "2:1–13", "Entrust", "Timothy,Jesus"],
  ["second-timothy", 3, "2:14–26", "Gentleness", "Timothy,Teachers"],
  ["second-timothy", 4, "3:1–17", "Scripture", "Paul,Timothy"],
  ["second-timothy", 5, "4:1–8", "The race", "Paul,Timothy"],
  ["second-timothy", 6, "4:9–22", "Last requests", "Paul,Timothy,Luke,Mark"],
  ["titus", 1, "1:1–9", "Leadership", "Paul,Titus,Elders"],
  ["titus", 2, "1:10–16", "Deception", "Teachers"],
  ["titus", 3, "2:1–10", "Example", "Titus,Households"],
  ["titus", 4, "2:11–3:8", "Grace", "Believers,Jesus"],
  ["titus", 5, "3:9–15", "Urgent needs", "Titus,Apollos,Zenas"],
  ["philemon", 1, "1–7", "Refreshment", "Paul,Philemon,Apphia"],
  ["philemon", 2, "8–16", "A brother", "Paul,Philemon,Onesimus"],
  ["philemon", 3, "17–25", "A debt", "Paul,Philemon,Onesimus"],
  ["hebrews", 1, "1:1–2:18", "The Son", "Jesus,Angels"],
  ["hebrews", 2, "3:1–4:16", "Rest", "Jesus,Moses"],
  ["hebrews", 3, "5:1–6:20", "Maturity", "Abraham,Jesus"],
  ["hebrews", 4, "7:1–8:13", "Priesthood", "Jesus,Melchizedek"],
  ["hebrews", 5, "9:1–10:18", "Sacrifice", "Jesus,Priests"],
  ["hebrews", 6, "10:19–39", "Draw near", "Jesus,Believers"],
  ["hebrews", 7, "11:1–40", "Witnesses", "Abraham,Sarah,Moses,Rahab"],
  ["hebrews", 8, "12:1–13:25", "Endurance", "Jesus,Believers"],
  ["james", 1, "1:1–4", "Trials", "James,Believers"],
  ["james", 2, "1:5–11", "Wisdom", "The poor,The wealthy"],
  ["james", 3, "1:12–18", "Temptation", "Believers"],
  ["james", 4, "1:19–27", "Do the word", "Widows,Orphans"],
  ["james", 5, "2:1–13", "Favoritism", "The poor,The wealthy"],
  ["james", 6, "2:14–26", "Active faith", "Abraham,Rahab"],
  ["james", 7, "3:1–12", "Speech", "Teachers"],
  ["james", 8, "3:13–18", "Peacemaking", "Peacemakers"],
  ["james", 9, "4:1–17", "Humility", "Merchants,Believers"],
  ["james", 10, "5:1–20", "Prayer", "The wealthy,Workers,Elijah"],
  ["first-peter", 1, "1:1–12", "Living hope", "Peter,Prophets"],
  ["first-peter", 2, "1:13–2:3", "Holiness", "Believers,Jesus"],
  ["first-peter", 3, "2:4–12", "Living stones", "Believers,Jesus"],
  ["first-peter", 4, "2:13–25", "Injustice", "Enslaved people,Jesus"],
  ["first-peter", 5, "3:1–12", "Relationships", "Spouses,Sarah"],
  ["first-peter", 6, "3:13–4:6", "Suffering", "Jesus,Noah"],
  ["first-peter", 7, "4:7–19", "Service", "Believers"],
  ["first-peter", 8, "5:1–14", "Shepherds", "Elders,Silvanus,Mark"],
  ["second-peter", 1, "1:1–11", "Growth", "Peter,Jesus"],
  ["second-peter", 2, "1:12–21", "Eyewitnesses", "Peter,Jesus"],
  ["second-peter", 3, "2:1–22", "False teachers", "Teachers,Noah,Lot"],
  ["second-peter", 4, "3:1–13", "Patience", "Scoffers,Believers"],
  ["second-peter", 5, "3:14–18", "Grace", "Paul,Believers"],
  ["first-john", 1, "1:1–4", "Witness", "Witnesses,Jesus"],
  ["first-john", 2, "1:5–2:2", "Light", "Jesus,Believers"],
  ["first-john", 3, "2:3–17", "Obedience", "Believers"],
  ["first-john", 4, "2:18–29", "Remain", "Believers"],
  ["first-john", 5, "3:1–24", "God’s children", "Cain,Believers"],
  ["first-john", 6, "4:1–21", "Test the spirits", "Jesus,Believers"],
  ["first-john", 7, "5:1–21", "Faith", "Jesus,Believers"],
  ["second-john", 1, "1–6", "Truth and love", "The elder,Chosen lady"],
  ["second-john", 2, "7–9", "Teaching", "Deceivers,Jesus"],
  ["second-john", 3, "10–13", "Boundaries", "Visitors,Children"],
  ["third-john", 1, "1–8", "Hospitality", "The elder,Gaius"],
  ["third-john", 2, "9–10", "Power", "Diotrephes,Visitors"],
  ["third-john", 3, "11–15", "Example", "Demetrius,Gaius"],
  ["jude", 1, "1–4", "Contend", "Jude,Believers"],
  ["jude", 2, "5–16", "Influence", "Cain,Balaam,Korah"],
  ["jude", 3, "17–19", "Remember", "Apostles,Believers"],
  ["jude", 4, "20–25", "Mercy", "Believers,Jesus"],
  ["revelation", 1, "1–2", "Lampstands", "John,Jesus,Churches"],
  ["revelation", 2, "3–4", "The throne", "John,Churches,Elders"],
  ["revelation", 3, "5–7", "The Lamb", "Lamb,Elders,Multitude"],
  ["revelation", 4, "8–11", "Trumpets", "Angels,Two witnesses"],
  ["revelation", 5, "12–14", "The dragon", "Woman,Dragon,Lamb"],
  ["revelation", 6, "15–18", "Babylon", "Angels,Merchants"],
  ["revelation", 7, "19–20", "The rider", "Rider,Dragon"],
  ["revelation", 8, "21–22", "New creation", "John,Lamb,Peoples"]
 ].map(([book,number,passage,label,names])=>{
  const key=book+'-'+number,id='nt-'+key;
  add(book,number,passage,id,label,book==='revelation'?'Vision':'Letter','');
  const companions=links.filter(x=>x.key===key&&actsFor(x.year)).map(x=>actsFor(x.year));
  return {key,id,book,number,passage,label,names:names.split(','),bookName:books[book],companions};
 });
 const letterById=new Map(letters.map(x=>[x.id,x]));
 const isStory=id=>letterById.has(id)||episodeFor(id)||gospelFor(id)||actsFor(id);
 const params=new URLSearchParams(location.search);
 const origin=links.find(x=>x.key===params.get('from'));
 const makeLink=(href,text)=>{
  const a=document.createElement('a');a.href=href;a.textContent=text;return a;
 };
 function timelineURL(year,source,person,mode){
  const q=new URLSearchParams(isStory(year)?{story:year}:{year});
  if(gospelFor(year)&&params.has('order'))q.set('order',params.get('order'));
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
  const james=!!window.NLDG_JAMES_SERIES;
  const s=james?{slug:'james-study'}:window.NLDG_BOOK_STUDY;
  const rows=links.filter(x=>x.book+'-study'===s.slug&&x.number===Number(params.get(james?'week':'lesson')));
  const context=document.querySelector(james?'#james-view .lesson-panel':'#book-view .scripture-panel');
  if(!rows.length||!context||document.getElementById('time-context'))return;
  const css=document.createElement('style');
  css.textContent='#time-context summary{cursor:pointer;font-weight:700;padding:.55rem 0}#time-context a,.time-return{display:block;padding:.7rem 0;line-height:1.5;text-decoration:underline;text-underline-offset:3px}#time-context{scroll-margin-top:8rem}@media print{#time-context,.time-return{display:none!important}}';
  document.head.append(css);
  const box=document.createElement('details');box.id='time-context';box.className='lesson-panel';
  const summary=document.createElement('summary');summary.textContent='Explore the historical context · Scripture in Time';
  box.append(summary);
  const note=document.createElement('p');note.textContent='Choose a point on the timeline. Ministry and background links show the wider setting. Narrative dates place a story in its biblical setting. Dates are approximate.';
  if(rows.some(x=>letterById.has(x.year))){
   summary.textContent='Follow this reading · Scripture in Time';
   note.textContent=rows[0].book==='revelation'?'The chart follows the visions in reading order. It does not predict dates.':'Follow the letter in passage order. Related Acts readings connect by theme.';
  }else if(rows.some(x=>actsFor(x.year)))note.textContent='Follow Acts in passage order. Each letter connects by theme. The pairing does not date the letter.';
  else if(gospelBooks.includes(rows[0].book))note.textContent='Compare the Gospel passages or follow one book in chapter order. BC dates give earlier historical background.';
  else if(rows[0].book==='genesis')note.textContent='Explore Genesis from creation to Joseph. The slider follows the eight lessons in reading order.';
  else if(mosesBooks.includes(rows[0].book))note.textContent='Follow the lessons from Egypt to Moab. Each bar represents a reading. Some lessons bring related passages together.';
  else if(s.slug==='joshua-study')note.textContent='Follow Joshua in passage order. The dates of the events are debated.';
  else if(rows.some(x=>episodeFor(x.year)))note.textContent='Explore these stories by passage. The exact years and overlaps of individual judges remain uncertain.';
  box.append(note);
  for(const x of rows){
   const a=makeLink(timelineURL(x.year,x),readingDate(x.year)+' · '+x.label+' →');
   a.id='time-'+x.year;remember(a,x.key+'-'+x.year);
   const sub=document.createElement('small');sub.textContent=x.kind+' · '+books[x.book]+' '+x.passage;
   box.append(a,sub);
  }
  context.after(box);
  const target=params.get('timeline');
  const year=isStory(target)?target:Number(target);
  if(isStory(year)||(Number.isInteger(year)&&year>=4&&year<=1050)){
   const a=makeLink(timelineURL(year,origin,params.get('person'),params.get('view')==='snapshot'),'← Back to Scripture in Time · '+(letterById.get(year)?.label||actsFor(year)?.label||gospelFor(year)?.label||episodeFor(year)?.[4]||year+' BC'));
   a.className='time-return';document.getElementById(james?'james-hero':'book-hero').prepend(a);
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
 function showTimeline(info,year,person,snapshot,order){
  const matches=links.filter(x=>{
   if(isStory(x.year)||isStory(year))return x.year===year;
   if(year<432&&x.year<432&&!person){
    if(x.year===37)return year<=37;
    if(x.year===20)return year<=20;
   }
   if(person==='David before the throne')return x.year>1010&&x.names.includes('David');
   return person?x.names.includes(person):x.year===year;
  });
  if(!matches.length)return;
  const group=document.createElement('section');group.className='time-studies';
  const heading=document.createElement('small');heading.textContent='Related Bible studies';group.append(heading);
  for(const x of matches){
   const q=new URLSearchParams({timeline:year});
   if(origin){q.set('from',origin.key);q.set('start',params.get('start')||params.get('story')||params.get('year'))}
   if(person)q.set('person',person);
   if(snapshot)q.set('view','snapshot');
   if(order&&order!=='all')q.set('order',order);
   const a=makeLink(x.href+'&'+q,x.title+' →');
   const sub=document.createElement('span');
   sub.textContent=(person?(readingPeriod(x.year)||'c. '+x.year+' BC')+' · ':'')+x.kind+' · '+books[x.book]+' '+x.passage;
   a.append(sub);group.append(a);
  }
  if(gospelFor(year)||actsFor(year)||letterById.has(year))info.append(group);
  else info.querySelector('#people').previousElementSibling.before(group);
 }
 // Explicit identity-to-passage associations; never infer identity from a shared name.
 const profileRows={
 'gad-prophet':[['second-samuel',8,'24'],['first-chronicles',6,'21']],
 'obadiah-ahab':[['first-kings',6,'17–18']],
 'naaman-syria':[['second-kings',3,'5']],
 'gehazi':[['second-kings',3,'5']],
 'amnon':[['second-samuel',5,'13–14']],
 'joab':[['second-samuel',1,'1–2'],['second-samuel',6,'15–18']],
 'abner':[['second-samuel',1,'1–2']],
 'zadok-ahitub':[['second-samuel',6,'15–18']],
 'abiathar':[['second-samuel',6,'15–18']],
 'jehosheba':[['second-kings',6,'11–12']],
 'jehoiada-priest':[['second-kings',6,'11–12']],
 'jonah':[['second-kings',6,'14:23–29']],
 'zephaniah-prophet':[['zephaniah',1,'1:1–18']],
 'nahum-prophet':[['nahum',2,'2']],
 'habakkuk-prophet':[['habakkuk',1,'1:1–11']],
 'baruch':[['jeremiah',7,'36']],
 'hananiah-daniel':[['daniel',1,'1']],
 'mishael-daniel':[['daniel',1,'1']],
 'azariah-daniel':[['daniel',1,'1']],
 'sanballat':[['nehemiah',2,'2'],['nehemiah',6,'6:15–19']],
 'tobiah-ammonite':[['nehemiah',2,'2'],['nehemiah',6,'6:15–19']]
 };
 window.NLDGPersonStudies={forPerson(id){return (profileRows[id]||[]).map(([book,number,passage])=>links.find(x=>x.book===book&&x.number===number&&x.passage===passage)).filter(Boolean).map(x=>({href:x.href,title:x.title,passage:books[x.book]+' '+x.passage,kind:x.kind,year:x.year,label:x.label}));}};
 if(location.pathname.endsWith('/biblical-people-genealogy.html'))return;
 if(window.NLDG_BOOK_STUDY||window.NLDG_JAMES_SERIES){showLesson();return}
 window.studyTimeline={showTimeline,episodes,gospelScenes,actsScenes,letters};
 if(origin){
  const point=links.find(x=>x.key===origin.key&&String(x.year)===(params.get('start')||params.get('story')||params.get('year')))||origin;
  const a=makeLink(origin.href+'#time-'+point.year,'← Return to '+origin.title);
  a.className='origin-link';document.querySelector('main').prepend(a);
 }
})();
