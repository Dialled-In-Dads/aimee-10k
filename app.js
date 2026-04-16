// ── APP STATE ────────────────────────────────────────────────────────
const SUPABASE_URL = 'YOUR_SUPABASE_URL';
const SUPABASE_KEY = 'YOUR_SUPABASE_ANON_KEY';
// Note: Frazer — swap these with your Supabase project details
// (same project as Dialled In Dads, or a fresh one for Aimee)

let sb = null;
try {
  sb = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
} catch(e) {}

// ── UTILS ────────────────────────────────────────────────────────────
function genUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
    const r = Math.random() * 16 | 0;
    return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
  });
}

function getProfile() {
  try { return JSON.parse(localStorage.getItem('aimee_profile') || '{}'); } catch { return {}; }
}
function saveProfile(p) {
  localStorage.setItem('aimee_profile', JSON.stringify(p));
}

function getLogs() {
  try { return JSON.parse(localStorage.getItem('aimee_logs') || '[]'); } catch { return []; }
}
function saveLogs(logs) {
  localStorage.setItem('aimee_logs', JSON.stringify(logs));
}

function todayStr() {
  return new Date().toISOString().split('T')[0];
}

function formatDate(d) {
  return new Date(d + 'T00:00:00').toLocaleDateString('en-AU', { weekday:'short', day:'numeric', month:'short' });
}

// ── WEEK / DAY CALCULATION ───────────────────────────────────────────
function getCurrentWeekAndSession() {
  const profile = getProfile();
  const startDate = profile.startDate;
  if (!startDate) return { week: 1, sessionIndex: 0, dayOfWeek: null };

  const start = new Date(startDate + 'T00:00:00');
  const today = new Date();
  today.setHours(0,0,0,0);
  const elapsed = Math.floor((today - start) / 86400000);
  if (elapsed < 0) return { week: 1, sessionIndex: 0, dayOfWeek: 0 };

  const totalWeeks = PLAN.length;
  const weekIndex = Math.min(Math.floor(elapsed / 7), totalWeeks - 1);
  const dayInWeek = elapsed % 7; // 0–6

  // Sessions are on days 0, 2, 4 (Mon/Wed/Fri style — or 3 spread through week)
  // We map: day 0–1 = session 1, day 2–3 = session 2, day 4–6 = session 3
  let sessionIndex = 0;
  if (dayInWeek >= 4) sessionIndex = 2;
  else if (dayInWeek >= 2) sessionIndex = 1;

  return { week: weekIndex + 1, weekIndex, sessionIndex, dayInWeek, elapsed };
}

function isSessionLogged(sessionId) {
  return getLogs().some(l => l.sessionId === sessionId);
}

function getWeekLogs(weekIndex) {
  const logs = getLogs();
  const profile = getProfile();
  if (!profile.startDate) return [];
  const weekStart = new Date(profile.startDate + 'T00:00:00');
  weekStart.setDate(weekStart.getDate() + weekIndex * 7);
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 6);
  return logs.filter(l => {
    const d = new Date(l.date + 'T00:00:00');
    return d >= weekStart && d <= weekEnd;
  });
}

// ── RENDERING ────────────────────────────────────────────────────────
function renderHome() {
  const profile = getProfile();
  const { week, weekIndex, sessionIndex, dayInWeek } = getCurrentWeekAndSession();
  const weekData = PLAN[Math.min((weekIndex || 0), PLAN.length - 1)];

  // Date
  document.getElementById('todayDate').textContent = new Date().toLocaleDateString('en-AU', {
    weekday: 'long', day: 'numeric', month: 'long'
  });

  // Week pill
  document.getElementById('weekPill').textContent = `Week ${week} of 8`;

  // Countdown
  if (profile.startDate) {
    const start = new Date(profile.startDate + 'T00:00:00');
    const goalDate = new Date(start);
    goalDate.setDate(goalDate.getDate() + 55); // 8 weeks
    const today = new Date(); today.setHours(0,0,0,0);
    const daysLeft = Math.max(0, Math.ceil((goalDate - today) / 86400000));
    const totalDays = 56;
    const elapsed = totalDays - daysLeft;
    const pct = Math.min(100, Math.round((elapsed / totalDays) * 100));
    document.getElementById('daysLeft').textContent = daysLeft;
    document.getElementById('goalDateStr').textContent = `Goal date: ${goalDate.toLocaleDateString('en-AU', { day:'numeric', month:'long' })}`;
    document.getElementById('progressFill').style.width = pct + '%';
  } else {
    document.getElementById('daysLeft').textContent = '56';
    document.getElementById('goalDateStr').textContent = 'Set your start date in Profile';
    document.getElementById('progressFill').style.width = '0%';
  }

  // Today's session card
  renderTodayCard(weekData, sessionIndex, week);

  // This week overview
  renderWeekOverview(weekData, sessionIndex, weekIndex || 0);

  // Streak / wins
  renderStreak();
}

function renderTodayCard(weekData, sessionIndex, week) {
  const container = document.getElementById('todayCard');
  const session = weekData.sessions[sessionIndex];
  const type = SESSION_TYPES[session.type];
  const logged = isSessionLogged(session.id);

  container.innerHTML = `
    <div class="card today-card">
      <div class="today-header">
        <div>
          <p class="card-label">Today's Session</p>
          <h2 class="today-title">${session.label}</h2>
        </div>
        <span class="session-badge ${type.badge}">${type.icon} ${type.label}</span>
      </div>
      <div class="week-goal-row">
        <span class="goal-icon">🎯</span>
        <p>Week ${week} goal: <span>${weekData.goal}</span></p>
      </div>
      <p class="session-desc">${session.desc}</p>
      <div class="week-goal-row" style="margin-bottom:14px;">
        <span class="goal-icon">💡</span>
        <p>${session.tip}</p>
      </div>
      ${logged
        ? `<button class="log-btn done">✓ Done — That's a win!</button>`
        : `<button class="log-btn" onclick="openLogModal('${session.id}', '${escHtml(session.label)}')">Log This Run</button>`
      }
    </div>
  `;
}

function renderWeekOverview(weekData, currentSessionIndex, weekIndex) {
  const container = document.getElementById('weekSessions');
  const weekLogs = getWeekLogs(weekIndex);
  const loggedIds = new Set(weekLogs.map(l => l.sessionId));

  container.innerHTML = weekData.sessions.map((s, i) => {
    const type = SESSION_TYPES[s.type];
    const done = loggedIds.has(s.id);
    const active = i === currentSessionIndex && !done;
    return `
      <div class="week-session-row ${active ? 'active' : ''} ${done ? 'complete' : ''}">
        <span class="wsrow-icon">${type.icon}</span>
        <div class="wsrow-info">
          <h4>Session ${i+1}: ${s.label}</h4>
          <p>${type.label}</p>
        </div>
        <span class="wsrow-tick">${done ? '✅' : active ? '▶️' : '○'}</span>
      </div>
    `;
  }).join('');
}

function renderStreak() {
  const logs = getLogs();
  const total = logs.length;
  document.getElementById('streakNum').textContent = total;

  if (total === 0) {
    document.getElementById('streakTitle').textContent = 'Sessions completed';
    document.getElementById('streakSub').textContent = 'Log your first session to get started!';
  } else if (total < 5) {
    document.getElementById('streakTitle').textContent = 'Sessions completed';
    document.getElementById('streakSub').textContent = 'Great start — every single one counts.';
  } else if (total < 12) {
    document.getElementById('streakTitle').textContent = 'Sessions completed';
    document.getElementById('streakSub').textContent = "You're building something real here. 💪";
  } else {
    document.getElementById('streakTitle').textContent = 'Sessions completed';
    document.getElementById('streakSub').textContent = "Absolute legend. You've done the work.";
  }

  // Show last 24 dots (8 weeks × 3 sessions)
  const dots = document.getElementById('streakDots');
  const today = todayStr();
  const profile = getProfile();
  const startDate = profile.startDate;
  const logSet = new Set(logs.map(l => l.sessionId));

  let dotsHtml = '';
  PLAN.forEach((week, wi) => {
    week.sessions.forEach((s, si) => {
      const done = logSet.has(s.id);
      const isCurrent = getCurrentWeekAndSession().weekIndex === wi &&
                        getCurrentWeekAndSession().sessionIndex === si;
      const type = SESSION_TYPES[s.type];
      dotsHtml += `<div class="streak-dot ${done ? 'done' : isCurrent ? 'today' : ''}" title="W${wi+1} S${si+1}: ${s.label}">${done ? '✓' : type.icon}</div>`;
    });
  });
  dots.innerHTML = dotsHtml;
}

// ── LOG MODAL ────────────────────────────────────────────────────────
let currentLogSessionId = null;
let selectedFeel = 0;

function openLogModal(sessionId, label) {
  currentLogSessionId = sessionId;
  document.getElementById('modalTitle').textContent = `Log: ${label}`;
  document.getElementById('logDistance').value = '';
  document.getElementById('logTime').value = '';
  document.getElementById('logPace').value = '';
  document.getElementById('logNotes').value = '';
  document.getElementById('logDate').value = todayStr();
  document.getElementById('logModal').classList.add('open');
  selectedFeel = 0;
  document.querySelectorAll('.feel-btn').forEach(b => b.classList.remove('selected'));

  // Reset garmin btn
  const gb = document.getElementById('garminSyncBtn');
  gb.textContent = '⌚ Sync from Garmin';
  gb.style.color = '';
  gb.style.borderColor = '';
  gb.style.background = '';
  gb.disabled = false;
}

function closeModal() {
  document.getElementById('logModal').classList.remove('open');
  currentLogSessionId = null;
}

function selectFeel(btn) {
  document.querySelectorAll('.feel-btn').forEach(b => b.classList.remove('selected'));
  btn.classList.add('selected');
  selectedFeel = parseInt(btn.dataset.val);
}

// Auto-calculate pace when distance + time filled
document.addEventListener('DOMContentLoaded', () => {
  ['logDistance','logTime'].forEach(id => {
    document.getElementById(id).addEventListener('input', updatePace);
  });
});

function updatePace() {
  const dist = parseFloat(document.getElementById('logDistance').value);
  const time = parseFloat(document.getElementById('logTime').value);
  if (dist > 0 && time > 0) {
    const pace = time / dist;
    const mins = Math.floor(pace);
    const secs = Math.round((pace - mins) * 60);
    document.getElementById('logPace').value = `${mins}:${secs.toString().padStart(2,'0')} min/km`;
  } else {
    document.getElementById('logPace').value = '';
  }
}

async function saveLog() {
  if (!currentLogSessionId) return;
  const distance = parseFloat(document.getElementById('logDistance').value) || null;
  const time = parseFloat(document.getElementById('logTime').value) || null;
  const notes = document.getElementById('logNotes').value.trim() || null;
  const pace = document.getElementById('logPace').value || null;

  const log = {
    id: genUUID(),
    sessionId: currentLogSessionId,
    date: document.getElementById('logDate').value || todayStr(),
    distance,
    time,
    pace,
    feel: selectedFeel || null,
    notes,
    source: 'manual',
    createdAt: new Date().toISOString()
  };

  // Save locally (always works)
  const logs = getLogs();
  logs.push(log);
  saveLogs(logs);

  // Also save to Supabase if connected
  if (sb && SUPABASE_URL !== 'YOUR_SUPABASE_URL') {
    try {
      await sb.from('run_logs').insert(log);
    } catch(e) { /* Supabase not set up yet — local save is fine */ }
  }

  closeModal();
  showToast(getWinMessage(distance, time));
  renderHome();
}

function getWinMessage(distance, time) {
  const messages = [
    "That's a WIN. You showed up. 🏆",
    "Look at you go! Session logged. 💪",
    "Done! Every run builds the engine.",
    "You ran! That's what matters. ✅",
    "Smashing it! Session recorded.",
    "Another one done. You're doing this. 🔥"
  ];
  if (distance && time) {
    const pace = time / distance;
    if (pace < 6.0) return `${distance}km at ${document.getElementById('logPace').value} — under pace! 🔥`;
    if (pace < 6.5) return `${distance}km done! Really close to target pace. 💪`;
  }
  return messages[Math.floor(Math.random() * messages.length)];
}

// ── TOAST ────────────────────────────────────────────────────────────
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.style.display = 'block';
  setTimeout(() => { t.style.display = 'none'; }, 3000);
}

// ── PAGE ROUTING ─────────────────────────────────────────────────────
function showPage(page) {
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  const navMap = { home: 0, plan: 1, runs: 2, profile: 3 };
  document.querySelectorAll('.nav-item')[navMap[page]].classList.add('active');

  if (page === 'home')    loadHomePage();
  if (page === 'plan')    loadPlanPage();
  if (page === 'runs')    loadRunsPage();
  if (page === 'profile') loadProfilePage();
}

// ── HOME PAGE ────────────────────────────────────────────────────────
function loadHomePage() {
  document.body.classList.remove('subpage');
  document.getElementById('planPage')?.remove();
  document.getElementById('runsPage')?.remove();
  document.getElementById('profilePage')?.remove();
  renderHome();
}

// ── PLAN PAGE ────────────────────────────────────────────────────────
function loadPlanPage() {
  document.body.classList.add('subpage');
  document.getElementById('planPage')?.remove();
  document.getElementById('runsPage')?.remove();
  document.getElementById('profilePage')?.remove();

  const { weekIndex } = getCurrentWeekAndSession();
  const currentWeek = weekIndex || 0;

  const div = document.createElement('div');
  div.id = 'planPage';
  div.style.cssText = 'padding: 52px 16px 24px;';
  div.innerHTML = `
    <div style="margin-bottom:20px;">
      <p style="font-size:11px;font-weight:600;color:var(--muted);text-transform:uppercase;letter-spacing:0.8px;margin-bottom:2px;">Training Plan</p>
      <h1 style="font-family:'Anton',sans-serif;font-size:28px;letter-spacing:1.5px;text-transform:uppercase;">8-Week 10K</h1>
      <p style="font-size:13px;color:var(--muted);margin-top:4px;">Target: 10km in under 60 minutes</p>
    </div>
    ${PLAN.map((week, wi) => {
      const isCurrentWeek = wi === currentWeek;
      const logs = getLogs();
      const logSet = new Set(logs.map(l => l.sessionId));
      const weekDone = week.sessions.filter(s => logSet.has(s.id)).length;
      return `
        <div style="background:var(--surface);border:1px solid ${isCurrentWeek ? 'var(--pink-glow)' : 'var(--border)'};border-radius:16px;padding:16px;margin-bottom:12px;">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:10px;">
            <div>
              <p style="font-size:10px;font-weight:600;text-transform:uppercase;letter-spacing:0.8px;color:${isCurrentWeek ? 'var(--pink)' : 'var(--muted)'};">
                ${isCurrentWeek ? '▶ Current Week' : `Week ${wi+1}`}
              </p>
              <h3 style="font-family:'Anton',sans-serif;font-size:17px;letter-spacing:1px;text-transform:uppercase;margin-top:2px;">Week ${wi+1}: ${week.goal}</h3>
            </div>
            <span style="font-size:12px;color:var(--muted);">${weekDone}/3</span>
          </div>
          ${week.sessions.map((s, si) => {
            const type = SESSION_TYPES[s.type];
            const done = logSet.has(s.id);
            return `
              <div style="display:flex;align-items:flex-start;gap:10px;padding:10px;background:rgba(255,255,255,0.03);border-radius:10px;margin-bottom:6px;border:1px solid ${done ? 'rgba(46,204,138,0.2)' : 'var(--border)'};">
                <span style="font-size:16px;margin-top:1px;">${done ? '✅' : type.icon}</span>
                <div style="flex:1;">
                  <p style="font-size:13px;font-weight:600;${done ? 'text-decoration:line-through;opacity:0.5;' : ''}">Session ${si+1}: ${s.label}</p>
                  <p style="font-size:12px;color:var(--muted);margin-top:2px;line-height:1.4;">${s.desc.substring(0,100)}…</p>
                  ${!done ? `<button onclick="openLogModal('${s.id}','${escHtml(s.label)}')" style="margin-top:8px;padding:5px 12px;border-radius:8px;border:1px solid var(--pink-glow);background:var(--pink-soft);color:var(--pink);font-size:11px;font-weight:600;cursor:pointer;font-family:'DM Sans',sans-serif;">Log It</button>` : ''}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `;
    }).join('')}
  `;
  document.body.insertBefore(div, document.querySelector('.bottom-nav'));
}

// ── RUNS PAGE ────────────────────────────────────────────────────────
function loadRunsPage() {
  document.body.classList.add('subpage');
  document.getElementById('planPage')?.remove();
  document.getElementById('runsPage')?.remove();
  document.getElementById('profilePage')?.remove();

  const logs = getLogs().slice().reverse();
  const feelEmoji = ['', '😴', '😐', '😊', '💪', '🔥'];

  const div = document.createElement('div');
  div.id = 'runsPage';
  div.style.cssText = 'padding: 52px 16px 24px;';
  div.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:20px;">
      <div>
        <p style="font-size:11px;font-weight:600;color:var(--muted);text-transform:uppercase;letter-spacing:0.8px;margin-bottom:2px;">Your Runs</p>
        <h1 style="font-family:'Anton',sans-serif;font-size:28px;letter-spacing:1.5px;text-transform:uppercase;">${logs.length} Sessions</h1>
      </div>
    </div>
    ${logs.length === 0 ? `
      <div style="text-align:center;padding:60px 20px;color:var(--muted);">
        <div style="font-size:48px;margin-bottom:12px;">👟</div>
        <p style="font-size:16px;font-weight:600;color:var(--text);margin-bottom:6px;">No runs logged yet</p>
        <p style="font-size:14px;">Head to Home and log your first session!</p>
      </div>
    ` : logs.map(log => {
      // Find session name
      let sessionName = 'Run';
      for (const week of PLAN) {
        const s = week.sessions.find(s => s.id === log.sessionId);
        if (s) { sessionName = s.label; break; }
      }
      return `
        <div style="background:var(--surface);border:1px solid var(--border);border-radius:14px;padding:16px;margin-bottom:10px;">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:8px;">
            <div>
              <p style="font-size:13px;font-weight:600;">${sessionName}</p>
              <p style="font-size:11px;color:var(--muted);margin-top:2px;">${formatDate(log.date)}</p>
            </div>
            <span style="font-size:20px;">${feelEmoji[log.feel] || '✅'}</span>
          </div>
          <div style="display:flex;gap:16px;flex-wrap:wrap;">
            ${log.distance ? `<div><p style="font-size:10px;color:var(--muted);text-transform:uppercase;letter-spacing:0.5px;">Distance</p><p style="font-size:16px;font-weight:600;color:var(--pink);">${log.distance}km</p></div>` : ''}
            ${log.time ? `<div><p style="font-size:10px;color:var(--muted);text-transform:uppercase;letter-spacing:0.5px;">Time</p><p style="font-size:16px;font-weight:600;">${log.time}min</p></div>` : ''}
            ${log.pace ? `<div><p style="font-size:10px;color:var(--muted);text-transform:uppercase;letter-spacing:0.5px;">Pace</p><p style="font-size:16px;font-weight:600;">${log.pace}</p></div>` : ''}
            ${log.source === 'garmin' ? `<div style="margin-left:auto;"><span style="font-size:10px;background:rgba(29,192,255,0.1);border:1px solid rgba(29,192,255,0.3);color:#1DC0FF;padding:3px 8px;border-radius:99px;font-weight:600;">GARMIN</span></div>` : ''}
          </div>
          ${log.notes ? `<p style="font-size:13px;color:var(--muted);margin-top:8px;padding-top:8px;border-top:1px solid var(--border);">"${log.notes}"</p>` : ''}
        </div>
      `;
    }).join('')}
  `;
  document.body.insertBefore(div, document.querySelector('.bottom-nav'));
}

// ── PROFILE PAGE ─────────────────────────────────────────────────────
function loadProfilePage() {
  document.body.classList.add('subpage');
  document.getElementById('planPage')?.remove();
  document.getElementById('runsPage')?.remove();
  document.getElementById('profilePage')?.remove();

  const profile = getProfile();
  const garminConnected = GARMIN.isConnected();
  const garminCreds = GARMIN.getCreds();

  const div = document.createElement('div');
  div.id = 'profilePage';
  div.style.cssText = 'padding: 52px 16px 24px;';
  div.innerHTML = `
    <div style="margin-bottom:24px;">
      <p style="font-size:11px;font-weight:600;color:var(--muted);text-transform:uppercase;letter-spacing:0.8px;margin-bottom:2px;">Settings</p>
      <h1 style="font-family:'Anton',sans-serif;font-size:28px;letter-spacing:1.5px;text-transform:uppercase;">Profile</h1>
    </div>

    <!-- START DATE -->
    <div style="background:var(--surface);border:1px solid var(--border);border-radius:16px;padding:18px;margin-bottom:14px;">
      <p style="font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:0.8px;color:var(--muted);margin-bottom:12px;">Programme Start Date</p>
      <p style="font-size:13px;color:var(--muted);margin-bottom:10px;">When did (or will) week 1 start? This sets your 8-week countdown.</p>
      <input type="date" id="profileStartDate" value="${profile.startDate || ''}"
        style="width:100%;background:rgba(255,255,255,0.05);border:1px solid var(--border);border-radius:10px;padding:12px 14px;color:var(--text);font-family:'DM Sans',sans-serif;font-size:15px;outline:none;">
    </div>

    <!-- HR ZONES -->
    <div style="background:var(--surface);border:1px solid var(--border);border-radius:16px;padding:18px;margin-bottom:14px;">
      <p style="font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:0.8px;color:var(--muted);margin-bottom:4px;">Heart Rate Zones</p>
      <p style="font-size:13px;color:var(--muted);margin-bottom:14px;">Enter your max heart rate to calculate your zones. Your Garmin watch can find this automatically — it's the highest HR you've ever seen on a run.</p>
      <label style="font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:0.8px;color:var(--muted);display:block;margin-bottom:6px;">Max Heart Rate (bpm)</label>
      <input type="number" id="profileMaxHR" value="${profile.maxHR || ''}" placeholder="e.g. 185"
        style="width:100%;background:rgba(255,255,255,0.05);border:1px solid var(--border);border-radius:10px;padding:12px 14px;color:var(--text);font-family:'DM Sans',sans-serif;font-size:15px;outline:none;margin-bottom:14px;">
      <div id="hrZoneDisplay"></div>
    </div>

    <!-- GARMIN -->
    <div style="background:var(--surface);border:1px solid ${garminConnected ? 'rgba(29,192,255,0.3)' : 'var(--border)'};border-radius:16px;padding:18px;margin-bottom:14px;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
        <p style="font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:0.8px;color:var(--muted);">Garmin Connect</p>
        ${garminConnected ? `<span style="font-size:10px;background:rgba(29,192,255,0.1);border:1px solid rgba(29,192,255,0.3);color:#1DC0FF;padding:3px 10px;border-radius:99px;font-weight:600;">CONNECTED</span>` : ''}
      </div>
      <p style="font-size:13px;color:var(--muted);margin-bottom:14px;">
        Connect your Garmin account to automatically sync run data after each session. Your login is stored only on this device.
      </p>
      ${garminConnected ? `
        <p style="font-size:13px;margin-bottom:12px;">Connected as: <strong>${garminCreds?.email || ''}</strong></p>
        <button onclick="disconnectGarmin()"
          style="width:100%;padding:12px;border-radius:10px;border:1px solid var(--border);background:transparent;color:var(--muted);font-family:'DM Sans',sans-serif;font-size:14px;cursor:pointer;">
          Disconnect Garmin
        </button>
      ` : `
        <label style="font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:0.8px;color:var(--muted);display:block;margin-bottom:6px;">Garmin Email</label>
        <input type="email" id="garminEmail" placeholder="your@email.com"
          style="width:100%;background:rgba(255,255,255,0.05);border:1px solid var(--border);border-radius:10px;padding:12px 14px;color:var(--text);font-family:'DM Sans',sans-serif;font-size:15px;outline:none;margin-bottom:10px;">
        <label style="font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:0.8px;color:var(--muted);display:block;margin-bottom:6px;">Password</label>
        <input type="password" id="garminPassword" placeholder="••••••••"
          style="width:100%;background:rgba(255,255,255,0.05);border:1px solid var(--border);border-radius:10px;padding:12px 14px;color:var(--text);font-family:'DM Sans',sans-serif;font-size:15px;outline:none;margin-bottom:14px;">
        <button onclick="connectGarmin()"
          style="width:100%;padding:13px;border-radius:10px;border:none;background:rgba(29,192,255,0.15);color:#1DC0FF;font-family:'Anton',sans-serif;font-size:13px;letter-spacing:1px;text-transform:uppercase;cursor:pointer;">
          Connect Garmin
        </button>
      `}
    </div>

    <!-- SAVE -->
    <button onclick="saveProfileSettings()"
      style="width:100%;padding:14px;border-radius:12px;border:none;background:var(--pink);color:white;font-family:'Anton',sans-serif;font-size:14px;letter-spacing:1.5px;text-transform:uppercase;cursor:pointer;">
      Save Profile
    </button>

    <!-- HR ZONES REFERENCE -->
    <div style="background:var(--surface);border:1px solid var(--border);border-radius:16px;padding:18px;margin-top:14px;">
      <p style="font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:0.8px;color:var(--muted);margin-bottom:12px;">Zone Reference</p>
      ${Object.values(DEFAULT_ZONES).map(z => `
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px;">
          <div style="width:10px;height:10px;border-radius:50%;background:${z.color};flex-shrink:0;"></div>
          <div>
            <p style="font-size:13px;font-weight:600;">${z.name} — ${z.desc}</p>
            <p style="font-size:11px;color:var(--muted);">${z.range}</p>
          </div>
        </div>
      `).join('')}
    </div>
  `;
  document.body.insertBefore(div, document.querySelector('.bottom-nav'));

  // Render HR zones if max HR already set
  if (profile.maxHR) renderHRZones(profile.maxHR);

  document.getElementById('profileMaxHR').addEventListener('input', (e) => {
    renderHRZones(e.target.value);
  });
}

function renderHRZones(maxHR) {
  const hr = parseInt(maxHR);
  if (!hr || hr < 100) { document.getElementById('hrZoneDisplay').innerHTML = ''; return; }
  const zones = [
    { name: 'Zone 1', min: Math.round(hr * 0.50), max: Math.round(hr * 0.60), color: '#4A9EFF', desc: 'Very easy' },
    { name: 'Zone 2', min: Math.round(hr * 0.60), max: Math.round(hr * 0.70), color: '#4ACFA0', desc: 'Easy' },
    { name: 'Zone 3', min: Math.round(hr * 0.70), max: Math.round(hr * 0.80), color: '#F0C040', desc: 'Steady' },
    { name: 'Zone 4', min: Math.round(hr * 0.80), max: Math.round(hr * 0.90), color: '#F07040', desc: 'Hard' },
    { name: 'Zone 5', min: Math.round(hr * 0.90), max: hr,                    color: '#E05A8A', desc: 'Max' }
  ];
  document.getElementById('hrZoneDisplay').innerHTML = zones.map(z => `
    <div style="display:flex;align-items:center;gap:10px;margin-bottom:6px;padding:8px 10px;background:rgba(255,255,255,0.03);border-radius:8px;">
      <div style="width:8px;height:8px;border-radius:50%;background:${z.color};flex-shrink:0;"></div>
      <p style="font-size:13px;flex:1;">${z.name} — ${z.desc}</p>
      <p style="font-size:13px;font-weight:600;color:${z.color};">${z.min}–${z.max} bpm</p>
    </div>
  `).join('');
}

function saveProfileSettings() {
  const profile = getProfile();
  profile.startDate = document.getElementById('profileStartDate').value || null;
  profile.maxHR = parseInt(document.getElementById('profileMaxHR').value) || null;
  saveProfile(profile);
  showToast('Profile saved! 👊');
}

async function connectGarmin() {
  const email = document.getElementById('garminEmail').value.trim();
  const password = document.getElementById('garminPassword').value;
  if (!email || !password) { showToast('Enter your Garmin email and password'); return; }
  const result = await GARMIN.login(email, password);
  if (result.ok) {
    showToast('Garmin connected! ⌚');
    loadProfilePage();
  } else {
    showToast('Could not connect — check your details');
  }
}

function disconnectGarmin() {
  GARMIN.clearCreds();
  showToast('Garmin disconnected');
  loadProfilePage();
}

// ── HELPERS ──────────────────────────────────────────────────────────
function escHtml(str) {
  return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// ── INIT ─────────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  renderHome();
});
