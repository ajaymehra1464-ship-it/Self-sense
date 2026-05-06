const STORAGE_KEY='PULSE_DATA';
const HABITS_LIST=[
  {key:'exercise',name:'Exercise',emoji:'🧘'},
  {key:'noScroll',name:'No Scroll',emoji:'📵'},
  {key:'study',name:'Study',emoji:'📚'},
  {key:'sideIncome',name:'Side Income',emoji:'💰'},
  {key:'tradeLog',name:'Trade Log',emoji:'📊'}
];
const MOTIV_LINES=[
  "Kal se nahi, aaj se. Abhi se.","Boring days build extraordinary lives.",
  "Tu sahi track pe hai, ruk mat.","Consistency hi real flex hai.",
  "Jo dikhta nahi, wahi matter karta hai."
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
      {id:'t1',date:dateStr(0),asset:'BANKNIFTY',entry:48200,exit:48350,pnl:3750,emotion:4,type:'setup',outcome:'win',notes:'Perfect fractal entry'},
      {id:'t2',date:dateStr(0),asset:'NIFTY',entry:22150,exit:22200,pnl:-2500,emotion:2,type:'fomo',outcome:'loss',notes:'FOMO entry, no setup'},
      {id:'t3',date:dateStr(1),asset:'BANKNIFTY',entry:48000,exit:48180,pnl:4500,emotion:5,type:'setup',outcome:'win',notes:'Demand zone bounce'},
      {id:'t4',date:dateStr(2),asset:'BTC',entry:67200,exit:67800,pnl:6000,emotion:4,type:'setup',outcome:'win',notes:'Breakout trade'},
      {id:'t5',date:dateStr(3),asset:'NIFTY',entry:22300,exit:22250,pnl:-2500,emotion:3,type:'setup',outcome:'loss',notes:'Gap down reversal failed'},
      {id:'t6',date:dateStr(4),asset:'BANKNIFTY',entry:47900,exit:48100,pnl:5000,emotion:4,type:'setup',outcome:'win',notes:'Clean fractal'},
      {id:'t7',date:dateStr(6),asset:'BTC',entry:66500,exit:66200,pnl:-3000,emotion:1,type:'fomo',outcome:'loss',notes:'Panic short'},
      {id:'t8',date:dateStr(7),asset:'NIFTY',entry:22400,exit:22550,pnl:7500,emotion:5,type:'setup',outcome:'win',notes:'Trend continuation'}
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
      {id:'i1',date:dateStr(3),source:'Trading',amount:4000,notes:'Weekly profit'},
      {id:'i2',date:dateStr(5),source:'Fiverr',amount:800,notes:'Logo design'},
      {id:'i3',date:dateStr(8),source:'Video Clipping',amount:500,notes:'Reel editing'}
    ],
    settings:{monthlyGoal:100000,name:'Ajay',darkMode:false,pin:'',pinEnabled:false}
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
  if(!APP_STATE.settings)APP_STATE.settings={monthlyGoal:100000,name:'Ajay',darkMode:false,pin:'',pinEnabled:false};
  if(APP_STATE.settings.darkMode)document.body.classList.add('dark');
  if(APP_STATE.settings.pin===undefined)APP_STATE.settings.pin='';
  if(APP_STATE.settings.pinEnabled===undefined)APP_STATE.settings.pinEnabled=false;
  if(APP_STATE.settings.darkMode===undefined)APP_STATE.settings.darkMode=false;
}
function save(){localStorage.setItem(STORAGE_KEY,JSON.stringify(APP_STATE))}
function resetAll(){localStorage.removeItem(STORAGE_KEY);APP_STATE=getDefaultState();save()}
function uid(){return Date.now().toString(36)+Math.random().toString(36).substr(2,5)}
function fmt(n){return'₹'+Math.abs(n).toLocaleString('en-IN')}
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
function weekHabitTotal(){return(new Date().getDay()||7)*5}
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
loadState();

// Quotes database
const QUOTES=[
  {text:'The goal isn\'t to be perfect. The goal is to be better than yesterday.',author:''},
  {text:'Discipline is choosing what you want most over what you want now.',author:'Abraham Lincoln'},
  {text:'Risk comes from not knowing what you\'re doing.',author:'Warren Buffett'},
  {text:'Plan the trade, trade the plan.',author:''},
  {text:'The market rewards patience and punishes greed.',author:''},
  {text:'Small daily improvements are the key to long-term results.',author:''},
  {text:'Protect your capital. Profits will follow.',author:''},
  {text:'Your habits decide your future, not your motivation.',author:''},
  {text:'Har din ek naya chance hai. Use it.',author:''},
  {text:'Process pe focus kar, results apne aayenge.',author:''}
];
function todayQuote(){const i=Math.floor(new Date().getDate()*7.3)%QUOTES.length;return QUOTES[i]}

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
