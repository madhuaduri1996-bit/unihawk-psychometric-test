function saveResult(result) {
  try {
    let all = [];
    try { all = JSON.parse(localStorage.getItem(SK) || '[]'); } catch (e) {}
    all.push(result);
    localStorage.setItem(SK, JSON.stringify(all));
  } catch (e) {}
}

function loadResults() {
  try { return JSON.parse(localStorage.getItem(SK) || '[]'); } catch (e) { return []; }
}

async function loadResultsFromSheet() {
  try {
    const res = await fetch(SHEET_URL + '?action=read&t=' + Date.now());
    const data = await res.json();
    if (data.status === 'success' && data.data) {
      return data.data.map(r => ({
        id:          r.id,
        completedAt: r.completedAt,
        name:        r.name,
        email:       r.email,
        phone:       r.phone,
        position:    r.position,
        level:       (r.level || '').toLowerCase().trim(),
        answers:     r.answers || []
      }));
    }
    return [];
  } catch (e) {
    return loadResults();
  }
}

async function pushToSheet(result) {
  try {
    await fetch(SHEET_URL, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id:       result.id,
        name:     result.name,
        email:    result.email,
        phone:    result.phone || "",
        position: result.position,
        level:    result.level,
        answers:  result.answers
      })
    });
  } catch (e) { console.log("Sheet sync error:", e); }
}

async function deleteFromSheet(id) {
  try {
    await fetch(SHEET_URL + '?action=delete&id=' + id + '&t=' + Date.now());
  } catch (e) { console.log("Sheet delete error:", e); }
}

async function clearSheetAll() {
  try {
    await fetch(SHEET_URL + '?action=clearAll&t=' + Date.now());
  } catch (e) { console.log("Sheet clear error:", e); }
}

// Password helpers — all comparisons are done against stored hashes
async function getAdminPassHash() {
  return localStorage.getItem('uh_admin_pass_hash') || ADMIN_PASS_HASH;
}

async function setAdminPassHash(newPassword) {
  const hash = await sha256(newPassword);
  localStorage.setItem('uh_admin_pass_hash', hash);
}
