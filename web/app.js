const navButtons = document.querySelectorAll('.nav-link[data-page]');
const pages = document.querySelectorAll('.page');
const sectionNames = {
  dashboard: 'Ringkasan',
  scan: 'Pemindaian',
  protection: 'Proteksi',
  activity: 'Aktivitas',
  settings: 'Pengaturan',
};

function showPage(name) {
  const page = document.getElementById(`page-${name}`);
  if (!page) return;

  pages.forEach((item) => item.classList.toggle('active', item === page));
  navButtons.forEach((button) => {
    const active = button.dataset.page === name;
    button.classList.toggle('active', active);
    if (active) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  });
  document.getElementById('currentSection').textContent = sectionNames[name];
  document.getElementById('sidebar').classList.remove('open');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

document.querySelectorAll('[data-page-link]').forEach((link) => {
  link.addEventListener('click', (event) => {
    event.preventDefault();
    showPage(link.dataset.pageLink);
  });
});

navButtons.forEach((button) => {
  button.addEventListener('click', () => showPage(button.dataset.page));
});

document.getElementById('mobileMenu').addEventListener('click', () => {
  document.getElementById('sidebar').classList.toggle('open');
});

const toast = document.getElementById('toast');
let toastTimeout;

function showToast(message) {
  document.getElementById('toastMessage').textContent = message;
  toast.classList.add('visible');
  window.clearTimeout(toastTimeout);
  toastTimeout = window.setTimeout(() => toast.classList.remove('visible'), 3200);
}

const scanOverlay = document.getElementById('scanOverlay');
const scanProgress = document.getElementById('scanProgress');
const scanProgressText = document.getElementById('scanProgressText');
const scanFiles = document.getElementById('scanFiles');
const scanStatus = document.getElementById('scanStatus');
const scanTitle = document.getElementById('scanModalTitle');
let scanInterval;
let scanTimeout;
let scanValue = 0;

function finishScan(cancelled) {
  window.clearInterval(scanInterval);
  window.clearTimeout(scanTimeout);
  scanInterval = undefined;
  scanTimeout = undefined;
  scanOverlay.classList.remove('visible');
  scanOverlay.setAttribute('aria-hidden', 'true');
  if (cancelled) {
    showToast('Simulasi pemindaian dibatalkan');
    return;
  }
  showToast('Simulasi selesai — tidak ada ancaman ditemukan');
  scanTitle.textContent = 'Memeriksa keamanan...';
  scanStatus.textContent = 'Menyiapkan pemindaian demonstrasi';
  scanProgress.style.width = '0%';
  scanProgressText.textContent = '0% selesai';
  scanFiles.textContent = 'Menunggu...';
}

function startScan() {
  if (scanInterval) return;
  showPage('scan');
  scanValue = 0;
  scanTitle.textContent = 'Memeriksa keamanan...';
  scanStatus.textContent = 'Menyiapkan pemindaian demonstrasi';
  scanProgress.style.width = '0%';
  scanProgressText.textContent = '0% selesai';
  scanFiles.textContent = 'Menunggu...';
  scanOverlay.classList.add('visible');
  scanOverlay.setAttribute('aria-hidden', 'false');

  const checkpoints = [
    'Memeriksa proses yang berjalan',
    'Meninjau file unduhan',
    'Memeriksa item startup',
    'Merangkum hasil demonstrasi',
  ];
  scanInterval = window.setInterval(() => {
    scanValue = Math.min(100, scanValue + 8 + Math.floor(Math.random() * 8));
    const stage = Math.min(checkpoints.length - 1, Math.floor(scanValue / 27));
    scanStatus.textContent = checkpoints[stage];
    scanProgress.style.width = `${scanValue}%`;
    scanProgressText.textContent = `${scanValue}% selesai`;
    scanFiles.textContent = `${Math.round(scanValue * 12.84).toLocaleString('id-ID')} item`;
    if (scanValue >= 100) {
      window.clearInterval(scanInterval);
      scanInterval = undefined;
      scanTitle.textContent = 'Tidak ada ancaman ditemukan';
      scanStatus.textContent = 'Simulasi pemindaian berhasil diselesaikan';
      scanFiles.textContent = '1.284 item diperiksa';
      scanTimeout = window.setTimeout(() => finishScan(false), 900);
    }
  }, 350);
}

document.querySelectorAll('[data-action="scan"]').forEach((button) => {
  button.addEventListener('click', startScan);
});

document.getElementById('cancelScan').addEventListener('click', () => finishScan(true));
document.getElementById('closeScan').addEventListener('click', () => finishScan(true));
scanOverlay.addEventListener('click', (event) => {
  if (event.target === scanOverlay) finishScan(true);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && scanOverlay.classList.contains('visible')) finishScan(true);
});

document.querySelectorAll('.toggle input').forEach((input) => {
  input.addEventListener('change', () => {
    showToast(`${input.getAttribute('aria-label')} ${input.checked ? 'diaktifkan' : 'dinonaktifkan'} (simulasi)`);
  });
});

const protectionMode = document.getElementById('protectionMode');
protectionMode.addEventListener('change', () => {
  const labels = { seimbang: 'Seimbang', pantau: 'Pantau saja', agresif: 'Agresif' };
  document.getElementById('currentModeText').textContent = labels[protectionMode.value];
  showToast(`Mode proteksi demo: ${labels[protectionMode.value]}`);
});

document.getElementById('activityFilter').addEventListener('change', (event) => {
  const filter = event.target.value;
  document.querySelectorAll('.full-activity .activity-row').forEach((row) => {
    row.hidden = filter !== 'all' && row.dataset.kind !== filter;
  });
});

document.querySelectorAll('.protection-card').forEach((card) => {
  card.addEventListener('click', () => showPage('protection'));
});
