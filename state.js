const STORAGE_KEY='PULSE_DATA';
const HABITS_LIST=[
  {key:'exercise',name:'Exercise',emoji:'🧘',target:'30 min'},
  {key:'noScroll',name:'No Scroll',emoji:'📵',target:'< 1 hr'},
  {key:'study',name:'Study',emoji:'📚',target:'1 hr'},
  {key:'sideIncome',name:'Side Income',emoji:'💰',target:'1 Action'},
  {key:'tradeLog',name:'Trade Log',emoji:'📊',target:'At least 1'}
];
const MOTIV_LINES=[
  "Kal se nahi, aaj se. Abhi se.","Boring days build extraordinary lives.",
  "Tu sahi track pe hai, ruk mat.","Consistency hi real flex hai.",
  "Jo dikhta nahi, wahi matter karta hai.",
  "Discipline today, freedom tomorrow."
];
function daysAgo(n){const d=new Date();d.setDate(d.getDate()-n);return d}
function dateStr(n){return daysAgo(n).toISOString().split('T')[0]}
function today(){return new Date().toISOString().split('T')[0]}
function getDefaultState(){
  return {
    checkins:[
      {date:dateStr(1),mood:'good',focus:'Complete 3 trades with proper SL',yesterdayDone:'yes'},
      {date:dateStr(2),mood:'great',focus:'Study fractal patterns',yesterdayDone:'partial'}
    ],
    trades:[
      {id:'t1',date:dateStr(0),asset:'AAPL',entry:185,exit:189.5,pnl:450,emotion:4,type:'setup',outcome:'win',notes:'Perfect fractal entry',tradeStyle:'intraday',qty:10,lotSize:1,side:'buy'},
      {id:'t2',date:dateStr(0),asset:'SPY',entry:520,exit:518,pnl:-200,emotion:2,type:'fomo',outcome:'loss',notes:'FOMO entry, no setup',tradeStyle:'intraday',qty:50,lotSize:1,side:'buy'},
      {id:'t3',date:dateStr(1),asset:'TSLA',entry:175,exit:182,pnl:700,emotion:5,type:'setup',outcome:'win',notes:'Demand zone bounce',tradeStyle:'intraday',qty:25,lotSize:1,side:'buy'},
      {id:'t4',date:dateStr(2),asset:'BTC',entry:67200,exit:67800,pnl:600,emotion:4,type:'setup',outcome:'win',notes:'Breakout trade',tradeStyle:'swing',qty:1,lotSize:1,side:'buy'},
      {id:'t5',date:dateStr(3),asset:'NVDA',entry:880,exit:870,pnl:-500,emotion:3,type:'setup',outcome:'loss',notes:'Gap down reversal failed',tradeStyle:'intraday',qty:50,lotSize:1,side:'sell'},
      {id:'t6',date:dateStr(4),asset:'META',entry:490,exit:502,pnl:1200,emotion:4,type:'setup',outcome:'win',notes:'Clean fractal',tradeStyle:'intraday',qty:25,lotSize:1,side:'buy'},
      {id:'t7',date:dateStr(6),asset:'BTC',entry:66500,exit:66200,pnl:-300,emotion:1,type:'fomo',outcome:'loss',notes:'Panic short',tradeStyle:'swing',qty:1,lotSize:1,side:'sell'},
      {id:'t8',date:dateStr(7),asset:'AMZN',entry:178,exit:185,pnl:700,emotion:5,type:'setup',outcome:'win',notes:'Trend continuation',tradeStyle:'positional',qty:100,lotSize:1,side:'buy'}
    ],
    habits:(()=>{
      const h={};
      for(let i=0;i<14;i++){
        const d=dateStr(i);
        const r=()=>Math.random()>.35;
        h[d]={exercise:r(),noScroll:r(),study:r(),sideIncome:r(),tradeLog:r()};
      }
      return h;
    })(),
    income:[
      {id:'i1',date:dateStr(3),source:'Trading',amount:400,notes:'Weekly profit'},
      {id:'i2',date:dateStr(5),source:'Fiverr',amount:80,notes:'Logo design'},
      {id:'i3',date:dateStr(8),source:'Video Clipping',amount:50,notes:'Reel editing'}
    ],
    notes:[
      {id:'n1',date:dateStr(0),text:'Review fractal patterns before market open'},
      {id:'n2',date:dateStr(1),text:'Stick to max 3 trades per day rule'}
    ],
    settings:{monthlyGoal:10000,name:'Ajay',darkMode:false,pin:'',pinEnabled:false,bio:'Consistency is my superpower.',backupSync:true}
  };
}
let APP_STATE=null;
function loadState(){
  try{
    const s=localStorage.getItem(STORAGE_KEY);
    if(s){APP_STATE=JSON.parse(s)}else{APP_STATE=getDefaultState()}
  }catch(e){APP_STATE=getDefaultState()}
  if(!APP_STATE.habits)APP_STATE.habits={};
  if(!APP_STATE.income)APP_STATE.income=[];
  if(!APP_STATE.notes)APP_STATE.notes=[];
  if(!APP_STATE.customHabits)APP_STATE.customHabits=[];
  else {
    APP_STATE.customHabits.forEach(ch => {
      if(!HABITS_LIST.find(h=>h.key===ch.key)) HABITS_LIST.push(ch);
    });
  }
  if(!APP_STATE.settings)APP_STATE.settings={monthlyGoal:10000,name:'Ajay',darkMode:false,pin:'',pinEnabled:false,bio:'',backupSync:true};
  if(APP_STATE.settings.bio===undefined)APP_STATE.settings.bio='Consistency is my superpower.';
  if(APP_STATE.settings.backupSync===undefined)APP_STATE.settings.backupSync=true;
  if(APP_STATE.settings.darkMode)document.body.classList.add('dark');
  if(APP_STATE.settings.pin===undefined)APP_STATE.settings.pin='';
  if(APP_STATE.settings.pinEnabled===undefined)APP_STATE.settings.pinEnabled=false;
  if(APP_STATE.settings.darkMode===undefined)APP_STATE.settings.darkMode=false;
}
function save(){localStorage.setItem(STORAGE_KEY,JSON.stringify(APP_STATE))}
function resetAll(){localStorage.removeItem(STORAGE_KEY);APP_STATE=getDefaultState();save()}
function uid(){return Date.now().toString(36)+Math.random().toString(36).substr(2,5)}
function fmt(n){return'$'+Math.abs(n).toLocaleString('en-US')}
function fmtSign(n){return(n>=0?'+':'-')+fmt(n)}
function getGreeting(){const h=new Date().getHours();return h<12?'Good morning,':h<17?'Good afternoon,':'Good evening,'}
function todayCheckin(){return APP_STATE.checkins.find(c=>c.date===today())}
function thisMonthTrades(){
  const m=today().slice(0,7);
  return APP_STATE.trades.filter(t=>t.date.startsWith(m));
}
function thisMonthPnl(){return thisMonthTrades().reduce((s,t)=>s+t.pnl,0)}
function winRate(){
  const t=APP_STATE.trades;if(!t.length)return 0;
  return Math.round(t.filter(x=>x.outcome==='win').length/t.length*100);
}
function thisMonthIncome(){
  const m=today().slice(0,7);
  return APP_STATE.income.filter(i=>i.date.startsWith(m)).reduce((s,i)=>s+i.amount,0);
}
function weekHabitScore(){
  let score=0,d=new Date(),dow=d.getDay()||7;
  for(let i=0;i<dow;i++){
    const ds=dateStr(i),h=APP_STATE.habits[ds];
    if(h)HABITS_LIST.forEach(x=>{if(h[x.key])score++});
  }
  return score;
}
function weekHabitTotal(){return(new Date().getDay()||7)*HABITS_LIST.length}
function getStreak(key){
  let streak=0;
  for(let i=0;i<60;i++){
    const h=APP_STATE.habits[dateStr(i)];
    if(h&&h[key])streak++;else break;
  }
  return streak;
}
function getBestStreak(key){
  let best=0,cur=0;
  for(let i=0;i<90;i++){
    const h=APP_STATE.habits[dateStr(i)];
    if(h&&h[key]){cur++;if(cur>best)best=cur}else{cur=0}
  }
  return best;
}
function todayHabits(){
  if(!APP_STATE.habits[today()])APP_STATE.habits[today()]={exercise:false,noScroll:false,study:false,sideIncome:false,tradeLog:false};
  return APP_STATE.habits[today()];
}
function toggleHabit(key){const h=todayHabits();h[key]=!h[key];save()}
function incomeBySource(){
  const map={};
  APP_STATE.income.forEach(i=>{map[i.source]=(map[i.source]||0)+i.amount});
  return map;
}
function fomoCount(){return APP_STATE.trades.filter(t=>t.type==='fomo').length}
function setupCount(){return APP_STATE.trades.filter(t=>t.type==='setup').length}
function fomoLossRate(){
  const f=APP_STATE.trades.filter(t=>t.type==='fomo');
  if(!f.length)return 0;
  return Math.round(f.filter(t=>t.outcome==='loss').length/f.length*100);
}
function avgPnl(){
  const t=APP_STATE.trades;if(!t.length)return 0;
  return Math.round(t.reduce((s,x)=>s+x.pnl,0)/t.length);
}

// Level & XP
function getLevel(){
  const n=APP_STATE.trades.length;
  if(n>=100)return 5;if(n>=50)return 4;if(n>=20)return 3;if(n>=10)return 2;return 1;
}
function getLevelTitle(){return['Beginner','Novice Trader','Level 3 Trader','Pro Trader','Master Trader'][getLevel()-1]}
function getXP(){return APP_STATE.trades.length*50+APP_STATE.checkins.length*25}
function getMaxXP(){return getLevel()*1000}

// Best / Worst trade
function bestTrade(){
  if(!APP_STATE.trades.length)return 0;
  return Math.max(...APP_STATE.trades.map(t=>t.pnl));
}
function worstTrade(){
  if(!APP_STATE.trades.length)return 0;
  return Math.min(...APP_STATE.trades.map(t=>t.pnl));
}

// Achievements
function getAchievements(){
  const a=[];
  const ms=Math.max(...HABITS_LIST.map(h=>getStreak(h.key)),0);
  if(ms>=7)a.push({icon:'🔥',title:'7 Day Streak',sub:'Keep it up!',color:'#F59E0B'});
  if(APP_STATE.trades.length>=10)a.push({icon:'📈',title:'10 Trades',sub:'Nice start!',color:'#22C55E'});
  if(APP_STATE.trades.some(t=>t.pnl>0))a.push({icon:'💰',title:'First Profit',sub:'Milestone!',color:'#7C3AED'});
  return a;
}

// Habit 7-day completion rate for ring progress
function habitWeekRate(key){
  let done=0;
  for(let i=0;i<7;i++){const h=APP_STATE.habits[dateStr(i)];if(h&&h[key])done++}
  return Math.round(done/7*100);
}

// Max streak across all habits
function maxHabitStreak(){return Math.max(...HABITS_LIST.map(h=>getStreak(h.key)),0)}

// Last month PnL for comparison
function lastMonthPnl(){
  const d=new Date();d.setMonth(d.getMonth()-1);
  const m=d.toISOString().slice(0,7);
  return APP_STATE.trades.filter(t=>t.date.startsWith(m)).reduce((s,t)=>s+t.pnl,0);
}

loadState();

// Quotes database
const QUOTES=[
  {
    "text": "Doing the right thing is more important than doing the thing right.",
    "author": "Peter Drucker"
  },
  {
    "text": "Be careful what you hear about somebody; you might be hearing it from the problem.",
    "author": "Anonymous"
  },
  {
    "text": "When you are born, you look like your parents. When you die, you look like your decisions.",
    "author": "Dr. Crawford Loritts"
  },
  {
    "text": "It's just the matter of perspective. If you ask the Grass the Deer is the Monster and the Lion is the Protector",
    "author": "Anonymous"
  },
  {
    "text": "Strong minds discuss ideas, average minds discuss events, weak minds discuss people.",
    "author": "Socrates"
  },
  {
    "text": "If you see your friend with your enemy be sure that both are your enemy. One openly, the other secretly.",
    "author": "Niccolo Machiavelli"
  },
  {
    "text": "Nothing is so necessary for a young man as the company of intelligent women.",
    "author": "Leo Tolstoy"
  },
  {
    "text": "The urge to save humanity is almost always a false front for the urge to rule it.",
    "author": "H.L. Mencken"
  },
  {
    "text": "Anyone can love a rose, but it takes something special to love a leaf. It's ordinary to love the beautiful, but it's beautiful to love the ordinary.",
    "author": "Anonymous"
  },
  {
    "text": "If you want to lose your faith, make friends with a priest.",
    "author": "G.I Gurdjieff"
  },
  {
    "text": "Peace doesn't come from controlling everything.",
    "author": "Anonymous"
  },
  {
    "text": "A man with no money and a woman with no beauty see the world without illusions.",
    "author": "Fyodor Dostoevsky"
  },
  {
    "text": "You can comeback from anything. It's all about mindset.",
    "author": "Anonymous"
  },
  {
    "text": "The men who became wise before their time, never had love in their destiny.",
    "author": "Osho"
  },
  {
    "text": "Sometimes the nicest people you meet don't believe in god, and sometimes the worst people you meet pray every day.",
    "author": "Frederick Buechner"
  },
  {
    "text": "The trust of the innocent is the liar's most useful tool.",
    "author": "Stephen King"
  },
  {
    "text": "Everyone wears a mask of kindness just as the devil wears human skin.",
    "author": "Anonymous"
  },
  {
    "text": "Some are born to obey. Some are cursed to see.",
    "author": "Anonymous"
  },
  {
    "text": "Concentrate on maintaining a high sense of purpose, and the success will flow to you naturally.",
    "author": "Robert Greene"
  },
  {
    "text": "The person who show off being religious are the one who commits most sin.",
    "author": "Anonymous"
  },
  {
    "text": "If you must break the law, do it to seize power; in all other cases, observe it.",
    "author": "Julius Caesar"
  },
  {
    "text": "The only effective solution against evil and violent people, are good people more skilled in violence.",
    "author": "Bushido"
  },
  {
    "text": "Being alone isn't lonely. Sometimes, it's where you find yourself.",
    "author": "Anonymous"
  },
  {
    "text": "The society that separates its scholars from its warriors will have its thinking done by cowards and its fighting by fools.",
    "author": "Thucydides"
  },
  {
    "text": "If your intention is pure, even the wrong paths can lead to the right destination.",
    "author": "Anonymous"
  },
  {
    "text": "All this struggle, just for life to end on a random day.",
    "author": "Anonymous"
  },
  {
    "text": "The deepest form of slavery is the hunger for being understood by others.",
    "author": "Fyodor Dostoevsky"
  },
  {
    "text": "From the perspective of plants, Lions are their protectors while herbivores are evil creatures.",
    "author": "Anonymous"
  },
  {
    "text": "Perhaps it is better to suffer and know the truth than to be happy in a delusion.",
    "author": "Anonymous"
  },
  {
    "text": "Without your suffering, you wouldn't be half the man you are today.",
    "author": "Seneca"
  },
  {
    "text": "Be thankful for the people who spoke to the winner in you before you started winning.",
    "author": "Anonymous"
  },
  {
    "text": "The man who moves a mountain begins by carrying away small stones.",
    "author": "Confucius"
  },
  {
    "text": "To live alone, one must be an animal or a god.",
    "author": "Nietzsche"
  },
  {
    "text": "The trick of life is to always be in love with someone.",
    "author": "W. Somerset Maugham"
  },
  {
    "text": "Your character is the only thing you take to the grave; make sure it's worth the trip.",
    "author": "Anonymous"
  },
  {
    "text": "A wise man learns more from his enemies than a fool from his friends.",
    "author": "Finnish Proverb"
  },
  {
    "text": "The truth sounds like hate to those who hate the truth.",
    "author": "Todd Wagner"
  },
  {
    "text": "People are afraid of being alone; I'm afraid of wasting my time again with people who aren't worth it.",
    "author": "Anonymous"
  },
  {
    "text": "I have often laughed at the weaklings who thought themselves good because they had no claws.",
    "author": "Friedrich Nietzsche"
  },
  {
    "text": "Avoid the temptation of showing how much you know about people. You'll end up showing them you know nothing about yourself.",
    "author": "Anonymous"
  },
  {
    "text": "Live your life not celebrating victories, but overcoming defeats.",
    "author": "Che Guevara"
  },
  {
    "text": "Life is strange - we come with nothing, chase everything, and still leave with nothing.",
    "author": "Anonymous"
  },
  {
    "text": "Losing sleep for your goals is better than dreaming about them.",
    "author": "Anonymous"
  },
  {
    "text": "A man who fears pain more than failure will taste both.",
    "author": "Modern Aphorism"
  },
  {
    "text": "Never outshine the master. Feed their ego, sharpen your blade in silence.",
    "author": "Robert Greene"
  },
  {
    "text": "You must understand that there is more than one path to the top of the mountain.",
    "author": "Miyamoto Musashi"
  },
  {
    "text": "If you can't say wrong as wrong you're at the last stage of slavery.",
    "author": "Anonymous"
  },
  {
    "text": "Better to be hated for what you are than loved for what you are not.",
    "author": "Andre Gide"
  },
  {
    "text": "A homeless man died of hunger, but there was food at his funeral.",
    "author": "Anonymous"
  },
  {
    "text": "Diplomacy is the art of telling people to go to hell in such a way that they ask for directions.",
    "author": "Churchill"
  },
  {
    "text": "I never removed anyone from my life, but they all died in the accident of trust.",
    "author": "Anonymous"
  },
  {
    "text": "I am a cage, in search of a bird.",
    "author": "Franz Kafka"
  },
  {
    "text": "Man is disturbed not by things, but by the views he takes of them.",
    "author": "Epictetus"
  },
  {
    "text": "Sometimes everything cries in you, except your eyes.",
    "author": "Anonymous"
  },
  {
    "text": "He who opens a school door, closes a prison.",
    "author": "Victor Hugo"
  },
  {
    "text": "The greatest deception men suffer is from their own opinions.",
    "author": "Da Vinci"
  },
  {
    "text": "When a man has nothing left to be proud of, he takes pride in his ethnicity.",
    "author": "Arthur Schopenhauer"
  },
  {
    "text": "If you kill a killer, the number of killers in the world remains the same.",
    "author": "Anonymous"
  },
  {
    "text": "It takes two years to learn to speak and sixty to learn to keep quiet.",
    "author": "Ernest Hemingway"
  },
  {
    "text": "The difference between animals and humans: animals would never allow the dumbest of the herd to lead them.",
    "author": "Anonymous"
  },
  {
    "text": "A person who has never been chosen by humans is a person chosen by God.",
    "author": "Anonymous"
  },
  {
    "text": "It is easier to forgive an enemy than to forgive a friend.",
    "author": "William Blake"
  },
  {
    "text": "They found nothing wrong with the rose, so they complained that it has thorns.",
    "author": "Anonymous"
  },
  {
    "text": "In the end, we will remember not the words of our enemies, but the silence of our friends.",
    "author": "Anonymous"
  },
  {
    "text": "Man is the only creature who refuses to be what he is.",
    "author": "Albert Camus"
  },
  {
    "text": "Whatever begins in anger, ends in shame.",
    "author": "Benjamin Franklin"
  },
  {
    "text": "Never turn your back on fear. It should always be in front of you, like a thing that might have to be killed.",
    "author": "Hunter S. Thompson"
  },
  {
    "text": "Everyone has a plan until they get punched in the mouth.",
    "author": "Mike Tyson"
  },
  {
    "text": "The two most powerful warriors are patience and time; they will do it all.",
    "author": "Leo Tolstoy"
  },
  {
    "text": "The trees have nothing to offer, yet the birds stay.",
    "author": "Anonymous"
  },
  {
    "text": "Sometimes you'll never know the value of a moment, until it becomes a memory.",
    "author": "Anonymous"
  },
  {
    "text": "The same lips that praise you will curse you when the wind changes.",
    "author": "Anonymous"
  },
  {
    "text": "If you want to keep something concealed from your enemy, don't disclose it to your friend.",
    "author": "Solomon Ibn Gabirol"
  },
  {
    "text": "I learned a lot from my mistakes, so I decided to make more mistakes to learn more.",
    "author": "Anonymous"
  },
  {
    "text": "Even on the path to peace, the last door is war.",
    "author": "Anonymous"
  },
  {
    "text": "Worrying is like paying a debt you don't owe.",
    "author": "Anonymous"
  },
  {
    "text": "A brother who corrects you harshly is better than the one who lets you sin peacefully.",
    "author": "Anonymous"
  },
  {
    "text": "No man is free who is not master of himself.",
    "author": "Epicurus"
  },
  {
    "text": "If you want to keep your secrets, say nothing, do nothing, and be nothing.",
    "author": "Anonymous"
  },
  {
    "text": "The temptation to quit will be greatest just before you are about to succeed.",
    "author": "Chinese Proverb"
  },
  {
    "text": "Beware of false knowledge; it is more dangerous than ignorance.",
    "author": "George Bernard Shaw"
  },
  {
    "text": "A beautiful face chases butterflies; a beautiful mind grows a garden.",
    "author": "Anonymous"
  },
  {
    "text": "If you judge people, you have no time to love them.",
    "author": "Mother Teresa"
  },
  {
    "text": "The people who are crazy enough to think they can change the world are the ones who do.",
    "author": "Steve Jobs"
  },
  {
    "text": "A ship in harbor is safe, but that is not what ships are built for.",
    "author": "John A. Shedd"
  },
  {
    "text": "Waking up in India is like waking up to life itself, join us on our journey across the various wonders of incredible India.",
    "author": "Tourism Promotion"
  },
  {
    "text": "No man ever steps in the same river twice, for it's not the same river and he's not the same man.",
    "author": "Heraclitus"
  },
  {
    "text": "The only impossible journey is the one you never begin.",
    "author": "Tony Robbins"
  },
  {
    "text": "Your time is limited, don't waste it living someone else's life.",
    "author": "Steve Jobs"
  },
  {
    "text": "A person who cannot sit with their thoughts will run from every relationship.",
    "author": "Schopenhauer"
  },
  {
    "text": "Search for everything, except love and death. They will find you when the time comes.",
    "author": "Anonymous"
  },
  {
    "text": "The worst person is the one who sees himself better than others.",
    "author": "Anonymous"
  },
  {
    "text": "Wealth is not about having a lot of money; it's about having a lot of options.",
    "author": "Chris Rock"
  },
  {
    "text": "A man who conquers himself is greater than one who conquers a thousand men in battle.",
    "author": "Buddha"
  },
  {
    "text": "The lust for comfort murders the passions of the soul.",
    "author": "Khalil Gibran"
  },
  {
    "text": "Reading about water won't teach you how to swim.",
    "author": "Anonymous"
  },
  {
    "text": "Never ask a liar why they lied. To explain it, they would have to lie again.",
    "author": "Anonymous"
  },
  {
    "text": "The most dangerous form of blindness is believing that your perspective is the only reality.",
    "author": "Friedrich Nietzsche"
  },
  {
    "text": "The more we value things outside our control, the less control we have.",
    "author": "Epictetus"
  },
  {
    "text": "Nothing in the world is harder than speaking the truth, and nothing easier than flattery.",
    "author": "Fyodor Dostoevsky"
  },
  {
    "text": "The fool who trusts everyone is the first to become wise.",
    "author": "Anonymous"
  },
  {
    "text": "We buy things we don't need to impress people we don't like.",
    "author": "Anonymous"
  }
];
function todayQuote(){
  const start = new Date(new Date().getFullYear(), 0, 0);
  const diff = new Date() - start;
  const day = Math.floor(diff / (1000 * 60 * 60 * 24));
  return QUOTES[day % QUOTES.length];
}

// Calendar helpers
function getMonthTrades(year,month){
  const m=String(month+1).padStart(2,'0');
  const prefix=`${year}-${m}`;
  return APP_STATE.trades.filter(t=>t.date.startsWith(prefix));
}
function getDayPnl(dateString){
  return APP_STATE.trades.filter(t=>t.date===dateString).reduce((s,t)=>s+t.pnl,0);
}
function getDayTradeCount(dateString){
  return APP_STATE.trades.filter(t=>t.date===dateString).length;
}
