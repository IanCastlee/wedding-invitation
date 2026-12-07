/* ==========================================================================
   Wedding Invitation Script (Vanilla JS, Zero Dependencies)
   Edit the CONFIG and ENTOURAGE sections below to customize your invitation.
   ========================================================================== */

(() => {
  'use strict';

  /* ------------------------------------------------------------------------
     PLACEHOLDER CONFIG: Update wedding date/time and optional MP3 audio path
     ------------------------------------------------------------------------ */
  const CONFIG = {
    // ISO 8601 date & time of the ceremony (includes timezone offset, e.g. +08:00 for PHT)
    weddingDateISO: '2027-06-19T15:00:00+08:00',

    // Optional: set a local MP3/OGG path (e.g. 'assets/music.mp3') to play your own song.
    // Leave empty ('') to play the built-in soft romantic music box (0 KB extra download).
    musicSrc: ''
  };

  /* ------------------------------------------------------------------------
     PLACEHOLDER ENTOURAGE: Easy-to-edit arrays of names
     ------------------------------------------------------------------------ */
  const ENTOURAGE = {
    parentsOfBride: [
      'Mr. Roberto Santos',
      'Mrs. Elena Santos'
    ],
    parentsOfGroom: [
      'Mr. Eduardo Reyes',
      'Mrs. Clarita Reyes'
    ],

    // Principal Sponsors
    ninong: [
      'Hon. Antonio Mendoza',
      'Dr. Vicente Villanueva',
      'Engr. Ramon Navarro',
      'Mr. Carlos Bautista',
      'Mr. Danilo Aquino',
      'Atty. Miguel Soriano'
    ],
    ninang: [
      'Mrs. Teresita Mendoza',
      'Dr. Marisol Villanueva',
      'Mrs. Evelyn Navarro',
      'Mrs. Lourdes Bautista',
      'Mrs. Rosalinda Aquino',
      'Mrs. Corazon Soriano'
    ],

    // Honor Attendants
    bestMan: ['Marco Reyes'],
    maidOfHonor: ['Sofia Santos'],

    // Groomsmen & Bridesmaids
    groomsmen: [
      'Daniel Cruz',
      'Gabriel Lim',
      'Joshua Tan',
      'Paolo Garcia',
      'Lorenzo Mercado'
    ],
    bridesmaids: [
      'Bianca Del Rosario',
      'Hannah Morales',
      'Patricia Go',
      'Andrea Ramos',
      'Clarisse Mendoza'
    ],

    // Secondary Sponsors
    secondarySponsors: [
      { role: 'Candle', names: ['Nathaniel Santos', 'Beatrice Reyes'] },
      { role: 'Veil', names: ['Christian Torres', 'Isabella Torres'] },
      { role: 'Cord', names: ['Adrian Perez', 'Samantha Perez'] }
    ],

    // Little Attendants
    flowerGirls: [
      'Chloe Reyes',
      'Mia Santos',
      'Zoe Bautista'
    ],
    ringBearer: ['Lucas Santos'],
    coinBearer: ['Mateo Reyes'],
    bibleBearer: ['Noah Mendoza']
  };

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------------
     1. Section 0: Envelope Intro & Scroll Lock
     ------------------------------------------------------------------------ */
  const envelopeOverlay = document.getElementById('envelopeOverlay');
  const envelopeTrigger = document.getElementById('envelopeTrigger');
  const topNav = document.getElementById('topNav');
  const musicToggle = document.getElementById('musicToggle');
  let isOpened = false;

  function openInvitation() {
    if (isOpened) return;
    isOpened = true;

    document.body.classList.remove('envelope-locked');
    envelopeOverlay.classList.add('is-opening');

    const revealDelay = prefersReducedMotion ? 20 : 1050;
    window.setTimeout(() => {
      envelopeOverlay.classList.add('is-hidden');
      envelopeOverlay.setAttribute('aria-hidden', 'true');
      if (topNav) topNav.classList.add('is-visible');
    }, revealDelay);

    startBackgroundMusic();
  }

  if (envelopeTrigger && envelopeOverlay) {
    envelopeTrigger.addEventListener('click', openInvitation);
    envelopeTrigger.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openInvitation();
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. Soft Background Music (Starts only after tap, with Mute/Unmute)
     ------------------------------------------------------------------------ */
  let audioElement = null;
  let audioCtx = null;
  let masterGain = null;
  let synthTimer = null;
  let isMuted = false;

  function updateMusicButton() {
    if (!musicToggle) return;
    musicToggle.classList.toggle('is-muted', isMuted);
    musicToggle.setAttribute('aria-pressed', String(isMuted));
    musicToggle.setAttribute('aria-label', isMuted ? 'Unmute background music' : 'Mute background music');
    const label = musicToggle.querySelector('.music-label');
    if (label) label.textContent = isMuted ? 'Muted' : 'Music On';
  }

  function startSynthPad() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    audioCtx = new AudioContextClass();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = 0.08;

    const filter = audioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1100;

    filter.connect(masterGain);
    masterGain.connect(audioCtx.destination);

    // Gentle romantic progression (C - G/B - Am7 - Fmaj7)
    const chords = [
      [261.63, 329.63, 392.0, 523.25],
      [246.94, 293.66, 392.0, 493.88],
      [220.0, 261.63, 329.63, 440.0],
      [174.61, 220.0, 261.63, 329.63]
    ];
    let chordIndex = 0;
    let noteIndex = 0;

    function playNextNote() {
      if (!audioCtx || isMuted) return;
      const now = audioCtx.currentTime;
      const freq = chords[chordIndex][noteIndex];

      const osc = audioCtx.createOscillator();
      const noteGain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      noteGain.gain.setValueAtTime(0.0001, now);
      noteGain.gain.exponentialRampToValueAtTime(0.32, now + 0.08);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.2);

      osc.connect(noteGain);
      noteGain.connect(filter);
      osc.start(now);
      osc.stop(now + 2.25);

      noteIndex += 1;
      if (noteIndex >= chords[chordIndex].length) {
        noteIndex = 0;
        chordIndex = (chordIndex + 1) % chords.length;
      }
    }

    playNextNote();
    synthTimer = window.setInterval(playNextNote, 720);
  }

  function startBackgroundMusic() {
    if (musicToggle) {
      musicToggle.hidden = false;
      updateMusicButton();
    }

    if (CONFIG.musicSrc) {
      audioElement = new Audio(CONFIG.musicSrc);
      audioElement.loop = true;
      audioElement.volume = 0.35;
      audioElement.play().catch(() => {
        // Fallback silently if audio file is missing or blocked
      });
    } else {
      try {
        startSynthPad();
      } catch {
        // Ignore if Web Audio is unsupported
      }
    }
  }

  if (musicToggle) {
    musicToggle.addEventListener('click', () => {
      isMuted = !isMuted;
      if (audioElement) {
        audioElement.muted = isMuted;
      }
      if (masterGain && audioCtx) {
        masterGain.gain.setTargetAtTime(isMuted ? 0 : 0.08, audioCtx.currentTime, 0.08);
        if (!isMuted && audioCtx.state === 'suspended') {
          audioCtx.resume();
        }
      }
      updateMusicButton();
    });
  }

  window.addEventListener('beforeunload', () => {
    if (synthTimer) window.clearInterval(synthTimer);
  });

  /* ------------------------------------------------------------------------
     3. Section 1: Live Countdown
     ------------------------------------------------------------------------ */
  const cdDays = document.getElementById('cdDays');
  const cdHours = document.getElementById('cdHours');
  const cdMinutes = document.getElementById('cdMinutes');
  const cdSeconds = document.getElementById('cdSeconds');
  const countdownGrid = document.getElementById('countdownGrid');
  const countdownComplete = document.getElementById('countdownComplete');

  function pad(num) {
    return String(Math.max(0, num)).padStart(2, '0');
  }

  function updateCountdown() {
    const targetMs = Date.parse(CONFIG.weddingDateISO);
    if (Number.isNaN(targetMs)) return;

    const diff = targetMs - Date.now();
    if (diff <= 0) {
      if (countdownGrid) countdownGrid.hidden = true;
      if (countdownComplete) countdownComplete.hidden = false;
      return true;
    }

    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const minutes = Math.floor((diff % 3600000) / 60000);
    const seconds = Math.floor((diff % 60000) / 1000);

    if (cdDays) cdDays.textContent = pad(days);
    if (cdHours) cdHours.textContent = pad(hours);
    if (cdMinutes) cdMinutes.textContent = pad(minutes);
    if (cdSeconds) cdSeconds.textContent = pad(seconds);
    return false;
  }

  if (cdDays) {
    const done = updateCountdown();
    if (!done) {
      const cdInterval = window.setInterval(() => {
        if (updateCountdown()) window.clearInterval(cdInterval);
      }, 1000);
    }
  }

  /* ------------------------------------------------------------------------
     4. Section 5: Wedding Entourage Renderer
     ------------------------------------------------------------------------ */
  function createEl(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  }

  function createNameList(names) {
    const ul = createEl('ul', 'entourage-list');
    names.forEach((name) => {
      ul.appendChild(createEl('li', '', name));
    });
    return ul;
  }

  function createColumn(subtitle, names) {
    const col = createEl('div');
    col.appendChild(createEl('h4', 'entourage-subhead', subtitle));
    col.appendChild(createNameList(names));
    return col;
  }

  function renderEntourage() {
    const container = document.getElementById('entourageContainer');
    if (!container) return;

    // 1. Parents
    const parentsBlock = createEl('div', 'entourage-block reveal');
    parentsBlock.appendChild(createEl('h3', 'entourage-group-title', 'Parents of the Couple'));
    const parentsCols = createEl('div', 'entourage-columns');
    parentsCols.appendChild(createColumn('Parents of the Bride', ENTOURAGE.parentsOfBride));
    parentsCols.appendChild(createColumn('Parents of the Groom', ENTOURAGE.parentsOfGroom));
    parentsBlock.appendChild(parentsCols);
    container.appendChild(parentsBlock);

    // 2. Principal Sponsors
    const sponsorsBlock = createEl('div', 'entourage-block reveal');
    sponsorsBlock.appendChild(createEl('h3', 'entourage-group-title', 'Principal Sponsors'));
    const sponsorsCols = createEl('div', 'entourage-columns');
    sponsorsCols.appendChild(createColumn('Ninong', ENTOURAGE.ninong));
    sponsorsCols.appendChild(createColumn('Ninang', ENTOURAGE.ninang));
    sponsorsBlock.appendChild(sponsorsCols);
    container.appendChild(sponsorsBlock);

    // 3. Best Man & Maid of Honor
    const honorBlock = createEl('div', 'entourage-block stationery-card reveal');
    honorBlock.appendChild(createEl('h3', 'entourage-group-title', 'Honor Attendants'));
    const honorCols = createEl('div', 'entourage-columns');
    honorCols.appendChild(createColumn('Best Man', ENTOURAGE.bestMan));
    honorCols.appendChild(createColumn('Maid of Honor', ENTOURAGE.maidOfHonor));
    honorBlock.appendChild(honorCols);
    container.appendChild(honorBlock);

    // 4. Groomsmen & Bridesmaids
    const partyBlock = createEl('div', 'entourage-block reveal');
    partyBlock.appendChild(createEl('h3', 'entourage-group-title', 'Groomsmen & Bridesmaids'));
    const partyCols = createEl('div', 'entourage-columns');
    partyCols.appendChild(createColumn('Groomsmen', ENTOURAGE.groomsmen));
    partyCols.appendChild(createColumn('Bridesmaids', ENTOURAGE.bridesmaids));
    partyBlock.appendChild(partyCols);
    container.appendChild(partyBlock);

    // 5. Secondary Sponsors (Candle, Veil, Cord)
    const secBlock = createEl('div', 'entourage-block reveal');
    secBlock.appendChild(createEl('h3', 'entourage-group-title', 'Secondary Sponsors'));
    const secGrid = createEl('div', 'entourage-pair-grid');
    ENTOURAGE.secondarySponsors.forEach((group) => {
      const card = createEl('div', 'entourage-pair-card');
      card.appendChild(createEl('h4', 'entourage-subhead', group.role));
      card.appendChild(createNameList(group.names));
      secGrid.appendChild(card);
    });
    secBlock.appendChild(secGrid);
    container.appendChild(secBlock);

    // 6. Flower Girls & Bearers
    const littleBlock = createEl('div', 'entourage-block reveal');
    littleBlock.appendChild(createEl('h3', 'entourage-group-title', 'Flower Girls & Bearers'));
    const littleCols = createEl('div', 'entourage-columns');
    littleCols.appendChild(createColumn('Flower Girls', ENTOURAGE.flowerGirls));

    const bearersCol = createEl('div');
    bearersCol.appendChild(createEl('h4', 'entourage-subhead', 'Ring, Coin & Bible Bearers'));
    const bearerList = createEl('ul', 'entourage-list');
    ENTOURAGE.ringBearer.forEach((n) => bearerList.appendChild(createEl('li', '', `Ring Bearer: ${n}`)));
    ENTOURAGE.coinBearer.forEach((n) => bearerList.appendChild(createEl('li', '', `Coin Bearer: ${n}`)));
    ENTOURAGE.bibleBearer.forEach((n) => bearerList.appendChild(createEl('li', '', `Bible Bearer: ${n}`)));
    bearersCol.appendChild(bearerList);

    littleCols.appendChild(bearersCol);
    littleBlock.appendChild(littleCols);
    container.appendChild(littleBlock);
  }

  renderEntourage();

  /* ------------------------------------------------------------------------
     5. Scroll Fade-In Animations (IntersectionObserver + Reduced Motion)
     ------------------------------------------------------------------------ */
  const revealEls = document.querySelectorAll('.reveal');
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  } else {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );
    revealEls.forEach((el) => observer.observe(el));
  }

  /* ------------------------------------------------------------------------
     6. Section 7: Lightweight Gallery Lightbox
     ------------------------------------------------------------------------ */
  const galleryButtons = Array.from(document.querySelectorAll('.gallery-item'));
  const lightbox = document.getElementById('lightbox');
  const lbImage = document.getElementById('lbImage');
  const lbCaption = document.getElementById('lbCaption');
  const lbClose = document.getElementById('lbClose');
  const lbPrev = document.getElementById('lbPrev');
  const lbNext = document.getElementById('lbNext');
  let activeIndex = 0;
  let lastFocusedEl = null;

  function showSlide(index) {
    if (!galleryButtons.length || !lbImage || !lbCaption) return;
    activeIndex = (index + galleryButtons.length) % galleryButtons.length;
    const btn = galleryButtons[activeIndex];
    const img = btn.querySelector('img');
    if (!img) return;
    lbImage.src = img.src;
    lbImage.alt = img.alt;
    lbCaption.textContent = btn.dataset.caption || '';
  }

  function openLightbox(index) {
    if (!lightbox) return;
    lastFocusedEl = document.activeElement;
    showSlide(index);
    lightbox.hidden = false;
    document.body.style.overflow = 'hidden';
    if (lbClose) lbClose.focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
    }
  }

  galleryButtons.forEach((btn, idx) => {
    btn.addEventListener('click', () => openLightbox(idx));
  });

  if (lbClose) lbClose.addEventListener('click', closeLightbox);
  if (lbPrev) lbPrev.addEventListener('click', () => showSlide(activeIndex - 1));
  if (lbNext) lbNext.addEventListener('click', () => showSlide(activeIndex + 1));

  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (!lightbox || lightbox.hidden) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') showSlide(activeIndex - 1);
    if (e.key === 'ArrowRight') showSlide(activeIndex + 1);
  });
})();
