let tab='dashboard';
const MR=()=>document.getElementById('modal-root');

// Haptic feedback
function haptic(ms=10){try{navigator.vibrate(ms)}catch(e){}}

// Ripple effect
function addRipple(e,el){
  const r=document.createElement('span');r.className='ripple-wave';
  const rect=el.getBoundingClientRect();
  const size=Math.max(rect.width,rect.height);
  r.style.width=r.style.height=size+'px';
  r.style.left=(e.clientX-rect.left-size/2)+'px';
  r.style.top=(e.clientY-rect.top-size/2)+'px';
  el.appendChild(r);setTimeout(()=>r.remove(),600);
}

// Confetti burst
function confetti(){
  const c=document.createElement('div');c.className='confetti-container';
  const colors=['#7C3AED','#F59E0B','#10B981','#EC4899','#3B82F6','#EF4444'];
  for(let i=0;i<40;i++){
    const p=document.createElement('div');p.className='confetti-piece';
    p.style.left=Math.random()*100+'%';
    p.style.background=colors[Math.floor(Math.random()*colors.length)];
    p.style.animationDelay=Math.random()*0.5+'s';
    p.style.animationDuration=(1+Math.random())+'s';
    p.style.width=(6+Math.random()*8)+'px';
    p.style.height=(6+Math.random()*8)+'px';
    p.style.borderRadius=Math.random()>0.5?'50%':'2px';
    c.appendChild(p);
  }
  document.body.appendChild(c);setTimeout(()=>c.remove(),2500);
}

// Animated counters
function animateCounters(){
  document.querySelectorAll('.gcard-value').forEach(el=>{
    const text=el.textContent;
    const match=text.match(/([+-]?)₹([\d,]+)/);
    if(!match)return;
    const sign=match[1],target=parseInt(match[2].replace(/,/g,''));
    if(isNaN(target)||target===0)return;
    let current=0;const dur=600,start=performance.now();
    function step(now){
      const progress=Math.min((now-start)/dur,1);
      const eased=1-Math.pow(1-progress,3);
      current=Math.round(target*eased);
      el.textContent=sign+'₹'+current.toLocaleString('en-IN');
      if(progress<1)requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  });
}

function render(){
  const app=document.getElementById('app');
  let h='';
  if(tab==='dashboard')h=rDashboard();
  else if(tab==='trading')h=rTrading();
  else if(tab==='habits')h=rHabits();
  else if(tab==='income')h=rIncome();
  h+=rNav(tab);
  app.innerHTML=h;
  bind();
  // Post-render enhancements
  setTimeout(animateCounters,100);
}

function bind(){
  // Nav
  document.querySelectorAll('.nav-item').forEach(b=>b.onclick=(e)=>{haptic();addRipple(e,b);tab=b.dataset.tab;render()});
  // Habits toggle (dashboard chips)
  document.querySelectorAll('.habit-chip[data-habit]').forEach(c=>c.onclick=()=>{haptic(15);toggleHabit(c.dataset.habit);render()});
  // Habits toggle (habits screen)
  document.querySelectorAll('[data-habit-toggle]').forEach(b=>b.onclick=()=>{haptic(15);toggleHabit(b.dataset.habitToggle);render()});
  // Hero checkin
  const hc=document.getElementById('hero-checkin');
  if(hc)hc.onclick=()=>{haptic();openCheckin()};
  // Settings
  const sb=document.getElementById('settings-btn');
  if(sb)sb.onclick=()=>{haptic();openSettings()};
  // Dark mode toggle
  const dm=document.getElementById('dark-toggle-btn');
  if(dm)dm.onclick=()=>{haptic();APP_STATE.settings.darkMode=!APP_STATE.settings.darkMode;document.body.classList.toggle('dark');save();render()};
  // Trade buttons
  ['log-trade-btn','log-trade-btn2'].forEach(id=>{const b=document.getElementById(id);if(b)b.onclick=(e)=>{haptic();if(b.classList.contains('ripple'))addRipple(e,b);openTradeFlow()}});
  // Alert CTA
  document.querySelectorAll('[data-action="new-trade"]').forEach(b=>b.onclick=()=>{haptic();openTradeFlow()});
  // Income
  const li=document.getElementById('log-income-btn');
  if(li)li.onclick=()=>{haptic();openIncomeModal()};
  const eg=document.getElementById('edit-goal-btn');
  if(eg)eg.onclick=()=>{const v=prompt('Monthly goal (₹):',APP_STATE.settings.monthlyGoal);if(v){APP_STATE.settings.monthlyGoal=parseInt(v)||100000;save();render()}};
  // Calendar nav
  const cp=document.getElementById('cal-prev');
  if(cp)cp.onclick=()=>{haptic();calMonth--;if(calMonth<0){calMonth=11;calYear--}render()};
  const cn=document.getElementById('cal-next');
  if(cn)cn.onclick=()=>{haptic();calMonth++;if(calMonth>11){calMonth=0;calYear++}render()};
  // All buttons get ripple
  document.querySelectorAll('.btn').forEach(b=>{
    b.addEventListener('click',(e)=>addRipple(e,b));
  });
}

function toast(msg){
  const r=document.getElementById('toast-root');
  const t=document.createElement('div');t.className='toast';t.textContent=msg;
  r.appendChild(t);requestAnimationFrame(()=>t.classList.add('show'));
  setTimeout(()=>{t.classList.remove('show');setTimeout(()=>t.remove(),300)},2500);
}

/* ===== CHECK-IN MODAL ===== */
function openCheckin(){
  let step=1,mood='',focus='',done='';
  const yesterday=APP_STATE.checkins.find(c=>c.date===dateStr(1));
  function draw(){
    const dots=`<div class="progress-dots">${[1,2,3].map(i=>`<div class="progress-dot ${i===step?'active':i<step?'done':''}"></div>`).join('')}</div>`;
    let body='';
    if(step===1){
      body=`<div class="modal-title">Kaisa feel ho raha hai aaj?</div>${dots}<div class="checkin-grid">
        ${[['😞','Rough','rough'],['😐','Okay','okay'],['🙂','Good','good'],['😄','Great','great']].map(([e,l,v])=>
          `<button class="mood-btn ${mood===v?'selected':''}" data-mood="${v}"><span class="mood-emoji">${e}</span><span class="mood-label">${l}</span></button>`
        ).join('')}</div>`;
    } else if(step===2){
      body=`<div class="modal-title">Aaj ka ek kaam jo ZAROOR hoga?</div>${dots}<div class="modal-sub">Sirf ek. Focus rakh.</div><input class="focus-input" id="focus-input" placeholder="e.g. Complete 3 trades with SL" value="${esc(focus)}"><div style="margin-top:16px"><button class="btn btn-primary" id="focus-next">Next →</button></div>`;
    } else {
      body=`<div class="modal-title">Kal ka focus complete hua?</div>${dots}`;
      if(yesterday){body+=`<div class="card" style="margin:12px 0;text-align:center;font-style:italic;color:var(--text-secondary)">"${esc(yesterday.focus)}"</div>`}
      else{body+=`<div class="card" style="margin:12px 0;text-align:center;color:var(--text-muted)">No focus set yesterday</div>`}
      body+=`<div class="review-btns"><button class="review-btn green" data-done="yes">✅ Haan bhai</button><button class="review-btn amber" data-done="partial">⚡ Partially</button><button class="review-btn red" data-done="no">❌ Nahi hua</button></div>`;
    }
    MR().innerHTML=`<div class="modal-overlay" id="ci-overlay"><div class="modal-sheet"><div class="modal-handle"></div>${body}</div></div>`;
    // Bind
    if(step===1){
      document.querySelectorAll('.mood-btn').forEach(b=>b.onclick=()=>{mood=b.dataset.mood;step=2;draw()});
    } else if(step===2){
      document.getElementById('focus-next').onclick=()=>{focus=document.getElementById('focus-input').value;if(!focus){toast('Enter your focus!');return}step=3;draw()};
    } else {
      document.querySelectorAll('[data-done]').forEach(b=>b.onclick=()=>{
        done=b.dataset.done;
        APP_STATE.checkins.push({date:today(),mood,focus,yesterdayDone:done});save();
        // Show summary
        MR().innerHTML=`<div class="modal-overlay"><div class="modal-sheet"><div class="modal-handle"></div><div class="summary-card"><h3>Check-In Complete ✨</h3><div class="summary-item">Mood: ${{'rough':'😞','okay':'😐','good':'🙂','great':'😄'}[mood]||mood}</div><div class="summary-item">Focus: ${esc(focus)}</div><div class="summary-item">Yesterday: ${done==='yes'?'✅ Done':done==='partial'?'⚡ Partially':'❌ Not done'}</div><div class="summary-motive">"${MOTIV_LINES[Math.floor(Math.random()*MOTIV_LINES.length)]}"</div></div></div></div>`;
        setTimeout(()=>{MR().innerHTML='';render()},2200);
      });
    }
    document.getElementById('ci-overlay')?.addEventListener('click',e=>{if(e.target.id==='ci-overlay'){MR().innerHTML=''}});
  }
  draw();
}

/* ===== TRADE FLOW (Pre-trade checklist + form) ===== */
function openTradeFlow(){
  let qStep=0;
  const answers={fractal:null,emotion:0,sl:null,reason:null};
  const questions=[
    {q:'Is this a valid fractal model setup?',type:'yesno',key:'fractal'},
    {q:"What's your emotional state?",type:'emoji',key:'emotion'},
    {q:'Have you defined your Stop Loss?',type:'yesno',key:'sl'},
    {q:'Why are you entering?',type:'reason',key:'reason'}
  ];

  function drawQ(){
    if(qStep<4){
      const qu=questions[qStep];
      let body=`<div class="modal-title">Pre-Trade Check</div><div class="progress-dots">${[0,1,2,3].map(i=>`<div class="progress-dot ${i===qStep?'active':i<qStep?'done':''}"></div>`).join('')}</div><div style="text-align:center;font-size:1rem;font-weight:700;margin:20px 0">${qu.q}</div>`;
      if(qu.type==='yesno'){
        body+=`<div style="display:flex;gap:12px;justify-content:center"><button class="btn btn-primary btn-sm" data-a="yes" style="width:120px">Yes ✅</button><button class="btn btn-secondary btn-sm" data-a="no" style="width:120px">No ❌</button></div>`;
      } else if(qu.type==='emoji'){
        body+=`<div style="display:flex;gap:10px;justify-content:center;margin:10px 0">${EMOJIS.map((e,i)=>`<button class="mood-btn" data-emo="${i+1}" style="padding:14px 10px;min-width:50px;${answers.emotion===i+1?'border-color:var(--primary);background:var(--primary-light)':''}"><span style="font-size:1.5rem">${e}</span></button>`).join('')}</div>`;
      } else {
        body+=`<div style="display:flex;flex-direction:column;gap:10px;align-items:center"><button class="btn btn-primary btn-sm" data-r="setup" style="width:220px">✅ Valid Setup</button><button class="btn btn-secondary btn-sm" data-r="fomo" style="width:220px">⚡ FOMO / Gut Feel</button></div>`;
      }
      MR().innerHTML=`<div class="modal-overlay" id="tf-overlay"><div class="modal-sheet"><div class="modal-handle"></div>${body}</div></div>`;
      // Bind
      document.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{answers[qu.key]=b.dataset.a==='yes';qStep++;drawQ()});
      document.querySelectorAll('[data-emo]').forEach(b=>b.onclick=()=>{answers.emotion=parseInt(b.dataset.emo);qStep++;drawQ()});
      document.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{answers.reason=b.dataset.r;qStep++;drawQ()});
      document.getElementById('tf-overlay')?.addEventListener('click',e=>{if(e.target.id==='tf-overlay')MR().innerHTML=''});
    } else {
      showWarningsOrForm();
    }
  }

  function showWarningsOrForm(){
    const warnings=[];
    if(answers.fractal===false)warnings.push({type:'red',text:"⚠️ This isn't your setup. Are you chasing?"});
    if(answers.emotion<=2)warnings.push({type:'orange',text:"😟 Trading while stressed increases loss rate"});
    if(answers.sl===false)warnings.push({type:'red',text:"🚫 No Stop Loss = Rule violation"});
    if(answers.reason==='fomo')warnings.push({type:'red',text:"⚡ FOMO trade detected. 73% of these lose."});
    if(warnings.length){
      let body=`<div class="modal-title">⚠️ Warnings</div>`;
      warnings.forEach(w=>body+=`<div class="warning-card ${w.type}">${w.text}</div>`);
      body+=`<div class="proceed-btn" id="proceed-wrap"><button class="btn btn-secondary btn-sm" id="proceed-btn">Proceed Anyway →</button></div>`;
      body+=`<button class="btn btn-primary" id="goback-btn" style="margin-top:10px">← Go Back</button>`;
      MR().innerHTML=`<div class="modal-overlay" id="tf-overlay"><div class="modal-sheet"><div class="modal-handle"></div>${body}</div></div>`;
      // 4-second countdown
      setTimeout(()=>{const pw=document.getElementById('proceed-wrap');if(pw)pw.classList.add('visible')},4000);
      document.getElementById('proceed-btn')?.addEventListener('click',()=>showTradeForm());
      document.getElementById('goback-btn')?.addEventListener('click',()=>{qStep=0;drawQ()});
    } else {
      showTradeForm();
    }
  }

  function showTradeForm(){
    let body=`<div class="modal-title">📝 Trade Details</div>
    <form id="trade-form">
      <div class="form-group"><label class="form-label">Asset Name</label><input class="form-input" id="t-asset" placeholder="e.g. BANKNIFTY" required></div>
      <div class="form-row">
        <div class="form-group"><label class="form-label">Entry Price</label><input class="form-input" id="t-entry" type="number" step="0.01" required></div>
        <div class="form-group"><label class="form-label">Exit Price</label><input class="form-input" id="t-exit" type="number" step="0.01" required></div>
      </div>
      <div class="form-group"><label class="form-label">P&L (₹)</label><input class="form-input" id="t-pnl" type="number" placeholder="Auto-calculated or manual"></div>
      <div class="form-group"><label class="form-label">Notes</label><textarea class="form-textarea" id="t-notes" placeholder="What happened?"></textarea></div>
      <button type="submit" class="btn btn-primary">Save Trade</button>
      <button type="button" class="btn btn-secondary" id="cancel-trade" style="margin-top:8px">Cancel</button>
    </form>`;
    MR().innerHTML=`<div class="modal-overlay" id="tf-overlay"><div class="modal-sheet"><div class="modal-handle"></div>${body}</div></div>`;
    // Auto-calc PnL
    const eI=document.getElementById('t-entry'),xI=document.getElementById('t-exit'),pI=document.getElementById('t-pnl');
    [eI,xI].forEach(el=>el?.addEventListener('input',()=>{
      const e=parseFloat(eI.value),x=parseFloat(xI.value);
      if(!isNaN(e)&&!isNaN(x))pI.value=Math.round((x-e)*25);
    }));
    document.getElementById('cancel-trade').onclick=()=>MR().innerHTML='';
    document.getElementById('trade-form').onsubmit=e=>{
      e.preventDefault();
      const pnl=parseFloat(pI.value)||0;
      APP_STATE.trades.push({
        id:uid(),date:today(),asset:document.getElementById('t-asset').value.toUpperCase(),
        entry:parseFloat(eI.value)||0,exit:parseFloat(xI.value)||0,pnl,
        emotion:answers.emotion,type:answers.reason||'setup',
        outcome:pnl>=0?'win':'loss',notes:document.getElementById('t-notes').value
      });
      save();MR().innerHTML='';render();
      if(pnl>=0){confetti();toast('Trade saved! Winner! 🎉')}else{toast('Trade saved! 🎯')}
    };
    document.getElementById('tf-overlay')?.addEventListener('click',e=>{if(e.target.id==='tf-overlay')MR().innerHTML=''});
  }

  drawQ();
}

/* ===== INCOME MODAL ===== */
function openIncomeModal(){
  const body=`<div class="modal-title">💰 Log Income</div>
  <form id="income-form">
    <div class="form-group"><label class="form-label">Date</label><input class="form-input" id="inc-date" type="date" value="${today()}"></div>
    <div class="form-group"><label class="form-label">Source</label><select class="form-select" id="inc-source"><option>Trading</option><option>Fiverr</option><option>Video Clipping</option><option>YouTube</option><option>Other</option></select></div>
    <div class="form-group"><label class="form-label">Amount (₹)</label><input class="form-input" id="inc-amount" type="number" required></div>
    <div class="form-group"><label class="form-label">Notes (optional)</label><input class="form-input" id="inc-notes" placeholder="Description"></div>
    <button type="submit" class="btn btn-primary">Add Income</button>
    <button type="button" class="btn btn-secondary" id="cancel-income" style="margin-top:8px">Cancel</button>
  </form>`;
  MR().innerHTML=`<div class="modal-overlay" id="inc-overlay"><div class="modal-sheet"><div class="modal-handle"></div>${body}</div></div>`;
  document.getElementById('cancel-income').onclick=()=>MR().innerHTML='';
  document.getElementById('income-form').onsubmit=e=>{
    e.preventDefault();
    APP_STATE.income.push({id:uid(),date:document.getElementById('inc-date').value,source:document.getElementById('inc-source').value,amount:parseFloat(document.getElementById('inc-amount').value)||0,notes:document.getElementById('inc-notes').value});
    save();MR().innerHTML='';render();toast('Income logged! 💰');
  };
  document.getElementById('inc-overlay')?.addEventListener('click',e=>{if(e.target.id==='inc-overlay')MR().innerHTML=''});
}

/* ===== SETTINGS MODAL ===== */
function openSettings(){
  const s=APP_STATE.settings;
  const body=`<div class="modal-title">⚙️ Settings</div>
  <div class="form-group"><label class="form-label">Your Name</label><input class="form-input" id="set-name" value="${esc(s.name)}" placeholder="Enter your name"></div>
  <div class="form-group"><label class="form-label">Monthly Income Goal (₹)</label><input class="form-input" id="set-goal" type="number" value="${s.monthlyGoal}"></div>
  <button class="btn btn-primary" id="save-settings" style="margin-bottom:10px">Save Changes</button>
  <button class="btn btn-secondary" id="toggle-pin" style="margin-bottom:10px">🔒 ${s.pinEnabled?'Change':'Set'} PIN Lock</button>
  <button class="btn btn-secondary" id="export-data" style="margin-bottom:10px">📤 Export Data (JSON)</button>
  <label class="btn btn-secondary" style="margin-bottom:10px;cursor:pointer">📥 Import Data<input type="file" id="import-data" accept=".json" style="display:none"></label>
  <button class="btn btn-danger" id="reset-data">🗑️ Reset All Data</button>`;
  MR().innerHTML=`<div class="modal-overlay" id="set-overlay"><div class="modal-sheet"><div class="modal-handle"></div>${body}</div></div>`;
  document.getElementById('save-settings').onclick=()=>{
    APP_STATE.settings.name=document.getElementById('set-name').value||'Ajay';
    APP_STATE.settings.monthlyGoal=parseInt(document.getElementById('set-goal').value)||100000;
    save();MR().innerHTML='';render();toast('Settings saved! ✨');
  };
  document.getElementById('export-data').onclick=()=>{
    const blob=new Blob([JSON.stringify(APP_STATE,null,2)],{type:'application/json'});
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);
    a.download='pulse_backup_'+today()+'.json';a.click();toast('Data exported! 📤');
  };
  document.getElementById('import-data').onchange=e=>{
    const f=e.target.files[0];if(!f)return;
    const r=new FileReader();r.onload=ev=>{
      try{APP_STATE=JSON.parse(ev.target.result);save();MR().innerHTML='';render();toast('Data imported! 📥')}
      catch(err){toast('Invalid file!')}
    };r.readAsText(f);
  };
  document.getElementById('reset-data').onclick=()=>{
    if(confirm('Reset ALL data? This cannot be undone.')){resetAll();MR().innerHTML='';render();toast('Data reset!')}
  };
  document.getElementById('toggle-pin')?.addEventListener('click',()=>{MR().innerHTML='';setupPIN()});
  document.getElementById('set-overlay')?.addEventListener('click',e=>{if(e.target.id==='set-overlay')MR().innerHTML=''});
}

/* ===== PIN LOCK ===== */
function setupPIN(){
  let pin='';
  function draw(title,sub){
    let dots='';for(let i=0;i<4;i++)dots+=`<div class="pin-dot ${i<pin.length?'filled':''}"></div>`;
    let keys='';for(let i=1;i<=9;i++)keys+=`<button class="pin-key" data-k="${i}">${i}</button>`;
    keys+=`<button class="pin-key empty"></button><button class="pin-key" data-k="0">0</button><button class="pin-key del" data-k="del">⌫</button>`;
    MR().innerHTML=`<div class="pin-overlay"><div class="pin-title">${title}</div><div class="pin-sub">${sub}</div><div class="pin-dots">${dots}</div><div class="pin-pad">${keys}</div></div>`;
    document.querySelectorAll('.pin-key[data-k]').forEach(k=>k.onclick=()=>{
      haptic(5);
      if(k.dataset.k==='del'){pin=pin.slice(0,-1);draw(title,sub);return}
      if(pin.length<4)pin+=k.dataset.k;
      draw(title,sub);
      if(pin.length===4){
        setTimeout(()=>{
          APP_STATE.settings.pin=pin;APP_STATE.settings.pinEnabled=true;save();
          MR().innerHTML='';toast('PIN set! \uD83D\uDD12');render();
        },300);
      }
    });
  }
  draw('Set Your PIN','Choose a 4-digit PIN');
}

function showPINLock(onSuccess){
  let pin='',attempts=0;
  function draw(){
    let dots='';for(let i=0;i<4;i++)dots+=`<div class="pin-dot ${i<pin.length?'filled':''}"></div>`;
    let keys='';for(let i=1;i<=9;i++)keys+=`<button class="pin-key" data-k="${i}">${i}</button>`;
    keys+=`<button class="pin-key empty"></button><button class="pin-key" data-k="0">0</button><button class="pin-key del" data-k="del">⌫</button>`;
    MR().innerHTML=`<div class="pin-overlay"><div class="pin-title">\uD83D\uDD12 Pulse</div><div class="pin-sub">Enter your PIN</div><div class="pin-dots" id="pin-dots">${dots}</div><div class="pin-pad">${keys}</div></div>`;
    document.querySelectorAll('.pin-key[data-k]').forEach(k=>k.onclick=()=>{
      haptic(5);
      if(k.dataset.k==='del'){pin=pin.slice(0,-1);draw();return}
      if(pin.length<4)pin+=k.dataset.k;
      draw();
      if(pin.length===4){
        setTimeout(()=>{
          if(pin===APP_STATE.settings.pin){MR().innerHTML='';onSuccess()}
          else{attempts++;haptic(100);pin='';const dots=document.querySelectorAll('.pin-dot');dots.forEach(d=>d.classList.add('wrong'));setTimeout(draw,500);if(attempts>=5)toast('Too many attempts')}
        },300);
      }
    });
  }
  draw();
}

document.addEventListener('DOMContentLoaded',()=>{
  if(APP_STATE.settings.pinEnabled&&APP_STATE.settings.pin){
    showPINLock(()=>render());
  } else {
    render();
  }
});
