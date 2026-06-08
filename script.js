// ========== DARK MODE TOGGLE ==========
function toggleTheme() {
  document.body.classList.toggle('dark');
  const isDark = document.body.classList.contains('dark');
  const themeBtn = document.getElementById('themeToggle');
  themeBtn.textContent = isDark ? '☀️' : '🌙';
  localStorage.setItem('darkMode', isDark);
}
// Load saved theme
if (localStorage.getItem('darkMode') === 'true') {
  document.body.classList.add('dark');
  document.getElementById('themeToggle').textContent = '☀️';
}

// ========== CALCULATOR FUNCTIONS ==========
let calcExpression = '';

function updateCalcDisplay() {
  const display = document.getElementById('calcDisplay');
  display.textContent = calcExpression || '0';
}

function calcInput(value) {
  if (value === '*' && calcExpression.slice(-1) === '*') return;
  if (value === '/' && calcExpression.slice(-1) === '/') return;
  calcExpression += value;
  updateCalcDisplay();
}

function calcClear() {
  calcExpression = '';
  updateCalcDisplay();
}

function calcBackspace() {
  calcExpression = calcExpression.slice(0, -1);
  updateCalcDisplay();
}

function calculateResult() {
  if (!calcExpression) return;
  try {
    let expr = calcExpression.replace(/×/g, '*').replace(/÷/g, '/');
    let result = eval(expr);
    if (result === undefined || isNaN(result) || !isFinite(result)) {
      throw new Error('Invalid');
    }
    result = parseFloat(result.toFixed(8));
    calcExpression = result.toString();
    updateCalcDisplay();
    document.getElementById('calcNote').innerText = '✅ Hasil: ' + result;
    setTimeout(() => {
      if (document.getElementById('calcNote').innerText.includes('✅')) {
        document.getElementById('calcNote').innerText = '✨ Klik tombol atau keyboard';
      }
    }, 2000);
  } catch (e) {
    document.getElementById('calcDisplay').textContent = 'Error';
    setTimeout(() => {
      if (document.getElementById('calcDisplay').textContent === 'Error') {
        calcClear();
      }
    }, 1000);
  }
}

// Keyboard support for calculator
document.addEventListener('keydown', (e) => {
  const activePanel = document.querySelector('.tool-panel.active');
  if (!activePanel || activePanel.id !== 'panel-calculator') return;
  const key = e.key;
  if (/[0-9]/.test(key)) calcInput(key);
  else if (key === '+') calcInput('+');
  else if (key === '-') calcInput('-');
  else if (key === '*') calcInput('*');
  else if (key === '/') calcInput('/');
  else if (key === '.') calcInput('.');
  else if (key === '(') calcInput('(');
  else if (key === ')') calcInput(')');
  else if (key === 'Enter') calculateResult();
  else if (key === 'Backspace') calcBackspace();
  else if (key === 'Escape') calcClear();
});

// ========== TOOL HISTORY ==========
const toolHistory = [];
const toolIcons = {
  split: '💸', calculator: '🧮', qr: '📱', resizer: '✂️', uptime: '📡', password: '🔐',
  palette: '🎨', diskon: '🧮', pomodoro: '⏱️', clipboard: '📋', urlcodec: '🔗',
  converter: '📏', ipcheck: '🌐', markdown: '📝', textcase: '🔤', countdown: '⏲️',
  randomgen: '🎲', jsonfmt: '📦'
};

function addToHistory(tab) {
  const existingIndex = toolHistory.findIndex(h => h.tab === tab);
  if (existingIndex > -1) toolHistory.splice(existingIndex, 1);
  toolHistory.unshift({ tab: tab, time: new Date() });
  if (toolHistory.length > 10) toolHistory.pop();
  renderHistorySidebar();
}

function renderHistorySidebar() {
  const container = document.getElementById('historySidebar');
  if (toolHistory.length === 0) {
    container.innerHTML = '<div style="font-size:10px;color:var(--text-muted);text-align:center;padding:6px;">Belum ada</div>';
    return;
  }
  container.innerHTML = toolHistory.map(h => {
    const timeStr = h.time.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    return `<div class="history-item-sidebar" onclick="selectTool('${h.tab}')"><span class="icon">${toolIcons[h.tab] || '🔧'}</span><span>${titles[h.tab] || h.tab}</span><span class="time">${timeStr}</span></div>`;
  }).join('');
}

function clearToolHistory() { 
  toolHistory.length = 0;
  renderHistorySidebar();
  showToast('🗑️ History dihapus'); 
}

// ========== SIDEBAR TOGGLE ==========
function toggleSidebar() {
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebarOverlay');
  const hamburger = document.getElementById('hamburgerBtn');
  const mainCard = document.getElementById('mainCard');
  const isOpen = sidebar.classList.contains('open');
  if (isOpen) {
    sidebar.classList.remove('open');
    overlay.classList.remove('show');
    hamburger.classList.remove('open');
    mainCard.classList.remove('shifted');
  } else {
    sidebar.classList.add('open');
    overlay.classList.add('show');
    hamburger.classList.add('open');
    if (window.innerWidth > 680) mainCard.classList.add('shifted');
  }
}

// ========== SELECT TOOL ==========
const sidebarBtns = document.querySelectorAll('.sidebar-btn');
const panels = document.querySelectorAll('.tool-panel');
const mainTitle = document.getElementById('mainTitle');
const titles = {
  split: 'Split Bill Calculator', calculator: 'Kalkulator', qr: 'QR Code Generator', resizer: 'Image Resizer',
  uptime: 'Uptime Monitor', password: 'Password Strength', palette: 'Color Palette',
  diskon: 'Kalkulator Diskon', pomodoro: 'Pomodoro Timer', clipboard: 'Clipboard Manager',
  urlcodec: 'URL Encoder / Decoder', converter: 'Unit Converter', ipcheck: 'Cek IP & Link',
  markdown: 'Markdown Previewer', textcase: 'Text Case Converter', countdown: 'Countdown Timer',
  randomgen: 'Random Generator', jsonfmt: 'JSON Formatter'
};

function selectTool(tab) {
  sidebarBtns.forEach(b => b.classList.remove('active'));
  const activeBtn = document.querySelector(`.sidebar-btn[data-tab="${tab}"]`);
  if (activeBtn) activeBtn.classList.add('active');
  panels.forEach(p => p.classList.remove('active'));
  const panel = document.getElementById('panel-' + tab);
  if (panel) panel.classList.add('active');
  mainTitle.textContent = titles[tab] || '';
  addToHistory(tab);
  if (window.innerWidth <= 680) toggleSidebar();
}

// ========== TOAST ==========
function showToast(msg) {
  const existing = document.querySelector('.toast-msg');
  if (existing) existing.remove();
  const toast = document.createElement('div');
  toast.className = 'toast-msg';
  toast.textContent = msg;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 2200);
}

// ========== 1. SPLIT BILL ==========
function calculateSplit() {
  const total = parseFloat(document.getElementById('billTotal').value) || 0;
  const people = parseInt(document.getElementById('peopleCount').value) || 1;
  const tip = parseFloat(document.getElementById('tipPercent').value) || 0;
  const totalWithTip = total + (total * tip / 100);
  const perPerson = totalWithTip / people;
  const resultEl = document.getElementById('splitResult');
  resultEl.innerText = 'Rp ' + perPerson.toLocaleString('id-ID', { maximumFractionDigits: 0 }) + ' /orang';
  resultEl.classList.add('active-result');
  addToHistory('split');
}

// ========== 2. QR CODE ==========
let qrInstance = null;

function generateQR() {
  const text = document.getElementById('qrText').value.trim();
  const container = document.getElementById('qrcode-container');
  const emptyText = document.getElementById('qr-empty-text');
  if (!text) { alert('Masukkan teks atau URL terlebih dahulu.'); return; }
  container.innerHTML = '';
  emptyText.style.display = 'none';
  qrInstance = new QRCode(container, {
    text: text, width: 180, height: 180,
    colorDark: "#1c1c1e", colorLight: "#ffffff", correctLevel: QRCode.CorrectLevel.H
  });
  document.getElementById('qrDownloadBtn').classList.remove('hidden');
  addToHistory('qr');
}

function downloadQR() {
  const canvas = document.querySelector('#qrcode-container canvas');
  if (!canvas) return;
  const link = document.createElement('a');
  link.download = 'qrcode.png';
  link.href = canvas.toDataURL('image/png');
  link.click();
}

// ========== 3. IMAGE RESIZER ==========
function resizeImage() {
  const fileInput = document.getElementById('resizerFile');
  const width = parseInt(document.getElementById('resizeWidth').value) || null;
  const height = parseInt(document.getElementById('resizeHeight').value) || null;
  const quality = parseFloat(document.getElementById('resizeQuality').value);
  const preview = document.getElementById('resizerPreview');
  const placeholder = document.getElementById('resizerPlaceholder');
  if (!fileInput.files.length) { alert('Pilih gambar terlebih dahulu.'); return; }
  const reader = new FileReader();
  reader.onload = function(e) {
    const img = new Image();
    img.onload = function() {
      const canvas = document.createElement('canvas');
      canvas.width = width || img.width;
      canvas.height = height || img.height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      preview.src = canvas.toDataURL('image/jpeg', quality);
      preview.classList.remove('hidden');
      placeholder.innerText = '✅ Gambar berhasil diresize & didownload.';
      placeholder.classList.add('active-result');
      const link = document.createElement('a');
      link.download = 'resized.jpg';
      link.href = canvas.toDataURL('image/jpeg', quality);
      link.click();
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(fileInput.files[0]);
  addToHistory('resizer');
}
document.getElementById('resizeQuality').addEventListener('input', function() {
  document.getElementById('qualityLabel').innerText = this.value;
});

// ========== 4. UPTIME MONITOR ==========
async function checkUptime() {
  const url = document.getElementById('uptimeUrl').value.trim();
  const resultDiv = document.getElementById('uptimeResult');
  if (!url) { alert('Masukkan URL terlebih dahulu.'); return; }
  resultDiv.innerHTML = '<span class="status-dot"></span> Mengecek...';
  resultDiv.classList.add('active-result');
  const start = performance.now();
  try {
    const proxyUrl = 'https://api.allorigins.win/get?url=' + encodeURIComponent(url);
    const resp = await fetch(proxyUrl);
    const elapsed = (performance.now() - start).toFixed(0);
    if (resp.ok) {
      resultDiv.innerHTML = `<span class="status-dot up"></span> ✅ UP (${resp.status}) • ${elapsed} ms`;
    } else {
      resultDiv.innerHTML = `<span class="status-dot down"></span> ⚠️ Status ${resp.status} • ${elapsed} ms`;
    }
  } catch (e) {
    resultDiv.innerHTML = `<span class="status-dot down"></span> ❌ DOWN / ${e.message}`;
  }
  addToHistory('uptime');
}

// ========== 5. PASSWORD STRENGTH ==========
function checkPasswordStrength() {
  const password = document.getElementById('passwordInput').value;
  const bar = document.getElementById('strengthBar');
  const text = document.getElementById('strengthText');
  const result = document.getElementById('passwordResult');
  if (!password) {
    bar.style.width = '0%';
    bar.style.background = '#ccc';
    text.innerText = '—';
    result.innerText = '—';
    result.classList.remove('active-result');
    return;
  }
  let score = 0;
  const checks = {
    length: password.length >= 8, uppercase: /[A-Z]/.test(password),
    lowercase: /[a-z]/.test(password), number: /\d/.test(password),
    special: /[^A-Za-z0-9]/.test(password), long: password.length >= 14
  };
  if (checks.length) score++;
  if (checks.uppercase) score++;
  if (checks.lowercase) score++;
  if (checks.number) score++;
  if (checks.special) score++;
  if (checks.long) score++;
  let strength = '', color = '', emoji = '';
  const suggestions = [];
  if (score <= 2) { strength = 'Lemah';
    color = '#ff3b30';
    emoji = '🔴'; if (!checks.length) suggestions.push('minimal 8 karakter'); if (!checks.uppercase)
    suggestions.push('huruf besar'); if (!checks.number) suggestions.push('angka'); if (!checks.special)
    suggestions.push('simbol'); } else if (score <= 3) { strength = 'Sedang';
    color = '#ff9500';
    emoji = '🟠'; if (!checks.special) suggestions.push('tambahkan simbol'); if (!checks.long)
    suggestions.push('perpanjang minimal 14 karakter'); } else if (score <= 4) { strength = 'Kuat';
    color = '#ffcc00';
    emoji = '🟡'; if (!checks.long) suggestions.push('perpanjang jadi 14+ karakter'); } else if (score <=
    5) { strength = 'Sangat Kuat';
    color = '#34c759';
    emoji = '🟢'; } else { strength = 'Luar Biasa';
    color = '#0071e3';
    emoji = '🔵'; }
  bar.style.width = Math.min(score * 16.6, 100) + '%';
  bar.style.background = color;
  text.innerHTML = `<span style="color:${color}">${emoji} ${strength}</span> • Skor: ${score}/6`;
  result.innerHTML = suggestions.length ? `💡 Saran: ${suggestions.join(', ')}` : '✅ Password sudah sangat aman!';
  result.classList.add('active-result');
}

// ========== 6. COLOR PALETTE ==========
function previewPaletteImage() {
  const file = document.getElementById('paletteFile').files[0];
  const preview = document.getElementById('palettePreview');
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(e) { preview.src = e.target.result;
    preview.classList.remove('hidden'); };
  reader.readAsDataURL(file);
}

function extractPalette() {
  const fileInput = document.getElementById('paletteFile');
  const resultDiv = document.getElementById('paletteResult');
  const container = document.getElementById('paletteContainer');
  if (!fileInput.files.length) { alert('Pilih gambar terlebih dahulu.'); return; }
  const img = new Image();
  const reader = new FileReader();
  reader.onload = function(e) { img.src = e.target.result; };
  reader.readAsDataURL(fileInput.files[0]);
  img.onload = function() {
    try {
      const colorThief = new ColorThief();
      const palette = colorThief.getPalette(img, 6);
      container.innerHTML = '';
      resultDiv.innerText = `✅ ${palette.length} warna dominan. Klik untuk copy hex.`;
      resultDiv.classList.add('active-result');
      palette.forEach(color => {
        const hex = '#' + color.map(c => c.toString(16).padStart(2, '0')).join('');
        const swatch = document.createElement('div');
        swatch.className = 'color-swatch';
        swatch.style.background = hex;
        swatch.innerHTML = `<span>${hex}</span>`;
        swatch.addEventListener('click', () => {
          navigator.clipboard.writeText(hex).then(() => showToast('✅ ' + hex + ' disalin!'));
        });
        container.appendChild(swatch);
      });
    } catch (err) { resultDiv.innerText = '❌ Gagal mengekstrak warna.';
      resultDiv.classList.add('active-result'); }
  };
  img.onerror = function() { resultDiv.innerText = '❌ Gagal memuat gambar.';
    resultDiv.classList.add('active-result'); };
  addToHistory('palette');
}

// ========== 7. KALKULATOR DISKON ==========
const diskonHistory = [];

function hitungDiskon() {
  const harga = parseFloat(document.getElementById('diskonHarga').value) || 0;
  const diskon = parseFloat(document.getElementById('diskonPersen').value) || 0;
  const pajak = parseFloat(document.getElementById('diskonPajak').value) || 0;
  const resultDiv = document.getElementById('diskonResult');
  const hargaDiskon = harga - (harga * diskon / 100);
  const hargaFinal = hargaDiskon + (hargaDiskon * pajak / 100);
  const hemat = harga - hargaFinal;
  resultDiv.innerHTML = `💰 Harga setelah diskon: <b>Rp ${hargaDiskon.toLocaleString('id-ID', {maximumFractionDigits:0})}</b><br>🧾 Harga final (+pajak): <b>Rp ${hargaFinal.toLocaleString('id-ID', {maximumFractionDigits:0})}</b><br>🎉 Anda hemat: <b>Rp ${hemat.toLocaleString('id-ID', {maximumFractionDigits:0})}</b>`;
  resultDiv.classList.add('active-result');
  const entry = { waktu: new Date().toLocaleTimeString('id-ID'), harga, diskon, pajak, final: hargaFinal };
  diskonHistory.unshift(entry);
  if (diskonHistory.length > 8) diskonHistory.pop();
  renderDiskonHistory();
  addToHistory('diskon');
}

function renderDiskonHistory() {
  const container = document.getElementById('diskonHistory');
  container.innerHTML = diskonHistory.map(h => `<div class="history-item"><span>${h.waktu}</span><span>Rp${h.harga.toLocaleString('id-ID')} → <b>Rp${h.final.toLocaleString('id-ID')}</b></span></div>`).join('');
}

function clearDiskonHistory() { 
  diskonHistory.length = 0;
  document.getElementById('diskonHistory').innerHTML = '';
  showToast('🗑️ History dihapus'); 
}

// ========== 8. POMODORO TIMER ==========
let pomodoroInterval = null,
  pomodoroSeconds = 25 * 60,
  pomodoroMode = 'focus',
  pomodoroRunning = false,
  pomodoroTotalSeconds = 25 * 60;
const pomodoroDurations = { focus: 25 * 60, break: 5 * 60, long: 15 * 60 };
const pomodoroLabels = { focus: '🎯 Fokus', break: '☕ Istirahat', long: '🌴 Istirahat Panjang' };

function updatePomodoroDisplay() {
  const min = Math.floor(pomodoroSeconds / 60),
    sec = pomodoroSeconds % 60;
  document.getElementById('pomodoroDisplay').textContent = String(min).padStart(2, '0') + ':' + String(sec).padStart(2, '0');
  document.getElementById('pomodoroLabel').textContent = pomodoroLabels[pomodoroMode];
  document.getElementById('pomodoroStatus').textContent = pomodoroRunning ? '⏳ Berjalan...' : pomodoroSeconds === pomodoroTotalSeconds ? 'Siap' : '⏸️ Dijeda';
}

function playBeep() {
  try {
    const ctx = new(window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator(),
      gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.value = 880;
    gain.gain.value = 0.35;
    osc.start();
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
    osc.stop(ctx.currentTime + 0.4);
  } catch (e) {}
}

function startPomodoro() {
  if (pomodoroRunning) return;
  if (pomodoroSeconds <= 0) resetPomodoro();
  pomodoroRunning = true;
  pomodoroTotalSeconds = pomodoroSeconds;
  updatePomodoroDisplay();
  addToHistory('pomodoro');
  clearInterval(pomodoroInterval);
  pomodoroInterval = setInterval(() => {
    pomodoroSeconds--;
    updatePomodoroDisplay();
    if (pomodoroSeconds <= 0) {
      clearInterval(pomodoroInterval);
      pomodoroRunning = false;
      document.getElementById('pomodoroStatus').textContent = '⏰ Selesai!';
      playBeep();
      showToast('⏰ ' + pomodoroLabels[pomodoroMode] + ' selesai!');
    }
  }, 1000);
}

function pausePomodoro() { 
  clearInterval(pomodoroInterval);
  pomodoroRunning = false;
  updatePomodoroDisplay(); 
}

function resetPomodoro() { 
  clearInterval(pomodoroInterval);
  pomodoroRunning = false;
  pomodoroSeconds = pomodoroDurations[pomodoroMode];
  pomodoroTotalSeconds = pomodoroSeconds;
  updatePomodoroDisplay(); 
}

function setPomodoroMode(mode) { 
  clearInterval(pomodoroInterval);
  pomodoroRunning = false;
  pomodoroMode = mode;
  pomodoroSeconds = pomodoroDurations[mode];
  pomodoroTotalSeconds = pomodoroSeconds;
  updatePomodoroDisplay(); 
}
updatePomodoroDisplay();

// ========== 9. CLIPBOARD MANAGER ==========
function getClipboardItems() {
  try { return JSON.parse(localStorage.getItem('toolkit_clipboard') || '[]'); } catch (e) { return []; }
}

function saveClipboardItems(items) { 
  localStorage.setItem('toolkit_clipboard', JSON.stringify(items)); 
}

function renderClipboard() {
  const container = document.getElementById('clipboardList');
  const items = getClipboardItems();
  if (items.length === 0) { 
    container.innerHTML = '<div style="font-size:12px;color:var(--text-muted);text-align:center;padding:8px;">Kosong</div>'; 
    return; 
  }
  container.innerHTML = items.map((item, i) => `
    <div class="clipboard-item">
      <span>${item}</span>
      <div style="display:flex;gap:4px;">
        <button class="secondary" onclick="copyClipboardItem(${i})">📋</button>
        <button class="danger" onclick="deleteClipboardItem(${i})" style="font-size:10px;padding:5px 8px;">✕</button>
      </div>
    </div>
  `).join('');
}

function saveToClipboard() {
  const input = document.getElementById('clipboardInput').value.trim();
  if (!input) { alert('Masukkan teks terlebih dahulu.'); return; }
  const items = getClipboardItems();
  items.unshift(input);
  if (items.length > 20) items.pop();
  saveClipboardItems(items);
  document.getElementById('clipboardInput').value = '';
  renderClipboard();
  showToast('✅ Tersimpan!');
  addToHistory('clipboard');
}

function copyClipboardItem(index) {
  const items = getClipboardItems();
  if (items[index]) {
    navigator.clipboard.writeText(items[index]).then(() => showToast('✅ Disalin!'));
  }
}

function deleteClipboardItem(index) {
  const items = getClipboardItems();
  items.splice(index, 1);
  saveClipboardItems(items);
  renderClipboard();
  showToast('🗑️ Dihapus');
}

function clearClipboard() {
  localStorage.removeItem('toolkit_clipboard');
  renderClipboard();
  showToast('🗑️ Semua dihapus');
}
renderClipboard();

// ========== 10. URL ENCODER / DECODER ==========
function encodeURL() {
  const input = document.getElementById('urlInput').value;
  const resultDiv = document.getElementById('urlResult');
  try {
    const encoded = encodeURIComponent(input);
    resultDiv.innerText = encoded;
    resultDiv.classList.add('active-result');
  } catch (e) { 
    resultDiv.innerText = '❌ Gagal encode';
    resultDiv.classList.add('active-result'); 
  }
  addToHistory('urlcodec');
}

function decodeURL() {
  const input = document.getElementById('urlInput').value;
  const resultDiv = document.getElementById('urlResult');
  try {
    const decoded = decodeURIComponent(input);
    resultDiv.innerText = decoded;
    resultDiv.classList.add('active-result');
  } catch (e) { 
    resultDiv.innerText = '❌ Gagal decode (pastikan format valid)';
    resultDiv.classList.add('active-result'); 
  }
  addToHistory('urlcodec');
}

function copyURLResult() {
  const result = document.getElementById('urlResult').innerText;
  if (result && result !== '—' && !result.startsWith('❌')) {
    navigator.clipboard.writeText(result).then(() => showToast('✅ Hasil disalin!'));
  }
}

// ========== 11. UNIT CONVERTER ==========
const unitData = {
  length: {
    units: ['meter', 'kilometer', 'centimeter', 'millimeter', 'inch', 'foot', 'yard', 'mile'],
    labels: ['Meter (m)', 'Kilometer (km)', 'Centimeter (cm)', 'Millimeter (mm)', 'Inch (in)', 'Foot (ft)',
      'Yard (yd)', 'Mile (mi)'
    ],
    toBase: [1, 1000, 0.01, 0.001, 0.0254, 0.3048, 0.9144, 1609.344]
  },
  weight: {
    units: ['kilogram', 'gram', 'milligram', 'pound', 'ounce', 'ton'],
    labels: ['Kilogram (kg)', 'Gram (g)', 'Milligram (mg)', 'Pound (lb)', 'Ounce (oz)', 'Ton (t)'],
    toBase: [1, 0.001, 0.000001, 0.453592, 0.0283495, 1000]
  },
  temperature: {
    units: ['celsius', 'fahrenheit', 'kelvin'],
    labels: ['Celsius (°C)', 'Fahrenheit (°F)', 'Kelvin (K)'],
    toBase: [] // Special handling
  }
};

function updateConverterUnits() {
  const category = document.getElementById('convertCategory').value;
  const data = unitData[category];
  const fromSelect = document.getElementById('convertFromUnit');
  const toSelect = document.getElementById('convertToUnit');
  fromSelect.innerHTML = data.labels.map((l, i) => `<option value="${data.units[i]}">${l}</option>`).join('');
  toSelect.innerHTML = data.labels.map((l, i) => `<option value="${data.units[i]}">${l}</option>`).join('');
  toSelect.value = data.units[1] || data.units[0];
  convertUnit();
}

function convertUnit() {
  const category = document.getElementById('convertCategory').value;
  const fromUnit = document.getElementById('convertFromUnit').value;
  const toUnit = document.getElementById('convertToUnit').value;
  const fromValue = parseFloat(document.getElementById('convertFromValue').value) || 0;
  const resultDiv = document.getElementById('convertResult');
  const toInput = document.getElementById('convertToValue');
  const data = unitData[category];
  let result;

  if (category === 'temperature') {
    let celsius;
    if (fromUnit === 'celsius') celsius = fromValue;
    else if (fromUnit === 'fahrenheit') celsius = (fromValue - 32) * 5 / 9;
    else celsius = fromValue - 273.15;

    if (toUnit === 'celsius') result = celsius;
    else if (toUnit === 'fahrenheit') result = celsius * 9 / 5 + 32;
    else result = celsius + 273.15;
  } else {
    const fromIndex = data.units.indexOf(fromUnit);
    const toIndex = data.units.indexOf(toUnit);
    const baseValue = fromValue * data.toBase[fromIndex];
    result = baseValue / data.toBase[toIndex];
  }

  toInput.value = parseFloat(result.toFixed(6));
  resultDiv.innerText = `${fromValue} ${fromUnit} = ${result.toFixed(4)} ${toUnit}`;
  resultDiv.classList.add('active-result');
  addToHistory('converter');
}

function swapUnits() {
  const fromSelect = document.getElementById('convertFromUnit');
  const toSelect = document.getElementById('convertToUnit');
  const fromInput = document.getElementById('convertFromValue');
  const toInput = document.getElementById('convertToValue');
  const tempUnit = fromSelect.value;
  fromSelect.value = toSelect.value;
  toSelect.value = tempUnit;
  fromInput.value = toInput.value;
  convertUnit();
}
updateConverterUnits();

// ========== 12. CEK IP & LINK ==========
async function checkIP() {
  const r = document.getElementById('ipResult');
  r.innerText = '⏳ Mengecek...';
  r.classList.add('active-result');
  try {
    const resp = await fetch('https://api.ipify.org?format=json');
    const { ip } = await resp.json();
    r.innerText = `🌐 IP Publik: ${ip}`;
    try {
      const geoResp = await fetch(`https://ipapi.co/${ip}/json/`);
      const geo = await geoResp.json();
      if (!geo.error) {
        r.innerHTML = `🌐 <b>IP:</b> ${ip}<br>📍 <b>Lokasi:</b> ${geo.city}, ${geo.region}, ${geo.country_name}<br>📡 <b>ISP:</b> ${geo.org || 'N/A'}`;
      }
    } catch (e) {}
    r.classList.add('active-result');
  } catch (e) {
    r.innerText = '❌ Gagal cek IP';
    r.classList.add('active-result');
  }
  addToHistory('ipcheck');
}

function analyzeLink() {
  const u = document.getElementById('linkAnalyzeInput').value.trim();
  const r = document.getElementById('linkAnalyzeResult');
  if (!u) { alert('Masukkan URL'); return; }
  try {
    const url = new URL(u);
    r.innerHTML = `🔗 <b>Protokol:</b> ${url.protocol}<br>🌐 <b>Host:</b> ${url.hostname}<br>📁 <b>Path:</b> ${url.pathname || '/'}<br>🔍 <b>Params:</b> ${url.search || '(tidak ada)'}`;
    r.classList.add('active-result');
  } catch (e) {
    r.innerText = '❌ URL tidak valid';
    r.classList.add('active-result');
  }
  addToHistory('ipcheck');
}

// ========== 13. MARKDOWN PREVIEWER ==========
function previewMarkdown() {
  const input = document.getElementById('markdownInput').value;
  const preview = document.getElementById('markdownPreview');
  let html = input
    .replace(/### (.+)/g, '<h3>$1</h3>')
    .replace(/## (.+)/g, '<h2>$1</h2>')
    .replace(/# (.+)/g, '<h1>$1</h1>')
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
    .replace(/\*(.+?)\*/g, '<i>$1</i>')
    .replace(/`(.+?)`/g, '<code>$1</code>')
    .replace(/- (.+)/g, '<li>$1</li>')
    .replace(/\n\n/g, '<br><br>');
  preview.innerHTML = html || '—';
}

// ========== 14. TEXT CASE CONVERTER ==========
function convertCase(type) {
  const input = document.getElementById('textcaseInput').value;
  const result = document.getElementById('textcaseResult');
  if (!input) { alert('Masukkan teks'); return; }
  let res;
  switch (type) {
    case 'upper': res = input.toUpperCase(); break;
    case 'lower': res = input.toLowerCase(); break;
    case 'title': res = input.replace(/\w\S*/g, t => t.charAt(0).toUpperCase() + t.substr(1).toLowerCase()); break;
    case 'sentence': res = input.charAt(0).toUpperCase() + input.slice(1).toLowerCase(); break;
    case 'toggle': res = input.split('').map(c => c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase()).join(''); break;
    case 'snake': res = input.toLowerCase().replace(/\s+/g, '_').replace(/[^\w_]/g, ''); break;
    default: res = input;
  }
  result.innerText = res;
  result.classList.add('active-result');
  addToHistory('textcase');
}

function copyTextCaseResult() {
  const r = document.getElementById('textcaseResult').innerText;
  if (r && r !== '—') { navigator.clipboard.writeText(r).then(() => showToast('✅ Disalin!')); }
}

// ========== 15. COUNTDOWN TIMER ==========
let countdownInterval = null,
  countdownTotal = 300,
  countdownRemaining = 300,
  countdownRunning = false;

function updateCountdownDisplay() {
  const m = Math.floor(countdownRemaining / 60),
    s = countdownRemaining % 60;
  document.getElementById('countdownDisplay').textContent = String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  document.getElementById('countdownStatus').textContent = countdownRunning ? '⏳ Berjalan...' : countdownRemaining === countdownTotal ? 'Siap' : '⏸️ Dijeda';
}

function startCountdown() {
  if (countdownRunning) return;
  const h = parseInt(document.getElementById('cdHours').value) || 0,
    m = parseInt(document.getElementById('cdMinutes').value) || 0,
    s = parseInt(document.getElementById('cdSeconds').value) || 0;
  const total = h * 3600 + m * 60 + s;
  if (total <= 0) { alert('Set waktu > 0'); return; }
  if (countdownRemaining === countdownTotal || countdownRemaining <= 0) { 
    countdownTotal = total;
    countdownRemaining = total; 
  }
  countdownRunning = true;
  updateCountdownDisplay();
  addToHistory('countdown');
  clearInterval(countdownInterval);
  countdownInterval = setInterval(() => {
    countdownRemaining--;
    updateCountdownDisplay();
    if (countdownRemaining <= 0) {
      clearInterval(countdownInterval);
      countdownRunning = false;
      document.getElementById('countdownStatus').textContent = '⏰ Selesai!';
      playBeep();
      showToast('⏰ Countdown selesai!');
    }
  }, 1000);
}

function pauseCountdown() { 
  clearInterval(countdownInterval);
  countdownRunning = false;
  updateCountdownDisplay(); 
}

function resetCountdown() {
  clearInterval(countdownInterval);
  countdownRunning = false;
  const h = parseInt(document.getElementById('cdHours').value) || 0,
    m = parseInt(document.getElementById('cdMinutes').value) || 0,
    s = parseInt(document.getElementById('cdSeconds').value) || 0;
  countdownTotal = h * 3600 + m * 60 + s;
  countdownRemaining = countdownTotal;
  updateCountdownDisplay();
}
updateCountdownDisplay();

// ========== 16. RANDOM GENERATOR ==========
function updateRandomUI() {
  const t = document.getElementById('randomType').value;
  document.getElementById('randomNumberUI').classList.toggle('hidden', t !== 'number');
  document.getElementById('randomPasswordUI').classList.toggle('hidden', t !== 'password');
  document.getElementById('randomPickUI').classList.toggle('hidden', t !== 'pick');
}

function generateRandom() {
  const t = document.getElementById('randomType').value,
    r = document.getElementById('randomResult');
  let res;
  if (t === 'number') {
    const min = parseInt(document.getElementById('randMin').value) || 0,
      max = parseInt(document.getElementById('randMax').value) || 100;
    res = Math.floor(Math.random() * (max - min + 1)) + min;
  } else if (t === 'password') {
    const len = parseInt(document.getElementById('randPassLen').value) || 12,
      chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()';
    res = Array.from({ length: len }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  } else {
    const list = document.getElementById('randPickList').value.split(',').map(s => s.trim()).filter(s => s);
    if (list.length === 0) { r.innerText = '❌ Masukkan daftar'; return; }
    res = list[Math.floor(Math.random() * list.length)];
  }
  r.innerText = res;
  r.classList.add('active-result');
  addToHistory('randomgen');
}

// ========== 17. JSON FORMATTER ==========
function formatJSON() {
  const input = document.getElementById('jsonInput').value.trim();
  const result = document.getElementById('jsonResult');
  if (!input) { alert('Masukkan JSON'); return; }
  try {
    const parsed = JSON.parse(input);
    result.innerText = JSON.stringify(parsed, null, 2);
    result.classList.add('active-result');
  } catch (e) {
    result.innerText = '❌ JSON tidak valid: ' + e.message;
    result.classList.add('active-result');
  }
  addToHistory('jsonfmt');
}

function minifyJSON() {
  const input = document.getElementById('jsonInput').value.trim();
  const result = document.getElementById('jsonResult');
  if (!input) { alert('Masukkan JSON'); return; }
  try {
    const parsed = JSON.parse(input);
    result.innerText = JSON.stringify(parsed);
    result.classList.add('active-result');
  } catch (e) {
    result.innerText = '❌ JSON tidak valid: ' + e.message;
    result.classList.add('active-result');
  }
  addToHistory('jsonfmt');
}

function copyJSONResult() {
  const r = document.getElementById('jsonResult').innerText;
  if (r && r !== '—' && !r.startsWith('❌')) {
    navigator.clipboard.writeText(r).then(() => showToast('✅ Disalin!'));
  }
}

// Load default values from data.json (optional)
async function loadDefaultValues() {
  try {
    const response = await fetch('data.json');
    const config = await response.json();
    if (config.defaultValues) {
      const dv = config.defaultValues;
      if (dv.splitBill) {
        document.getElementById('billTotal').value = dv.splitBill.total;
        document.getElementById('peopleCount').value = dv.splitBill.people;
        document.getElementById('tipPercent').value = dv.splitBill.tipPercent;
      }
      if (dv.uptimeUrl) document.getElementById('uptimeUrl').value = dv.uptimeUrl;
      if (dv.diskon) {
        document.getElementById('diskonHarga').value = dv.diskon.harga;
        document.getElementById('diskonPersen').value = dv.diskon.persen;
        document.getElementById('diskonPajak').value = dv.diskon.pajak;
      }
      if (dv.countdown) {
        document.getElementById('cdHours').value = dv.countdown.hours;
        document.getElementById('cdMinutes').value = dv.countdown.minutes;
        document.getElementById('cdSeconds').value = dv.countdown.seconds;
        resetCountdown();
      }
      if (dv.random) {
        document.getElementById('randMin').value = dv.random.min;
        document.getElementById('randMax').value = dv.random.max;
        document.getElementById('randPassLen').value = dv.random.passwordLength;
      }
      if (dv.quality) {
        document.getElementById('resizeQuality').value = dv.quality;
        document.getElementById('qualityLabel').innerText = dv.quality;
      }
    }
  } catch (e) {
    console.log('Config file not loaded, using defaults');
  }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  loadDefaultValues();
});