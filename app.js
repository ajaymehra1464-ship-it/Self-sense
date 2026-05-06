let tab='dashboard', habitTab='daily';
const MR=()=>document.getElementById('modal-root');
function haptic(ms=10){try{navigator.vibrate(ms)}catch(e){}}
function addRipple(e,el){const r=document.createElement('span');r.className='ripple-wave';const rect=el.getBoundingClientRect();const size=Math.max(rect.width,rect.height);r.style.width=r.style.height=size+'px';r.style.left=(e.clientX-rect.left-size/2)+'px';r.style.top=(e.clientY-rect.top-size/2)+'px';el.appendChild(r);setTimeout(()=>r.remove(),600)}
function confetti(){const c=document.createElement('div');c.className='confetti-container';const cols=['#7C3AED','#F59E0B','#10B981','#EC4899','#3B82F6'];for(let i=0;i<30;i++){const p=document.createElement('div');p.className='confetti-piece';p.style.left=Math.random()*100+'%';p.style.background=cols[Math.floor(Math.random()*cols.length)];p.style.animationDelay=Math.random()*0.5+'s';p.style.animationDuration=(1+Math.random())+'s';c.appendChild(p)}document.body.appendChild(c);setTimeout(()=>c.remove(),2500)}

function render(){
  const app=document.getElementById('app');
  let h='';
  if(tab==='dashboard')h=rDashboard();
  else if(tab==='trading')h=rTrading();
  else if(tab==='habits')h=rHabits();
  else if(tab==='income')h=rIncome();
  else if(tab==='profile')h=rProfile();
  else if(tab==='settings')h=rSettings();
  else if(tab==='analytics')h=rAnalytics();
  if(tab!=='settings')h+=rNav(tab);
  // Always render drawer
  const dr=document.getElementById('drawer');
  if(!dr){const d=document.createElement('div');d.innerHTML=rDrawer();document.body.appendChild(d)}
  app.innerHTML=h;
  bind();
}

function toggleDrawer(open){
  const o=document.getElementById('drawer-overlay'),d=document.getElementById('drawer');
  if(o&&d){if(open){o.classList.add('open');d.classList.add('open')}else{o.classList.remove('open');d.classList.remove('open')}}
}

function bind(){
  // Nav
  document.querySelectorAll('.nav-item').forEach(b=>b.onclick=e=>{haptic();addRipple(e,b);setTimeout(()=>{tab=b.dataset.tab;render()},150)});
  // Avatar -> drawer
  const av=document.getElementById('avatar-btn');
  if(av)av.onclick=e=>{haptic();addRipple(e,av);setTimeout(()=>toggleDrawer(true),150)};
  // Drawer overlay close
  const dov=document.getElementById('drawer-overlay');
  if(dov)dov.onclick=()=>toggleDrawer(false);
  // Drawer items
  document.querySelectorAll('[data-dtab]').forEach(b=>b.onclick=()=>{haptic();tab=b.dataset.dtab;toggleDrawer(false);render()});
  // Habit circles (dashboard)
  document.querySelectorAll('.habit-circle[data-habit]').forEach(c=>c.onclick=()=>{haptic(15);toggleHabit(c.dataset.habit);render()});
  // Habit toggles (habits screen)
  document.querySelectorAll('[data-habit-toggle]').forEach(b=>b.onclick=()=>{haptic(15);toggleHabit(b.dataset.habitToggle);render()});
  // Hero checkin
  const hc=document.getElementById('hero-checkin');
  if(hc)hc.onclick=()=>{haptic();openCheckin()};
  const qt=document.getElementById('qa-trade');
  if(qt)qt.onclick=()=>{haptic();openAddTrade()};
  const qc=document.getElementById('qa-checkin');
  if(qc)qc.onclick=()=>{haptic();openCheckin()};
  const qan=document.getElementById('qa-notes');
  if(qan)qan.onclick=()=>{haptic();openNotes()};
  const drn=document.getElementById('drawer-notes');
  if(drn)drn.onclick=()=>{haptic();openNotes();toggleDrawer(false)};
  document.querySelectorAll('#add-habit-btn, #add-habit-btn-2, .add-habit-btn').forEach(b => {
    b.onclick=()=>{haptic();openAddHabit()};
  });
  document.querySelectorAll('.habit-tab[data-htab]').forEach(b=>b.onclick=()=>{haptic();habitTab=b.dataset.htab;render()});
  // Dark mode
  const dm=document.getElementById('dark-toggle-btn');
  if(dm)dm.onclick=()=>{haptic();APP_STATE.settings.darkMode=!APP_STATE.settings.darkMode;document.body.classList.toggle('dark');save();render()};
  const dmt=document.getElementById('dm-toggle');
  if(dmt)dmt.onclick=()=>{haptic();APP_STATE.settings.darkMode=!APP_STATE.settings.darkMode;document.body.classList.toggle('dark');save();render()};
  // Settings
  const sb=document.getElementById('settings-btn');
  if(sb)sb.onclick=()=>{haptic();tab='settings';render()};
  const sback=document.getElementById('settings-back');
  if(sback)sback.onclick=()=>{haptic();tab='dashboard';render()};
  // Add trade from trading page
  const atp=document.getElementById('add-trade-pg');
  if(atp)atp.onclick=()=>{haptic();openAddTrade()};
  // Settings actions
  const exp=document.getElementById('export-btn');
  if(exp)exp.onclick=()=>{const blob=new Blob([JSON.stringify(APP_STATE,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='pulse_backup_'+today()+'.json';a.click();toast('Data exported! 📤')};
  const imp=document.getElementById('import-file');
  if(imp)imp.onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=ev=>{try{APP_STATE=JSON.parse(ev.target.result);save();render();toast('Data imported! 📥')}catch(err){toast('Invalid file!')}};r.readAsText(f)};
  const rst=document.getElementById('reset-btn');
  if(rst)rst.onclick=()=>{if(confirm('Reset ALL data?')){resetAll();tab='dashboard';render();toast('Data reset!')}};
  const pin=document.getElementById('set-pin-btn');
  if(pin)pin.onclick=()=>{haptic();setupPIN()};
  // Profile edit
  const ep=document.getElementById('edit-profile-btn');
  if(ep)ep.onclick=()=>{haptic();tab='settings';render()};
  // Income
  const li=document.getElementById('log-income-btn');
  if(li)li.onclick=()=>{haptic();openIncomeModal()};
  const eg=document.getElementById('edit-goal-btn');
  if(eg)eg.onclick=()=>{const v=prompt('Monthly goal ($):',APP_STATE.settings.monthlyGoal);if(v){APP_STATE.settings.monthlyGoal=parseInt(v)||10000;save();render()}};
  // Calendar
  const cp=document.getElementById('cal-prev');
  if(cp)cp.onclick=()=>{haptic();calMonth--;if(calMonth<0){calMonth=11;calYear--}render()};
  const cn=document.getElementById('cal-next');
  if(cn)cn.onclick=()=>{haptic();calMonth++;if(calMonth>11){calMonth=0;calYear++}render()};
  document.querySelectorAll('[data-calday]').forEach(c=>c.onclick=()=>{selectedDay=c.dataset.calday;render()});
  // Notif btn -> analytics
  const nb=document.getElementById('notif-btn');
  if(nb)nb.onclick=()=>{haptic();tab='analytics';render()};
}

function toast(msg){const r=document.getElementById('toast-root');const t=document.createElement('div');t.className='toast';t.textContent=msg;r.appendChild(t);requestAnimationFrame(()=>t.classList.add('show'));setTimeout(()=>{t.classList.remove('show');setTimeout(()=>t.remove(),300)},2500)}

/* CHECK-IN */
function openCheckin(){
  let step=1,mood='',focus='',done='';
  const yesterday=APP_STATE.checkins.find(c=>c.date===dateStr(1));
  function draw(){
    const dots=`<div class="progress-dots">${[1,2,3].map(i=>`<div class="progress-dot ${i===step?'active':i<step?'done':''}"></div>`).join('')}</div>`;
    let body='';
    if(step===1){
      body=`<div class="modal-title">How are you feeling?</div>${dots}<div class="checkin-grid">${[['😞','Rough','rough'],['😐','Okay','okay'],['🙂','Good','good'],['😄','Great','great']].map(([e,l,v])=>`<button class="mood-btn ${mood===v?'selected':''}" data-mood="${v}"><span class="mood-emoji">${e}</span><span class="mood-label">${l}</span></button>`).join('')}</div>`;
    }else if(step===2){
      body=`<div class="modal-title">One thing you MUST do today?</div>${dots}<div class="modal-sub">Just one. Stay focused.</div><input class="focus-input" id="focus-input" placeholder="e.g. Complete 3 trades with SL" value="${esc(focus)}"><div style="margin-top:16px"><button class="btn btn-primary" id="focus-next">Next →</button></div>`;
    }else{
      body=`<div class="modal-title">Did you complete yesterday's focus?</div>${dots}`;
      if(yesterday)body+=`<div class="card" style="margin:12px 0;text-align:center;font-style:italic;color:var(--text-sec)">"${esc(yesterday.focus)}"</div>`;
      else body+=`<div class="card" style="margin:12px 0;text-align:center;color:var(--text-muted)">No focus set yesterday</div>`;
      body+=`<div class="review-btns"><button class="review-btn green" data-done="yes">✅ Yes</button><button class="review-btn amber" data-done="partial">⚡ Partially</button><button class="review-btn red" data-done="no">❌ No</button></div>`;
    }
    MR().innerHTML=`<div class="modal-overlay" id="ci-overlay"><div class="modal-sheet"><div class="modal-handle"></div>${body}</div></div>`;
    if(step===1)document.querySelectorAll('.mood-btn').forEach(b=>b.onclick=()=>{mood=b.dataset.mood;step=2;draw()});
    else if(step===2)document.getElementById('focus-next').onclick=()=>{focus=document.getElementById('focus-input').value;if(!focus){toast('Enter your focus!');return}step=3;draw()};
    else document.querySelectorAll('[data-done]').forEach(b=>b.onclick=()=>{done=b.dataset.done;APP_STATE.checkins.push({date:today(),mood,focus,yesterdayDone:done});save();MR().innerHTML='';render();confetti();toast('Check-in complete! ✨')});
    document.getElementById('ci-overlay')?.addEventListener('click',e=>{if(e.target.id==='ci-overlay')MR().innerHTML=''});
  }
  draw();
}

/* NOTES MODAL */
function openNotes(){
  let body=`<div class="modal-title">📝 Notes</div>
  <form id="notes-form">
    <div class="form-group"><label class="form-label">Note</label><textarea class="form-textarea" id="note-text" placeholder="What's on your mind?" required></textarea></div>
    <button type="submit" class="btn btn-primary">Save Note</button>
    <button type="button" class="btn btn-secondary" id="cancel-note" style="margin-top:8px">Cancel</button>
  </form>
  <div style="margin-top:20px;max-height:300px;overflow-y:auto">
    ${APP_STATE.notes.map(n=>`<div class="card" style="margin:8px 0;padding:12px"><div style="font-size:.68rem;color:var(--text-muted);margin-bottom:4px">${n.date}</div><div style="font-size:.85rem;white-space:pre-wrap">${esc(n.text)}</div></div>`).join('')}
  </div>`;
  MR().innerHTML=`<div class="modal-overlay" id="notes-overlay"><div class="modal-sheet"><div class="modal-handle"></div>${body}</div></div>`;
  document.getElementById('cancel-note').onclick=()=>MR().innerHTML='';
  document.getElementById('notes-form').onsubmit=e=>{
    e.preventDefault();
    APP_STATE.notes.unshift({id:uid(),date:today(),text:document.getElementById('note-text').value});
    save();openNotes();toast('Note saved! 📝');
  };
  document.getElementById('notes-overlay')?.addEventListener('click',e=>{if(e.target.id==='notes-overlay')MR().innerHTML=''});
}

/* ADD HABIT MODAL */
function openAddHabit(){
  let body=`<div class="modal-title">➕ New Habit</div>
  <form id="add-habit-form">
    <div class="form-group"><label class="form-label">Habit Name</label><input class="form-input" id="h-name" placeholder="e.g. Read 10 Pages" required></div>
    <div class="form-group"><label class="form-label">Emoji</label><input class="form-input" id="h-emoji" placeholder="📚" required></div>
    <div class="form-group"><label class="form-label">Target</label><input class="form-input" id="h-target" placeholder="e.g. 10 Pages" required></div>
    <button type="submit" class="btn btn-primary">Add Habit</button>
    <button type="button" class="btn btn-secondary" id="cancel-habit" style="margin-top:8px">Cancel</button>
  </form>`;
  MR().innerHTML=`<div class="modal-overlay" id="habit-overlay"><div class="modal-sheet"><div class="modal-handle"></div>${body}</div></div>`;
  document.getElementById('cancel-habit').onclick=()=>MR().innerHTML='';
  document.getElementById('add-habit-form').onsubmit=e=>{
    e.preventDefault();
    const name=document.getElementById('h-name').value;
    const key='c_'+uid();
    if(!APP_STATE.customHabits)APP_STATE.customHabits=[];
    APP_STATE.customHabits.push({key,name,emoji:document.getElementById('h-emoji').value,target:document.getElementById('h-target').value});
    HABITS_LIST.push(APP_STATE.customHabits[APP_STATE.customHabits.length-1]);
    save();MR().innerHTML='';render();toast('Habit added! ✅');
  };
  document.getElementById('habit-overlay')?.addEventListener('click',e=>{if(e.target.id==='habit-overlay')MR().innerHTML=''});
}

/* ADD TRADE */
function openAddTrade(){
  let style='intraday',side='buy';
  function draw(){
    let body=`<div class="modal-title">Add Trade</div>`;
    body+=`<div class="trade-type-tabs"><button class="tt-tab ${style==='intraday'?'active':''}" data-ts="intraday">Intraday</button><button class="tt-tab ${style==='swing'?'active':''}" data-ts="swing">Swing</button><button class="tt-tab ${style==='positional'?'active':''}" data-ts="positional">Positional</button></div>`;
    body+=`<form id="trade-form">
      <div class="form-group"><label class="form-label">Stock / Symbol</label><input class="form-input" id="t-asset" placeholder="e.g. RELIANCE" required></div>
      <div class="form-row"><div class="form-group"><label class="form-label">Entry Price</label><input class="form-input" id="t-entry" type="number" step="0.01" required></div><div class="form-group"><label class="form-label">Exit Price</label><input class="form-input" id="t-exit" type="number" step="0.01" required></div></div>
      <div class="form-row"><div class="form-group"><label class="form-label">Quantity</label><input class="form-input" id="t-qty" type="number" value="10"></div><div class="form-group"><label class="form-label">Lot Size</label><input class="form-input" id="t-lot" type="number" value="1"></div></div>
      <div class="form-group"><label class="form-label">Trade Type</label><div class="side-toggle"><button type="button" class="side-btn ${side==='buy'?'active-buy':''}" data-side="buy">Buy</button><button type="button" class="side-btn ${side==='sell'?'active-sell':''}" data-side="sell">Sell</button></div></div>
      <div class="trade-result"><div style="font-size:.68rem;color:var(--text-muted);margin-bottom:2px">Result</div><div class="trade-result-val" id="t-result">—</div></div>
      <div class="form-group"><label class="form-label">Notes</label><textarea class="form-textarea" id="t-notes" placeholder="Add your notes here..."></textarea></div>
      <button type="submit" class="btn save-trade-btn" style="background:var(--green);color:#fff">Save Trade</button>
      <button type="button" class="btn btn-secondary" id="cancel-trade" style="margin-top:8px">Cancel</button>
    </form>`;
    MR().innerHTML=`<div class="modal-overlay" id="tf-overlay"><div class="modal-sheet"><div class="modal-handle"></div>${body}</div></div>`;
    // Bind tabs
    document.querySelectorAll('[data-ts]').forEach(b=>b.onclick=()=>{style=b.dataset.ts;draw()});
    document.querySelectorAll('[data-side]').forEach(b=>b.onclick=()=>{side=b.dataset.side;draw()});
    // Auto calc
    const eI=document.getElementById('t-entry'),xI=document.getElementById('t-exit'),qI=document.getElementById('t-qty'),res=document.getElementById('t-result');
    [eI,xI,qI].forEach(el=>el?.addEventListener('input',()=>{
      const e=parseFloat(eI.value),x=parseFloat(xI.value),q=parseInt(qI.value)||1;
      if(!isNaN(e)&&!isNaN(x)){const pnl=Math.round((side==='buy'?x-e:e-x)*q);const pctC=e>0?((Math.abs(x-e)/e)*100).toFixed(2):'0';res.textContent=`${pnl>=0?'+':''}₹${Math.abs(pnl).toLocaleString('en-IN')} (${pctC}%)`;res.className='trade-result-val '+(pnl>=0?'win':'loss')}
    }));
    document.getElementById('cancel-trade').onclick=()=>MR().innerHTML='';
    document.getElementById('trade-form').onsubmit=e=>{
      e.preventDefault();
      const en=parseFloat(eI.value)||0,ex=parseFloat(xI.value)||0,q=parseInt(qI.value)||1;
      const pnl=Math.round((side==='buy'?ex-en:en-ex)*q);
      APP_STATE.trades.push({id:uid(),date:today(),asset:document.getElementById('t-asset').value.toUpperCase(),entry:en,exit:ex,pnl,emotion:3,type:'setup',outcome:pnl>=0?'win':'loss',notes:document.getElementById('t-notes').value,tradeStyle:style,qty:q,lotSize:parseInt(document.getElementById('t-lot').value)||1,side});
      save();MR().innerHTML='';render();
      if(pnl>=0){confetti();toast('Winner! 🎉')}else toast('Trade saved 📊');
    };
    document.getElementById('tf-overlay')?.addEventListener('click',e=>{if(e.target.id==='tf-overlay')MR().innerHTML=''});
  }
  draw();
}

/* INCOME MODAL */
function openIncomeModal(){
  const body=`<div class="modal-title">💰 Log Income</div><form id="income-form"><div class="form-group"><label class="form-label">Date</label><input class="form-input" id="inc-date" type="date" value="${today()}"></div><div class="form-group"><label class="form-label">Source</label><select class="form-select" id="inc-source"><option>Trading</option><option>Fiverr</option><option>Video Clipping</option><option>YouTube</option><option>Other</option></select></div><div class="form-group"><label class="form-label">Amount (₹)</label><input class="form-input" id="inc-amount" type="number" required></div><div class="form-group"><label class="form-label">Notes</label><input class="form-input" id="inc-notes" placeholder="Description"></div><button type="submit" class="btn btn-primary">Add Income</button><button type="button" class="btn btn-secondary" id="cancel-income" style="margin-top:8px">Cancel</button></form>`;
  MR().innerHTML=`<div class="modal-overlay" id="inc-overlay"><div class="modal-sheet"><div class="modal-handle"></div>${body}</div></div>`;
  document.getElementById('cancel-income').onclick=()=>MR().innerHTML='';
  document.getElementById('income-form').onsubmit=e=>{e.preventDefault();APP_STATE.income.push({id:uid(),date:document.getElementById('inc-date').value,source:document.getElementById('inc-source').value,amount:parseFloat(document.getElementById('inc-amount').value)||0,notes:document.getElementById('inc-notes').value});save();MR().innerHTML='';render();toast('Income logged! 💰')};
  document.getElementById('inc-overlay')?.addEventListener('click',e=>{if(e.target.id==='inc-overlay')MR().innerHTML=''});
}

/* PIN */
function setupPIN(){
  let pin='';
  function draw(title,sub){
    let dots='';for(let i=0;i<4;i++)dots+=`<div class="pin-dot ${i<pin.length?'filled':''}"></div>`;
    let keys='';for(let i=1;i<=9;i++)keys+=`<button class="pin-key" data-k="${i}">${i}</button>`;
    keys+=`<button class="pin-key empty"></button><button class="pin-key" data-k="0">0</button><button class="pin-key del" data-k="del">⌫</button>`;
    MR().innerHTML=`<div class="pin-overlay"><div class="pin-title">${title}</div><div class="pin-sub">${sub}</div><div class="pin-dots">${dots}</div><div class="pin-pad">${keys}</div></div>`;
    document.querySelectorAll('.pin-key[data-k]').forEach(k=>k.onclick=()=>{haptic(5);if(k.dataset.k==='del'){pin=pin.slice(0,-1);draw(title,sub);return}if(pin.length<4)pin+=k.dataset.k;draw(title,sub);if(pin.length===4)setTimeout(()=>{APP_STATE.settings.pin=pin;APP_STATE.settings.pinEnabled=true;save();MR().innerHTML='';toast('PIN set! 🔒');render()},300)});
  }
  draw('Set Your PIN','Choose a 4-digit PIN');
}
function showPINLock(onSuccess){
  let pin='',attempts=0;
  function draw(){
    let dots='';for(let i=0;i<4;i++)dots+=`<div class="pin-dot ${i<pin.length?'filled':''}"></div>`;
    let keys='';for(let i=1;i<=9;i++)keys+=`<button class="pin-key" data-k="${i}">${i}</button>`;
    keys+=`<button class="pin-key empty"></button><button class="pin-key" data-k="0">0</button><button class="pin-key del" data-k="del">⌫</button>`;
    MR().innerHTML=`<div class="pin-overlay"><div class="pin-title">🔒 Pulse</div><div class="pin-sub">Enter your PIN</div><div class="pin-dots" id="pin-dots">${dots}</div><div class="pin-pad">${keys}</div></div>`;
    document.querySelectorAll('.pin-key[data-k]').forEach(k=>k.onclick=()=>{haptic(5);if(k.dataset.k==='del'){pin=pin.slice(0,-1);draw();return}if(pin.length<4)pin+=k.dataset.k;draw();if(pin.length===4)setTimeout(()=>{if(pin===APP_STATE.settings.pin){MR().innerHTML='';onSuccess()}else{attempts++;haptic(100);pin='';document.querySelectorAll('.pin-dot').forEach(d=>d.classList.add('wrong'));setTimeout(draw,500)}},300)});
  }
  draw();
}

document.addEventListener('DOMContentLoaded',()=>{
  if(APP_STATE.settings.pinEnabled&&APP_STATE.settings.pin)showPINLock(()=>render());
  else render();
});
