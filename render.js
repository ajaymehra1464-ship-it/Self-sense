function esc(s){if(!s)return'';const d=document.createElement('div');d.textContent=s;return d.innerHTML}
const EMOJIS=['😰','😟','😐','😊','🔥'];
const SRC_COLORS={Trading:'#7C3AED',Fiverr:'#F59E0B','Video Clipping':'#10B981',YouTube:'#EC4899',Other:'#6B7280'};

function svgRing(r,pct,color,bg,sw){
  const c=2*Math.PI*r,off=c*(1-pct/100);
  return`<circle cx="50" cy="50" r="${r}" fill="none" stroke="${bg}" stroke-width="${sw}"/><circle cx="50" cy="50" r="${r}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-dasharray="${c}" stroke-dashoffset="${off}" stroke-linecap="round" transform="rotate(-90 50 50)"/>`;
}

function rHeader(){
  return`<div class="header fade-up"><div><div class="header-greeting">${getGreeting()}</div><div class="header-name">Hey ${esc(APP_STATE.settings.name)} 👋</div></div><div class="header-right"><button class="icon-btn" id="dark-toggle-btn">✨</button><button class="icon-btn" id="notif-btn">🔔</button><div class="header-avatar" id="avatar-btn">${APP_STATE.settings.name[0]}</div></div></div>`;
}

function rHeroCheckin(){
  const ci=todayCheckin(),ws=weekHabitScore(),wt=weekHabitTotal()||1,pct=Math.round(ws/wt*100);
  const ring=`<svg viewBox="0 0 100 100" width="80" height="80">${svgRing(40,pct,'#22C55E','rgba(255,255,255,.15)',8)}<text x="50" y="48" text-anchor="middle" fill="#fff" font-size="18" font-weight="800">${pct}%</text><text x="50" y="62" text-anchor="middle" fill="rgba(255,255,255,.7)" font-size="8" font-weight="600">Progress</text></svg>`;
  if(ci){
    return`<div class="hero-checkin fade-up d1"><div class="hero-content"><h3>Daily Check-In ✅</h3><p>Discipline today, freedom tomorrow.</p><div class="hero-stat">You're ahead of <strong>72%</strong> of your past self 🚀</div></div><div class="hero-progress-wrap">${ring}</div></div>`;
  }
  return`<div class="hero-checkin fade-up d1" id="hero-checkin"><div class="hero-content"><h3>Daily Check-In</h3><p>Discipline today, freedom tomorrow.</p><div class="hero-stat">You're ahead of <strong>72%</strong> of your past self 🚀</div><button class="hero-cta-btn">Check-In Now →</button></div><div class="hero-progress-wrap">${ring}</div></div>`;
}

function rOverview(){
  const pnl=thisMonthPnl(),wr=winRate(),inc=thisMonthIncome(),goal=APP_STATE.settings.monthlyGoal;
  const ws=weekHabitScore(),wt=weekHabitTotal()||1;
  const wins=APP_STATE.trades.filter(t=>t.outcome==='win').length,losses=APP_STATE.trades.length-wins;
  const ipct=goal>0?Math.round(inc/goal*100):0;
  const hpct=Math.round(ws/wt*100);
  const lm=lastMonthPnl(),diff=lm!==0?Math.round(Math.abs(pnl-lm)/Math.abs(lm)*100):0;
  const wrRing=`<svg viewBox="0 0 60 60" width="44" height="44">${svgRing(24,wr,'#F59E0B','rgba(245,158,11,.15)',6)}<text x="30" y="33" text-anchor="middle" fill="${document.body.classList.contains('dark')?'#e8e8f0':'#1E1B4B'}" font-size="11" font-weight="800">${wr}%</text></svg>`;
  return`<div class="overview-header fade-up d2"><h2>Overview</h2><button class="overview-filter">This Month ▼</button></div>
  <div class="ov-grid fade-up d3">
    <div class="ov-card"><span class="ov-icon">📈</span><div class="ov-card-label">P&L</div><div class="ov-card-value green">${fmtSign(pnl)}</div><div class="ov-card-sub">↑ ${diff}% vs last month</div><div class="ov-card-sub">${APP_STATE.trades.length} trades</div></div>
    <div class="ov-card"><span class="ov-icon">🎯</span><div class="ov-card-label">Win Rate</div><div class="ov-donut-wrap">${wrRing}<div><div class="ov-card-sub">${wins}W / ${losses}L</div></div></div></div>
    <div class="ov-card"><span class="ov-icon">💰</span><div class="ov-card-label">Income Goal</div><div class="ov-card-value">${ipct}%</div><div class="ov-card-sub">${fmt(inc)} of ${fmt(goal)}</div></div>
    <div class="ov-card"><span class="ov-icon">✅</span><div class="ov-card-label">Weekly Habits</div><div class="ov-card-value">${ws}/${wt}</div><div class="ov-card-sub">${hpct}% execution</div></div>
  </div>`;
}

function rHabitsDash(){
  const ms=maxHabitStreak();
  let h=`<div class="habits-dash-header fade-up d4"><h3>Habits Dashboard</h3><span class="streak-badge">🔥 ${ms} Day Streak</span></div><div class="habits-circles fade-up d4">`;
  HABITS_LIST.forEach(x=>{
    const rate=habitWeekRate(x.key),done=todayHabits()[x.key],streak=getStreak(x.key);
    const col=done?'#22C55E':'#7C3AED';
    const ring=`<svg viewBox="0 0 60 60" width="52" height="52">${svgRing(25,rate,col,'rgba(124,58,237,.12)',5)}<text x="30" y="34" text-anchor="middle" font-size="16">${esc(x.emoji)}</text></svg>`;
    h+=`<div class="habit-circle" data-habit="${x.key}">${ring}<div class="habit-circle-name">${esc(x.name)}</div><div class="habit-circle-streak">🔥 ${streak}</div></div>`;
  });
  h+=`</div>`;return h;
}

function rQuickActions(){
  return`<div class="quick-actions fade-up d5"><button class="qa-btn primary" id="qa-trade"><span class="qa-icon">📈</span>Add Trade</button><button class="qa-btn" id="qa-checkin"><span class="qa-icon">👤</span>Check-In</button><button class="qa-btn" id="qa-notes"><span class="qa-icon">📝</span>Notes</button></div>`;
}

function rQuote(){
  const q=todayQuote();
  return`<div class="daily-quote-card fade-up d6"><div class="dq-title">Quote of the Day</div><div class="dq-text">"${esc(q.text)}"</div>${q.author?`<div class="dq-author">${esc(q.author)}</div>`:''}</div>`;
}

function rDashboard(){return rHeader()+rHeroCheckin()+rQuote()+rOverview()+rHabitsDash()+rQuickActions()}

/* TRADING */
let calYear=new Date().getFullYear(),calMonth=new Date().getMonth(),selectedDay='';
function rCalendar(){
  const first=new Date(calYear,calMonth,1),dim=new Date(calYear,calMonth+1,0).getDate();
  const sd=(first.getDay()+6)%7,mn=first.toLocaleDateString('en',{month:'long',year:'numeric'});
  let h=`<div class="card fade-up d2"><div class="cal-nav"><button class="cal-nav-btn" id="cal-prev">←</button><span class="cal-month">${mn}</span><button class="cal-nav-btn" id="cal-next">→</button></div><div class="cal-grid">`;
  ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].forEach(d=>h+=`<div class="cal-day-label">${d}</div>`);
  for(let i=0;i<sd;i++)h+=`<div class="cal-cell empty"></div>`;
  const ts=today();
  for(let d=1;d<=dim;d++){
    const ds=`${calYear}-${String(calMonth+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
    const pnl=getDayPnl(ds),cnt=getDayTradeCount(ds),isT=ds===ts;
    let cls='cal-cell';if(isT)cls+=' today';
    if(cnt>0){cls+=pnl>0?' win-day':pnl<0?' loss-day':' even-day'}
    h+=`<div class="${cls}" data-calday="${ds}"><span class="cal-date">${d}</span>`;
    if(cnt>0)h+=`<span class="cal-pnl ${pnl>=0?'win':'loss'}">${pnl>=0?'+':''}${Math.round(pnl/1000)}k</span>`;
    h+=`</div>`;
  }
  h+=`</div>`;
  h+=`<div class="cal-legend"><div class="cal-legend-item"><div class="cal-legend-dot" style="background:#22C55E"></div>Win Day</div><div class="cal-legend-item"><div class="cal-legend-dot" style="background:#EF4444"></div>Loss Day</div><div class="cal-legend-item"><div class="cal-legend-dot" style="background:#F59E0B"></div>Breakeven</div><div class="cal-legend-item"><div class="cal-legend-dot" style="background:var(--border)"></div>No Trade</div></div>`;
  if(selectedDay){
    const sp=getDayPnl(selectedDay),sc=getDayTradeCount(selectedDay);
    const sw=APP_STATE.trades.filter(t=>t.date===selectedDay&&t.outcome==='win').length;
    const swr=sc>0?Math.round(sw/sc*100):0;
    h+=`<div class="cal-day-detail"><h4>${new Date(selectedDay).toLocaleDateString('en',{day:'numeric',month:'long',year:'numeric'})}</h4><div class="cal-day-stats"><div class="cal-day-stat"><div class="val" style="color:${sp>=0?'var(--green)':'var(--red)'}">${fmtSign(sp)}</div><div class="lbl">P&L</div></div><div class="cal-day-stat"><div class="val">${sc}</div><div class="lbl">Trades</div></div><div class="cal-day-stat"><div class="val" style="color:var(--green)">${swr}%</div><div class="lbl">Win Rate</div></div></div></div>`;
  }
  h+=`</div>`;return h;
}

function rTrading(){
  let h=rHeader();
  h+=`<div class="page-title fade-up"><h2>Trading</h2><button class="page-title-action" id="add-trade-pg">+</button></div>`;
  h+=rCalendar();
  h+=`<div class="section-header fade-up d3"><span class="section-title">Recent Trades</span></div>`;
  const trades=[...APP_STATE.trades].sort((a,b)=>new Date(b.date)-new Date(a.date)).slice(0,5);
  if(!trades.length){
    h+=`<div class="empty fade-up d4"><div class="empty-icon">📊</div><div class="empty-text">No trades yet</div></div>`;
  }else{
    trades.forEach(t=>{h+=`<div class="trade-card fade-up"><div class="trade-top"><div style="display:flex;align-items:center;gap:8px"><span class="trade-asset">${esc(t.asset)}</span><span class="trade-badge ${t.outcome==='win'?'badge-win':'badge-loss'}">${t.outcome==='win'?'WIN':'LOSS'}</span></div><span class="trade-pnl ${t.outcome==='win'?'win':'loss'}">${fmtSign(t.pnl)}</span></div><div class="trade-meta"><span>${t.date}</span><span>${t.tradeStyle||'intraday'}</span></div></div>`});
  }
  return h;
}

/* HABITS SCREEN */
function rHabits(){
  let h=rHeader();
  h+=`<div class="page-title fade-up"><h2>Habits</h2><button class="page-title-action" id="add-habit-btn">+</button></div>`;
  const ms=maxHabitStreak();
  h+=`<div class="habit-streak-banner fade-up d1"><div class="hsb-left"><h3>${ms} <span style="font-size:.8rem">Day Streak</span></h3><p>You're building something amazing!</p></div><div class="hsb-right">🔥</div></div>`;
  h+=`<div class="habit-tabs fade-up d2"><button class="habit-tab ${habitTab==='daily'?'active':''}" data-htab="daily">Daily Habits</button><button class="habit-tab ${habitTab==='weekly'?'active':''}" data-htab="weekly">Weekly Progress</button></div>`;
  if (habitTab === 'daily') {
    const th=todayHabits();
    h+=`<div class="card fade-up d3" style="margin:0 16px;padding:0">`;
    HABITS_LIST.forEach(x=>{
      h+=`<div class="habit-list-item"><div class="hli-emoji">${esc(x.emoji)}</div><div class="hli-info"><div class="hli-name">${esc(x.name)}</div><div class="hli-target">${esc(x.target)}</div></div><button class="toggle ${th[x.key]?'on':''}" data-habit-toggle="${x.key}"></button></div>`;
    });
    h+=`</div>`;
    h+=`<button class="add-habit-btn fade-up d4" id="add-habit-btn-2">+ Add New Habit</button>`;
  } else {
    h+=`<div class="card fade-up d3" style="margin:0 16px;padding:16px">`;
    HABITS_LIST.forEach(x=>{
      const rate=habitWeekRate(x.key),streak=getStreak(x.key);
      h+=`<div style="margin-bottom:14px"><div style="display:flex;justify-content:space-between;font-size:.82rem;font-weight:700;margin-bottom:6px"><span>${esc(x.emoji)} ${esc(x.name)}</span><span style="color:var(--primary)">${rate}%</span></div><div class="goal-bar" style="margin:0;height:6px"><div class="goal-fill" style="width:${rate}%;background:linear-gradient(90deg,var(--primary),#A78BFA)"></div></div><div style="font-size:.65rem;color:var(--text-muted);margin-top:4px">Current streak: 🔥 ${streak}</div></div>`;
    });
    h+=`</div>`;
  }
  return h;
}

/* INCOME SCREEN */
function rIncome(){
  let h=rHeader();
  h+=`<div class="page-title fade-up"><h2>Income</h2></div>`;
  const inc=thisMonthIncome(),goal=APP_STATE.settings.monthlyGoal,pct=goal>0?Math.min(Math.round(inc/goal*100),100):0;
  h+=`<div class="card fade-up d1"><div class="ring-wrap"><div class="ring" style="--pct:${pct}"><div class="ring-inner"><div class="ring-amt">${fmt(inc)}</div><div class="ring-goal">of ${fmt(goal)}</div></div></div><div class="ring-pct">${pct}% complete</div></div><button class="btn btn-secondary btn-sm" id="edit-goal-btn" style="margin:0 auto;width:auto">✏️ Edit Goal</button></div>`;
  h+=`<div style="padding:0 16px;margin:14px 0" class="fade-up d2"><button class="btn btn-primary" id="log-income-btn">+ Log Income</button></div>`;
  const sorted=[...APP_STATE.income].sort((a,b)=>new Date(b.date)-new Date(a.date));
  h+=`<div class="card fade-up d3"><div class="card-title">📝 Income Log</div>`;
  if(!sorted.length){h+=`<div class="empty"><div class="empty-icon">💰</div><div class="empty-text">No income logged yet</div></div>`}
  else{sorted.forEach(i=>{h+=`<div class="income-card"><div class="income-source" style="background:${SRC_COLORS[i.source]||'#6B7280'}">${esc(i.source)}</div><div><div class="income-date">${i.date}</div></div><div class="income-amount">${fmt(i.amount)}</div></div>`})}
  h+=`</div>`;return h;
}

/* PROFILE SCREEN */
function rProfile(){
  let h=rHeader();
  h+=`<div class="page-title fade-up"><h2>Profile</h2><button class="page-title-action" id="edit-profile-btn">✏️</button></div>`;
  const lvl=getLevel(),xp=getXP(),mxp=getMaxXP(),xpPct=Math.min(Math.round(xp/mxp*100),100);
  h+=`<div class="profile-top fade-up d1"><div class="profile-avatar-lg">${APP_STATE.settings.name[0]}</div><div class="profile-name">${esc(APP_STATE.settings.name)}</div><div class="profile-level">🟢 ${getLevelTitle()}</div><div class="profile-bio">${esc(APP_STATE.settings.bio||'')}</div></div>`;
  const pnl=thisMonthPnl(),wr=winRate(),tc=APP_STATE.trades.length;
  h+=`<div class="profile-stats fade-up d2"><div class="profile-stat"><div class="profile-stat-val">${tc}</div><div class="profile-stat-label">Total Trades</div></div><div class="profile-stat"><div class="profile-stat-val">${wr}%</div><div class="profile-stat-label">Win Rate</div></div><div class="profile-stat"><div class="profile-stat-val">${fmt(thisMonthPnl())}</div><div class="profile-stat-label">This Month</div></div></div>`;
  const achs=getAchievements();
  h+=`<div class="achievements-section fade-up d3"><div class="achievements-header"><h3>Achievements</h3><a href="#">View All</a></div><div class="ach-scroll">`;
  if(achs.length){achs.forEach(a=>{h+=`<div class="ach-card" style="background:linear-gradient(135deg,${a.color},${a.color}dd)"><span class="ach-icon">${a.icon}</span>${a.title}<br><small>${a.sub}</small></div>`})}
  else{h+=`<div style="padding:20px;color:var(--text-muted);font-size:.82rem">Keep going! Achievements unlock as you progress.</div>`}
  h+=`</div></div>`;
  h+=rQuote();
  return h;
}

/* SETTINGS */
function rSettings(){
  const s=APP_STATE.settings,xp=getXP(),mxp=getMaxXP(),xpPct=Math.min(Math.round(xp/mxp*100),100);
  const inc=thisMonthIncome(),goal=s.monthlyGoal,gpct=goal>0?Math.min(Math.round(inc/goal*100),100):0;
  let h=`<button class="settings-back" id="settings-back">← Settings</button>`;
  h+=`<div class="settings-profile"><div class="header-avatar">${s.name[0]}</div><div class="sp-info"><h3>${esc(s.name)}</h3><div class="sp-level">🟢 ${getLevelTitle()}</div><div style="font-size:.62rem;color:var(--text-muted)">${xp} / ${mxp} XP</div><div class="xp-bar"><div class="xp-fill" style="width:${xpPct}%"></div></div></div></div>`;
  h+=`<div class="goal-display"><div style="font-size:.72rem;font-weight:700;color:var(--text-sec);margin-bottom:4px">Income Goal</div><div class="goal-value">${fmt(goal)}</div><div class="goal-bar"><div class="goal-fill" style="width:${gpct}%"></div></div><div class="goal-labels"><span>₹10,000</span><span>₹5,00,000</span></div></div>`;
  h+=`<div style="padding:4px 16px;font-size:.72rem;color:var(--text-muted)">You're at <strong>${gpct}%</strong> of your monthly goal 🚀</div>`;
  h+=`<div class="settings-section"><h4>Account & Security</h4><div class="settings-item"><div class="settings-item-left"><span class="si-icon">🔒</span>Set PIN Lock</div><div class="settings-item-right" id="set-pin-btn">›</div></div><div class="settings-item"><div class="settings-item-left"><span class="si-icon">☁️</span>Backup & Sync</div><div class="settings-item-right">${s.backupSync?'On':'Off'}</div></div><div class="settings-item"><div class="settings-item-left"><span class="si-icon">📤</span>Export Data (JSON)</div><div class="settings-item-right" id="export-btn">›</div></div><div class="settings-item"><div class="settings-item-left"><span class="si-icon">📥</span>Import Data</div><label class="settings-item-right" style="cursor:pointer">›<input type="file" id="import-file" accept=".json" style="display:none"></label></div></div>`;
  h+=`<div class="settings-section"><h4>Preferences</h4><div class="settings-item"><div class="settings-item-left"><span class="si-icon">🌙</span>Dark Mode</div><button class="toggle ${s.darkMode?'on':''}" id="dm-toggle"></button></div></div>`;
  h+=`<button class="logout-btn" id="reset-btn">🗑️ Log Out</button>`;
  return h;
}

/* ANALYTICS */
function rAnalytics(){
  let h=rHeader();
  h+=`<div class="page-title fade-up"><h2>Analytics</h2><button class="page-title-action">🔽</button></div>`;
  h+=`<div class="analytics-tabs fade-up d1"><button class="an-tab active">Overview</button><button class="an-tab">Performance</button><button class="an-tab">History</button></div>`;
  const pnl=thisMonthPnl(),lm=lastMonthPnl(),diff=lm!==0?Math.abs(Math.round((pnl-lm)/Math.abs(lm)*100)):0;
  h+=`<div class="pnl-overview fade-up d2"><div style="font-size:.78rem;color:var(--text-sec);font-weight:600">P&L Overview <span style="float:right;font-size:.68rem">This Month ▼</span></div><div class="pnl-big">${fmtSign(pnl)}</div><div class="pnl-change">↑ ${diff}% vs last month</div></div>`;
  // Simple chart
  const trades=[...APP_STATE.trades].sort((a,b)=>new Date(a.date)-new Date(b.date));
  let cum=0;const pts=trades.map((t,i)=>{cum+=t.pnl;return{x:i,y:cum}});
  const maxY=Math.max(...pts.map(p=>Math.abs(p.y)),1);
  if(pts.length>1){
    const w=280,ht=100;
    const coords=pts.map((p,i)=>`${(i/(pts.length-1))*w},${ht-((p.y+maxY)/(2*maxY))*ht}`).join(' ');
    h+=`<div class="analytics-chart fade-up d3"><svg viewBox="0 0 ${w} ${ht+10}" width="100%" height="100%"><defs><linearGradient id="cg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#22C55E" stop-opacity=".3"/><stop offset="100%" stop-color="#22C55E" stop-opacity="0"/></linearGradient></defs><polygon points="0,${ht} ${coords} ${w},${ht}" fill="url(#cg)"/><polyline points="${coords}" fill="none" stroke="#22C55E" stroke-width="2"/></svg></div>`;
  }
  const bt=bestTrade(),wt2=worstTrade();
  h+=`<div class="analytics-stats fade-up d4"><div class="ov-card"><div class="ov-card-label">Total Trades</div><div class="ov-card-value">${APP_STATE.trades.length}</div><div class="ov-card-sub" style="color:var(--green)">↑ 14%</div></div><div class="ov-card"><div class="ov-card-label">Win Rate</div><div class="ov-card-value">${winRate()}%</div><div class="ov-card-sub" style="color:var(--green)">↑ 8%</div></div><div class="ov-card"><div class="ov-card-label">Best Trade</div><div class="ov-card-value green">${fmtSign(bt)}</div></div><div class="ov-card"><div class="ov-card-label">Worst Trade</div><div class="ov-card-value" style="color:var(--red)">${fmtSign(wt2)}</div></div></div>`;
  h+=`<div class="motive-card fade-up d5"><div class="motive-text">"Keep going! You're building something great." 🚀</div></div>`;
  return h;
}

/* DRAWER */
function rDrawer(){
  return`<div class="drawer-overlay" id="drawer-overlay"></div><div class="drawer" id="drawer"><div class="drawer-profile"><div class="drawer-avatar">${APP_STATE.settings.name[0]}</div><div><div class="drawer-name">${esc(APP_STATE.settings.name)}</div><div class="drawer-level">🟢 ${getLevelTitle()}</div></div></div><button class="drawer-item" data-dtab="dashboard"><span class="di-icon">🏠</span>Home</button><button class="drawer-item" data-dtab="trading"><span class="di-icon">📈</span>Trading</button><button class="drawer-item" data-dtab="habits"><span class="di-icon">✅</span>Habits</button><button class="drawer-item" data-dtab="income"><span class="di-icon">💰</span>Income</button><button class="drawer-item" data-dtab="analytics"><span class="di-icon">📊</span>Analytics</button><button class="drawer-item" data-dtab="trading"><span class="di-icon">📅</span>Calendar</button><button class="drawer-item" id="drawer-notes"><span class="di-icon">📝</span>Notes</button><div class="drawer-divider"></div><button class="drawer-item" data-dtab="settings"><span class="di-icon">⚙️</span>Settings</button><button class="drawer-item"><span class="di-icon">❓</span>Help & Support</button><button class="drawer-item"><span class="di-icon">ℹ️</span>About Us</button></div>`;
}

/* BOTTOM NAV */
function rNav(active){
  const tabs=[{key:'dashboard',icon:'🏠',label:'Home'},{key:'trading',icon:'📈',label:'Trading'},{key:'habits',icon:'✅',label:'Habits'},{key:'income',icon:'💰',label:'Income'},{key:'profile',icon:'👤',label:'Profile'}];
  return`<nav class="bottom-nav">${tabs.map(t=>`<button class="nav-item ${active===t.key?'active':''}" data-tab="${t.key}">${t.icon}<span>${t.label}</span></button>`).join('')}</nav>`;
}
