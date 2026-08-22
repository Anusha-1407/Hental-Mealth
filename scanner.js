/* =========================================================
   RENDERING
   ========================================================= */
const FLAG_ICON = matched => matched
  ? `<svg class="flag-icon" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="#E8342A" stroke-width="1.6"/><path d="M12 7v6" stroke="#E8342A" stroke-width="1.8" stroke-linecap="round"/><circle cx="12" cy="16.2" r="1" fill="#E8342A"/></svg>`
  : `<svg class="flag-icon" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="#6BA829" stroke-width="1.6"/><path d="M8 12.5l2.5 2.5L16 9.5" stroke="#6BA829" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

function renderReport(scanResult){
  const body = document.getElementById('report-body');
  const count = scanResult.results.filter(r => r.matched).length;
  document.getElementById('report-count').textContent = `${count}/${scanResult.results.length} FLAGGED`;

  body.innerHTML = scanResult.results.map(r => {
    const evidenceHtml = r.evidence.length
      ? `<div class="evidence">${r.evidence.map(e => '"' + e.replace(/</g,'&lt;') + '"').join('\n')}</div>`
      : '';
    return `
      <div class="flag-item ${r.matched ? 'matched' : 'clear'}" data-id="${r.id}">
        <div class="flag-top" data-toggle>
          <div class="flag-left">
            ${FLAG_ICON(r.matched)}
            <span class="flag-name">${r.name}</span>
            <span class="flag-weight">+${r.weight}</span>
          </div>
          <div style="display:flex; align-items:center; gap:10px;">
            <span class="flag-status ${r.matched ? 'matched' : 'clear'}">${r.matched ? 'Flagged' : 'Clear'}</span>
            <svg class="chev" width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M9 6l6 6-6 6" stroke="#8A7660" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
          </div>
        </div>
        <div class="flag-detail">
          <div>${r.why}</div>
          ${evidenceHtml}
          <div class="law">⚖ ${r.ccpa}</div>
        </div>
      </div>
    `;
  }).join('');

  body.querySelectorAll('[data-toggle]').forEach(el => {
    el.addEventListener('click', () => {
      el.closest('.flag-item').classList.toggle('open');
    });
  });
}

function renderScore(scanResult){
  const num = document.getElementById('gauge-num');
  const bandEl = document.getElementById('gauge-band');
  const sub = document.getElementById('gauge-sub');
  const arc = document.getElementById('gauge-arc');

  num.textContent = scanResult.score;
  num.className = 'gauge-num risk-' + scanResult.band;

  const bandLabels = { low: 'LOW RISK', medium: 'MEDIUM RISK', high: 'HIGH RISK' };
  bandEl.textContent = bandLabels[scanResult.band];
  bandEl.className = 'gauge-band band-' + scanResult.band;

  const flaggedCount = scanResult.results.filter(r => r.matched).length;
  sub.innerHTML = flaggedCount
    ? `${flaggedCount} of ${scanResult.results.length} dark patterns detected<br/>in the scanned content`
    : `No dark patterns detected<br/>in the scanned content`;

  const colors = { low: '#6BA829', medium: '#FFC93C', high: '#E8342A' };
  arc.setAttribute('stroke', colors[scanResult.band]);

  const circumference = 251.2;
  const offset = circumference - (scanResult.score / 100) * circumference;
  // force reflow so the transition always plays, even for repeat scans
  arc.style.transition = 'none';
  arc.style.strokeDashoffset = circumference;
  arc.getBoundingClientRect();
  arc.style.transition = 'stroke-dashoffset 1s cubic-bezier(.2,.8,.2,1), stroke 1s ease';
  requestAnimationFrame(() => { arc.style.strokeDashoffset = offset; });
}

function runScan(){
  const raw = document.getElementById('scan-input').value;
  if (!raw.trim()){
    document.getElementById('scan-input').focus();
    return;
  }
  const result = scanText(raw);
  renderScore(result);
  renderReport(result);
}

document.getElementById('run-scan').addEventListener('click', runScan);
document.getElementById('clear-scan').addEventListener('click', () => {
  document.getElementById('scan-input').value = '';
});
document.querySelectorAll('.demo-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.getElementById('scan-input').value = DEMOS[btn.dataset.demo];
    runScan();
  });
});

/* =========================================================
   DRAGGABLE PANELS
   ========================================================= */
(function makePanelsDraggable(){
  const workspace = document.getElementById('workspace');
  const panels = Array.from(document.querySelectorAll('.panel'));
  let zTop = 10;

  function isSmallScreen(){ return window.innerWidth <= 920; }

  panels.forEach(panel => {
    panel.style.zIndex = zTop++;
    const handle = panel.querySelector('[data-drag-handle]');
    let dragging = false;
    let startX, startY, startLeft, startTop;

    function bringToFront(){
      zTop += 1;
      panel.style.zIndex = zTop;
    }

    function onPointerDown(e){
      if (isSmallScreen()) return; // stacked layout on mobile, no dragging
      dragging = true;
      panel.classList.add('dragging');
      bringToFront();
      const rect = panel.getBoundingClientRect();
      const wsRect = workspace.getBoundingClientRect();
      startLeft = rect.left - wsRect.left;
      startTop = rect.top - wsRect.top;
      startX = e.clientX;
      startY = e.clientY;
      panel.style.left = startLeft + 'px';
      panel.style.top = startTop + 'px';
      document.addEventListener('pointermove', onPointerMove);
      document.addEventListener('pointerup', onPointerUp);
      e.preventDefault();
    }

    function onPointerMove(e){
      if (!dragging) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      let newLeft = startLeft + dx;
      let newTop = startTop + dy;
      newLeft = Math.max(0, newLeft);
      newTop = Math.max(0, newTop);
      panel.style.left = newLeft + 'px';
      panel.style.top = newTop + 'px';
    }

    function onPointerUp(){
      dragging = false;
      panel.classList.remove('dragging');
      document.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('pointerup', onPointerUp);
    }

    handle.addEventListener('pointerdown', onPointerDown);
    panel.addEventListener('pointerdown', bringToFront);
  });
})();

// run once on load with the checkout demo so the dashboard never looks empty
window.addEventListener('DOMContentLoaded', () => {
  document.getElementById('scan-input').value = DEMOS.checkout;
  runScan();
});
