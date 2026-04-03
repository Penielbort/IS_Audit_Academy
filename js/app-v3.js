// CISA Academy v3 Controller
// Wires UI to db.js, audit-sim.js, questions.js

let CU = null; // current user
let CURRENT_EXAM = null;
let PROCTOR = { active: false, strikes: 0, maxStrikes: 3 };

// ---------- UTIL ----------
function $(id) { return document.getElementById(id); }

function toast(msg, type = 'info') {
  const wrap = $('toast-wrap') || $('toast-wrap-top');
  if (!wrap) return;
  const el = document.createElement('div');
  el.className = 'toast ' + (type === 'error' ? 'error' : type === 'success' ? 'success' : 'info');
  el.textContent = msg;
  wrap.appendChild(el);
  setTimeout(() => { el.remove(); }, 3500);
}

function setTheme(theme, btn) {
  document.documentElement.setAttribute('data-theme', theme);
  document.querySelectorAll('.tt-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
}

function initials(name) {
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
}

// ---------- AUTH ----------
function switchAuthTab(tab, btn) {
  document.querySelectorAll('.auth-tab').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  $('auth-login').style.display = tab === 'login' ? 'block' : 'none';
  $('auth-register').style.display = tab === 'register' ? 'block' : 'none';
}

function doRegister() {
  const name = $('reg-name').value.trim();
  const email = $('reg-email').value.trim().toLowerCase();
  const pw = $('reg-pw').value;
  const role = $('reg-role').value;
  const err = $('reg-err');
  err.textContent = '';
  if (!name || !email || !pw) {
    err.textContent = 'Please complete all fields.';
    return;
  }
  if (pw.length < 8) {
    err.textContent = 'Password must be at least 8 characters.';
    return;
  }
  const res = DB.registerUser(name, email, pw, role);
  if (!res.ok) {
    err.textContent = res.msg || 'Could not register.';
    return;
  }
  toast('Account created. You can sign in now.', 'success');
  // switch to login
  const loginBtn = document.querySelector('.auth-tab:nth-child(1)');
  if (loginBtn) switchAuthTab('login', loginBtn);
}

function doLogin() {
  const email = $('login-email').value.trim().toLowerCase();
  const pw = $('login-pw').value;
  const err = $('login-err');
  err.textContent = '';
  const res = DB.login(email, pw);
  if (!res.ok) {
    err.textContent = res.msg || 'Invalid email or password.';
    return;
  }
  CU = res.user;
  onLogin();
}

function onLogin() {
  if (!CU) CU = DB.currentUser();
  if (!CU) {
    $('auth-screen').style.display = 'flex';
    $('app').style.display = 'none';
    return;
  }
  // Nav user
  $('nav-uname').textContent = CU.name;
  $('dash-name').textContent = CU.name.split(' ')[0] || CU.name;
  const av = CU.avatar || initials(CU.name);
  $('nav-av').textContent = av;
  $('dash-av').textContent = av;

  // Defender Points display (stored as xp on user for backward compatibility)
  const xp = CU.xp || 0;
  $('xp-disp').textContent = xp;
  $('kpi-xp-val').textContent = xp;

  $('auth-screen').style.display = 'none';
  $('app').style.display = 'block';

  buildCourseSidebar();
  refreshDashboard();
  renderAuditUniverse();
  renderExamHistory();
  renderChallenges();
  renderAdmin();
}

function doLogout() {
  DB.logout();
  CU = null;
  $('app').style.display = 'none';
  $('auth-screen').style.display = 'flex';
}

// ---------- NAV / VIEWS ----------
function setActiveNav(id) {
  document.querySelectorAll('.nav-tab').forEach(t => t.classList.remove('active'));
  const el = $('tab-' + id);
  if (el) el.classList.add('active');
}

function showView(id) {
  document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
  const vEl = $('v-' + id);
  if (vEl) vEl.classList.add('active');
  const main = $('main-area');
  if (main) main.scrollTop = 0;
}

function goTo(id) {
  if (!CU && id !== 'auth') {
    toast('Please sign in first.', 'warning');
    return;
  }
  switch (id) {
    case 'dashboard':
      setActiveNav('dashboard');
      showView('dashboard');
      refreshDashboard();
      break;
    case 'flashcards':
      setActiveNav('flashcards');
      showView('flashcards');
      // init flashcards if not active
      if (!window.__fcActiveDomain) loadFlashcards(1);
      break;
    case 'course':
      setActiveNav('course');
      showView('course');
      renderCourseHome();
      break;
    case 'audit-sim':
      setActiveNav('audit-sim');
      showView('audit-sim');
      renderAuditUniverse();
      break;
    case 'exams':
      setActiveNav('exams');
      showView('exams');
      renderExamHistory();
      break;
    case 'challenges':
      setActiveNav('challenges');
      showView('challenges');
      break;
    case 'leaderboard':
      setActiveNav('leaderboard');
      showView('leaderboard');
      renderLeaderboard();
      break;
    case 'admin':
      if (CU && CU.role === 'admin') {
        showView('admin');
        renderAdmin();
      } else {
        toast('Admin only.', 'error');
      }
      break;
  }
}

function toggleSidebar() {
  const sb = $('sidebar');
  const bd = $('sb-backdrop');
  if (!sb) return;
  const open = !sb.classList.contains('open');
  sb.classList.toggle('open', open);
  if (bd) bd.classList.toggle('open', open);
}

function closeSidebar() {
  const sb = $('sidebar');
  const bd = $('sb-backdrop');
  if (sb) sb.classList.remove('open');
  if (bd) bd.classList.remove('open');
}

// ---------- COURSE / DASHBOARD ----------
const COURSE_DOMAINS = [
  { id: 1, name: 'Domain 1 — IS Audit Process', weight: 21, lessons: 7 },
  { id: 2, name: 'Domain 2 — IT Governance', weight: 17, lessons: 5 },
  { id: 3, name: 'Domain 3 — IS Acquisition & Dev', weight: 12, lessons: 5 },
  { id: 4, name: 'Domain 4 — IS Operations & Resilience', weight: 23, lessons: 5 },
  { id: 5, name: 'Domain 5 — Protection of Info Assets', weight: 27, lessons: 9 }
];

function getLessonsByDomain() {
  const list = window.COURSE_LESSONS || [];
  const byDomain = {};
  list.forEach(l => {
    if (!byDomain[l.domain]) byDomain[l.domain] = [];
    byDomain[l.domain].push(l);
  });
  [1, 2, 3, 4, 5].forEach(d => { if (!byDomain[d]) byDomain[d] = []; });
  return byDomain;
}

function renderCourseHome(highlightDomainId) {
  const area = $('lesson-area');
  if (!area) return;
  const lessons = window.COURSE_LESSONS || [];
  const byDomain = getLessonsByDomain();
  const done = CU ? DB.getLessonsComplete(CU.id) : [];
  const domains = window.COURSE_DOMAIN_META || COURSE_DOMAINS.map(d => ({ id: d.id, name: d.name, examWeight: d.weight + '%' }));

  let html = `
    <div class="page-wrap" style="max-width:900px;">
      <div class="card" style="margin-bottom:20px;">
        <div style="font-size:0.7rem;font-weight:700;text-transform:uppercase;letter-spacing:1px;color:var(--accent);margin-bottom:6px;">CISA Review Manual — Aligned</div>
        <h1 style="font-family:var(--font-display);font-size:1.6rem;color:var(--th);margin-bottom:8px;">📚 Course Contents</h1>
        <p style="font-size:0.9rem;color:var(--tm);line-height:1.6;">${lessons.length} lessons across 5 domains. Click a lesson to read and mark complete. Complete domain lessons to unlock Audit Sim engagements.</p>
      </div>
  `;
  domains.forEach(d => {
    const domainLessons = byDomain[d.id] || [];
    if (domainLessons.length === 0) return;
    const completedCount = domainLessons.filter(l => done.includes(l.id)).length;
    html += `
      <div class="card" id="course-domain-${d.id}" style="margin-bottom:16px;">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:12px;flex-wrap:wrap;gap:8px;">
          <h2 style="font-size:1.1rem;font-weight:700;color:var(--th);">${d.name}</h2>
          <span style="font-size:0.8rem;color:var(--tm);">${completedCount}/${domainLessons.length} complete · Exam weight ${d.examWeight || d.weight + '%'}</span>
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;">
          ${domainLessons.map(l => {
            const isDone = done.includes(l.id);
            return `
              <button class="sb-group-btn" style="width:100%;text-align:left;padding:12px 14px;border-radius:8px;border:1px solid var(--border);background:var(--card);color:var(--tp);cursor:pointer;display:flex;align-items:center;gap:12px;transition:all 0.2s;"
                onclick="openLesson('${l.id}')" type="button">
                <div class="sb-d-icon sd${d.id}" style="flex-shrink:0;">${l.id.replace('-', '·')}</div>
                <div style="flex:1;min-width:0;">
                  <div style="font-weight:600;color:var(--th);">${l.title}</div>
                  <div style="font-size:0.78rem;color:var(--tm);margin-top:2px;">~${l.duration || 15} min</div>
                </div>
                ${isDone ? '<span style="color:var(--ok);font-size:0.8rem;">✓ Done</span>' : '<span style="color:var(--tm);font-size:0.8rem;">Start →</span>'}
              </button>
            `;
          }).join('')}
        </div>
      </div>
    `;
  });
  html += '</div>';
  area.innerHTML = html;
  if (highlightDomainId && area.querySelector('#course-domain-' + highlightDomainId)) {
    area.querySelector('#course-domain-' + highlightDomainId).scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}

function openLesson(lessonId) {
  const lessons = window.COURSE_LESSONS || [];
  const lesson = lessons.find(l => l.id === lessonId);
  const area = $('lesson-area');
  if (!area || !lesson) {
    if (!lesson) toast('Lesson not found.', 'error');
    return;
  }
  setActiveNav('course');
  showView('course');
  const domainMeta = COURSE_DOMAINS.find(d => d.id === lesson.domain) || { name: 'Domain ' + lesson.domain };
  const done = CU ? DB.getLessonsComplete(CU.id) : [];
  const isComplete = done.includes(lessonId);
  const allInDomain = (window.COURSE_LESSONS || []).filter(l => l.domain === lesson.domain);
  const idx = allInDomain.findIndex(l => l.id === lessonId);
  const nextLesson = idx >= 0 && idx < allInDomain.length - 1 ? allInDomain[idx + 1] : null;
  const prevLesson = idx > 0 ? allInDomain[idx - 1] : null;

  let bodyHtml = '';
  if (lesson.introParams) {
    bodyHtml += `
      <div class="lesson-scenario-box" style="background:var(--card);border:1px solid var(--accent);border-radius:12px;padding:20px;margin-bottom:24px;">
        <div style="font-size:0.75rem;text-transform:uppercase;letter-spacing:1px;color:var(--accent);margin-bottom:6px;">Scenario</div>
        <h3 style="font-family:var(--font-display);font-size:1.2rem;color:var(--th);margin-bottom:8px;">${lesson.introParams.scenario}</h3>
        <p style="font-size:0.95rem;color:var(--tm);line-height:1.6;">${lesson.introParams.description}</p>
      </div>
    `;
  }
  
  (lesson.sections || []).forEach(sec => {
    const paras = Array.isArray(sec.body) ? sec.body : [sec.body];
    bodyHtml += `
      <div class="l-section">
        <h2 style="display:flex;align-items:center;gap:9px;"><span class="h-bar" style="width:3px;height:18px;background:var(--accent);border-radius:2px;"></span>${(sec.heading || '').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</h2>
        ${paras.map(p => '<p style="font-size:0.95rem;line-height:1.78;color:var(--tp);margin-bottom:12px;">' + (p || '') + '</p>').join('')}
      </div>
    `;
  });

  if (lesson.conceptCheck) {
    bodyHtml += `
      <div class="concept-check-box" style="background:rgba(25, 30, 48, 0.4);border:1px dashed var(--border);border-radius:12px;padding:20px;margin-top:32px;">
        <div style="font-size:0.8rem;text-transform:uppercase;color:var(--warn);margin-bottom:8px;font-weight:600;"><svg style="width:16px;height:16px;display:inline-block;vertical-align:text-bottom;margin-right:4px;" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg> Concept Check</div>
        <p style="font-size:1rem;color:var(--th);margin-bottom:16px;">${lesson.conceptCheck.question}</p>
        <div id="cc-opts-${lesson.id}" style="display:flex;flex-direction:column;gap:8px;">
          ${lesson.conceptCheck.options.map((opt, idx) => `
            <button class="sb-group-btn" style="text-align:left;padding:12px;background:var(--card);border:1px solid var(--border);border-radius:8px;color:var(--tp);cursor:pointer;transition:all 0.2s;" onclick="submitConceptCheck('${lesson.id}', ${idx})">${opt.text}</button>
          `).join('')}
        </div>
        <div id="cc-feedback-${lesson.id}" style="display:none;margin-top:16px;padding:12px;border-radius:8px;font-size:0.9rem;"></div>
      </div>
    `;
  }

  area.innerHTML = `
    <div class="lesson-wrap">
      <div class="lesson-topbar" style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;">
        <div class="ltb-crumb">
          <a href="javascript:void(0)" onclick="renderCourseHome()" style="color:var(--accent);">Course</a> &rarr; <strong>${(domainMeta.name || '').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</strong> &rarr; ${(lesson.title || '').replace(/</g, '&lt;').replace(/>/g, '&gt;')}
        </div>
        <button type="button" class="btn btn-secondary btn-sm" onclick="renderCourseHome()">← Back to course</button>
      </div>
      <div class="lesson-hero">
        <div class="l-tag">Domain ${lesson.domain} · ~${lesson.duration || 15} min</div>
        <h1 class="l-title">${(lesson.title || '').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</h1>
      </div>
      <div class="lesson-body">${bodyHtml}</div>
      <div class="lesson-footer" style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;padding:16px 28px;border-top:1px solid var(--border);background:var(--surf);">
        <div class="lf-info">
          ${isComplete ? '<span style="color:var(--ok);">✓ Completed</span>' : 'Mark as complete to track progress and unlock Audit Sim.'}
        </div>
        <div class="lf-acts" style="display:flex;gap:8px;">
          ${prevLesson ? `<button type="button" class="btn btn-secondary btn-sm" onclick="openLesson('${prevLesson.id}')">← Previous</button>` : ''}
          ${!isComplete ? `<button type="button" class="btn btn-primary btn-sm" onclick="completeLesson('${lessonId}')">Mark complete</button>` : ''}
          ${nextLesson ? `<button type="button" class="btn btn-primary btn-sm" onclick="openLesson('${nextLesson.id}')">Next lesson →</button>` : ''}
          ${!nextLesson && isComplete ? '<button type="button" class="btn btn-primary btn-sm" onclick="renderCourseHome()">Back to course</button>' : ''}
        </div>
      </div>
    </div>
  `;
}

function completeLesson(lessonId) {
  if (!CU) return;
  DB.markLessonComplete(CU.id, lessonId);
  DB.addXP(CU.id, 15);
  CU = DB.currentUser();
  if ($('xp-disp')) $('xp-disp').textContent = CU.xp || 0;
  buildCourseSidebar();
  updateGlobalProgress();
  refreshDashboard();
  toast('Lesson completed! +15 DefPts', 'success');
  openLesson(lessonId); // re-render to show "Completed" and next button
}

window.submitConceptCheck = function(lessonId, optIdx) {
  const lesson = (window.COURSE_LESSONS || []).find(l => l.id === lessonId);
  if (!lesson || !lesson.conceptCheck) return;
  const opt = lesson.conceptCheck.options[optIdx];
  const fbStyle = opt.correct ? 'background:rgba(16, 185, 129, 0.1);color:var(--ok);border:1px solid var(--ok);' : 'background:rgba(239, 68, 68, 0.1);color:var(--err);border:1px solid var(--err);';
  const fbDiv = $('cc-feedback-' + lessonId);
  if (fbDiv) {
    fbDiv.style.cssText = `display:block;${fbStyle}`;
    fbDiv.innerHTML = `<strong>${opt.correct ? 'Correct!' : 'Incorrect.'}</strong> ${opt.feedback}`;
  }
  const optsDiv = $('cc-opts-' + lessonId);
  if (optsDiv) {
    Array.from(optsDiv.children).forEach((btn, i) => {
      btn.style.opacity = '0.5';
      btn.style.pointerEvents = 'none';
      if (i === optIdx) {
        btn.style.opacity = '1';
        btn.style.borderColor = opt.correct ? 'var(--ok)' : 'var(--err)';
      }
    });
  }
  if (opt.correct) {
    DB.addXP(CU.id, 5);
    toast('+5 DefPts for Concept Check!', 'success');
  }
};

function buildCourseSidebar() {
  if (!CU) return;
  const wrap = $('sb-domains');
  if (!wrap) return;
  const done = DB.getLessonsComplete(CU.id);
  wrap.innerHTML = '';
  COURSE_DOMAINS.forEach(d => {
    const completed = done.filter(l => l.startsWith(d.id + '-')).length;
    const pct = Math.round((completed / d.lessons) * 100);
    const card = document.createElement('div');
    card.className = 'sb-group';
    card.innerHTML = `
      <button class="sb-group-btn" type="button" onclick="goTo('course')">
        <div class="sb-d-icon sd${d.id}">${d.id}</div>
        <div class="sb-group-info">
          <div class="sb-group-name">${d.name}</div>
          <div class="sb-group-meta">${completed}/${d.lessons} lessons · Weight ${d.weight}%</div>
        </div>
        <div class="sb-group-ring">
          <svg viewBox="0 0 36 36">
            <circle class="ring-bg" cx="18" cy="18" r="16"></circle>
            <circle class="ring-fill" cx="18" cy="18" r="16"
              style="stroke:var(--accent);stroke-dasharray:100;stroke-dashoffset:${100 - pct};"></circle>
          </svg>
          <div class="sb-ring-pct">${pct}%</div>
        </div>
      </button>
    `;
    wrap.appendChild(card);
  });
  updateGlobalProgress();
}

function updateGlobalProgress() {
  if (!CU) return;
  const done = DB.getLessonsComplete(CU.id);
  const totalLessons = COURSE_DOMAINS.reduce((a, d) => a + d.lessons, 0);
  const pct = Math.round((done.length / totalLessons) * 100);
  $('stat-overall').textContent = pct + '%';
  $('stat-bar').style.width = pct + '%';
  $('stat-lessons-done').textContent = done.length + '/' + totalLessons;
  $('dash-pct').textContent = pct + '%';
  $('kpi-lessons').textContent = done.length;
}

function refreshDashboard() {
  if (!CU) return;
  updateGlobalProgress();
  // exam & quiz stats from DB
  const attempts = DB.getExamAttempts(CU.id);
  if (attempts.length) {
    const avg = Math.round(attempts.reduce((a, x) => a + x.pct, 0) / attempts.length);
    $('kpi-quiz').textContent = avg + '%';
    $('stat-quiz-avg').textContent = avg + '%';
  } else {
    $('kpi-quiz').textContent = '—';
    $('stat-quiz-avg').textContent = '—';
  }
}

// ---------- AUDIT SIM ----------
function renderAuditUniverse() {
  if (!CU || !window.AUDIT_UNIVERSE) return;
  const grid = $('audit-grid');
  if (!grid) return;
  const progress = DB.getAuditProgress(CU.id) || {};
  const lessons = DB.getLessonsComplete(CU.id);
  grid.innerHTML = '';
  AUDIT_UNIVERSE.engagements.forEach(e => {
    const unlocked = (e.requiredLessons || []).every(l => lessons.includes(l));
    const done = progress[e.id]?.completed;
    const card = document.createElement('div');
    card.className = 'audit-card' + (unlocked ? '' : ' locked');
    card.style.setProperty('--eng-color', e.color || 'var(--accent)');
    card.style.borderLeftColor = e.color || 'var(--accent)';
    card.innerHTML = `
      <div class="audit-card-icon">${e.icon || '🔍'}</div>
      <div class="audit-card-title">${e.title}</div>
      <div class="audit-card-obj">${e.objective}</div>
      <div class="audit-card-meta">
        <span>${e.client}</span>
        <span>${done ? '✅ Completed' : unlocked ? 'Ready' : 'Locked'}</span>
      </div>
      ${!unlocked ? '<div class="audit-lock-msg">Complete Domain ' + e.domain + ' lessons to unlock.</div>' : ''}
    `;
    if (unlocked) {
      card.onclick = () => openEngagement(e.id);
    }
    grid.appendChild(card);
  });
}

function openEngagement(id) {
  const eng = AUDIT_UNIVERSE.engagements.find(e => e.id === id);
  if (!eng) return;
  const wrap = $('engagement-content');
  if (!wrap) return;
  showView('engagement');
  setActiveNav('audit-sim');
  let progress = DB.getAuditProgress(CU.id) || {};
  const engState = progress[id] || { phaseIdx: 0, taskResults: {} };

  function renderPhase() {
    const phase = eng.phases[engState.phaseIdx];
    if (!phase) return;
    wrap.innerHTML = `
      <div class="eng-header" style="border-color:${eng.color || 'var(--accent)'}">
        <div style="font-size:0.8rem;color:var(--tm);margin-bottom:4px;">${eng.client}</div>
        <h2 style="font-family:var(--font-display);font-size:1.4rem;color:var(--th);margin-bottom:4px;">${eng.title}</h2>
        <p style="font-size:0.88rem;color:var(--tm);">${eng.objective}</p>
        <div class="eng-phase-nav">
          ${eng.phases.map((p, idx) => `
            <button class="eng-phase-btn ${idx === engState.phaseIdx ? 'active' : ''} ${idx < engState.phaseIdx ? 'done' : ''}"
              onclick="__setEngPhase('${eng.id}',${idx})">
              ${p.icon || '📋'} ${p.name}
            </button>
          `).join('')}
        </div>
      </div>
      <div style="padding:22px;">
        ${phase.tasks.map(t => renderTaskCard(eng.id, phase.id, t, engState.taskResults[t.id])).join('')}
      </div>
    `;
  }

  window.__setEngPhase = (eid, idx) => {
    if (eid !== eng.id) return;
    engState.phaseIdx = idx;
    saveEngState();
    openEngagement(eid); // re-render
  };

  function saveEngState() {
    const all = DB.getAuditProgress(CU.id) || {};
    all[eng.id] = engState;
    DB.saveAuditProgress(CU.id, all);
  }

  function handleTaskAnswer(taskId, optIdx, correct, feedback) {
    if (!engState.taskResults) engState.taskResults = {};
    engState.taskResults[taskId] = { selected: optIdx, correct };
    saveEngState();
    if (correct) DB.addXP(CU.id, 10);
    toast(correct ? 'Correct — nice work.' : 'Review the explanation carefully.', correct ? 'success' : 'info');
    openEngagement(eng.id);
  }

  function renderTaskCard(eid, pid, t, result) {
    const answered = !!result;
    const correct = result && result.correct;
    return `
      <div class="task-card">
        <div class="task-header">
          <div class="task-type-badge tt-${t.type || 'task'}">${t.title}</div>
          <div class="task-scenario">${(t.scenario || '').replace(/\n/g, '<br>')}</div>
          <div class="task-question">${t.question}</div>
        </div>
        <div class="task-opts">
          ${t.options.map((o, idx) => `
            <button class="task-opt ${answered ? 'dis ' + (idx === (result.selected) ? (correct ? 'correct' : 'wrong') : '') : ''}"
              ${answered ? 'disabled' : `onclick="__engAnswer('${eid}','${t.id}',${idx},${o.correct},'${encodeURIComponent(o.feedback || '')}')"`}>
              <span class="opt-label">${String.fromCharCode(65 + idx)}</span>
              <span>${o.text}</span>
            </button>
          `).join('')}
        </div>
        ${answered ? `<div class="task-feedback show ${correct ? 'fb-ok' : 'fb-no'}">
          ${t.options[result.selected] ? t.options[result.selected].feedback : ''}
        </div>` : ''}
      </div>
    `;
  }

  window.__engAnswer = (eid, tid, idx, correct, fbEnc) => {
    if (eid !== eng.id) return;
    const t = eng.phases.flatMap(p => p.tasks).find(x => x.id === tid);
    if (!t) return;
    handleTaskAnswer(tid, idx, !!correct, decodeURIComponent(fbEnc));
  };

  renderPhase();
}

// ---------- CTF CHALLENGES ----------
function renderChallenges() {
  const grid = $('ctf-grid');
  if (!grid || !window.CTF_CHALLENGES) return;
  const progress = DB.getCTFProgress(CU.id) || {};
  grid.innerHTML = '';
  window.CTF_CHALLENGES.forEach(c => {
    const p = progress[c.id] || { phaseIdx: 0, taskResults: {} };
    const allDone = c.tasks.every(t => p.taskResults && p.taskResults[t.id] && p.taskResults[t.id].correct);
    const card = document.createElement('div');
    card.className = 'audit-card';
    card.style.setProperty('--eng-color', c.color || 'var(--accent)');
    card.style.borderLeftColor = c.color || 'var(--accent)';
    card.innerHTML = `
      <div class="audit-card-icon">${c.icon || '🚩'}</div>
      <div class="audit-card-title">${c.title}</div>
      <div class="audit-card-obj">${c.objective}</div>
      <div class="audit-card-meta">
        <span>Domain ${c.domain}</span>
        <span>${allDone ? '✅ Solved' : 'In Progress'}</span>
      </div>
    `;
    card.onclick = () => openChallenge(c.id);
    grid.appendChild(card);
  });
}

function openChallenge(id) {
  const ctf = window.CTF_CHALLENGES.find(c => c.id === id);
  if (!ctf) return;
  const wrap = $('ctf-play-content');
  if (!wrap) return;
  showView('challenge-play');
  setActiveNav('challenges');
  let progress = DB.getCTFProgress(CU.id) || {};
  const state = progress[id] || { phaseIdx: 0, taskResults: {} };

  function renderTask() {
    const tasks = ctf.tasks;
    wrap.innerHTML = `
      <div class="eng-header" style="border-color:${ctf.color}">
        <div style="font-size:0.8rem;color:var(--tm);margin-bottom:4px;">Domain ${ctf.domain} Challenge</div>
        <h2 style="font-family:var(--font-display);font-size:1.4rem;color:var(--th);margin-bottom:4px;">${ctf.title}</h2>
        <p style="font-size:0.88rem;color:var(--tm);">${ctf.desc}</p>
        <div class="eng-phase-nav">
          ${tasks.map((t, idx) => `
            <button class="eng-phase-btn ${idx === state.phaseIdx ? 'active' : ''} ${state.taskResults[t.id]?.correct ? 'done' : ''}"
              onclick="__setCTFTask('${ctf.id}',${idx})">
              Flag ${idx + 1}
            </button>
          `).join('')}
        </div>
      </div>
      <div style="padding:22px;">
        ${renderTaskCard(ctf.id, tasks[state.phaseIdx], state.taskResults[tasks[state.phaseIdx].id])}
      </div>
    `;
  }

  window.__setCTFTask = (cid, idx) => {
    if (cid !== ctf.id) return;
    state.phaseIdx = idx;
    saveCTFState();
    openChallenge(cid);
  };

  function saveCTFState() {
    const all = DB.getCTFProgress(CU.id) || {};
    all[ctf.id] = state;
    DB.saveCTFProgress(CU.id, all);
  }

  window.__ctfAnswer = (cid, tid, idx, correct, fbEnc) => {
    if (cid !== ctf.id) return;
    const t = ctf.tasks.find(x => x.id === tid);
    if (!t) return;
    if (!state.taskResults) state.taskResults = {};
    state.taskResults[tid] = { selected: idx, correct: !!correct };
    saveCTFState();
    if (correct) DB.addXP(CU.id, 25);
    toast(correct ? 'Flag captured! +25 DefPts' : 'Incorrect approach. Review the logic.', correct ? 'success' : 'error');
    openChallenge(ctf.id);
  };

  function renderTaskCard(cid, t, result) {
    if (!t) return '';
    const answered = !!result;
    const correct = result && result.correct;
    return `
      <div class="task-card">
        <div class="task-header">
          <div class="task-type-badge tt-task">${t.title}</div>
          <div class="task-scenario">${(t.scenario || '').replace(/\n/g, '<br>')}</div>
          <div class="task-question">${t.question}</div>
        </div>
        <div class="task-opts">
          ${t.options.map((o, idx) => `
            <button class="task-opt ${answered ? 'dis ' + (idx === result.selected ? (correct ? 'correct' : 'wrong') : '') : ''}"
              ${answered ? 'disabled' : `onclick="__ctfAnswer('${cid}','${t.id}',${idx},${o.correct},'${encodeURIComponent(o.feedback || '')}')"`}>
              <span class="opt-label">${String.fromCharCode(65 + idx)}</span>
              <span>${o.text}</span>
            </button>
          `).join('')}
        </div>
        ${answered ? `<div class="task-feedback show ${correct ? 'fb-ok' : 'fb-no'}">
          ${t.options[result.selected] ? t.options[result.selected].feedback : ''}
        </div>` : ''}
      </div>
    `;
  }

  renderTask();
}

// ---------- EXAMS / QUESTION BANK ----------
const DOMAIN_NAMES = {
  1: 'DOMAIN 1 — IS AUDIT PROCESS',
  2: 'DOMAIN 2 — IT GOVERNANCE',
  3: 'DOMAIN 3 — IS ACQUISITION & DEV',
  4: 'DOMAIN 4 — IS OPERATIONS & RESILIENCE',
  5: 'DOMAIN 5 — PROTECTION OF INFO ASSETS'
};

function allQuestions() {
  const sets = Object.values(QUESTION_BANK || {});
  return sets.flat();
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function startExam(type, numQ, minutes) {
  if (!CU) {
    toast('Please sign in to start an exam.', 'warning');
    return;
  }
  let pool = allQuestions();
  if (type !== 'full') {
    const dMap = { d1: 1, d2: 2, d3: 3, d4: 4, d5: 5 };
    const d = dMap[type];
    pool = pool.filter(q => q.d === d);
  }
  pool = shuffle(pool).slice(0, numQ);
  CURRENT_EXAM = {
    type,
    questions: pool,
    answers: new Array(pool.length).fill(-1),
    flagged: new Array(pool.length).fill(false),
    current: 0,
    totalSeconds: minutes * 60,
    remainingSeconds: minutes * 60,
    interval: null,
    proctored: type === 'full'
  };
  showView('live-exam');
  setActiveNav('exams');
  renderExamQuestion();
  renderExamNavButtons();
  startTimer();
  if (CURRENT_EXAM.proctored) {
    enableProctoring();
  }
}

function promptFullExam() {
  if (!confirm('Start a full 150-question, 4-hour proctored exam? Make sure you have enough time and a stable connection.')) return;
  startExam('full', 150, 240);
}

function renderExamQuestion() {
  const ex = CURRENT_EXAM;
  if (!ex) return;
  const q = ex.questions[ex.current];
  const idx = ex.current;
  const total = ex.questions.length;
  $('eq-domain').textContent = DOMAIN_NAMES[q.d] || 'EXAM QUESTION';
  $('eq-num').textContent = 'Question ' + (idx + 1) + ' of ' + total;
  $('eq-text').textContent = q.q;
  $('exam-ep-label').textContent = 'Question ' + (idx + 1) + ' of ' + total;
  $('exam-ep-fill').style.width = (idx / total * 100) + '%';

  const flagBtn = $('eq-flag-btn');
  if (flagBtn) {
    flagBtn.classList.toggle('on', !!ex.flagged[idx]);
    flagBtn.textContent = ex.flagged[idx] ? '🚩 Flagged' : '🚩 Flag for Review';
  }

  const optsEl = $('eq-opts');
  optsEl.innerHTML = '';
  q.opts.forEach((opt, i) => {
    const d = document.createElement('div');
    d.className = 'q-opt' + (ex.answers[idx] === i ? ' sel' : '');
    d.innerHTML = `<div class="opt-label">${String.fromCharCode(65 + i)}</div><div>${opt}</div>`;
    d.onclick = () => {
      ex.answers[idx] = i;
      renderExamQuestion();
      renderExamNavButtons();
    };
    optsEl.appendChild(d);
  });

  $('eq-prev').disabled = idx === 0;
  $('eq-next').textContent = idx === total - 1 ? 'Review & Submit' : 'Next →';
}

function renderExamNavButtons() {
  const ex = CURRENT_EXAM;
  if (!ex) return;
  const nav = $('exam-q-nav');
  nav.innerHTML = '';
  ex.questions.forEach((q, i) => {
    const b = document.createElement('button');
    b.className = 'q-nav-btn' +
      (i === ex.current ? ' current' : '') +
      (ex.answers[i] !== -1 ? ' answered' : '') +
      (ex.flagged[i] ? ' flagged' : '');
    b.textContent = i + 1;
    b.onclick = () => {
      ex.current = i;
      renderExamQuestion();
      renderExamNavButtons();
    };
    nav.appendChild(b);
  });
}

function examNav(dir) {
  const ex = CURRENT_EXAM;
  if (!ex) return;
  const ni = ex.current + dir;
  if (ni >= 0 && ni < ex.questions.length) {
    ex.current = ni;
    renderExamQuestion();
    renderExamNavButtons();
  } else if (ni === ex.questions.length) {
    if (confirm('Submit exam now?')) submitExam();
  }
}

function toggleFlag() {
  const ex = CURRENT_EXAM;
  if (!ex) return;
  ex.flagged[ex.current] = !ex.flagged[ex.current];
  renderExamQuestion();
  renderExamNavButtons();
}

function startTimer() {
  const ex = CURRENT_EXAM;
  if (!ex) return;
  if (ex.interval) clearInterval(ex.interval);
  ex.interval = setInterval(() => {
    ex.remainingSeconds--;
    const m = Math.floor(ex.remainingSeconds / 60);
    const s = ex.remainingSeconds % 60;
    const tEl = $('exam-timer');
    if (tEl) {
      tEl.textContent = String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
      tEl.classList.toggle('urgent', ex.remainingSeconds < 300);
    }
    if (ex.remainingSeconds <= 0) {
      clearInterval(ex.interval);
      toast('Time is up! Auto-submitting exam...', 'warning');
      submitExam();
    }
  }, 1000);
}

function submitExam() {
  const ex = CURRENT_EXAM;
  if (!ex) return;
  if (ex.interval) clearInterval(ex.interval);
  disableProctoring();
  let correct = 0;
  const wrong = [];
  const domainResults = {};
  ex.questions.forEach((q, i) => {
    const d = q.d;
    if (!domainResults[d]) domainResults[d] = { correct: 0, total: 0 };
    domainResults[d].total++;
    if (ex.answers[i] === q.c) {
      correct++;
      domainResults[d].correct++;
    } else {
      wrong.push({
        q: q.q,
        your: ex.answers[i] >= 0 ? q.opts[ex.answers[i]] : 'Not answered',
        correct: q.opts[q.c]
      });
    }
  });
  const pct = Math.round(correct / ex.questions.length * 100);
  const pass = pct >= 75;
  const timeTakenMin = Math.round((ex.totalSeconds - ex.remainingSeconds) / 60);

  // Save attempt to DB
  DB.saveExamAttempt(CU.id, {
    type: ex.type,
    correct,
    total: ex.questions.length,
    pct,
    pass,
    timeTakenMin
  });

  const scoreEl = $('res-score');
  scoreEl.textContent = pct + '%';
  scoreEl.classList.toggle('pass', pass);
  scoreEl.classList.toggle('fail', !pass);
  const verdict = $('res-verdict');
  verdict.className = 'result-verdict ' + (pass ? 'rv-pass' : 'rv-fail');
  $('res-badge-text').textContent = pass ? '✅ PASS' : '❌ NEEDS IMPROVEMENT';
  $('res-label').textContent = `Score: ${correct}/${ex.questions.length} correct · ${timeTakenMin} min`;

  const breakdown = $('domain-breakdown');
  breakdown.innerHTML = '';
  Object.entries(domainResults).forEach(([d, r]) => {
    const p = Math.round((r.correct / r.total) * 100);
    const card = document.createElement('div');
    card.className = 'db-card';
    card.innerHTML = `
      <div class="db-title">${DOMAIN_NAMES[d] || ('Domain ' + d)}</div>
      <div class="db-bar"><div class="db-fill" style="width:${p}%;background:var(--accent);"></div></div>
      <div class="db-score">${r.correct}/${r.total} correct (${p}%)</div>
    `;
    breakdown.appendChild(card);
  });

  const waList = $('wrong-answers-list');
  if (!wrong.length) {
    waList.innerHTML = '<p style="color:var(--ok);">Perfect score — no wrong answers!</p>';
  } else {
    waList.innerHTML = wrong.map(w => `
      <div class="wa-item">
        <div class="wa-q">${w.q}</div>
        <div class="wa-your">Your answer: ${w.your}</div>
        <div class="wa-correct">Correct: ${w.correct}</div>
      </div>
    `).join('');
  }

  // XP reward
  const newXp = DB.addXP(CU.id, pass ? 150 : 60) || 0;
  CU = DB.currentUser();
  $('xp-disp').textContent = CU.xp;
  $('kpi-xp-val').textContent = CU.xp;

  renderExamHistory();
  refreshDashboard();
  showView('exam-result');
  setActiveNav('exams');
  toast(`Exam submitted: ${pct}% ${pass ? '— great job!' : ''}`, pass ? 'success' : 'info');
}

function confirmAbandon() {
  if (!CURRENT_EXAM) return;
  if (confirm('Abandon this exam? Your progress will be lost.')) {
    if (CURRENT_EXAM.interval) clearInterval(CURRENT_EXAM.interval);
    disableProctoring();
    CURRENT_EXAM = null;
    goTo('exams');
  }
}

function renderExamHistory() {
  if (!CU) return;
  const el = $('exam-history-list');
  if (!el) return;
  const attempts = DB.getExamAttempts(CU.id);
  if (!attempts.length) {
    el.innerHTML = '<div style="padding:10px 2px;font-size:0.88rem;color:var(--tm);">No exams taken yet.</div>';
    return;
  }
  el.innerHTML = attempts.slice(0, 8).map(a => `
    <div class="eh-row">
      <div class="eh-type">${a.type === 'full' ? 'Full Exam' : ('Domain ' + String(a.type).replace('d', ''))}</div>
      <div class="eh-date">${new Date(a.createdAt || Date.now()).toLocaleDateString()}</div>
      <div class="eh-score" style="color:${a.pass ? 'var(--ok)' : 'var(--err)'}">${a.pct}%</div>
    </div>
  `).join('');
}

// ---------- BASIC PROCTORING ----------
function enableProctoring() {
  PROCTOR.active = true;
  PROCTOR.strikes = 0;
  updateProctorDots();
  try {
    if (document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen();
    }
  } catch (e) {}
  document.addEventListener('visibilitychange', proctorHandler);
  document.addEventListener('fullscreenchange', proctorHandler);
}

function disableProctoring() {
  if (!PROCTOR.active) return;
  PROCTOR.active = false;
  document.removeEventListener('visibilitychange', proctorHandler);
  document.removeEventListener('fullscreenchange', proctorHandler);
  const ov = $('proctor-overlay');
  if (ov) ov.style.display = 'none';
  try {
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen();
    }
  } catch (e) {}
}

function proctorHandler() {
  if (!PROCTOR.active || !CURRENT_EXAM || !CURRENT_EXAM.proctored) return;
  const leftFullscreen = !document.fullscreenElement;
  const hidden = document.visibilityState === 'hidden';
  if (leftFullscreen || hidden) {
    PROCTOR.strikes++;
    updateProctorDots();
    const msg = PROCTOR.strikes >= PROCTOR.maxStrikes
      ? 'Maximum proctoring violations reached. Your exam will now be submitted.'
      : 'Proctoring detected that you left fullscreen or switched away. Further violations may end your exam.';
    $('proctor-message').textContent = msg;
    $('proctor-overlay').style.display = 'flex';
    if (PROCTOR.strikes >= PROCTOR.maxStrikes) {
      submitExam();
    }
  }
}

function updateProctorDots() {
  for (let i = 1; i <= PROCTOR.maxStrikes; i++) {
    const d = $('strike-' + i);
    if (d) d.classList.toggle('active', i <= PROCTOR.strikes);
  }
}

function dismissProctorWarning() {
  const ov = $('proctor-overlay');
  if (ov) ov.style.display = 'none';
}

// ---------- ADMIN / LEADERBOARD ----------
function renderAdmin() {
  if (!CU || CU.role !== 'admin') return;
  const users = DB.getAllUsers();
  const attempts = DB.getAllExamAttempts();
  $('ad-users').textContent = users.length;
  $('ad-students').textContent = users.filter(u => u.role === 'student').length;
  $('ad-admins').textContent = users.filter(u => u.role === 'admin').length;
  $('ad-attempts').textContent = attempts.length;
  const tbody = $('admin-user-table')?.querySelector('tbody');
  if (!tbody) return;
  tbody.innerHTML = users.map(u => `
    <tr>
      <td>${u.name}</td>
      <td>${u.email}</td>
      <td><span class="role-badge ${u.role === 'admin' ? 'rb-admin' : 'rb-student'}">${u.role}</span></td>
      <td>${u.xp || 0}</td>
      <td>${new Date(u.createdAt).toLocaleDateString()}</td>
    </tr>
  `).join('');
}

function renderLeaderboard() {
  const tbl = $('lb-table');
  if (!tbl) return;
  const users = DB.getAllUsers().slice().sort((a, b) => (b.xp || 0) - (a.xp || 0));
  tbl.innerHTML = '';
  users.forEach((u, idx) => {
    const row = document.createElement('div');
    row.className = 'lb-row' + (CU && CU.id === u.id ? ' me' : '');
    const rankClass = idx === 0 ? 'gold' : idx === 1 ? 'silver' : idx === 2 ? 'bronze' : '';
    row.innerHTML = `
      <div class="lb-rank ${rankClass}">${idx + 1}</div>
      <div class="lb-av" style="background:var(--accent);">${u.avatar || initials(u.name)}</div>
      <div class="lb-info">
        <div class="lb-name">${u.name}</div>
        <div class="lb-badges-row">
          <span class="mini-b">${u.role === 'admin' ? 'Admin' : 'Student'}</span>
        </div>
      </div>
      <div style="text-align:right;">
        <div class="lb-xp">${u.xp || 0}</div>
        <div class="lb-xp-lbl">DefPts</div>
      </div>
    `;
    tbl.appendChild(row);
  });
}

// ---------- INIT ----------
document.addEventListener('DOMContentLoaded', () => {
  // theme default
  setTheme('dark', document.querySelector('.tt-btn'));
  CU = DB.currentUser();
  if (CU) {
    onLogin();
  } else {
    $('auth-screen').style.display = 'flex';
  }
});

// ---------- FLASHCARDS ----------
const FLASHCARDS = {
  1: [
    { t: "Audit Charter", d: "A document approved by the Board defining the internal audit function's purpose, authority, and responsibility." },
    { t: "Inherent Risk", d: "The risk level or exposure without taking into account the actions that management has taken or might take (e.g., implementing controls)." },
    { t: "Control Risk", d: "The risk that a material error exists that would not be prevented or detected on a timely basis by the system of internal controls." },
    { t: "Detection Risk", d: "The risk that the IS auditor's substantive procedures will not detect an error that could be material." },
    { t: "Compliance Testing", d: "Tests of control designed to obtain audit evidence on both the effectiveness of the controls and their operation during the audit period." },
    { t: "Substantive Testing", d: "Tests of detail of transactions and balances to detect material misstatements at the assertion level." },
    { t: "Statistical Sampling", d: "An objective method of determining the sample size and selecting the items to be examined (e.g., random, systematic)." },
    { t: "Control Self-Assessment (CSA)", d: "An assessment of controls made by the staff and management of the unit or process being assessed, rather than auditors." }
  ],
  2: [
    { t: "IT Governance", d: "The responsibility of executives and the board of directors, consisting of the leadership, organizational structures and processes that ensure IT sustains strategy." },
    { t: "COBIT", d: "A framework for the governance and management of enterprise IT, developed by ISACA." },
    { t: "Risk Appetite", d: "The amount of risk, on a broad level, that an entity is willing to accept in pursuit of its mission." },
    { t: "Risk Tolerance", d: "The acceptable level of variation that management is willing to allow for any particular risk." },
    { t: "Key Performance Indicator (KPI)", d: "A measure that determines how well the process is performing in enabling the goal to be reached." },
    { t: "Key Risk Indicator (KRI)", d: "A measure used in management to indicate how risky an activity is and gives an early warning of increasing risk." },
    { t: "Balanced Scorecard", d: "A performance management tool linking strategy to operations across four perspectives: Financial, Customer, Internal Process, and Learning & Growth." },
    { t: "Enterprise Architecture", d: "A practice for conducting enterprise analysis, design, planning, and implementation using a comprehensive approach for the successful development of strategy." }
  ],
  3: [
    { t: "SDLC", d: "Systems Development Life Cycle: The phases a system goes through from inception to retirement (Feasibility, Requirements, Design, Development, Testing, Implementation, Post-review)." },
    { t: "Agile Development", d: "Software development iteration where requirements and solutions evolve through collaboration; emphasizes rapid delivery, flexibility, and continuous improvement." },
    { t: "Feasibility Study", d: "An analysis of the viability of an idea, project, or new system (evaluating technical, economic, schedule, and operational factors) before committing resources." },
    { t: "White Box Testing", d: "Testing a software application with full knowledge and access to the internal logic and source code." },
    { t: "Black Box Testing", d: "Testing focusing on the functionality of the system without knowledge of the internal logic or source code." },
    { t: "Regression Testing", d: "Testing changes made to code to ensure that the previously functioning software still works identically." },
    { t: "Parallel Run", d: "An implementation strategy where the old and new systems are run simultaneously until the new system is verified to work correctly." },
    { t: "Change Management", d: "A formal process to ensure that changes to a product or system are introduced in a controlled, coordinated manner." }
  ],
  4: [
    { t: "Service Level Agreement (SLA)", d: "A contract between a service provider and a customer that specifies, usually in measurable terms, what services the provider will furnish." },
    { t: "Recovery Time Objective (RTO)", d: "The maximum acceptable length of time that can elapse before the lack of a business function severely impacts the organization." },
    { t: "Recovery Point Objective (RPO)", d: "The acceptable amount of data loss measured in time. It determines the maximum acceptable time between backups." },
    { t: "Business Impact Analysis (BIA)", d: "A systematic process to determine and evaluate the potential effects of an interruption to critical business operations." },
    { t: "Hot Site", d: "A fully operational offsite data processing facility equipped with hardware and software, ready to take over operations within hours." },
    { t: "Cold Site", d: "An empty facility with power, cooling, and communications ready, but requiring the installation of computer hardware before operations can resume." },
    { t: "Differential Backup", d: "Backs up only the files that have changed since the last FULL backup. Faster to restore than incremental." },
    { t: "Incident Management", d: "The process of restoring normal service operation as quickly as possible with minimum disruption to the business." }
  ],
  5: [
    { t: "Confidentiality", d: "Ensuring that information is accessible only to those authorized to have access." },
    { t: "Integrity", d: "The safeguarding of the accuracy and completeness of information and processing methods." },
    { t: "Availability", d: "Ensuring that authorized users have access to information and associated assets when required." },
    { t: "Non-repudiation", d: "Assurance that the sender of information is provided with proof of delivery and the recipient is provided with proof of the sender's identity." },
    { t: "Symmetric Encryption", d: "Encryption where both the sender and the receiver use the same key for encryption and decryption (e.g., AES)." },
    { t: "Asymmetric Encryption", d: "Encryption using a mathematically linked key pair: a public key to encrypt, and a private key to decrypt (e.g., RSA)." },
    { t: "Digital Signature", d: "A mathematical scheme providing integrity and non-repudiation, using the sender's private key to sign the message hash." },
    { t: "Public Key Infrastructure (PKI)", d: "A set of roles, policies, hardware, software, and procedures needed to create, manage, distribute, and revoke digital certificates." }
  ]
};

window.__fcActiveDomain = 1;
window.__fcIndex = 0;

function loadFlashcards(domainId) {
  window.__fcActiveDomain = domainId;
  window.__fcIndex = 0;
  
  // UI Tabs
  const tabs = document.querySelectorAll('.fc-tab');
  if(tabs.length) {
    tabs.forEach((t, i) => {
      t.classList.toggle('active', i === (domainId - 1));
    });
  }
  
  renderCurrentFlashcard();
}

function renderCurrentFlashcard() {
  const list = FLASHCARDS[window.__fcActiveDomain];
  if(!list || !list.length) return;
  const cardData = list[window.__fcIndex];
  
  const el = document.getElementById('flashcard-el');
  if(el) el.classList.remove('flipped');
  
  document.getElementById('fc-term').textContent = cardData.t;
  document.getElementById('fc-def').textContent = cardData.d;
  document.getElementById('fc-progress').textContent = (window.__fcIndex + 1) + " / " + list.length;
}

function nextFlashcard() {
  const list = FLASHCARDS[window.__fcActiveDomain];
  if(window.__fcIndex < list.length - 1) {
    window.__fcIndex++;
    renderCurrentFlashcard();
  } else {
    // Reached end of domain
    toast('You have completed the flashcards for Domain ' + window.__fcActiveDomain, 'success');
  }
}

function prevFlashcard() {
  if(window.__fcIndex > 0) {
    window.__fcIndex--;
    renderCurrentFlashcard();
  }
}

