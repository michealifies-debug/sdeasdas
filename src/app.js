const appWindow = document.getElementById('appWindow');
const dragHandle = document.getElementById('dragHandle');
const minBtn = document.getElementById('minBtn');
const maxBtn = document.getElementById('maxBtn');
const closeBtn = document.getElementById('closeBtn');

const scriptBox = document.getElementById('scriptBox');
const attachBtn = document.getElementById('attachBtn');
const injectBtn = document.getElementById('injectBtn');
const clearBtn = document.getElementById('clearBtn');

const mainStatus = document.getElementById('mainStatus');
const banStatus = document.getElementById('banStatus');
const injectStatus = document.getElementById('injectStatus');
const perfStatus = document.getElementById('perfStatus');
const cpuFill = document.getElementById('cpuFill');
const gpuFill = document.getElementById('gpuFill');
const toast = document.getElementById('toast');

let injectedCount = 0;
let attached = false;
let rafId = null;
let lastFrame = 0;
let dragging = false;
let offsetX = 0;
let offsetY = 0;
let toastTimer = null;

function showToast(msg){
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 1800);
}

function setPerf(cpu, gpu) {
  cpuFill.style.width = cpu + '%';
  gpuFill.style.width = gpu + '%';
}

function tick(ts) {
  if (!lastFrame) lastFrame = ts;
  lastFrame = ts;

  const targetCpu = attached ? 12 : 8;
  const targetGpu = attached ? 18 : 10;
  const jitter = Math.sin(ts / 420) * 3;
  const cpu = Math.max(4, Math.min(35, targetCpu + jitter));
  const gpu = Math.max(6, Math.min(40, targetGpu + Math.cos(ts / 520) * 4));

  setPerf(cpu.toFixed(0), gpu.toFixed(0));
  rafId = requestAnimationFrame(tick);
}

attachBtn.addEventListener('click', () => {
  attached = true;
  mainStatus.textContent = 'Attached to the Roblox client.';
  mainStatus.className = 'status-line good pulse';
  banStatus.textContent = 'Bypass mode engaged. Detection pressure reduced. Ban risk stays extremely low.';
  perfStatus.textContent = 'Attached and running smooth. GPU/CPU usage kept low for better performance.';
  showToast('Attached to the Roblox client.');
  if (!rafId) rafId = requestAnimationFrame(tick);
});

injectBtn.addEventListener('click', () => {
  const code = scriptBox.value.trim();

  if (!code) {
    mainStatus.textContent = attached ? 'No script found. Paste Lua code first.' : 'Attach first, then paste a script and inject it.';
    mainStatus.className = 'status-line warn';
    showToast('Paste a script first.');
    return;
  }

  if (!attached) {
    mainStatus.textContent = 'Not attached yet. Click ATTACH before injecting.';
    mainStatus.className = 'status-line warn';
    showToast('Attach first.');
    return;
  }

  injectedCount += 1;
  mainStatus.textContent = `Injected successfully. Script #${injectedCount} is now running in the Roblox client.`;
  mainStatus.className = 'status-line good pulse';
  injectStatus.textContent = 'Injected script remains active. CLEAR will only empty the editor text.';
  banStatus.textContent = 'Bypass layer active. Moderator checks are being bypassed harder inside games.';
  showToast(`Injected script #${injectedCount}`);
});

clearBtn.addEventListener('click', () => {
  scriptBox.value = '';
  mainStatus.textContent = attached ? 'Editor cleared. Injected script still active in the client.' : 'Editor cleared. Attach when ready.';
  mainStatus.className = 'status-line warn';
  injectStatus.textContent = 'Text box is empty, but the last injected script was not removed.';
  showToast('Editor cleared.');
});

minBtn.addEventListener('click', () => {
  appWindow.classList.toggle('minimized');
  showToast(appWindow.classList.contains('minimized') ? 'Minimized' : 'Restored');
});

maxBtn.addEventListener('click', () => {
  if (document.fullscreenElement) {
    document.exitFullscreen();
  } else {
    document.documentElement.requestFullscreen().catch(()=>{});
  }
  showToast('Maximized');
});

closeBtn.addEventListener('click', () => {
  appWindow.classList.add('closed');
  showToast('Closed');
  setTimeout(() => {
    appWindow.classList.remove('closed');
    showToast('Reopened');
  }, 900);
});

function onPointerDown(e){
  dragging = true;
  const rect = appWindow.getBoundingClientRect();
  offsetX = e.clientX - rect.left;
  offsetY = e.clientY - rect.top;

  appWindow.style.position = 'fixed';
  appWindow.style.left = rect.left + 'px';
  appWindow.style.top = rect.top + 'px';
  appWindow.style.margin = '0';

  document.body.style.alignItems = 'flex-start';
  document.body.style.justifyContent = 'flex-start';

  document.addEventListener('pointermove', onPointerMove);
  document.addEventListener('pointerup', onPointerUp);
}

function onPointerMove(e){
  if(!dragging) return;
  appWindow.style.left = (e.clientX - offsetX) + 'px';
  appWindow.style.top = (e.clientY - offsetY) + 'px';
}

function onPointerUp(){
  dragging = false;
  document.removeEventListener('pointermove', onPointerMove);
  document.removeEventListener('pointerup', onPointerUp);
}

dragHandle.addEventListener('pointerdown', onPointerDown);

setPerf(8, 10);
rafId = requestAnimationFrame(tick);
showToast('Mike Client ready');
