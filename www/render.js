function esc(s){if(!s)return'';const d=document.createElement('div');d.textContent=s;return d.innerHTML}
const EMOJIS=['😰','😟','😐','😊','🔥'];
const SRC_COLORS={Trading:'#7C3AED',Fiverr:'#F59E0B','Video Clipping':'#10B981',YouTube:'#EC4899',Other:'#6B7280'};

function rHeader(){
  const dm=APP_STATE.settings.darkMode;
  return`<div class="header fade-up"><div><div class="header-greeting">${getGreeting()}</div><div class="header-name">Hey ${esc(APP_STATE.settings.name)} 👋</div></div><div class="header-right"><button class="icon-btn" id="dark-toggle-btn">${dm?'☀️':'🌙'}</button><button class="icon-btn" id="settings-btn">⚙️</button><div class="header-avatar">${APP_STATE.settings.name[0]}</div></div></div>`;
}

function rHero(){
  const ci=todayCheckin();
  if(ci){
    return`<div class="hero fade-up d1"><div class="hero-title">You're locked in 🔥</div><div class="hero-sub">${esc(ci.focus)}</div><div class="shape shape-orange"></div><div class="shape shape-ring"></div><div class="shape shape-green"></div></div>`;
  }
  return`<div class="hero fade-up d1" id="hero-checkin"><div class="hero-title">Daily Check-In Pending</div><div class="hero-sub">Set your intention — takes 30 sec</div><div class="hero-cta">Start Check-In →</div><div class="shape shape-orange"></div><div class="shape shape-ring"></div><div class="shape shape-green"></div></div>`;
}

function rAlert(){
  const todayTrades=APP_STATE.trades.filter(t=>t.date===today());
  if(!todayTrades.length)return`<div class="alert-strip fade-up d2"><div class="pulse-dot"></div><span>No trade logged today</span><button class="alert-cta" data-action="new-trade">Log Trade</button></div>`;
  return'';
}

function rOverview(){
  const pnl=thisMonthPnl(),wr=winRate(),inc=thisMonthIncome(),goal=APP_STATE.settings.monthlyGoal;
  const ws=weekHabitScore(),wt=weekHabitTotal();
  const wins=APP_STATE.trades.filter(t=>t.outcome==='win').length,losses=APP_STATE.trades.length-wins;
  const pct=goal>0?Math.round(inc/goal*100):0;
  const hpct=wt>0?Math.round(ws/wt*100):0;
  return`<div class="grid-2x2 fade-up d3">
    <div class="gcard gc-violet"><div class="gcard-icon">📈</div><div class="gcard-label">This Month P&L</div><div class="gcard-value">${fmtSign(pnl)}</div><div class="gcard-sub">${thisMonthTrades().length} trades</div></div>
    <div class="gcard gc-orange"><div class="gcard-icon">🎯</div><div class="gcard-label">Win Rate</div><div class="gcard-value">${wr}%</div><div class="gcard-sub">${wins}W / ${losses}L</div></div>
    <div class="gcard gc-green"><div class="gcard-icon">💰</div><div class="gcard-label">Income Goal</div><div class="gcard-value">${pct}%</div><div class="gcard-sub">${fmt(inc)} of ${fmt(goal)}</div></div>
    <div class="gcard gc-pink"><div class="gcard-icon">✅</div><div class="gcard-label">Weekly Habits</div><div class="gcard-value">${ws}/${wt}</div><div class="gcard-sub">${hpct}% execution</div></div>
  </div>`;
}

function rHabitsRow(){
  const h=todayHabits();
  return`<div class="habits-scroll fade-up d4">${HABITS_LIST.map(x=>`<div class="habit-chip ${h[x.key]?'done':''}" data-habit="${x.key}"><div class="habit-emoji">${x.emoji}</div><div class="habit-name">${x.name}</div><div class="habit-tick"></div></div>`).join('')}</div>`;
}

function rChart(){
  const trades=[...APP_STATE.trades].sort((a,b)=>new Date(a.date)-new Date(b.date)).slice(-12);
  if(!trades.length)return`<div class="card fade-up d5"><div class="card-title">📊 Monthly P&L</div><div class="empty"><div class="empty-text">Your trades will appear here</div></div></div>`;
  const maxAbs=Math.max(...trades.map(t=>Math.abs(t.pnl)),1);
  const total=trades.reduce((s,t)=>s+t.pnl,0);
  const bars=trades.map(t=>{
    const h=Math.max(8,Math.abs(t.pnl)/maxAbs*80);
    return`<div class="bar-col"><div class="bar ${t.pnl>=0?'green':'red'}" style="height:${h}px"></div><div class="bar-label">${t.asset.slice(0,3)}</div></div>`;
  }).join('');
  return`<div class="card fade-up d5"><div class="card-title">📊 Monthly P&L</div><div class="bar-chart">${bars}</div><div class="chart-total"><span class="chart-total-value ${total>=0?'':'text-red'}" style="color:${total>=0?'var(--green)':'var(--red)'}">${fmtSign(total)}</span><span class="chart-badge ${total>=0?'up':'down'}">${total>=0?'↑':'↓'} ${Math.abs(total)>0?Math.round(Math.abs(total)/Math.max(Math.abs(thisMonthPnl()),1)*100):0}%</span></div></div>`;
}

function rQuote(){
  const q=todayQuote();
  return`<div class="quote-card fade-up d6"><div class="quote-text">"${esc(q.text)}"</div>${q.author?`<div class="quote-author">— ${esc(q.author)}</div>`:''}</div>`;
}

function rDashboard(){
  return rHeader()+rHero()+rAlert()+rOverview()+rHabitsRow()+rChart()+rQuote();
}

/* TRADE CALENDAR */
let calYear=new Date().getFullYear(),calMonth=new Date().getMonth();
function rCalendar(){
  const first=new Date(calYear,calMonth,1);
  const daysInMonth=new Date(calYear,calMonth+1,0).getDate();
  const startDay=(first.getDay()+6)%7;
  const monthName=first.toLocaleDateString('en',{month:'long',year:'numeric'});
  let h=`<div class="card fade-up d2"><div class="card-title">📅 Trade Calendar</div>`;
  h+=`<div class="cal-nav"><button class="cal-nav-btn" id="cal-prev">←</button><span class="cal-month">${monthName}</span><button class="cal-nav-btn" id="cal-next">→</button></div>`;
  h+=`<div class="cal-grid">`;
  ['M','T','W','T','F','S','S'].forEach(d=>h+=`<div class="cal-day-label">${d}</div>`);
  for(let i=0;i<startDay;i++)h+=`<div class="cal-cell empty"></div>`;
  const todayStr=today();
  for(let d=1;d<=daysInMonth;d++){
    const ds=`${calYear}-${String(calMonth+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
    const pnl=getDayPnl(ds),cnt=getDayTradeCount(ds);
    const isToday=ds===todayStr;
    const hasTrades=cnt>0;
    h+=`<div class="cal-cell ${isToday?'today':''} ${hasTrades?'has-trades':''}">`;
    h+=`<span class="cal-date">${d}</span>`;
    if(hasTrades)h+=`<span class="cal-pnl ${pnl>=0?'win':'loss'}">${pnl>=0?'+':''}${Math.round(pnl/1000)}k</span>`;
    h+=`</div>`;
  }
  h+=`</div></div>`;
  return h;
}

/* TRADING SCREEN */
function rTrading(){
  let h=rHeader();
  h+=`<div class="card fade-up d1"><div class="card-title">📈 New Trade</div><button class="btn btn-primary ripple" id="log-trade-btn">Log Trade</button></div>`;
  h+=rCalendar();
  h+=`<div class="section-header fade-up d3"><span class="section-title">Trade History</span></div>`;
  const trades=[...APP_STATE.trades].sort((a,b)=>new Date(b.date)-new Date(a.date));
  if(!trades.length){
    h+=`<div class="empty fade-up d4"><div class="empty-icon">📊</div><div class="empty-text">No trades yet. Log your first one.</div><button class="btn btn-primary btn-sm" id="log-trade-btn2" style="margin:0 auto;width:auto">Log Trade</button></div>`;
  } else {
    h+=trades.map(t=>`<div class="trade-card fade-up"><div class="trade-top"><div style="display:flex;align-items:center;gap:8px"><span class="trade-asset">${esc(t.asset)}</span><span class="trade-badge ${t.outcome==='win'?'badge-win':'badge-loss'}">${t.outcome==='win'?'WIN':'LOSS'}</span></div><span class="trade-pnl ${t.outcome==='win'?'win':'loss'}">${fmtSign(t.pnl)}</span></div><div class="trade-meta"><span>${t.date}</span><span>${EMOJIS[t.emotion-1]||'😐'}</span><span>${t.type==='fomo'?'⚡FOMO':'✅Setup'}</span></div>${t.notes?`<div style="font-size:.78rem;color:var(--text-secondary);margin-top:6px">${esc(t.notes)}</div>`:''}</div>`).join('');
  }
  h+=`<div class="stats-row fade-up d4">
    <div class="stat-card"><div class="stat-value" style="color:${thisMonthPnl()>=0?'var(--green)':'var(--red)'}">${fmtSign(thisMonthPnl())}</div><div class="stat-label">Month P&L</div></div>
    <div class="stat-card"><div class="stat-value">${winRate()}%</div><div class="stat-label">Win Rate</div></div>
    <div class="stat-card"><div class="stat-value">${fmtSign(avgPnl())}</div><div class="stat-label">Avg P&L</div></div>
    <div class="stat-card"><div class="stat-value">${fomoCount()} / ${setupCount()}</div><div class="stat-label">FOMO vs Setup</div></div>
  </div>`;
  if(fomoLossRate()>60){
    h+=`<div class="insight-card red fade-up d5">⚡ Your FOMO trades are losing ${fomoLossRate()}% of the time. Stop.</div>`;
  }
  return h;
}

/* HABITS SCREEN */
function rHabits(){
  let h=rHeader();
  // Heatmap
  h+=`<div class="card fade-up d1"><div class="card-title">🗓️ Weekly Heatmap</div>`;
  h+=`<div class="heatmap-days">${['M','T','W','T','F','S','S'].map(d=>`<div class="heatmap-day">${d}</div>`).join('')}</div>`;
  h+=`<div class="heatmap">`;
  for(let w=3;w>=0;w--){
    for(let d=6;d>=0;d--){
      const day=w*7+d,ds=dateStr(day);
      const hb=APP_STATE.habits[ds];
      let count=0;
      if(hb)HABITS_LIST.forEach(x=>{if(hb[x.key])count++});
      h+=`<div class="heatmap-cell heat-${count}" title="${ds}: ${count}/5"></div>`;
    }
  }
  h+=`</div></div>`;
  // Streaks
  h+=`<div class="streaks-scroll fade-up d2">`;
  const colors=['gc-violet','gc-orange','gc-green','gc-pink','gc-violet'];
  HABITS_LIST.forEach((x,i)=>{
    const s=getStreak(x.key),b=getBestStreak(x.key);
    const dots=Array.from({length:7},(_, j)=>{
      const hb=APP_STATE.habits[dateStr(j)];
      return`<div class="streak-dot ${hb&&hb[x.key]?'on':'off'}"></div>`;
    }).join('');
    h+=`<div class="streak-card ${colors[i]}"><div class="streak-label">${x.emoji} ${x.name}</div><div class="streak-num">${s}</div><div class="streak-sub">Best: ${b} days</div><div class="streak-dots">${dots}</div></div>`;
  });
  h+=`</div>`;
  // Daily checklist
  h+=`<div class="card fade-up d3"><div class="card-title">📋 Today's Habits</div>`;
  const th=todayHabits();
  HABITS_LIST.forEach(x=>{
    const s=getStreak(x.key);
    const bg=th[x.key]?'var(--primary-light)':'#F3F4F6';
    h+=`<div class="habit-item"><div class="habit-icon-box" style="background:${bg}">${x.emoji}</div><div class="habit-info"><div class="habit-info-name">${x.name}</div><div class="habit-info-streak">${s>0?s+'-day streak 🔥':'Start today!'}</div></div><button class="toggle ${th[x.key]?'on':''}" data-habit-toggle="${x.key}"></button></div>`;
  });
  h+=`</div>`;
  // Weekly score
  const ws=weekHabitScore(),wt=weekHabitTotal()||1,pct=Math.round(ws/wt*100);
  const motiv=MOTIV_LINES[Math.floor(Math.random()*MOTIV_LINES.length)];
  h+=`<div class="card fade-up d4"><div class="card-title">🏆 This Week</div><div style="font-size:1.6rem;font-weight:800;text-align:center">${ws} / ${wt}</div><div class="score-bar-wrap"><div class="score-bar"><div class="score-fill" style="width:${pct}%"></div></div></div><div style="text-align:center;margin-top:12px;font-size:.85rem;color:var(--primary);font-weight:600;font-style:italic">"${motiv}"</div></div>`;
  return h;
}

/* INCOME SCREEN */
function rIncome(){
  let h=rHeader();
  const inc=thisMonthIncome(),goal=APP_STATE.settings.monthlyGoal,pct=goal>0?Math.min(Math.round(inc/goal*100),100):0;
  // Ring
  h+=`<div class="card fade-up d1"><div class="ring-wrap"><div class="ring" style="--pct:${pct}"><div class="ring-inner"><div class="ring-amt">${fmt(inc)}</div><div class="ring-goal">of ${fmt(goal)}</div></div></div><div class="ring-pct">${pct}% complete</div></div><button class="btn btn-secondary btn-sm" id="edit-goal-btn" style="margin:0 auto;width:auto">✏️ Edit Goal</button></div>`;
  // Log income
  h+=`<div style="padding:0 20px;margin:14px 0" class="fade-up d2"><button class="btn btn-primary" id="log-income-btn">+ Log Income</button></div>`;
  // Breakdown
  const bySource=incomeBySource();
  const totalInc=APP_STATE.income.reduce((s,i)=>s+i.amount,0)||1;
  const sources=Object.entries(bySource);
  if(sources.length){
    let angles=0;
    const segments=sources.map(([s,a])=>{
      const deg=a/totalInc*360;
      const start=angles;angles+=deg;
      return{source:s,amount:a,start,deg,color:SRC_COLORS[s]||'#6B7280'};
    });
    const conic=segments.map(s=>`${s.color} ${s.start}deg ${s.start+s.deg}deg`).join(',');
    h+=`<div class="card fade-up d3"><div class="card-title">📊 Breakdown</div><div class="pie-chart" style="background:conic-gradient(${conic})"></div><div class="pie-legend">${segments.map(s=>`<div class="pie-legend-item"><div class="pie-dot" style="background:${s.color}"></div>${s.source}: ${fmt(s.amount)} (${Math.round(s.amount/totalInc*100)}%)</div>`).join('')}</div></div>`;
  }
  // Monthly trend bars
  h+=`<div class="card fade-up d4"><div class="card-title">📈 Monthly Trend</div><div class="bar-chart">`;
  for(let i=5;i>=0;i--){
    const d=new Date();d.setMonth(d.getMonth()-i);
    const m=d.toISOString().slice(0,7);
    const mInc=APP_STATE.income.filter(x=>x.date.startsWith(m)).reduce((s,x)=>s+x.amount,0);
    const maxI=Math.max(...Array.from({length:6},(_,j)=>{const dd=new Date();dd.setMonth(dd.getMonth()-j);const mm=dd.toISOString().slice(0,7);return APP_STATE.income.filter(x=>x.date.startsWith(mm)).reduce((s,x)=>s+x.amount,0)}),1);
    const ht=Math.max(8,mInc/maxI*80);
    const label=d.toLocaleDateString('en',{month:'short'});
    h+=`<div class="bar-col"><div class="bar green" style="height:${ht}px;${i===0?'background:var(--primary)':'background:#DDD6FE'}"></div><div class="bar-label">${label}</div></div>`;
  }
  h+=`</div></div>`;
  // Income log
  h+=`<div class="card fade-up d5"><div class="card-title">📝 Income Log</div>`;
  const sorted=[...APP_STATE.income].sort((a,b)=>new Date(b.date)-new Date(a.date));
  if(!sorted.length){
    h+=`<div class="empty"><div class="empty-icon">💰</div><div class="empty-text">₹0 logged. Add your first income.</div></div>`;
  } else {
    sorted.forEach(i=>{
      h+=`<div class="income-card"><div class="income-source" style="background:${SRC_COLORS[i.source]||'#6B7280'}">${esc(i.source)}</div><div><div class="income-date">${i.date}</div>${i.notes?`<div style="font-size:.72rem;color:var(--text-muted)">${esc(i.notes)}</div>`:''}</div><div class="income-amount">${fmt(i.amount)}</div></div>`;
    });
  }
  h+=`</div>`;
  return h;
}

/* BOTTOM NAV */
function rNav(active){
  const tabs=[{key:'dashboard',icon:'🏠',label:'Home'},{key:'trading',icon:'📈',label:'Trading'},{key:'habits',icon:'✅',label:'Habits'},{key:'income',icon:'💰',label:'Income'}];
  return`<nav class="bottom-nav">${tabs.map(t=>`<button class="nav-item ${active===t.key?'active':''}" data-tab="${t.key}">${t.icon}<span>${t.label}</span></button>`).join('')}</nav>`;
}
