// ── STATE ─────────────────────────────────────────────────────────────────────
let state = {
  view:         'landing',
  level:        null,
  candidate:    null,
  answers:      [],
  currentQ:     0,
  timerSecs:    1800,
  timerInterval: null,
  adminLoggedIn: false,
  results:      [],
  analyses:     {},
  expandedId:   null,
  filter:       'all',
  search:       '',
  adminTab:     'submissions',
  loadingDash:  false,
  editLevel:    'junior',
  dateFrom:     '',
  dateTo:       '',
  lastTestId:   ''
};

// ── RENDER ────────────────────────────────────────────────────────────────────
function render() {
  const app = document.getElementById('app');
  switch (state.view) {
    case 'landing':     app.innerHTML = renderLanding();     break;
    case 'level':       app.innerHTML = renderLevel();       break;
    case 'form':        app.innerHTML = renderForm();        break;
    case 'test':        app.innerHTML = renderTest();        break;
    case 'complete':    app.innerHTML = renderComplete();    break;
    case 'admin-login': app.innerHTML = renderAdminLogin();  break;
    case 'admin-dash':  app.innerHTML = renderDash();        break;
  }
}

// ── TEST FLOW ─────────────────────────────────────────────────────────────────
function selectLevel(k) { state.level = k; render(); }

function startTest() {
  const name     = document.getElementById('f-name').value.trim();
  const email    = document.getElementById('f-email').value.trim();
  const phone    = document.getElementById('f-phone').value.trim();
  const position = document.getElementById('f-position').value.trim();
  if (!name || !email.includes('@') || !position) {
    alert('Please fill in all required fields.');
    return;
  }
  state.candidate   = { name, email, phone, position };
  state.answers     = Array(QS[state.level].length).fill('');
  state.currentQ    = 0;
  state.timerSecs   = 1800;
  state.view        = 'test';
  render();
  startTimer();
}

function updateAns(val) { state.answers[state.currentQ] = val; }

function prevQ() {
  if (state.currentQ > 0) { state.currentQ--; render(); }
}

function nextQ() {
  const inp = document.getElementById('ans-input');
  if (inp) state.answers[state.currentQ] = inp.value;
  if (state.currentQ === QS[state.level].length - 1) { submitTest(); return; }
  state.currentQ++;
  render();
}

function startTimer() {
  if (state.timerInterval) clearInterval(state.timerInterval);
  state.timerInterval = setInterval(() => {
    state.timerSecs--;
    if (state.timerSecs <= 0) { clearInterval(state.timerInterval); submitTest(); return; }
    const timerEl = document.querySelector('.timer');
    if (timerEl) {
      const mm = String(Math.floor(state.timerSecs / 60)).padStart(2, '0');
      const ss = String(state.timerSecs % 60).padStart(2, '0');
      timerEl.textContent = `⏱ ${mm}:${ss}`;
      if (state.timerSecs < 300) timerEl.classList.add('warn');
    }
  }, 1000);
}

async function submitTest() {
  clearInterval(state.timerInterval);
  const testId = generateTestId();
  state.lastTestId = testId;

  const result = {
    id:          testId,
    name:        state.candidate.name,
    email:       state.candidate.email,
    phone:       state.candidate.phone,
    position:    state.candidate.position,
    level:       state.level,
    answers:     [...state.answers],
    completedAt: new Date().toISOString()
  };

  saveResult(result);
  await pushToSheet(result);

  state.view = 'complete';
  render();
}

// ── ADMIN LOGIN ───────────────────────────────────────────────────────────────
async function doLogin() {
  const p    = document.getElementById('admin-pass').value;
  const hash = await sha256(p);
  const storedHash = await getAdminPassHash();

  if (hash === storedHash) {
    state.view        = 'admin-dash';
    state.results     = [];
    state.loadingDash = true;
    render();
    loadResultsFromSheet().then(r => {
      state.results     = r;
      state.loadingDash = false;
      render();
    });
  } else {
    document.getElementById('login-err').innerHTML =
      '<div class="err-msg">Incorrect password. Please try again.</div>';
    document.getElementById('admin-pass').value = '';
  }
}

// ── ADMIN ACTIONS ─────────────────────────────────────────────────────────────
async function changePassword() {
  const curr  = document.getElementById('curr-pass').value;
  const newP  = document.getElementById('new-pass').value;
  const conf  = document.getElementById('conf-pass').value;
  const el    = document.getElementById('pass-status');
  el.style.display = 'block';

  const currHash   = await sha256(curr);
  const storedHash = await getAdminPassHash();

  if (currHash !== storedHash) {
    el.className = 'api-status err'; el.textContent = '⚠️ Current password is incorrect.'; return;
  }
  if (newP.length < 6) {
    el.className = 'api-status err'; el.textContent = '⚠️ New password must be at least 6 characters.'; return;
  }
  if (newP !== conf) {
    el.className = 'api-status err'; el.textContent = '⚠️ New passwords do not match.'; return;
  }
  await setAdminPassHash(newP);
  el.className = 'api-status ok'; el.textContent = '✅ Password updated successfully!';
  document.getElementById('curr-pass').value = '';
  document.getElementById('new-pass').value  = '';
  document.getElementById('conf-pass').value = '';
}

function saveApiKey() {
  const key = document.getElementById('api-key-input').value.trim();
  const el  = document.getElementById('api-status');
  if (!key || (!key.startsWith('sk-ant') && !key.startsWith('AIza'))) {
    el.className = 'api-status err'; el.style.display = 'block';
    el.textContent = '⚠️ Invalid key. Google Gemini keys start with AIza...';
    return;
  }
  localStorage.setItem('uh_api_key', key);
  el.className = 'api-status ok'; el.style.display = 'block';
  el.textContent = '✅ Gemini API key saved! AI analysis is now enabled.';
  setTimeout(() => render(), 1500);
}

function clearApiKey() {
  localStorage.removeItem('uh_api_key');
  render();
}

function saveQuestions() {
  const lv    = state.editLevel;
  const newQs = QS[lv].map((_, i) => {
    const el = document.getElementById('eq-' + i);
    return el ? el.value.trim() || QS[lv][i] : QS[lv][i];
  });
  QS[lv] = newQs;
  try {
    const stored = JSON.parse(localStorage.getItem('uh_custom_qs') || '{}');
    stored[lv] = newQs;
    localStorage.setItem('uh_custom_qs', JSON.stringify(stored));
  } catch (e) {}
  const el = document.getElementById('save-success');
  if (el) { el.style.display = 'block'; setTimeout(() => el.style.display = 'none', 3000); }
}

// ── AI ANALYSIS ───────────────────────────────────────────────────────────────
async function runAnalysis(rid) {
  const r = state.results.find(x => x.id == rid);
  if (!r) return;
  state.analyses[rid] = { loading: true };
  rerenderSubItem(rid);

  const qs    = QS[r.level];
  const pairs = qs.map((q, i) => `Q${i + 1}: ${q}\nAnswer: ${r.answers[i] || '(No answer provided)'}`).join('\n\n');
  const prompt = `You are a senior HR psychometric analyst at UniHawk Education Services UAE. Evaluate this ${LEVELS[r.level].label} candidate.

Candidate: ${r.name} | Position: ${r.position} | Level: ${LEVELS[r.level].label}

Responses:
${pairs}

Return ONLY valid JSON (no markdown, no extra text):
{
  "personality": "2-3 sentences on personality and dominant traits",
  "strengths": ["strength 1","strength 2","strength 3","strength 4"],
  "developmentAreas": ["area 1","area 2","area 3"],
  "learningAndGrowth": "2-3 sentences on learning mindset and growth potential",
  "trainingFocus": ["recommendation 1","recommendation 2","recommendation 3"],
  "recommendation": "Strong Yes",
  "recommendationNote": "2-3 sentences justifying the recommendation",
  "aiDetection": {"verdict": "Human Written", "confidence": "High", "indicators": ["indicator 1","indicator 2"], "note": "1-2 sentence explanation"}
}

recommendation must be exactly one of: "Strong Yes", "Yes", "Yes with Training", "No".
aiDetection.verdict must be exactly one of: "Human Written", "Likely AI Generated", "Possibly AI Assisted".
aiDetection.confidence must be one of: "High", "Medium", "Low".`;

  try {
    const apiKey = localStorage.getItem('uh_api_key') || '';
    if (!apiKey) {
      state.analyses[rid] = { error: 'No API key set. Please add your Google Gemini API key in the Settings tab.' };
      rerenderSubItem(rid);
      return;
    }
    const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${apiKey}`;
    const res = await fetch(geminiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents:         [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.7, maxOutputTokens: 1500 }
      })
    });
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error?.message || 'API error ' + res.status);
    }
    const data   = await res.json();
    const txt    = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const parsed = JSON.parse(txt.replace(/```json|```/g, '').trim());
    state.analyses[rid] = { done: true, data: parsed };
  } catch (e) {
    state.analyses[rid] = { error: e.message || 'Analysis failed. Check your Gemini API key in the Settings tab.' };
  }
  rerenderSubItem(rid);
}

function rerenderSubItem(rid) {
  const r  = state.results.find(x => x.id == rid);
  if (!r) return;
  const el = document.getElementById('sub-' + rid);
  if (el) el.outerHTML = renderSubItem(r);
}

// ── SUBMISSIONS MANAGEMENT ────────────────────────────────────────────────────
function confirmDeleteSingle(id, name) {
  if (confirm('Delete submission from ' + name + '? This cannot be undone.')) {
    deleteSingleLocal(id);
  }
}

async function deleteSingleLocal(id) {
  state.results    = state.results.filter(r => r.id != id);
  state.expandedId = null;
  try { localStorage.setItem(SK, JSON.stringify(state.results)); } catch (e) {}
  delete state.analyses[id];
  render();
  await deleteFromSheet(id);
}

function confirmClearAll() {
  if (state.results.length === 0) { alert('No submissions to clear.'); return; }
  if (confirm('Are you sure you want to DELETE ALL ' + state.results.length + ' submissions? This cannot be undone.')) {
    if (confirm('This is permanent. Are you absolutely sure?')) {
      clearAllLocal();
    }
  }
}

async function clearAllLocal() {
  state.results    = [];
  state.analyses   = {};
  state.expandedId = null;
  try { localStorage.removeItem(SK); } catch (e) {}
  render();
  await clearSheetAll();
}

// ── NAVIGATION ────────────────────────────────────────────────────────────────
function goHome()       { clearInterval(state.timerInterval); state.view = 'landing'; state.adminLoggedIn = false; render(); }
function goLevel()      { state.view = 'level'; render(); }
function goForm()       { if (state.level) { state.view = 'form'; render(); } }
function goAdminLogin() { state.view = 'admin-login'; render(); }

async function refreshDash() {
  state.loadingDash = true;
  render();
  state.results     = await loadResultsFromSheet();
  state.loadingDash = false;
  render();
}

function setFilter(f)   { state.filter = f; render(); }
function setSearch(v)   { state.search = v; render(); }
function setDateFrom(v) { state.dateFrom = v; render(); }
function setDateTo(v)   { state.dateTo = v; render(); }
function clearDates()   { state.dateFrom = ''; state.dateTo = ''; render(); }
function setEditLevel(lv) { state.editLevel = lv; render(); }
function setAdminTab(tab) { state.adminTab = tab; render(); }

function toggleSub(id) {
  state.expandedId = state.expandedId === id ? null : id;
  render();
}

// ── INIT ──────────────────────────────────────────────────────────────────────
(function init() {
  try {
    const cq = localStorage.getItem('uh_custom_qs');
    if (cq) {
      const parsed = JSON.parse(cq);
      if (parsed.junior) QS.junior = parsed.junior;
      if (parsed.mid)    QS.mid    = parsed.mid;
      if (parsed.senior) QS.senior = parsed.senior;
    }
  } catch (e) {}
  render();
})();
