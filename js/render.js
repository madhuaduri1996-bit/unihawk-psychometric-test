// ── NAV ───────────────────────────────────────────────────────────────────────
function navHTML(showAdmin) {
  return `<nav class="nav">
    <div class="logo-wrap"><img class="logo-img" src="img/logo.png" alt="UniHawk" onerror="this.style.display='none'"/></div>
    ${showAdmin
      ? `<button class="nav-badge" onclick="goAdminLogin()">🔐 Admin</button>`
      : `<button class="nav-badge" onclick="goHome()">✕ Exit Admin</button>`}
  </nav>`;
}

// ── LANDING ───────────────────────────────────────────────────────────────────
function renderLanding() {
  return `<div class="screen fade-in">
    ${navHTML(true)}
    <div class="hero">
      <div class="hero-tag">✦ UniHawk Talent Assessment Portal</div>
      <h1>You're just one step away from <span>joining us</span></h1>
      <p>Complete our psychometric assessment to help us understand how you think, lead, and grow. Honest answers only — there are no right or wrong responses.</p>
      <button class="btn-primary" onclick="goLevel()">Begin My Assessment →</button>
    </div>
    <div class="feat-grid">
      <div class="feat-card"><div class="feat-icon">🎯</div><h3>Three Levels</h3><p>Junior, Mid, and Senior — tailored questions for each role type.</p></div>
      <div class="feat-card"><div class="feat-icon">✍️</div><h3>Written Answers</h3><p>Express yourself freely. We want to understand how you think, not just what you tick.</p></div>
      <div class="feat-card"><div class="feat-icon">⏱</div><h3>30 Minutes</h3><p>All levels are 30 minutes. Take your time and answer thoughtfully.</p></div>
    </div>
    <footer><p>© 2025 UniHawk Education Services · Guiding you always 🦅</p></footer>
  </div>`;
}

// ── LEVEL SELECT ──────────────────────────────────────────────────────────────
function renderLevel() {
  const cards = Object.entries(LEVELS).map(([k, v]) => `
    <div class="level-card ${state.level === k ? 'selected' : ''}" onclick="selectLevel('${k}')">
      <div class="lc-icon">${v.icon}</div>
      <h3>${v.label}</h3><p>${v.desc}</p>
      <div class="lc-time">⏱ 30 min · 15 questions</div>
    </div>`).join('');

  return `<div class="screen fade-in">
    ${navHTML(true)}
    <div class="page" style="padding-top:42px">
      <button class="back-link" onclick="goHome()">← Back to Home</button>
      <div class="page-title">Select Your Assessment Level</div>
      <div class="page-sub">Choose the level that matches the role you have applied for.</div>
      <div class="level-grid">${cards}</div>
      <div class="level-tip">📌 Each level has a completely different set of questions. Your responses are seen only by the UniHawk HR team.</div>
      <button class="btn-primary" style="width:100%;padding:15px" ${!state.level ? 'disabled' : ''} onclick="goForm()">
        ${state.level ? `Continue with ${LEVELS[state.level].label} →` : 'Select your level to continue'}
      </button>
    </div>
  </div>`;
}

// ── CANDIDATE FORM ────────────────────────────────────────────────────────────
function renderForm() {
  const c = state.candidate || {};
  return `<div class="screen fade-in">
    ${navHTML(true)}
    <div class="page" style="padding-top:42px">
      <button class="back-link" onclick="goLevel()">← Change Level</button>
      <div class="page-title">Your Details</div>
      <div class="page-sub">Please complete your details before starting the ${LEVELS[state.level].label} assessment.</div>
      <div class="form-card">
        <div class="form-row">
          <div class="form-group"><label>Full Name *</label><input id="f-name" placeholder="e.g. Sarah Ahmed" value="${escapeHtml(c.name || '')}"/></div>
          <div class="form-group"><label>Email Address *</label><input id="f-email" type="email" placeholder="your@email.com" value="${escapeHtml(c.email || '')}"/></div>
        </div>
        <div class="form-row">
          <div class="form-group"><label>Phone Number</label><input id="f-phone" placeholder="+971 50 000 0000" value="${escapeHtml(c.phone || '')}"/></div>
          <div class="form-group"><label>Position Applied For *</label><input id="f-position" placeholder="e.g. Admissions Counselor" value="${escapeHtml(c.position || '')}"/></div>
        </div>
        <div class="notice-box">🦅 <strong>${LEVELS[state.level].label}</strong> · 15 questions · 30 minutes · ${LEVELS[state.level].inst}</div>
      </div>
      <button class="btn-primary" style="width:100%;padding:15px;margin-top:16px" onclick="startTest()">Start Assessment →</button>
    </div>
  </div>`;
}

// ── TEST ──────────────────────────────────────────────────────────────────────
function renderTest() {
  const qs    = QS[state.level];
  const idx   = state.currentQ;
  const total = qs.length;
  const pct   = Math.round(((idx + 1) / total) * 100);
  const mm    = String(Math.floor(state.timerSecs / 60)).padStart(2, '0');
  const ss    = String(state.timerSecs % 60).padStart(2, '0');
  const warn  = state.timerSecs < 300;
  const words = (state.answers[idx] || '').trim().split(/\s+/).filter(Boolean).length;

  return `<div class="screen">
    <div class="test-header">
      <div class="logo-wrap"><img class="logo-img" src="img/logo.png" alt="UniHawk" onerror="this.style.display='none'"/></div>
      <span class="q-count">Question <strong>${idx + 1}</strong> / ${total}</span>
      <div class="timer${warn ? ' warn' : ''}">⏱ ${mm}:${ss}</div>
    </div>
    <div class="progress-bar"><div class="progress-fill" style="width:${pct}%"></div></div>
    <div class="test-body">
      <div class="test-card">
        <div class="q-label">${LEVELS[state.level].label} · Question ${idx + 1} of ${total}</div>
        <div class="q-text">${escapeHtml(qs[idx])}</div>
        <div class="q-hint">${LEVELS[state.level].inst}</div>
        <textarea class="ans-box" id="ans-input" placeholder="Type your answer here..." rows="6" oninput="updateAns(this.value)">${escapeHtml(state.answers[idx] || '')}</textarea>
        <div class="word-row">
          <div class="char-count">${words} word${words !== 1 ? 's' : ''}</div>
          ${words > 0 && words < 15 ? '<div class="word-warn">💡 Try to elaborate a little more</div>' : ''}
        </div>
        <div class="test-nav">
          ${idx > 0 ? `<button class="btn-back-q" onclick="prevQ()">← Previous</button>` : '<div></div>'}
          <button class="btn-next" onclick="nextQ()">${idx === total - 1 ? 'Submit Assessment ✓' : 'Next Question →'}</button>
        </div>
      </div>
    </div>
  </div>`;
}

// ── COMPLETE ──────────────────────────────────────────────────────────────────
function renderComplete() {
  return `<div class="screen fade-in">
    ${navHTML(true)}
    <div class="complete-screen">
      <div class="complete-icon">🎓</div>
      <h1>Assessment Submitted!</h1>
      <p>Thank you, <span class="gold">${escapeHtml(state.candidate?.name || '')}</span>. Your responses have been recorded successfully.</p>
      <p style="margin-top:8px">Our HR team will review your assessment and reach out to you shortly. We look forward to potentially welcoming you to the UniHawk family.</p>
      <div class="complete-id-box">
        <div class="complete-id-label">Your Test Reference ID</div>
        <div class="complete-id">${escapeHtml(state.lastTestId || '')}</div>
        <div class="complete-id-note">Please keep this reference number for your records.</div>
      </div>
      <div class="complete-quote">
        <div style="color:#F5A623;font-size:17px;font-family:Georgia,serif;font-style:italic">"Guiding you always" 🦅</div>
        <div style="color:#9A86C0;font-size:12px;margin-top:5px">UniHawk Education Services</div>
      </div>
      <button class="btn-outline-white" onclick="goHome()">← Return to Home</button>
    </div>
  </div>`;
}

// ── ADMIN LOGIN ───────────────────────────────────────────────────────────────
function renderAdminLogin() {
  return `<div class="screen fade-in" style="background:#F4F0FA">
    ${navHTML(true)}
    <div class="admin-login">
      <div class="admin-card">
        <div style="font-size:32px;margin-bottom:12px">🔐</div>
        <h2>Admin Access</h2>
        <div class="sub">Enter your admin password to access the UniHawk Assessment Dashboard.</div>
        <div id="login-err"></div>
        <div class="form-group"><label>Password</label>
          <input type="password" id="admin-pass" placeholder="Enter admin password" onkeydown="if(event.key==='Enter')doLogin()"/>
        </div>
        <button class="btn-primary" style="width:100%;padding:13px" onclick="doLogin()">Access Dashboard →</button>
        <button class="btn-ghost" onclick="goHome()">← Back to Home</button>
      </div>
    </div>
  </div>`;
}

// ── ADMIN DASHBOARD ───────────────────────────────────────────────────────────
function renderDash() {
  const results  = state.results;
  const total    = results.length;
  const byL      = l => results.filter(r => r.level === l).length;
  const filtered = results.filter(r => {
    const mL    = state.filter === 'all' || r.level === state.filter;
    const mS    = !state.search || (r.name + r.email + r.position).toLowerCase().includes(state.search.toLowerCase());
    const rDate = r.completedAt ? r.completedAt.substring(0, 10) : '';
    const mFrom = !state.dateFrom || rDate >= state.dateFrom;
    const mTo   = !state.dateTo   || rDate <= state.dateTo;
    return mL && mS && mFrom && mTo;
  }).slice().reverse();

  const subItems = filtered.length === 0
    ? `<div class="no-subs"><div class="ico">📭</div><p>${total === 0 ? 'No submissions yet. They will appear here once candidates complete the assessment.' : 'No results match your search.'}</p></div>`
    : filtered.map(r => renderSubItem(r)).join('');

  const filterBtns = ['all', 'junior', 'mid', 'senior'].map(f => `
    <button class="filter-btn${state.filter === f ? ' active' : ''}" onclick="setFilter('${f}')">
      ${f === 'all' ? 'All Levels' : LEVELS[f]?.label}
    </button>`).join('');

  const tabContent = state.adminTab === 'settings'
    ? renderSettings()
    : state.adminTab === 'submissions'
      ? `<div class="stat-row">
          <div class="stat-card"><div class="stat-num" style="color:#3D2278">${total}</div><div class="stat-label">Total</div></div>
          <div class="stat-card"><div class="stat-num" style="color:#1A6B45">${byL('junior')}</div><div class="stat-label">Junior</div></div>
          <div class="stat-card"><div class="stat-num" style="color:#185FA5">${byL('mid')}</div><div class="stat-label">Mid</div></div>
          <div class="stat-card"><div class="stat-num" style="color:#3D2278">${byL('senior')}</div><div class="stat-label">Senior</div></div>
        </div>
        <input class="search-bar" placeholder="🔍  Search by name, email or position..." value="${escapeHtml(state.search)}" oninput="setSearch(this.value)"/>
        <div class="filter-row">${filterBtns}</div>
        <div class="date-filter-row">
          <label>From</label>
          <input class="date-input" type="date" value="${state.dateFrom}" onchange="setDateFrom(this.value)"/>
          <label>To</label>
          <input class="date-input" type="date" value="${state.dateTo}" onchange="setDateTo(this.value)"/>
          ${state.dateFrom || state.dateTo ? `<button class="clear-date-btn" onclick="clearDates()">✕ Clear</button>` : ''}
        </div>
        <div class="subs-label">Submissions (${filtered.length})</div>
        ${state.loadingDash ? '<div class="no-subs"><div class="ico">⏳</div><p>Loading submissions from Google Sheets...</p></div>' : subItems}`
      : renderEditQuestions();

  return `<div class="screen" style="background:#F4F0FA">
    <div class="dash-header">
      <div class="logo-wrap"><img class="logo-img" src="img/logo.png" alt="UniHawk" onerror="this.style.display='none'"/></div>
      <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap">
        <h2>Assessment Dashboard</h2>
        <button class="btn-sm" onclick="refreshDash()">↻ Refresh</button>
        <button class="clear-all-btn" onclick="confirmClearAll()">🗑 Clear All</button>
        <button class="btn-sm" onclick="goHome()">Logout</button>
      </div>
    </div>
    <div class="dash-body">
      <div class="dash-tabs">
        <button class="dash-tab${state.adminTab === 'submissions' ? ' active' : ''}" onclick="setAdminTab('submissions')">📋 Submissions</button>
        <button class="dash-tab${state.adminTab === 'questions'   ? ' active' : ''}" onclick="setAdminTab('questions')">✏️ Edit Questions</button>
        <button class="dash-tab${state.adminTab === 'settings'    ? ' active' : ''}" onclick="setAdminTab('settings')">⚙️ Settings</button>
      </div>
      ${tabContent}
    </div>
  </div>`;
}

function renderSubItem(r) {
  const isOpen   = state.expandedId === r.id;
  const qs       = QS[r.level] || [];
  const lv       = LEVELS[r.level];
  const analysis = state.analyses[r.id];

  const answersHtml = qs.map((q, i) => `
    <div class="ans-pair">
      <div class="ans-q-txt">Q${i + 1}. ${escapeHtml(q)}</div>
      <div class="ans-resp ${!(r.answers[i] || '').trim() ? 'ans-empty' : ''}">${escapeHtml((r.answers[i] || '').trim()) || 'No answer provided'}</div>
    </div>`).join('');

  let analysisHtml = '';
  if (analysis && analysis.done) {
    analysisHtml = renderReport(analysis.data);
  } else if (analysis && analysis.loading) {
    analysisHtml = `<div class="analysing">🤖 Analysing candidate responses — this may take a moment...</div>`;
  } else if (analysis && analysis.error) {
    analysisHtml = `<div class="report-error">⚠️ ${escapeHtml(analysis.error)} <button onclick="runAnalysis('${escapeHtml(String(r.id))}')" style="margin-left:8px;background:none;border:none;color:#CC3333;cursor:pointer;text-decoration:underline;font-size:13px">Retry</button></div>`;
  } else {
    analysisHtml = `<button class="analyse-btn" onclick="runAnalysis('${escapeHtml(String(r.id))}')">🤖 Generate Full Candidate Analysis</button>`;
  }

  if (analysis && analysis.done) {
    analysisHtml += `<button class="rerun-btn" onclick="runAnalysis('${escapeHtml(String(r.id))}')">↻ Re-run Analysis</button>`;
  }

  return `<div class="sub-item${isOpen ? ' open' : ''}" id="sub-${escapeHtml(String(r.id))}">
    <div class="sub-top" onclick="toggleSub('${escapeHtml(String(r.id))}')">
      <div>
        <div class="sub-name">${escapeHtml(r.name)}</div>
        <div class="sub-meta">🆔 ${escapeHtml(String(r.id))}</div>
        <div class="sub-meta">📧 ${escapeHtml(r.email)}${r.phone ? ' · 📞 ' + escapeHtml(r.phone) : ''}</div>
        <div class="sub-meta">💼 ${escapeHtml(r.position)} · 🕐 ${formatDate(r.completedAt)}</div>
      </div>
      <div style="display:flex;align-items:center;gap:8px;flex-shrink:0">
        <span class="level-pill ${lv?.pill}">${lv?.pillText}</span>
        <button class="delete-single-btn" onclick="event.stopPropagation();confirmDeleteSingle('${escapeHtml(String(r.id))}','${escapeHtml(r.name)}')">🗑 Delete</button>
        <span style="color:#9A86C0;font-size:13px">${isOpen ? '▲' : '▼'}</span>
      </div>
    </div>
    <div class="sub-answers">
      <div style="font-size:11px;font-weight:700;color:#9A86C0;margin-bottom:12px;letter-spacing:.5px;text-transform:uppercase">Candidate Responses</div>
      ${answersHtml}
      ${analysisHtml}
    </div>
  </div>`;
}

function renderReport(a) {
  if (!a) return '';
  const cls    = { 'Strong Yes': 'rec-strong-yes', 'Yes': 'rec-yes', 'Yes with Training': 'rec-yes-training', 'No': 'rec-no' }[a.recommendation] || 'rec-yes';
  const ico    = { 'Strong Yes': '✅', 'Yes': '👍', 'Yes with Training': '📋', 'No': '❌' }[a.recommendation] || '👍';
  const aiV    = a.aiDetection || {};
  const aiColor  = aiV.verdict === 'Human Written' ? '#1A6B45' : aiV.verdict === 'Likely AI Generated' ? '#CC3333' : '#B8780A';
  const aiBg     = aiV.verdict === 'Human Written' ? '#F0FFF5' : aiV.verdict === 'Likely AI Generated' ? '#FFF0F0' : '#FFF8E8';
  const aiBorder = aiV.verdict === 'Human Written' ? '#A8DCC0' : aiV.verdict === 'Likely AI Generated' ? '#FFBBBB' : '#F5D090';
  const aiIcon   = aiV.verdict === 'Human Written' ? '✅' : '⚠️';

  return `<div class="report-wrap">
    <div class="report-title">🤖 AI Psychometric Analysis Report</div>
    <div class="report-grid">
      <div class="report-card full">
        <div class="rc-icon">🧠</div><div class="rc-label">Personality Profile</div>
        <div class="rc-text">${escapeHtml(a.personality || '')}</div>
      </div>
      <div class="report-card">
        <div class="rc-icon">💪</div><div class="rc-label">Strengths</div>
        <ul class="rc-list">${(a.strengths || []).map(s => `<li>${escapeHtml(s)}</li>`).join('')}</ul>
      </div>
      <div class="report-card">
        <div class="rc-icon">🎯</div><div class="rc-label">Development Areas</div>
        <ul class="rc-list">${(a.developmentAreas || []).map(d => `<li>${escapeHtml(d)}</li>`).join('')}</ul>
      </div>
      <div class="report-card">
        <div class="rc-icon">🌱</div><div class="rc-label">Learning &amp; Growth</div>
        <div class="rc-text">${escapeHtml(a.learningAndGrowth || '')}</div>
      </div>
      <div class="report-card">
        <div class="rc-icon">📚</div><div class="rc-label">Training Focus</div>
        <ul class="rc-list">${(a.trainingFocus || []).map(t => `<li>${escapeHtml(t)}</li>`).join('')}</ul>
      </div>
      <div class="report-card full">
        <div class="rc-label">Final Recommendation</div>
        <div class="rec-badge ${cls}">${ico} ${escapeHtml(a.recommendation || '')}</div>
        <div class="rec-note">${escapeHtml(a.recommendationNote || '')}</div>
      </div>
      <div class="report-card full ai-detect-card" style="background:${aiBg};border-color:${aiBorder}">
        <div class="rc-label">🤖 AI Content Detection</div>
        <div style="display:flex;align-items:center;gap:10px;margin-bottom:8px;flex-wrap:wrap">
          <span style="font-size:15px;font-weight:700;color:${aiColor}">${aiIcon} ${escapeHtml(aiV.verdict || '')}</span>
          <span style="font-size:11px;font-weight:700;padding:3px 10px;border-radius:20px;background:#1E0E40;color:#F5A623">${escapeHtml(aiV.confidence || '')} Confidence</span>
        </div>
        <div class="rc-text" style="font-style:italic;color:#5A3494;margin-bottom:8px">${escapeHtml(aiV.note || '')}</div>
        ${(aiV.indicators || []).length ? `<div style="font-size:11px;font-weight:700;color:#9A86C0;letter-spacing:.4px;text-transform:uppercase;margin-bottom:6px">Key Indicators</div><ul class="rc-list">${(aiV.indicators || []).map(i => `<li>${escapeHtml(i)}</li>`).join('')}</ul>` : ''}
      </div>
    </div>
  </div>`;
}

// ── SETTINGS ──────────────────────────────────────────────────────────────────
function renderSettings() {
  const saved  = localStorage.getItem('uh_api_key') || '';
  const masked = saved ? saved.substring(0, 8) + '••••••••••••••••••••' + saved.slice(-4) : '';

  return `<div class="api-key-card">
    <div style="font-size:28px;margin-bottom:10px">⚙️</div>
    <h3>Google Gemini API Key</h3>
    <p>To enable AI candidate analysis, paste your free Google Gemini API key here. It is stored in your browser only and never sent to anyone.</p>
    <label style="font-size:11px;font-weight:700;color:#3D2278;letter-spacing:.3px;text-transform:uppercase;display:block;margin-bottom:6px">Your API Key</label>
    <input class="api-key-input" id="api-key-input" type="password" placeholder="AIzaSy..." value="${escapeHtml(saved)}"/>
    ${saved ? `<div style="font-size:12px;color:#9A86C0;margin-top:5px">Current: ${escapeHtml(masked)}</div>` : ''}
    <br/>
    <button class="api-save-btn" onclick="saveApiKey()">💾 Save API Key</button>
    ${saved ? `<button class="api-save-btn" style="background:#FFF0F0;color:#CC3333;margin-left:10px" onclick="clearApiKey()">🗑 Remove Key</button>` : ''}
    <div class="api-status" id="api-status"></div>
    <div class="how-to-box">
      <strong>How to get your Gemini API key:</strong><br/>
      1. Go to <strong>aistudio.google.com</strong><br/>
      2. Sign in with your Google account<br/>
      3. Click <strong>"Get API Key"</strong><br/>
      4. Copy and paste the key here ✅
    </div>

    <div style="margin-top:28px;border-top:2px solid #DDD6F0;padding-top:24px">
      <div style="font-size:28px;margin-bottom:10px">🔐</div>
      <div style="font-family:Georgia,serif;font-size:18px;color:#1E0E40;margin-bottom:6px">Change Admin Password</div>
      <div style="font-size:13px;color:#7B6896;line-height:1.6;margin-bottom:20px">Update your admin password. Make sure to remember the new one!</div>
      <div style="margin-bottom:12px"><label style="font-size:11px;font-weight:700;color:#3D2278;letter-spacing:.3px;text-transform:uppercase;display:block;margin-bottom:6px">Current Password</label><input class="api-key-input" id="curr-pass" type="password" placeholder="Enter current password"/></div>
      <div style="margin-bottom:12px"><label style="font-size:11px;font-weight:700;color:#3D2278;letter-spacing:.3px;text-transform:uppercase;display:block;margin-bottom:6px">New Password</label><input class="api-key-input" id="new-pass" type="password" placeholder="Enter new password"/></div>
      <div style="margin-bottom:12px"><label style="font-size:11px;font-weight:700;color:#3D2278;letter-spacing:.3px;text-transform:uppercase;display:block;margin-bottom:6px">Confirm New Password</label><input class="api-key-input" id="conf-pass" type="password" placeholder="Confirm new password"/></div>
      <button class="api-save-btn" onclick="changePassword()">🔐 Update Password</button>
      <div class="api-status" id="pass-status"></div>
    </div>
  </div>`;
}

// ── EDIT QUESTIONS ────────────────────────────────────────────────────────────
function renderEditQuestions() {
  const lv    = state.editLevel;
  const lvBtns = Object.entries(LEVELS).map(([k, v]) =>
    `<button class="q-edit-level-btn${state.editLevel === k ? ' active' : ''}" onclick="setEditLevel('${k}')">${v.icon} ${v.label}</button>`
  ).join('');
  const qItems = QS[lv].map((q, i) =>
    `<div class="q-edit-item">
      <div class="q-edit-num">Question ${i + 1}</div>
      <textarea class="q-edit-input" id="eq-${i}" rows="2">${escapeHtml(q)}</textarea>
    </div>`
  ).join('');

  return `<div>
    <div style="font-family:Georgia,serif;font-size:18px;color:#1E0E40;margin-bottom:6px">✏️ Edit Assessment Questions</div>
    <div style="font-size:13px;color:#7B6896;margin-bottom:20px;line-height:1.6">Edit questions for each level. Changes are saved instantly and will apply to all future assessments.</div>
    <div class="q-edit-level-row">${lvBtns}</div>
    <div id="q-edit-list">${qItems}</div>
    <button class="save-qs-btn" onclick="saveQuestions()">💾 Save Questions</button>
    <div class="save-success" id="save-success">✅ Questions saved successfully! They are now live on the assessment.</div>
  </div>`;
}
