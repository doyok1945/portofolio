/* =====================================================================
   PORTOFOLIO - YOGI ARROFIQ
   File: script.js
   Fitur:
   - Preloader (0 -> 100)
   - Tema terang / gelap (disimpan di localStorage)
   - Kontrol audio "MEU ARMOR" (mute / unmute)
   - Navbar mobile + active link saat scroll
   - Scroll progress bar
   - Reveal saat scroll
   - Chart bar animasi mengikuti tempo
   - Efek ketik (typing) pada role hero
   - Angka statistik naik (counter)
   - Lanyard fisik: bisa digeser / ditarik / klik 2x
   - Modal sertifikat (zoom dengan animasi)
   - Chat lokal + form kontak
   - Tombol kembali ke atas & tahun footer

   Semua karakter non-ASCII ditulis sebagai escape Unicode agar
   aman dari mojibake.
   ===================================================================== */

document.addEventListener('DOMContentLoaded', function () {

  /* -------------------------------------------------------------------
     0. TEMA (LIGHT / DARK)
     ------------------------------------------------------------------- */
  const root = document.documentElement;
  const themeToggle = document.getElementById('themeToggle');

  function applyTheme(theme) {
    if (theme === 'light') {
      root.setAttribute('data-theme', 'light');
    } else {
      root.removeAttribute('data-theme');
    }
    try { localStorage.setItem('portfolio-theme', theme); } catch (e) {}
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      const current = root.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
      applyTheme(current === 'light' ? 'dark' : 'light');
    });
  }

  /* -------------------------------------------------------------------
     1. PRELOADER
     ------------------------------------------------------------------- */
  const preloader = document.getElementById('preloader');
  const preloaderPercent = document.getElementById('preloaderPercent');
  const preloaderBar = document.getElementById('preloaderBar');

  let percent = 0;
  let pageReady = false;

  const percentInterval = setInterval(function () {
    percent += Math.floor(Math.random() * 4) + 1;

    if (percent >= 100) {
      percent = 100;
      clearInterval(percentInterval);

      setTimeout(function () {
        if (preloader) preloader.classList.add('is-hidden');
        pageReady = true;
        setTimeout(startChartAnimation, 400);
      }, 320);
    }

    if (preloaderPercent) preloaderPercent.textContent = percent;
    if (preloaderBar) preloaderBar.style.width = percent + '%';
  }, 22);

  /* -------------------------------------------------------------------
     2. AUDIO "MEU ARMOR"
     ------------------------------------------------------------------- */
  const audio = document.getElementById('meuArmorAudio');
  const audioToggle = document.getElementById('audioToggle');

  if (audio) {
    audio.volume = 0.5;

    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise.catch(function () {
        const tryPlay = function () {
          audio.play().catch(function () {});
          document.removeEventListener('click', tryPlay);
          document.removeEventListener('touchstart', tryPlay);
          document.removeEventListener('keydown', tryPlay);
        };
        document.addEventListener('click', tryPlay, { once: true });
        document.addEventListener('touchstart', tryPlay, { once: true });
        document.addEventListener('keydown', tryPlay, { once: true });
      });
    }
  }

  function syncAudioState() {
    if (!audio || !audioToggle) return;
    const muted = audio.muted;
    audioToggle.classList.toggle('is-muted', muted);
    audioToggle.setAttribute('aria-pressed', muted ? 'true' : 'false');
    audioToggle.setAttribute('aria-label', muted ? 'Suara mati - klik untuk menyalakan' : 'Suara hidup - klik untuk mematikan');
  }

  if (audioToggle && audio) {
    audioToggle.addEventListener('click', function () {
      audio.muted = !audio.muted;
      if (!audio.muted && audio.paused) {
        audio.play().catch(function () {});
      }
      syncAudioState();
    });
  }
  syncAudioState();

  /* -------------------------------------------------------------------
     3. NAVBAR MOBILE + ACTIVE LINK
     ------------------------------------------------------------------- */
  const menuToggle = document.getElementById('menuToggle');
  const navbarNav = document.getElementById('navbarNav');
  const navLinks = document.querySelectorAll('.navbar__link');
  const sections = document.querySelectorAll('section[id]');

  if (menuToggle && navbarNav) {
    menuToggle.addEventListener('click', function () {
      const open = navbarNav.classList.toggle('is-open');
      menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  navLinks.forEach(function (link) {
    link.addEventListener('click', function () {
      if (navbarNav) navbarNav.classList.remove('is-open');
      if (menuToggle) menuToggle.setAttribute('aria-expanded', 'false');
    });
  });

  function updateActiveLink() {
    let currentId = '';
    const scrollPos = window.scrollY + 140;

    sections.forEach(function (section) {
      if (section.offsetTop <= scrollPos) currentId = section.id;
    });

    navLinks.forEach(function (link) {
      link.classList.toggle('active', link.getAttribute('href') === '#' + currentId);
    });
  }

  window.addEventListener('scroll', updateActiveLink, { passive: true });
  updateActiveLink();

  /* -------------------------------------------------------------------
     4. SCROLL PROGRESS BAR
     ------------------------------------------------------------------- */
  const scrollProgress = document.getElementById('scrollProgress');

  function updateScrollProgress() {
    if (!scrollProgress) return;
    const h = document.documentElement.scrollHeight - window.innerHeight;
    const pct = h > 0 ? (window.scrollY / h) * 100 : 0;
    scrollProgress.style.width = pct + '%';
  }
  window.addEventListener('scroll', updateScrollProgress, { passive: true });
  window.addEventListener('resize', updateScrollProgress);
  updateScrollProgress();

  /* -------------------------------------------------------------------
     5. REVEAL SAAT SCROLL
     ------------------------------------------------------------------- */
  const revealElements = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    revealElements.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealElements.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* -------------------------------------------------------------------
     6. CHART BAR ANIMASI
     ------------------------------------------------------------------- */
  const heroChart = document.getElementById('heroChart');
  const chartBars = heroChart ? heroChart.querySelectorAll('.chart-bar') : [];
  const CHART_TEMPO_MS = 620;
  let chartRunning = false;

  function startChartAnimation() {
    if (!heroChart || chartBars.length === 0 || chartRunning) return;
    if (!pageReady) return;
    chartRunning = true;

    chartBars.forEach(function (bar) {
      bar.classList.remove('is-on');
      bar.style.height = '0';
    });

    chartBars.forEach(function (bar, i) {
      setTimeout(function () {
        const h = bar.getAttribute('data-h') || '50';
        bar.style.height = h + '%';
        bar.classList.add('is-on');
      }, i * CHART_TEMPO_MS);
    });

    const totalTime = chartBars.length * CHART_TEMPO_MS + 700;
    setTimeout(function () { chartRunning = false; }, totalTime);
  }

  if (heroChart && 'IntersectionObserver' in window) {
    const chartObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) startChartAnimation();
      });
    }, { threshold: 0.4 });
    chartObserver.observe(heroChart);
  }

  /* -------------------------------------------------------------------
     7. EFEK KETIK PADA ROLE HERO
     ------------------------------------------------------------------- */
  const typedRole = document.getElementById('typedRole');
  const ROLES = [
    'Web & App Learner',
    'Front-End Enthusiast',
    'UI Layout Explorer',
    'Problem Solver'
  ];

  if (typedRole) {
    let roleIndex = 0;
    let charIndex = 0;
    let deleting = false;

    function typeLoop() {
      const current = ROLES[roleIndex];
      if (!deleting) {
        charIndex++;
        typedRole.textContent = current.slice(0, charIndex);
        if (charIndex === current.length) {
          deleting = true;
          setTimeout(typeLoop, 1600);
          return;
        }
        setTimeout(typeLoop, 70);
      } else {
        charIndex--;
        typedRole.textContent = current.slice(0, charIndex);
        if (charIndex === 0) {
          deleting = false;
          roleIndex = (roleIndex + 1) % ROLES.length;
          setTimeout(typeLoop, 350);
          return;
        }
        setTimeout(typeLoop, 35);
      }
    }
    setTimeout(typeLoop, 900);
  }

  /* -------------------------------------------------------------------
     8. COUNTER ANGKA STATISTIK
     ------------------------------------------------------------------- */
  const counters = document.querySelectorAll('.stat__num[data-count]');

  function runCounter(el) {
    const target = parseInt(el.getAttribute('data-count'), 10) || 0;
    const suffix = el.getAttribute('data-suffix') || '';
    const duration = 1400;
    const start = performance.now();

    function frame(now) {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (t < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  if (counters.length && 'IntersectionObserver' in window) {
    const counterObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          runCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { counterObserver.observe(el); });
  } else {
    counters.forEach(function (el) { runCounter(el); });
  }

  /* -------------------------------------------------------------------
     9. LANYARD FISIK (drag / geser / klik 2x)
     ------------------------------------------------------------------- */
  const lanyardZone = document.querySelector('.lanyard-zone');
  const lanyard = document.getElementById('lanyard');

  if (lanyard && lanyardZone) {
    const GRAVITY = 26;
    const DAMPING = 1.6;
    const MAX_ANGLE = 55;

    let angle = 0;
    let velocity = 0;
    let dragging = false;
    let lastComputedAngle = 0;
    let lastPointerTime = 0;
    let lastFrame = performance.now();
    let idleTimer = null;
    let isIdleSwinging = true;

    function anchorPoint() {
      const rect = lanyardZone.getBoundingClientRect();
      return { x: rect.left + rect.width / 2, y: rect.top + 4 };
    }

    function pointerAngle(clientX, clientY) {
      const a = anchorPoint();
      const dx = clientX - a.x;
      const dy = Math.max(20, clientY - a.y);
      let deg = Math.atan2(dx, dy) * (180 / Math.PI);
      if (deg > MAX_ANGLE) deg = MAX_ANGLE;
      if (deg < -MAX_ANGLE) deg = -MAX_ANGLE;
      return deg;
    }

    function applyTransform() {
      lanyard.style.transform = 'rotate(' + angle.toFixed(2) + 'deg)';
    }

    function physicsLoop(now) {
      const dt = Math.min(0.05, (now - lastFrame) / 1000);
      lastFrame = now;

      if (!dragging) {
        if (isIdleSwinging && Math.abs(velocity) < 0.5) {
          angle = Math.sin(now / 1400) * 3.5;
          velocity = 0;
        } else {
          const accel = -GRAVITY * Math.sin(angle * Math.PI / 180) - DAMPING * velocity;
          velocity += accel * dt;
          angle += velocity * dt;

          if (Math.abs(angle) > MAX_ANGLE) {
            angle = angle > 0 ? MAX_ANGLE : -MAX_ANGLE;
            velocity = -velocity * 0.4;
          }
        }
        applyTransform();
      }

      requestAnimationFrame(physicsLoop);
    }

    function startDrag(clientX, clientY) {
      dragging = true;
      isIdleSwinging = false;
      if (idleTimer) clearTimeout(idleTimer);
      lastPointerTime = performance.now();
      lastComputedAngle = pointerAngle(clientX, clientY);
      angle = lastComputedAngle;
      velocity = 0;
      applyTransform();
    }

    function moveDrag(clientX, clientY) {
      if (!dragging) return;
      const now = performance.now();
      const newAngle = pointerAngle(clientX, clientY);
      const dt = Math.max(0.008, (now - lastPointerTime) / 1000);
      velocity = (newAngle - lastComputedAngle) / dt;
      angle = newAngle;
      lastComputedAngle = newAngle;
      lastPointerTime = now;
      applyTransform();
    }

    function endDrag() {
      if (!dragging) return;
      dragging = false;
      if (velocity > 320) velocity = 320;
      if (velocity < -320) velocity = -320;

      if (idleTimer) clearTimeout(idleTimer);
      idleTimer = setTimeout(function () {
        isIdleSwinging = true;
        velocity = 0;
      }, 4000);
    }

    lanyardZone.addEventListener('mousedown', function (e) {
      e.preventDefault();
      startDrag(e.clientX, e.clientY);
    });
    window.addEventListener('mousemove', function (e) {
      if (dragging) moveDrag(e.clientX, e.clientY);
    });
    window.addEventListener('mouseup', endDrag);

    lanyardZone.addEventListener('touchstart', function (e) {
      if (e.touches.length !== 1) return;
      const t = e.touches[0];
      startDrag(t.clientX, t.clientY);
    }, { passive: true });

    lanyardZone.addEventListener('touchmove', function (e) {
      if (!dragging || e.touches.length !== 1) return;
      const t = e.touches[0];
      moveDrag(t.clientX, t.clientY);
      if (e.cancelable) e.preventDefault();
    }, { passive: false });

    lanyardZone.addEventListener('touchend', endDrag);
    lanyardZone.addEventListener('touchcancel', endDrag);

    lanyard.addEventListener('dblclick', function (e) {
      e.preventDefault();
      isIdleSwinging = false;
      if (idleTimer) clearTimeout(idleTimer);
      const dir = Math.random() > 0.5 ? 1 : -1;
      velocity = dir * 260;
      idleTimer = setTimeout(function () {
        isIdleSwinging = true;
        velocity = 0;
      }, 4000);
    });

    requestAnimationFrame(physicsLoop);
  }

  /* -------------------------------------------------------------------
     10. MODAL SERTIFIKAT
     ------------------------------------------------------------------- */
  const certModal = document.getElementById('certModal');
  const certModalImg = document.getElementById('certModalImg');
  const certModalTitle = document.getElementById('certModalTitle');
  const certModalMeta = document.getElementById('certModalMeta');
  const certCards = document.querySelectorAll('.cert-card');

  function openCertModal(card) {
    if (!certModal || !certModalImg) return;
    const img = card.getAttribute('data-img') || '';
    const title = card.getAttribute('data-title') || 'Sertifikat';
    const meta = card.getAttribute('data-meta') || '';

    certModalImg.setAttribute('src', img);
    certModalImg.setAttribute('alt', 'Sertifikat ' + title);
    if (certModalTitle) certModalTitle.textContent = title;
    if (certModalMeta) certModalMeta.textContent = meta;

    certModal.classList.add('is-open');
    certModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeCertModal() {
    if (!certModal) return;
    certModal.classList.remove('is-open');
    certModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  certCards.forEach(function (card) {
    card.addEventListener('click', function () { openCertModal(card); });
    card.setAttribute('tabindex', '0');
    card.setAttribute('role', 'button');
    card.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openCertModal(card);
      }
    });
  });

  if (certModal) {
    certModal.querySelectorAll('[data-close]').forEach(function (el) {
      el.addEventListener('click', closeCertModal);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && certModal.classList.contains('is-open')) {
        closeCertModal();
      }
    });
  }

  /* -------------------------------------------------------------------
     11. CHAT LOKAL
     ------------------------------------------------------------------- */
  const chatForm = document.getElementById('chatForm');
  const chatInput = document.getElementById('chatInput');
  const chatMessages = document.getElementById('chatMessages');

  if (chatForm && chatInput && chatMessages) {
    chatForm.addEventListener('submit', function (event) {
      event.preventDefault();

      const text = chatInput.value.trim();
      if (text === '') return;

      const bubble = document.createElement('div');
      bubble.className = 'bubble bubble--right';
      bubble.textContent = text;
      chatMessages.appendChild(bubble);

      chatInput.value = '';
      chatMessages.scrollTop = chatMessages.scrollHeight;

      setTimeout(function () {
        const reply = document.createElement('div');
        reply.className = 'bubble bubble--left';
        reply.textContent = 'Terima kasih sudah menyapa! \u{1F44B} Ini balasan otomatis. Untuk pesan serius, silakan gunakan form kontak di samping.';
        chatMessages.appendChild(reply);
        chatMessages.scrollTop = chatMessages.scrollHeight;
      }, 900);
    });
  }

  /* -------------------------------------------------------------------
     12. FORM KONTAK
     ------------------------------------------------------------------- */
  const contactForm = document.getElementById('contactForm');
  const contactNote = document.getElementById('contactNote');

  const ICON_WARN = '\u26A0';
  const ICON_CHECK = '\u2713';

  if (contactForm && contactNote) {
    contactForm.addEventListener('submit', function (event) {
      event.preventDefault();

      const fullName = document.getElementById('fullName').value.trim();
      const email = document.getElementById('email').value.trim();
      const message = document.getElementById('message').value.trim();

      contactNote.classList.remove('is-error');

      if (fullName === '' || email === '' || message === '') {
        contactNote.textContent = ICON_WARN + ' Mohon lengkapi semua field terlebih dahulu.';
        contactNote.classList.add('is-error');
        return;
      }

      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(email)) {
        contactNote.textContent = ICON_WARN + ' Format email tidak valid.';
        contactNote.classList.add('is-error');
        return;
      }

      contactNote.textContent = ICON_CHECK + ' Terima kasih, ' + fullName + '! Pesanmu sudah tercatat (simulasi).';
      contactForm.reset();

      setTimeout(function () { contactNote.textContent = ''; }, 4000);
    });
  }

  /* -------------------------------------------------------------------
     13. SCROLL TOP + TAHUN
     ------------------------------------------------------------------- */
  const scrollTopBtn = document.getElementById('scrollTop');
  if (scrollTopBtn) {
    scrollTopBtn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();
});
