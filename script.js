/* ══════════════════════════════════════════════════
   ROMANTIC SURPRISE WEBSITE — script.js
   All animations, logic, and interactivity
══════════════════════════════════════════════════ */

// ── State ──────────────────────────────────────────
let musicPlaying = false;
let audioCtx = null;
let musicSource = null;
let gainNode = null;
let heartInterval = null;
let memoryHeartInterval = null;

// ── Cursor tracking ────────────────────────────────
document.addEventListener('mousemove', (e) => {
  document.body.style.setProperty('--cx', e.clientX + 'px');
  document.body.style.setProperty('--cy', e.clientY + 'px');
});

/* ══════════════════════════════════════════════════
   LOADING SCREEN → LOCK SCREEN TRANSITION
══════════════════════════════════════════════════ */
window.addEventListener('load', () => {
  setTimeout(() => {
    const loader = document.getElementById('loadingScreen');
    const lock   = document.getElementById('lockScreen');

    loader.classList.add('fade-out');
    setTimeout(() => {
      loader.classList.add('hidden');
      lock.classList.remove('hidden');
      initLockScreen();
    }, 850);
  }, 2200);
});

/* ══════════════════════════════════════════════════
   INIT LOCK SCREEN
══════════════════════════════════════════════════ */
function initLockScreen() {
  buildBgText();
  initParticles('particleCanvas', { count: 80, color: 'pink' });
  spawnFloatingHearts('floatingHearts');

  // Allow Enter key to submit
  document.getElementById('passwordInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') checkPassword();
  });
}

/* ── Background repeating text ── */
function buildBgText() {
  const container = document.getElementById('bgTextContainer');
  const phrase = 'love yooooo 🎀♥️♥️♥️♥️🌎✨';
  const copies = 160;
  for (let i = 0; i < copies; i++) {
    const span = document.createElement('span');
    span.textContent = phrase;
    container.appendChild(span);
  }
}

/* ══════════════════════════════════════════════════
   PARTICLE SYSTEM
══════════════════════════════════════════════════ */
function initParticles(canvasId, opts = {}) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');

  const colors = opts.color === 'pink'
    ? ['#ff6b9d','#d4a7ff','#ffb5a3','#e8436b','#ffffff']
    : ['#ff6b9d','#d4a7ff','#ffb5a3','#ffffff'];

  let W, H, particles;

  function resize() {
    W = canvas.width  = canvas.offsetWidth  || window.innerWidth;
    H = canvas.height = canvas.offsetHeight || window.innerHeight;
  }

  function createParticle() {
    return {
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 2 + 0.4,
      color: colors[Math.floor(Math.random() * colors.length)],
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      alpha: Math.random() * 0.6 + 0.1,
      da: (Math.random() - 0.5) * 0.008,
    };
  }

  function init() {
    resize();
    particles = Array.from({ length: opts.count || 80 }, createParticle);
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    for (const p of particles) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = hexToRgba(p.color, p.alpha);
      ctx.fill();

      p.x += p.vx; p.y += p.vy;
      p.alpha += p.da;
      if (p.alpha <= 0.05 || p.alpha >= 0.75) p.da *= -1;
      if (p.x < -5) p.x = W + 5;
      if (p.x > W + 5) p.x = -5;
      if (p.y < -5) p.y = H + 5;
      if (p.y > H + 5) p.y = -5;
    }
    requestAnimationFrame(draw);
  }

  window.addEventListener('resize', () => { resize(); });
  init();
  draw();
}

function hexToRgba(hex, alpha) {
  const r = parseInt(hex.slice(1,3),16);
  const g = parseInt(hex.slice(3,5),16);
  const b = parseInt(hex.slice(5,7),16);
  return `rgba(${r},${g},${b},${alpha})`;
}

/* ══════════════════════════════════════════════════
   FLOATING HEARTS
══════════════════════════════════════════════════ */
const heartEmojis = ['💖','💕','❤️','🌹','💗','💞','✨','🎀','💋','💓'];

function spawnFloatingHearts(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  function spawnOne() {
    const h = document.createElement('div');
    h.className = 'fheart';
    h.textContent = heartEmojis[Math.floor(Math.random() * heartEmojis.length)];
    const size = Math.random() * 18 + 12;
    const duration = Math.random() * 8 + 7;
    const delay = Math.random() * 0;
    h.style.cssText = `
      left: ${Math.random() * 100}%;
      font-size: ${size}px;
      animation: floatUp ${duration}s ${delay}s linear forwards;
      opacity: 0;
    `;
    container.appendChild(h);
    setTimeout(() => h.remove(), (duration + delay) * 1000);
  }

  // Initial burst
  for (let i = 0; i < 8; i++) {
    setTimeout(spawnOne, i * 300);
  }

  // Continuous spawn
  const interval = setInterval(spawnOne, 900);
  if (containerId === 'floatingHearts') heartInterval = interval;
  if (containerId === 'memoryHearts')   memoryHeartInterval = interval;
}

/* ══════════════════════════════════════════════════
   PASSWORD CHECK
══════════════════════════════════════════════════ */
function checkPassword() {
  const input = document.getElementById('passwordInput');
  const val = input.value.trim();
  const errorMsg = document.getElementById('errorMsg');
  const lockCard = document.getElementById('lockCard');

  if (val === 'Dodyyyyy') {
    // ✅ CORRECT
    input.classList.remove('error');
    errorMsg.classList.add('hidden');
    triggerUnlockSequence();
  } else {
    // ❌ WRONG
    input.classList.add('error');
    lockCard.classList.add('shake');
    errorMsg.classList.remove('hidden');

    setTimeout(() => {
      lockCard.classList.remove('shake');
      input.classList.remove('error');
    }, 600);

    // Spawn broken hearts
    spawnBrokenHearts();
  }
}

function spawnBrokenHearts() {
  const container = document.getElementById('floatingHearts');
  const broken = ['💔','😭','🥺'];
  for (let i = 0; i < 5; i++) {
    setTimeout(() => {
      const h = document.createElement('div');
      h.className = 'fheart';
      h.textContent = broken[Math.floor(Math.random() * broken.length)];
      const duration = Math.random() * 4 + 3;
      h.style.cssText = `
        left: ${Math.random() * 100}%;
        font-size: ${Math.random() * 14 + 12}px;
        animation: floatUp ${duration}s linear forwards;
      `;
      container.appendChild(h);
      setTimeout(() => h.remove(), duration * 1000);
    }, i * 120);
  }
}

/* ══════════════════════════════════════════════════
   UNLOCK SEQUENCE (cinematic)
══════════════════════════════════════════════════ */
function triggerUnlockSequence() {
  const overlay  = document.getElementById('unlockOverlay');
  const flash    = overlay.querySelector('.unlock-flash');
  const burst    = document.getElementById('heartBurst');
  const lockScreen = document.getElementById('lockScreen');

  overlay.classList.remove('hidden');

  // Burst hearts from center
  const burstEmojis = ['💖','💕','🌹','✨','💗','🎀','💋','💞','❤️'];
  burstEmojis.forEach((e, i) => {
    const el = document.createElement('div');
    el.className = 'burst-heart';
    el.textContent = e;
    const angle = (360 / burstEmojis.length) * i;
    const dist  = 35 + Math.random() * 25;
    const rad   = (angle * Math.PI) / 180;
    const bx = `calc(${Math.cos(rad) * dist}vw - 50%)`;
    const by = `calc(${Math.sin(rad) * dist}vh - 50%)`;
    el.style.setProperty('--bx', bx);
    el.style.setProperty('--by', by);
    el.style.animationDelay = (i * 0.05) + 's';
    burst.appendChild(el);
  });

  // Flash
  setTimeout(() => flash.classList.add('flash-go'), 100);

  // Fade out lock screen, show memory
  setTimeout(() => {
    lockScreen.style.transition = 'opacity 0.8s ease, filter 0.8s ease';
    lockScreen.style.opacity = '0';
    lockScreen.style.filter = 'blur(20px) scale(1.05)';
  }, 400);

  setTimeout(() => {
    lockScreen.classList.add('hidden');
    overlay.classList.add('hidden');
    burst.innerHTML = '';
    showMemoryScreen();
  }, 1200);
}

/* ══════════════════════════════════════════════════
   MEMORY SCREEN
══════════════════════════════════════════════════ */
function showMemoryScreen() {
  const mem = document.getElementById('memoryScreen');
  mem.classList.remove('hidden');

  // Init memory particles & hearts
  setTimeout(() => {
    initParticles('memoryCanvas', { count: 60, color: 'memory' });
    spawnFloatingHearts('memoryHearts');
    typeText('welcomeTitle',  'Welcome baby 💖', 60, () => {
      typeText('welcomeSub2', 'You found the hidden love memory 🥺💕', 45, () => {
        setTimeout(() => {
          typeText('closingLine', 'made with all the love in the world, just for you ✨', 50);
        }, 800);
      });
    });

    // Auto-play video
    const video = document.getElementById('loveVideo');
    if (video) {
      video.play().catch(() => {}); // silently handle autoplay block
    }
  }, 400);
}

/* ══════════════════════════════════════════════════
   TYPING ANIMATION
══════════════════════════════════════════════════ */
function typeText(elementId, text, speed = 50, onDone) {
  const el = document.getElementById(elementId);
  if (!el) return;
  el.textContent = '';
  let i = 0;

  // Handle emoji sequences safely
  const chars = [...text]; // Spread handles multi-byte emoji

  function next() {
    if (i < chars.length) {
      el.textContent += chars[i++];
      setTimeout(next, speed);
    } else {
      if (onDone) onDone();
    }
  }
  next();
}

/* ══════════════════════════════════════════════════
   AMBIENT MUSIC (Web Audio API — soft tone generator)
   Since we can't include a file, we generate a gentle
   ambient pad sound using oscillators.
══════════════════════════════════════════════════ */
function initAudio() {
  if (audioCtx) return;

  audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  gainNode = audioCtx.createGain();
  gainNode.gain.setValueAtTime(0, audioCtx.currentTime);
  gainNode.connect(audioCtx.destination);

  // Create a layered ambient pad
  const notes = [261.63, 329.63, 392.00, 523.25]; // C, E, G, C5
  const oscs = notes.map((freq, i) => {
    const osc = audioCtx.createOscillator();
    const oscGain = audioCtx.createGain();
    osc.type = i % 2 === 0 ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    oscGain.gain.setValueAtTime(i === 0 ? 0.18 : 0.06, audioCtx.currentTime);
    osc.connect(oscGain);
    oscGain.connect(gainNode);
    osc.start();
    return osc;
  });

  // Slow LFO for breathing effect
  const lfo = audioCtx.createOscillator();
  const lfoGain = audioCtx.createGain();
  lfo.frequency.setValueAtTime(0.3, audioCtx.currentTime);
  lfoGain.gain.setValueAtTime(0.06, audioCtx.currentTime);
  lfo.connect(lfoGain);
  lfoGain.connect(gainNode.gain);
  lfo.start();
}

function toggleMusic() {
  const btn1  = document.getElementById('musicBtn');
  const btn2  = document.getElementById('musicBtn2');
  const label1 = btn1  ? btn1.querySelector('.music-label')  : null;
  const label2 = btn2  ? btn2.querySelector('.music-label')  : null;

  if (!audioCtx) initAudio();

  if (!musicPlaying) {
    // Resume context (needed after user interaction)
    audioCtx.resume().then(() => {
      gainNode.gain.cancelScheduledValues(audioCtx.currentTime);
      gainNode.gain.setTargetAtTime(1, audioCtx.currentTime, 0.5);
    });
    musicPlaying = true;
    if (label1) label1.textContent = '♫';
    if (label2) label2.textContent = '♫';
    if (btn1)  btn1.classList.remove('muted');
    if (btn2)  btn2.classList.remove('muted');
  } else {
    gainNode.gain.cancelScheduledValues(audioCtx.currentTime);
    gainNode.gain.setTargetAtTime(0, audioCtx.currentTime, 0.3);
    musicPlaying = false;
    if (label1) label1.textContent = '♪';
    if (label2) label2.textContent = '♪';
    if (btn1)  btn1.classList.add('muted');
    if (btn2)  btn2.classList.add('muted');
  }
}

/* ══════════════════════════════════════════════════
   PARALLAX EFFECT ON LOCK SCREEN
══════════════════════════════════════════════════ */
document.addEventListener('mousemove', (e) => {
  const lockCard = document.getElementById('lockCard');
  if (!lockCard) return;

  const cx = window.innerWidth  / 2;
  const cy = window.innerHeight / 2;
  const dx = (e.clientX - cx) / cx;
  const dy = (e.clientY - cy) / cy;

  lockCard.style.transform = `
    translateY(${-10 + dy * -5}px)
    rotateX(${dy * -3}deg)
    rotateY(${dx * 3}deg)
  `;
});

document.addEventListener('mouseleave', () => {
  const lockCard = document.getElementById('lockCard');
  if (lockCard) {
    lockCard.style.transform = 'translateY(0) rotateX(0) rotateY(0)';
  }
});

/* ══════════════════════════════════════════════════
   TOUCH SUPPORT (parallax on mobile)
══════════════════════════════════════════════════ */
document.addEventListener('touchmove', (e) => {
  const touch = e.touches[0];
  document.body.style.setProperty('--cx', touch.clientX + 'px');
  document.body.style.setProperty('--cy', touch.clientY + 'px');
}, { passive: true });

/* ══════════════════════════════════════════════════
   GLOWING STARS BACKGROUND ENHANCEMENT
══════════════════════════════════════════════════ */
(function createStars() {
  // Tiny twinkling stars injected into body
  const count = 60;
  for (let i = 0; i < count; i++) {
    const star = document.createElement('div');
    const size = Math.random() * 2 + 1;
    const x = Math.random() * 100;
    const y = Math.random() * 100;
    const dur = Math.random() * 3 + 2;
    const delay = Math.random() * 4;
    star.style.cssText = `
      position: fixed;
      left: ${x}%;
      top: ${y}%;
      width: ${size}px;
      height: ${size}px;
      border-radius: 50%;
      background: rgba(255,255,255,0.8);
      pointer-events: none;
      z-index: 1;
      animation: twinkle ${dur}s ${delay}s ease-in-out infinite;
    `;
    document.body.appendChild(star);
  }

  // Inject twinkle keyframe
  const style = document.createElement('style');
  style.textContent = `
    @keyframes twinkle {
      0%,100% { opacity: 0.1; transform: scale(1); }
      50%      { opacity: 0.9; transform: scale(1.3); }
    }
  `;
  document.head.appendChild(style);
})();
