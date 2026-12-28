import './style.css';
import * as THREE from 'three';
import { sound } from './audio.js';
import { QUIZ_QUESTIONS } from './data/quizQuestions.js';
import { TRASH_CATALOG, createTrashMesh, BIN_TYPES } from './data/trashItems.js';
import { createEnvironment } from './scene/environment.js';
import { createSortingBins } from './scene/bins.js';
import { createPlayer } from './scene/player.js';
import { createParticleSystem } from './scene/particles.js';
import {
  getSavedPlayerName,
  saveCurrentPlayerName,
  loadLeaderboard,
  recordPlayerScore,
  clearLeaderboard
} from './leaderboard.js';
import { createMobaJoystick } from './joystick.js';
import { VOCAB_LIBRARY, GRAMMAR_LIBRARY } from './data/libraryData.js';
import { LUCIDE_ICON_MAP, lucideSvg, CUSTOM_SVGS, initStaticIcons } from './icons.js';

// --- GAME CONSTANTS ---
const TOTAL_TRASH_COUNT = 19;
const QUIZ_TRASH_COUNT = 7;
const INITIAL_TIME_SECONDS = 180; // 3:00 to Giao Thừa
const INITIAL_TEMP = 1.50;
const MIN_TEMP = 0.85;
const MAX_TEMP = 2.50;

// --- THREE.JS SCENE SETUP ---
const container = document.getElementById('game-canvas-container');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x2a1f2d);
scene.fog = new THREE.Fog(0x2a1f2d, 22, 54);

const camera = new THREE.PerspectiveCamera(44, window.innerWidth / window.innerHeight, 0.1, 120);
const cameraOffset = new THREE.Vector3(0, 12.2, 12.6);
camera.position.set(0, 13, 15);

const isMobileDevice =
  window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 900;

const renderer = new THREE.WebGLRenderer({
  antialias: !isMobileDevice || window.devicePixelRatio <= 2,
  powerPreference: 'high-performance'
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobileDevice ? 1.5 : 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
container.appendChild(renderer.domElement);

// Prevent Zalo / Messenger In-App Browser pull-to-refresh when touching 3D canvas
container.addEventListener(
  'touchmove',
  (e) => {
    e.preventDefault();
  },
  { passive: false }
);

// Build 3D World
const env = createEnvironment(scene);
const binSystem = createSortingBins(scene, env.obstacles);
const player = createPlayer(scene);
const particles = createParticleSystem(scene);

// Click-to-move target indicator ring (PC mouse click)
const clickMarker = new THREE.Mesh(
  new THREE.RingGeometry(0.2, 0.3, 20),
  new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0 })
);
clickMarker.rotation.x = -Math.PI / 2;
clickMarker.position.y = 0.03;
scene.add(clickMarker);

// --- DOM REFERENCES ---
const dom = {
  hudPlayerName: document.getElementById('hud-player-name'),
  btnSwitchPlayerHud: document.getElementById('btn-switch-player-hud'),
  btnOpenLibHud: document.getElementById('btn-open-library-hud'),
  btnOpenLbHud: document.getElementById('btn-open-leaderboard-hud'),

  progressText: document.getElementById('hud-progress-text'),
  progressBar: document.getElementById('hud-progress-bar'),
  timer: document.getElementById('hud-timer'),
  score: document.getElementById('hud-score'),
  tempText: document.getElementById('hud-temp-text'),
  tempBar: document.getElementById('hud-temp-bar'),
  btnSound: document.getElementById('btn-sound-toggle'),
  btnAction: document.getElementById('btn-action'),
  carryingIcon: document.getElementById('carrying-icon'),
  carryingName: document.getElementById('carrying-name'),
  toastContainer: document.getElementById('toast-container'),

  // MOBA Mobile Touch UI
  joystickZone: document.getElementById('joystick-zone'),
  joystickBase: document.getElementById('joystick-base'),
  joystickKnob: document.getElementById('joystick-knob'),
  mobaCarryingPill: document.getElementById('moba-carrying-pill'),

  // Floating 3D Proximity Label (Tappable)
  proxLabel: document.getElementById('proximity-label'),
  proxCard: document.getElementById('proximity-card'),
  proxQuizBadge: document.getElementById('proximity-quiz-badge'),
  proxTitleEN: document.getElementById('proximity-title-en'),
  proxTitleVI: document.getElementById('proximity-title-vi'),
  proxHint: document.getElementById('proximity-action-hint'),

  // Start & Login Modal
  startModal: document.getElementById('start-modal'),
  playerNameInput: document.getElementById('player-name-input'),
  btnClearName: document.getElementById('btn-clear-name'),
  loginErrorMsg: document.getElementById('login-error-msg'),
  startLbCount: document.getElementById('start-lb-count'),
  startLbPreview: document.getElementById('start-lb-preview'),
  btnOpenLbStart: document.getElementById('btn-open-leaderboard-start'),
  btnOpenLibStart: document.getElementById('btn-open-library-start'),
  btnStart: document.getElementById('btn-start-game'),

  // Mobile-Compatible Library Modal
  libModal: document.getElementById('library-modal'),
  libContentBody: document.getElementById('library-content-body'),
  libVocabToolbar: document.getElementById('lib-vocab-toolbar'),
  libWasteToolbar: document.getElementById('lib-waste-toolbar'),
  libSearchInput: document.getElementById('lib-search-input'),
  btnCloseLib: document.getElementById('btn-close-library'),
  btnCloseLibBottom: document.getElementById('btn-close-library-bottom'),

  // Quiz Modal
  quizModal: document.getElementById('quiz-modal'),
  quizCategory: document.getElementById('quiz-category'),
  quizItemContext: document.getElementById('quiz-item-context'),
  quizQuestion: document.getElementById('quiz-question'),
  quizOptions: document.getElementById('quiz-options'),
  quizFeedback: document.getElementById('quiz-feedback'),
  quizFeedbackHeader: document.getElementById('quiz-feedback-header'),
  quizExplanationEN: document.getElementById('quiz-explanation-en'),
  quizExplanationVI: document.getElementById('quiz-explanation-vi'),
  btnQuizContinue: document.getElementById('btn-quiz-continue'),

  // End Modal
  endModal: document.getElementById('end-modal'),
  endBadge: document.getElementById('end-badge'),
  endTitle: document.getElementById('end-title'),
  endSubtitle: document.getElementById('end-subtitle'),
  endRankBanner: document.getElementById('end-rank-banner'),
  endStatClean: document.getElementById('end-stat-clean'),
  endStatTemp: document.getElementById('end-stat-temp'),
  endStatScore: document.getElementById('end-stat-score'),
  endScoreBreakdown: document.getElementById('end-score-breakdown'),
  endQuizSummary: document.getElementById('end-quiz-summary'),
  endLbList: document.getElementById('end-lb-list'),
  btnOpenLbEnd: document.getElementById('btn-open-leaderboard-end'),
  btnAdmireFireworks: document.getElementById('btn-admire-fireworks'),
  btnSwitchPlayerEnd: document.getElementById('btn-switch-player-end'),
  btnPlayAgain: document.getElementById('btn-play-again'),

  // Full Leaderboard Modal
  lbModal: document.getElementById('leaderboard-modal'),
  fullLbList: document.getElementById('full-leaderboard-list'),
  btnCloseLb: document.getElementById('btn-close-leaderboard'),
  btnCloseLbBottom: document.getElementById('btn-close-leaderboard-bottom'),
  btnResetLb: document.getElementById('btn-reset-leaderboard'),
  btnLbSwitchPlayer: document.getElementById('btn-lb-switch-player')
};

// Initialize MOBA Virtual Joystick
const joystick = createMobaJoystick({
  zoneEl: dom.joystickZone,
  baseEl: dom.joystickBase,
  knobEl: dom.joystickKnob
});

// Auto-enable touch UI on any touch screen (including large iPads/tablets)
window.addEventListener(
  'touchstart',
  () => {
    document.body.classList.add('force-touch-ui');
  },
  { once: true, passive: true }
);

// --- GAME STATE ---
const state = {
  phase: 'START', // 'START' | 'PLAYING' | 'QUIZ' | 'PAUSED_LB' | 'WON' | 'LOST'
  phaseBeforeLb: 'START',
  playerName: getSavedPlayerName(),
  trashEntities: [],
  sortedCount: 0,
  totalCount: TOTAL_TRASH_COUNT,
  timeLeft: INITIAL_TIME_SECONDS,
  lastTickSecond: INITIAL_TIME_SECONDS,
  globalTemp: INITIAL_TEMP,
  score: 0,
  carriedItem: null,
  nearestTrash: null,
  activeBin: null,
  quizDeck: [],
  quizzesAnswered: 0,
  quizzesCorrect: 0,
  quizAwaitingContinue: false,
  fireworkTimer: 0,
  clickTarget: null,
  markerAlpha: 0
};

const keys = {};

// Pre-fill saved player name on boot
if (state.playerName) {
  dom.playerNameInput.value = state.playerName;
  dom.hudPlayerName.textContent = state.playerName;
}

// --- HELPER: ESCAPE HTML & FORMAT TIME ---
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatTime(sec) {
  const m = Math.floor(Math.max(0, sec) / 60);
  const s = Math.floor(Math.max(0, sec) % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Render all static Lucide & custom Tet vector icons in index.html
initStaticIcons();

// --- RENDER LEADERBOARD UI ---
function getRankMedal(rank) {
  if (rank === 1) return CUSTOM_SVGS.medal1('w-5 h-5 inline-block shrink-0');
  if (rank === 2) return CUSTOM_SVGS.medal2('w-5 h-5 inline-block shrink-0');
  if (rank === 3) return CUSTOM_SVGS.medal3('w-5 h-5 inline-block shrink-0');
  return `<span class="text-xs font-black text-slate-300">#${rank}</span>`;
}

function renderLeaderboardRows(entries, limit = null) {
  if (!entries || entries.length === 0) {
    return `
      <div class="rounded-xl bg-white/5 border border-white/10 px-3 py-3 text-center text-slate-400 text-xs">
        Chưa có người chơi nào ghi điểm. Hãy nhập tên và trở thành Top 1 đầu tiên!
      </div>
    `;
  }

  const slice = limit ? entries.slice(0, limit) : entries;
  const activeKey = (state.playerName || '').trim().toLowerCase();
  const tempSvg = lucideSvg(LUCIDE_ICON_MAP.ThermometerSun, 'w-3 h-3 inline-block text-orange-300 -mt-0.5');
  const clockSvg = lucideSvg(LUCIDE_ICON_MAP.Clock, 'w-3 h-3 inline-block text-emerald-300 -mt-0.5');

  return slice
    .map((entry, idx) => {
      const rank = idx + 1;
      const isMe = activeKey && entry.name.toLowerCase() === activeKey;
      const rowStyle = isMe
        ? 'bg-amber-400/20 border-amber-300/70'
        : rank === 1
          ? 'bg-yellow-500/12 border-yellow-400/40'
          : 'bg-white/5 border-white/10';

      return `
        <div class="flex items-center justify-between gap-2 rounded-xl border px-3 py-2 ${rowStyle}">
          <div class="flex items-center gap-2 min-w-0">
            <span class="w-6 flex items-center justify-center shrink-0">${getRankMedal(rank)}</span>
            <div class="min-w-0">
              <div class="font-extrabold text-white truncate flex items-center gap-1.5">
                <span class="truncate">${escapeHtml(entry.name)}</span>
                ${isMe ? '<span class="rounded bg-amber-400 px-1.5 py-0.2 text-[9px] font-black text-slate-950 shrink-0">BẠN</span>' : ''}
              </div>
              <div class="text-[10px] text-slate-300 flex items-center gap-1 flex-wrap">
                <span>Dọn ${entry.cleanPct}%</span>
                <span>•</span>
                <span class="inline-flex items-center gap-0.5">${tempSvg} +${Number(entry.globalTemp).toFixed(2)}°C</span>
                <span>•</span>
                <span>Quiz ${entry.quizzesCorrect ?? 0}/${entry.quizzesAnswered ?? 0}</span>
              </div>
            </div>
          </div>
          <div class="text-right shrink-0">
            <div class="text-sm font-black text-amber-300 tabular-nums">${entry.score} đ</div>
            <div class="text-[10px] text-emerald-300 tabular-nums inline-flex items-center gap-1">${clockSvg} dư ${formatTime(entry.timeLeft || 0)}</div>
          </div>
        </div>
      `;
    })
    .join('');
}

function refreshAllLeaderboardViews() {
  const entries = loadLeaderboard();
  dom.startLbCount.textContent = entries.length;
  dom.startLbPreview.innerHTML = renderLeaderboardRows(entries, 3);
  dom.endLbList.innerHTML = renderLeaderboardRows(entries, 5);
  dom.fullLbList.innerHTML = renderLeaderboardRows(entries, null);
}

refreshAllLeaderboardViews();

// --- OPEN / CLOSE LEADERBOARD & SWITCH PLAYER ---
function openLeaderboardModal() {
  if (state.phase === 'PAUSED_LB') return;
  state.phaseBeforeLb = state.phase;
  if (state.phase === 'PLAYING') {
    state.phase = 'PAUSED_LB';
    joystick.reset();
  }
  refreshAllLeaderboardViews();
  dom.lbModal.classList.remove('hidden');
  dom.lbModal.classList.add('flex');
}

function closeLeaderboardModal() {
  dom.lbModal.classList.add('hidden');
  dom.lbModal.classList.remove('flex');
  if (state.phase === 'PAUSED_LB') {
    state.phase = state.phaseBeforeLb;
  }
}

function openSwitchPlayerScreen(clearInput = true) {
  joystick.reset();
  dom.libModal.classList.add('hidden');
  dom.libModal.classList.remove('flex');
  dom.lbModal.classList.add('hidden');
  dom.lbModal.classList.remove('flex');
  dom.endModal.classList.add('hidden');
  dom.endModal.classList.remove('flex');
  dom.quizModal.classList.add('hidden');
  dom.quizModal.classList.remove('flex');

  state.phase = 'START';
  refreshAllLeaderboardViews();

  if (clearInput) {
    dom.playerNameInput.value = '';
  } else {
    dom.playerNameInput.value = state.playerName || '';
  }
  dom.loginErrorMsg.classList.add('hidden');
  dom.loginErrorMsg.classList.remove('flex');
  dom.startModal.classList.remove('hidden');
  setTimeout(() => dom.playerNameInput.focus(), 60);
}

// --- MOBILE-COMPATIBLE UNIT 5 & WASTE SORTING LIBRARY ---
const libState = {
  tab: 'vocab', // 'vocab' | 'grammar' | 'waste'
  searchQuery: '',
  wasteFilter: 'ALL',
  phaseBeforeLib: 'START'
};

function speakEnglish(text) {
  sound.playTick();
  if ('speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'en-US';
      utter.rate = 0.94;
      window.speechSynthesis.speak(utter);
    } catch {
      // Ignore if device browser blocks TTS
    }
  }
}

function renderLibraryContent() {
  // Update active tab styling
  document.querySelectorAll('.lib-tab-btn').forEach((btn) => {
    const isActive = btn.dataset.libTab === libState.tab;
    btn.className = isActive
      ? 'lib-tab-btn min-h-[42px] rounded-xl text-xs sm:text-sm font-extrabold transition cursor-pointer bg-amber-400 text-slate-950 shadow inline-flex items-center justify-center gap-1.5'
      : 'lib-tab-btn min-h-[42px] rounded-xl text-xs sm:text-sm font-extrabold transition cursor-pointer text-slate-200 hover:bg-white/10 inline-flex items-center justify-center gap-1.5';
  });

  dom.libVocabToolbar.classList.toggle('hidden', libState.tab !== 'vocab');
  dom.libWasteToolbar.classList.toggle('hidden', libState.tab !== 'waste');

  const speakerIcon = lucideSvg(LUCIDE_ICON_MAP.Volume2, 'w-3.5 h-3.5 inline-block shrink-0');
  const flagEN = CUSTOM_SVGS.flagEN('w-4 h-3 inline-block shrink-0 rounded-[2px] mt-0.5');
  const flagVN = CUSTOM_SVGS.flagVN('w-4 h-3 inline-block shrink-0 rounded-[2px] mt-0.5');

  if (libState.tab === 'vocab') {
    const q = libState.searchQuery.trim().toLowerCase();
    const filtered = VOCAB_LIBRARY.filter(
      (item) =>
        !q ||
        item.word.toLowerCase().includes(q) ||
        item.meaningVI.toLowerCase().includes(q) ||
        item.exampleEN.toLowerCase().includes(q)
    );

    if (filtered.length === 0) {
      dom.libContentBody.innerHTML = `
        <div class="rounded-2xl bg-white/5 border border-white/10 p-5 text-center text-sm text-slate-400">
          Không tìm thấy từ vựng phù hợp với "${escapeHtml(libState.searchQuery)}".
        </div>
      `;
      return;
    }

    dom.libContentBody.innerHTML = filtered
      .map(
        (v) => `
        <div class="rounded-2xl bg-white/6 border border-amber-300/25 p-3.5 sm:p-4 space-y-1.5">
          <div class="flex items-start justify-between gap-2">
            <div>
              <div class="flex flex-wrap items-center gap-1.5">
                <span class="text-base sm:text-lg font-black text-amber-300">${escapeHtml(v.word)}</span>
                <span class="text-xs text-slate-300 font-mono">${escapeHtml(v.ipa)}</span>
                <span class="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-bold text-amber-200">${escapeHtml(v.pos)}</span>
              </div>
              <div class="text-sm font-bold text-emerald-300 mt-0.5">${escapeHtml(v.meaningVI)}</div>
            </div>
            <button
              type="button"
              data-speak="${escapeHtml(v.word.replace(/\s*\(.*?\)/, ''))}"
              class="speak-btn shrink-0 min-h-[40px] min-w-[44px] rounded-xl bg-amber-400/20 hover:bg-amber-400/35 active:scale-95 border border-amber-300/50 px-3 py-1.5 text-xs font-extrabold text-amber-200 cursor-pointer inline-flex items-center gap-1.5"
            >
              ${speakerIcon}
              <span>Đọc</span>
            </button>
          </div>
          <div class="rounded-xl bg-slate-950/60 border border-white/10 px-3 py-2 text-xs space-y-1">
            <div class="text-slate-100 font-medium flex items-start gap-2">${flagEN} <span>${escapeHtml(v.exampleEN)}</span></div>
            <div class="text-amber-200/90 flex items-start gap-2">${flagVN} <span>${escapeHtml(v.exampleVI)}</span></div>
          </div>
        </div>
      `
      )
      .join('');
  } else if (libState.tab === 'grammar') {
    const compassIcon = lucideSvg(LUCIDE_ICON_MAP.Compass, 'w-4 h-4 inline-block text-amber-300 shrink-0');
    dom.libContentBody.innerHTML = GRAMMAR_LIBRARY.map(
      (g) => `
        <div class="rounded-2xl bg-white/6 border border-amber-300/25 p-3.5 sm:p-4 space-y-2.5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h3 class="text-sm sm:text-base font-black text-amber-300">${escapeHtml(g.title)}</h3>
            <span class="rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold ${g.badgeColor}">${escapeHtml(g.badge)}</span>
          </div>
          <div class="rounded-xl bg-slate-950/80 border border-amber-400/30 px-3 py-2 text-xs sm:text-sm font-mono font-bold text-yellow-200 flex items-center gap-2">
            ${compassIcon}
            <span>Công thức: ${escapeHtml(g.formula)}</span>
          </div>
          <ul class="list-disc list-inside space-y-1 text-xs sm:text-sm text-slate-200 leading-relaxed">
            ${g.usageVI.map((u) => `<li>${escapeHtml(u)}</li>`).join('')}
          </ul>
          <div class="space-y-1.5">
            ${g.examples
              .map(
                (ex) => `
              <div class="rounded-xl bg-slate-950/60 border border-white/10 px-3 py-2 text-xs flex items-start justify-between gap-2">
                <div class="space-y-1">
                  <div class="font-bold text-white flex items-start gap-2">${flagEN} <span>${escapeHtml(ex.en)}</span></div>
                  <div class="text-amber-200/90 flex items-start gap-2">${flagVN} <span>${escapeHtml(ex.vi)}</span></div>
                </div>
                <button
                  type="button"
                  data-speak="${escapeHtml(ex.en)}"
                  class="speak-btn shrink-0 min-h-[36px] min-w-[38px] rounded-lg bg-white/10 hover:bg-white/20 active:scale-95 px-2 py-1 text-xs text-amber-200 cursor-pointer inline-flex items-center justify-center"
                  title="Nghe câu ví dụ"
                >
                  ${speakerIcon}
                </button>
              </div>
            `
              )
              .join('')}
          </div>
        </div>
      `
    ).join('');
  } else {
    // Waste Sorting Guide Tab
    document.querySelectorAll('.waste-filter-btn').forEach((btn) => {
      const active = btn.dataset.wasteFilter === libState.wasteFilter;
      if (active) {
        btn.classList.add('ring-2', 'ring-amber-300', 'scale-102');
      } else {
        btn.classList.remove('ring-2', 'ring-amber-300', 'scale-102');
      }
    });

    const items = TRASH_CATALOG.filter(
      (item) => libState.wasteFilter === 'ALL' || item.category === libState.wasteFilter
    );
    const globeIcon = lucideSvg(LUCIDE_ICON_MAP.Globe, 'w-3.5 h-3.5 inline-block text-emerald-300 shrink-0 mt-0.5');

    dom.libContentBody.innerHTML = items
      .map((item) => {
        const binMeta =
          item.category === BIN_TYPES.ORGANIC
            ? {
                icon: lucideSvg(LUCIDE_ICON_MAP.Leaf, 'w-3.5 h-3.5'),
                label: 'Thùng Xanh Lá • ORGANIC (Hữu cơ)',
                style: 'bg-green-600/25 border-green-400/50 text-green-300'
              }
            : item.category === BIN_TYPES.RECYCLE
              ? {
                  icon: lucideSvg(LUCIDE_ICON_MAP.Recycle, 'w-3.5 h-3.5'),
                  label: 'Thùng Xanh Dương • RECYCLE (Tái chế)',
                  style: 'bg-blue-600/25 border-blue-400/50 text-blue-300'
                }
              : {
                  icon: lucideSvg(LUCIDE_ICON_MAP.TriangleAlert, 'w-3.5 h-3.5'),
                  label: 'Thùng Đỏ • HAZARDOUS (Độc hại)',
                  style: 'bg-red-600/25 border-red-400/50 text-red-300'
                };

        return `
          <div class="rounded-2xl bg-white/6 border border-white/15 p-3.5 flex flex-col gap-2">
            <div class="flex items-start justify-between gap-2">
              <div>
                <div class="text-sm sm:text-base font-black text-white">${escapeHtml(item.nameEN)}</div>
                <div class="text-xs sm:text-sm font-bold text-amber-200">${escapeHtml(item.nameVI)}</div>
              </div>
              <button
                type="button"
                data-speak="${escapeHtml(item.nameEN)}"
                class="speak-btn shrink-0 min-h-[38px] min-w-[42px] rounded-xl bg-amber-400/15 hover:bg-amber-400/30 active:scale-95 border border-amber-300/40 px-2.5 py-1 text-xs font-bold text-amber-200 cursor-pointer inline-flex items-center justify-center"
              >
                ${speakerIcon}
              </button>
            </div>
            <div>
              <span class="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold ${binMeta.style}">
                ${binMeta.icon}
                <span>${binMeta.label}</span>
              </span>
            </div>
            <p class="text-xs text-slate-200 bg-slate-950/60 rounded-xl px-3 py-2 border border-white/10 flex items-start gap-2">
              ${globeIcon}
              <span>${escapeHtml(item.tip)}</span>
            </p>
          </div>
        `;
      })
      .join('');
  }

  // Bind pronunciation buttons
  dom.libContentBody.querySelectorAll('.speak-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      speakEnglish(btn.dataset.speak || '');
    });
  });
}

function openLibraryModal(defaultTab = null) {
  if (defaultTab) libState.tab = defaultTab;
  if (state.phase !== 'PAUSED_LIB') {
    libState.phaseBeforeLib = state.phase;
    if (state.phase === 'PLAYING') {
      state.phase = 'PAUSED_LIB';
      joystick.reset();
    }
  }
  renderLibraryContent();
  dom.libContentBody.scrollTop = 0;
  dom.libModal.classList.remove('hidden');
  dom.libModal.classList.add('flex');
}

function closeLibraryModal() {
  if ('speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
  dom.libModal.classList.add('hidden');
  dom.libModal.classList.remove('flex');
  if (state.phase === 'PAUSED_LIB') {
    state.phase = libState.phaseBeforeLib;
  }
}

// --- TOAST NOTIFICATIONS ---
function showToast(title, subtitle, tone = 'success') {
  const colors = {
    success: 'bg-emerald-950/95 border-emerald-400 text-emerald-200',
    error: 'bg-red-950/95 border-red-400 text-red-200',
    info: 'bg-amber-950/95 border-amber-400 text-amber-200'
  };
  const iconHtml =
    tone === 'success'
      ? lucideSvg(LUCIDE_ICON_MAP.CheckCircle2, 'w-4 h-4 text-emerald-300 shrink-0')
      : tone === 'error'
        ? lucideSvg(LUCIDE_ICON_MAP.Wind, 'w-4 h-4 text-rose-300 shrink-0')
        : CUSTOM_SVGS.lantern('w-4 h-4 shrink-0');

  dom.toastContainer.innerHTML = `
    <div class="toast-animate rounded-2xl border-2 px-4 py-2 text-center shadow-2xl ${colors[tone] || colors.info}">
      <div class="text-xs sm:text-sm font-black inline-flex items-center justify-center gap-1.5">${iconHtml}<span>${escapeHtml(title)}</span></div>
      ${subtitle ? `<div class="text-[11px] sm:text-xs opacity-90 mt-0.5">${escapeHtml(subtitle)}</div>` : ''}
    </div>
  `;
}

// --- SPAWN 19 SCATTERED 3D TRASH ITEMS ---
function spawnTrashItems() {
  state.trashEntities.forEach((ent) => {
    if (ent.mesh.parent) ent.mesh.parent.remove(ent.mesh);
  });
  state.trashEntities = [];

  const candidateSpots = shuffle([
    [-5.6, -7.8], [-3.8, -7.6], [3.7, -7.7], [5.8, -7.5],
    [-5.8, -5.2], [-3.5, -5.0], [3.5, -5.1], [5.9, -5.3],
    [0.0, -4.3],
    [-8.8, -1.2], [-4.2, -1.3], [-1.5, -1.5], [1.8, -1.4], [5.4, -1.3],
    [-8.7, 4.8], [-5.2, 5.2], [-2.2, 3.6], [0.4, 4.4],
    [-7.2, 7.8], [-3.8, 8.1], [-0.4, 7.6], [3.1, 7.9], [6.8, 7.8], [8.8, 6.6]
  ]);

  const catalogPool = [
    ...TRASH_CATALOG,
    ...shuffle(TRASH_CATALOG).slice(0, TOTAL_TRASH_COUNT - TRASH_CATALOG.length)
  ];
  const selectedTemplates = shuffle(catalogPool).slice(0, TOTAL_TRASH_COUNT);

  const quizIndices = new Set(
    shuffle([...Array(TOTAL_TRASH_COUNT).keys()]).slice(0, QUIZ_TRASH_COUNT)
  );

  selectedTemplates.forEach((tpl, idx) => {
    const isQuizItem = quizIndices.has(idx);
    const mesh = createTrashMesh(tpl.typeId, isQuizItem);

    const [bx, bz] = candidateSpots[idx];
    const jitterX = bx + (Math.random() - 0.5) * 0.65;
    const jitterZ = bz + (Math.random() - 0.5) * 0.65;
    const floorY = jitterZ < -3.35 ? 0.14 : 0.0;

    mesh.position.set(jitterX, floorY, jitterZ);
    mesh.rotation.y = Math.random() * Math.PI * 2;
    scene.add(mesh);

    state.trashEntities.push({
      id: idx,
      ...tpl,
      isQuizItem,
      quizTriggered: false,
      sorted: false,
      mesh,
      floorY
    });
  });
}

// --- LOGIN VALIDATION & START NEW GAME ---
function handleLoginAndStart() {
  const enteredName = dom.playerNameInput.value.trim();
  if (!enteredName) {
    dom.loginErrorMsg.classList.remove('hidden');
    dom.loginErrorMsg.classList.add('flex');
    dom.playerNameInput.classList.remove('shake-error');
    void dom.playerNameInput.offsetWidth;
    dom.playerNameInput.classList.add('shake-error');
    dom.playerNameInput.focus();
    return;
  }

  dom.loginErrorMsg.classList.add('hidden');
  dom.loginErrorMsg.classList.remove('flex');
  state.playerName = saveCurrentPlayerName(enteredName);
  dom.hudPlayerName.textContent = state.playerName;
  startNewGame();
}

function startNewGame() {
  if (!state.playerName) {
    openSwitchPlayerScreen(false);
    return;
  }

  sound.init();
  sound.startBGM();
  joystick.reset();

  particles.clearAll();
  if (state.carriedItem && state.carriedItem.mesh.parent) {
    state.carriedItem.mesh.parent.remove(state.carriedItem.mesh);
  }

  state.phase = 'PLAYING';
  state.sortedCount = 0;
  state.timeLeft = INITIAL_TIME_SECONDS;
  state.lastTickSecond = INITIAL_TIME_SECONDS;
  state.globalTemp = INITIAL_TEMP;
  state.score = 0;
  state.carriedItem = null;
  state.nearestTrash = null;
  state.activeBin = null;
  state.quizDeck = shuffle(QUIZ_QUESTIONS);
  state.quizzesAnswered = 0;
  state.quizzesCorrect = 0;
  state.quizAwaitingContinue = false;
  state.clickTarget = null;

  player.root.position.set(0, 0, 1.8);

  spawnTrashItems();
  updateHUD();
  updateActionButtonsUI();

  dom.startModal.classList.add('hidden');
  dom.endModal.classList.add('hidden');
  dom.endModal.classList.remove('flex');
  dom.quizModal.classList.add('hidden');
  dom.quizModal.classList.remove('flex');

  showToast(
    `Xin chào ${state.playerName}!`,
    'Hãy nhặt và phân loại sạch 19 món rác Tết trước Giao Thừa để đua Top!',
    'info'
  );
}

// --- HUD & MOBA ACTION ORB UPDATES ---
function updateHUD() {
  const pct = Math.round((state.sortedCount / state.totalCount) * 100);
  dom.progressText.textContent = `${pct}% (${state.sortedCount}/${state.totalCount})`;
  dom.progressBar.style.width = `${pct}%`;

  dom.timer.textContent = formatTime(state.timeLeft);
  if (state.timeLeft <= 20) {
    dom.timer.classList.add('text-rose-400', 'animate-pulse');
    dom.timer.classList.remove('text-white');
  } else {
    dom.timer.classList.remove('text-rose-400', 'animate-pulse');
    dom.timer.classList.add('text-white');
  }

  dom.score.textContent = state.score;

  dom.tempText.textContent = `+${state.globalTemp.toFixed(2)}°C`;
  const tempNorm = THREE.MathUtils.clamp((state.globalTemp - MIN_TEMP) / (MAX_TEMP - MIN_TEMP), 0.04, 1);
  dom.tempBar.style.width = `${Math.round(tempNorm * 100)}%`;

  if (state.globalTemp >= 2.0) {
    dom.tempText.className = 'text-red-400 font-extrabold tabular-nums animate-pulse';
  } else if (state.globalTemp <= 1.25) {
    dom.tempText.className = 'text-sky-300 font-extrabold tabular-nums';
  } else {
    dom.tempText.className = 'text-amber-300 font-extrabold tabular-nums';
  }
}

function updateActionButtonsUI() {
  const rotateSvg = lucideSvg(LUCIDE_ICON_MAP.RotateCcw, 'w-4 h-4 shrink-0');
  const handSvg = lucideSvg(LUCIDE_ICON_MAP.Hand, 'w-4 h-4 shrink-0');
  const pointerSvg = lucideSvg(LUCIDE_ICON_MAP.Pointer, 'w-4 h-4 text-amber-300 shrink-0');
  const trashBinSvg = lucideSvg(LUCIDE_ICON_MAP.Trash2, 'w-4 h-4 shrink-0');

  if (state.phase === 'WON' || state.phase === 'LOST') {
    dom.btnAction.innerHTML = `${rotateSvg}<span>Chơi Lại</span>`;
    dom.mobaCarryingPill.innerHTML = `${rotateSvg}<span>Chạm vào đây để Chơi Lại</span>`;
    return;
  }

  if (!state.carriedItem) {
    dom.carryingIcon.innerHTML = handSvg;
    dom.carryingName.textContent = 'Empty (Chưa cầm rác)';
    dom.btnAction.innerHTML = `${handSvg}<span>Pick Up (Space)</span>`;
    dom.mobaCarryingPill.innerHTML = state.nearestTrash
      ? `${pointerSvg}<span>Chạm vào rác / nhãn nổi để nhặt</span>`
      : `${pointerSvg}<span>Chạm trực tiếp vào rác để nhặt</span>`;
  } else {
    const catIcon =
      state.carriedItem.category === BIN_TYPES.ORGANIC
        ? lucideSvg(LUCIDE_ICON_MAP.Leaf, 'w-4 h-4 text-green-300 shrink-0')
        : state.carriedItem.category === BIN_TYPES.RECYCLE
          ? lucideSvg(LUCIDE_ICON_MAP.Recycle, 'w-4 h-4 text-blue-300 shrink-0')
          : lucideSvg(LUCIDE_ICON_MAP.TriangleAlert, 'w-4 h-4 text-red-300 shrink-0');

    dom.carryingIcon.innerHTML = catIcon;
    dom.carryingName.textContent = `${state.carriedItem.nameEN} (${state.carriedItem.nameVI})`;
    dom.btnAction.innerHTML = state.activeBin
      ? `${trashBinSvg}<span>Sort in Bin (Space)</span>`
      : `${handSvg}<span>Drop Item (Space)</span>`;
    dom.mobaCarryingPill.innerHTML = state.activeBin
      ? `${pointerSvg}<span>Chạm thùng ${state.activeBin.category} để bỏ</span>`
      : `${catIcon}<span class="truncate">${escapeHtml(state.carriedItem.nameVI)} • [Đặt xuống]</span>`;
  }
}

// --- GRADE 11 UNIT 5 QUIZ MODAL ---
function openQuizModal(trashItem) {
  state.phase = 'QUIZ';
  state.quizAwaitingContinue = false;
  state.clickTarget = null;
  joystick.reset();
  dom.proxLabel.classList.add('hidden');

  if (state.quizDeck.length === 0) {
    state.quizDeck = shuffle(QUIZ_QUESTIONS);
  }
  const q = state.quizDeck.pop();

  dom.quizCategory.textContent = `Grade 11 Unit 5 • ${q.category}`;
  dom.quizItemContext.innerHTML = `${lucideSvg(LUCIDE_ICON_MAP.Sparkles, 'w-3.5 h-3.5 text-amber-300 shrink-0')}<span>Vật phẩm Vàng: ${escapeHtml(trashItem.nameEN)} (${escapeHtml(trashItem.nameVI)})</span>`;
  dom.quizQuestion.textContent = q.question;
  dom.quizFeedback.classList.add('hidden');
  dom.quizOptions.innerHTML = '';

  q.options.forEach((optText, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className =
      'w-full text-left rounded-2xl bg-white/8 hover:bg-amber-400/20 border border-white/15 hover:border-amber-300/60 px-3.5 py-2.5 sm:px-4 sm:py-3 text-xs sm:text-base font-semibold text-slate-100 transition cursor-pointer';
    btn.textContent = optText;
    btn.addEventListener('click', () => handleQuizAnswer(q, idx, btn));
    dom.quizOptions.appendChild(btn);
  });

  dom.quizModal.classList.remove('hidden');
  dom.quizModal.classList.add('flex');
}

function handleQuizAnswer(question, chosenIndex, clickedBtn) {
  if (state.quizAwaitingContinue) return;
  state.quizAwaitingContinue = true;
  state.quizzesAnswered++;

  const allBtns = [...dom.quizOptions.querySelectorAll('button')];
  allBtns.forEach((b) => {
    b.disabled = true;
    b.classList.remove('hover:bg-amber-400/20', 'hover:border-amber-300/60', 'cursor-pointer');
  });

  const isCorrect = chosenIndex === question.correctIndex;
  allBtns[question.correctIndex].className =
    'w-full text-left rounded-2xl bg-emerald-600/35 border-2 border-emerald-400 px-3.5 py-2.5 sm:px-4 sm:py-3 text-xs sm:text-base font-bold text-emerald-100';

  if (isCorrect) {
    state.quizzesCorrect++;
    state.score += 100;
    state.globalTemp = Math.max(MIN_TEMP, state.globalTemp - 0.08);
    sound.playQuizCorrect();
    particles.spawnCleanSparkles(player.root.position, 0xfacc15);

    dom.quizFeedback.className = 'mt-4 rounded-2xl p-3.5 sm:p-4 border bg-emerald-950/75 border-emerald-400/60';
    dom.quizFeedbackHeader.className = 'font-black text-sm mb-1.5 text-emerald-300 flex items-center gap-1.5';
    dom.quizFeedbackHeader.innerHTML = `${lucideSvg(LUCIDE_ICON_MAP.CheckCircle2, 'w-4 h-4 text-emerald-300 shrink-0')}<span>Chính xác! Giảm -0.08°C &amp; +100 Điểm Lì Xì Xanh!</span>`;
  } else {
    clickedBtn.className =
      'w-full text-left rounded-2xl bg-red-600/35 border-2 border-red-400 px-3.5 py-2.5 sm:px-4 sm:py-3 text-xs sm:text-base font-bold text-red-100';
    state.globalTemp = Math.min(MAX_TEMP, state.globalTemp + 0.14);
    sound.playQuizWrong();
    particles.spawnSootCloud(player.root.position);

    dom.quizFeedback.className = 'mt-4 rounded-2xl p-3.5 sm:p-4 border bg-red-950/75 border-red-400/60';
    dom.quizFeedbackHeader.className = 'font-black text-sm mb-1.5 text-rose-300 flex items-center gap-1.5';
    dom.quizFeedbackHeader.innerHTML = `${lucideSvg(LUCIDE_ICON_MAP.XCircle, 'w-4 h-4 text-rose-300 shrink-0')}<span>Chưa đúng! Muội than phát thải (+0.14°C)</span>`;
  }

  dom.quizExplanationEN.innerHTML = `${CUSTOM_SVGS.flagEN('w-4 h-3 inline-block shrink-0 rounded-[2px] mt-1')}<span>${escapeHtml(question.explanationEN)}</span>`;
  dom.quizExplanationVI.innerHTML = `${CUSTOM_SVGS.flagVN('w-4 h-3 inline-block shrink-0 rounded-[2px] mt-0.5')}<span>${escapeHtml(question.explanationVI)}</span>`;
  dom.quizFeedback.classList.remove('hidden');
  updateHUD();
}

function closeQuizModal() {
  if (state.phase !== 'QUIZ' || !state.quizAwaitingContinue) return;
  dom.quizModal.classList.add('hidden');
  dom.quizModal.classList.remove('flex');
  state.phase = 'PLAYING';

  if (state.globalTemp >= MAX_TEMP) {
    triggerEndGame(false, 'Nhiệt độ toàn cầu đã chạm mức nguy hiểm +2.50°C do khí nhà kính và muội than!');
  }
}

// --- PICK UP & SORT INTERACTION ---
function pickUpTrash(item) {
  state.carriedItem = item;

  const baseRing = item.mesh.getObjectByName('baseRing');
  const quizAura = item.mesh.getObjectByName('quizAura');
  const quizGem = item.mesh.getObjectByName('quizGem');
  if (baseRing) baseRing.visible = false;
  if (quizAura) quizAura.visible = false;
  if (quizGem) quizGem.visible = false;

  player.holdAnchor.add(item.mesh);
  item.mesh.position.set(0, 0, 0);
  item.mesh.rotation.set(0, 0, 0);
  item.mesh.scale.setScalar(0.85);

  sound.playPickup(item.isQuizItem && !item.quizTriggered);
  updateActionButtonsUI();

  if (item.isQuizItem && !item.quizTriggered) {
    item.quizTriggered = true;
    openQuizModal(item);
  }
}

function dropCarriedOnFloor() {
  const item = state.carriedItem;
  if (!item) return;

  const dropPos = player.root.position.clone();
  const floorY = dropPos.z < -3.35 ? 0.14 : 0.0;
  scene.add(item.mesh);
  item.mesh.position.set(dropPos.x, floorY, dropPos.z);
  item.mesh.scale.setScalar(1);
  item.floorY = floorY;

  const baseRing = item.mesh.getObjectByName('baseRing');
  if (baseRing) baseRing.visible = true;

  state.carriedItem = null;
  sound.playDrop();
  updateActionButtonsUI();
}

function sortIntoBin(bin) {
  const item = state.carriedItem;
  if (!item) return;

  if (item.category === bin.category) {
    item.sorted = true;
    if (item.mesh.parent) item.mesh.parent.remove(item.mesh);
    state.carriedItem = null;

    state.sortedCount++;
    state.score += 50;
    state.globalTemp = Math.max(MIN_TEMP, state.globalTemp - 0.04);

    sound.playCorrectSort();
    particles.spawnCleanSparkles(bin.position, bin.color);
    showToast(
      `Phân loại đúng: ${bin.fullLabel}! (-0.04°C • +50 điểm)`,
      item.tip,
      'success'
    );

    updateHUD();
    updateActionButtonsUI();

    if (state.sortedCount >= state.totalCount) {
      triggerEndGame(true);
    }
  } else {
    state.globalTemp = Math.min(MAX_TEMP, state.globalTemp + 0.15);
    state.score = Math.max(0, state.score - 15);

    sound.playWrongSort();
    particles.spawnSootCloud(bin.position);

    const rightBinName =
      item.category === BIN_TYPES.ORGANIC
        ? 'Xanh lá ORGANIC (Hữu cơ)'
        : item.category === BIN_TYPES.RECYCLE
          ? 'Xanh dương RECYCLE (Tái chế)'
          : 'Đỏ HAZARDOUS (Độc hại)';

    showToast(
      `Sai thùng! Muội than phát thải (+0.15°C • -15 điểm)`,
      `"${item.nameVI}" cần bỏ vào thùng ${rightBinName}!`,
      'error'
    );

    updateHUD();
    if (state.globalTemp >= MAX_TEMP) {
      triggerEndGame(false, 'Nhiệt độ toàn cầu chạm ngưỡng +2.50°C do phân loại sai và phát thải muội than!');
    }
  }
}

function handleInteractAction() {
  if (state.phase === 'WON' || state.phase === 'LOST') {
    startNewGame();
    return;
  }
  if (state.phase === 'QUIZ') {
    if (state.quizAwaitingContinue) closeQuizModal();
    return;
  }
  if (state.phase !== 'PLAYING') return;

  if (!state.carriedItem) {
    if (state.nearestTrash) {
      pickUpTrash(state.nearestTrash);
    }
  } else if (state.activeBin) {
    sortIntoBin(state.activeBin);
  } else {
    dropCarriedOnFloor();
  }
}

// --- WIN / GAME OVER + SCORE CALCULATION & LEADERBOARD SAVE ---
function triggerEndGame(won, failReason = '') {
  state.phase = won ? 'WON' : 'LOST';
  state.clickTarget = null;
  joystick.reset();
  dom.proxLabel.classList.add('hidden');

  const basePlayScore = state.score;
  let timeBonus = 0;
  let coolingBonus = 0;

  if (won) {
    timeBonus = Math.round(state.timeLeft) * 5;
    coolingBonus = Math.max(0, Math.round((INITIAL_TEMP - state.globalTemp) * 300));
    state.score = basePlayScore + timeBonus + coolingBonus;
    updateHUD();
  }

  const pct = Math.round((state.sortedCount / state.totalCount) * 100);

  // Record player's score on the Leaderboard
  const lbResult = recordPlayerScore({
    playerName: state.playerName,
    score: state.score,
    cleanPct: pct,
    globalTemp: state.globalTemp,
    timeLeft: state.timeLeft,
    quizzesCorrect: state.quizzesCorrect,
    quizzesAnswered: state.quizzesAnswered,
    won
  });

  refreshAllLeaderboardViews();

  dom.endStatClean.textContent = `${pct}%`;
  dom.endStatTemp.textContent = `+${state.globalTemp.toFixed(2)}°C`;
  dom.endStatScore.textContent = state.score;

  dom.endRankBanner.innerHTML = `${getRankMedal(lbResult.rank)}<span>Người chơi: ${escapeHtml(state.playerName)} • Hạng #${lbResult.rank}/${lbResult.entries.length} ${lbResult.isNewBest ? '(Kỷ lục mới!)' : `(Kỷ lục cá nhân: ${lbResult.playerEntry.score} đ)`}</span>`;

  if (won) {
    dom.endScoreBreakdown.textContent = `Chi tiết điểm: Phân loại & Quiz ${basePlayScore} đ + Thưởng thời gian (${formatTime(state.timeLeft)}) +${timeBonus} đ + Thưởng giảm nhiệt +${coolingBonus} đ`;
  } else {
    dom.endScoreBreakdown.textContent = `Điểm đạt được: ${state.score} đ (Hoàn thành 100% trước Giao Thừa để nhận thêm điểm thưởng thời gian & giảm nhiệt!)`;
  }

  dom.endQuizSummary.innerHTML = `${lucideSvg(LUCIDE_ICON_MAP.BookOpen, 'w-4 h-4 text-amber-300 shrink-0')}<span>Tiếng Anh 11 Unit 5 Quiz: Đúng ${state.quizzesCorrect} / ${state.quizzesAnswered} câu</span>`;

  if (won) {
    sound.playVictory();
    for (let i = 0; i < 4; i++) {
      setTimeout(() => {
        particles.spawnFirework(
          new THREE.Vector3((Math.random() - 0.5) * 14, 6 + Math.random() * 4, -3 + (Math.random() - 0.5) * 8)
        );
        sound.playFirework();
      }, i * 320);
    }

    dom.endBadge.className =
      'inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider mb-1.5 bg-emerald-500/25 text-emerald-300 border border-emerald-400/50';
    dom.endBadge.innerHTML = `${lucideSvg(LUCIDE_ICON_MAP.Sparkles, 'w-3.5 h-3.5')}<span>Chúc Mừng Năm Mới • Tết Xanh Giảm Nhiệt!</span>`;
    dom.endTitle.textContent = 'Nhà Sạch Tinh Tươm & Trái Đất Mát Lành!';
    dom.endSubtitle.textContent =
      'Xuất sắc! Bạn đã phân loại sạch rác Tết trước Giao Thừa, ngăn chặn khí mê-tan và muội than giúp cây mai vàng nở rực rỡ!';
    dom.btnAdmireFireworks.classList.remove('hidden');
    dom.btnAdmireFireworks.classList.add('inline-flex');
  } else {
    sound.playGameOver();
    dom.btnAdmireFireworks.classList.add('hidden');
    dom.btnAdmireFireworks.classList.remove('inline-flex');
    dom.endBadge.className =
      'inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider mb-1.5 bg-red-500/25 text-rose-300 border border-red-400/50';
    dom.endBadge.innerHTML = `${lucideSvg(LUCIDE_ICON_MAP.ThermometerSun, 'w-3.5 h-3.5')}<span>Cảnh Báo Nhiệt Độ • Thử Lại Nhé!</span>`;
    dom.endTitle.textContent = 'Chưa Kịp Dọn Xong Đón Giao Thừa!';
    dom.endSubtitle.textContent =
      failReason || 'Đã hết giờ trước khi toàn bộ rác Tết được phân loại! Hãy thử lại để nâng cao điểm trên Bảng Xếp Hạng nhé.';
  }

  updateActionButtonsUI();

  setTimeout(() => {
    dom.endModal.classList.remove('hidden');
    dom.endModal.classList.add('flex');
  }, won ? 1200 : 350);
}

// --- FLOATING PROXIMITY LABEL PROJECTION ---
const projVec = new THREE.Vector3();

function updateFloatingLabel() {
  if (state.phase !== 'PLAYING') {
    dom.proxLabel.classList.add('hidden');
    return;
  }

  let targetPos = null;
  const isTouchMode =
    document.body.classList.contains('force-touch-ui') ||
    window.matchMedia('(pointer: coarse), (max-width: 1024px)').matches;

  if (!state.carriedItem && state.nearestTrash) {
    const item = state.nearestTrash;
    targetPos = item.mesh.position.clone();
    targetPos.y += item.isQuizItem ? 1.05 : 0.75;

    if (item.isQuizItem && !item.quizTriggered) {
      dom.proxQuizBadge.classList.remove('hidden');
      dom.proxQuizBadge.classList.add('flex');
    } else {
      dom.proxQuizBadge.classList.add('hidden');
      dom.proxQuizBadge.classList.remove('flex');
    }
    dom.proxTitleEN.textContent = item.nameEN;
    dom.proxTitleVI.textContent = item.nameVI;
    dom.proxHint.innerHTML = isTouchMode
      ? `${lucideSvg(LUCIDE_ICON_MAP.Pointer, 'w-3 h-3')}<span>Chạm để Nhặt Rác</span>`
      : `${lucideSvg(LUCIDE_ICON_MAP.Hand, 'w-3 h-3')}<span>[Space / E / Click] Pick Up</span>`;
  } else if (state.carriedItem && state.activeBin) {
    targetPos = state.activeBin.position.clone();
    targetPos.y += 2.95;

    dom.proxQuizBadge.classList.add('hidden');
    dom.proxQuizBadge.classList.remove('flex');
    dom.proxTitleEN.textContent = `Sort into ${state.activeBin.fullLabel}`;
    dom.proxTitleVI.textContent = `Đang cầm: ${state.carriedItem.nameVI}`;
    dom.proxHint.innerHTML = isTouchMode
      ? `${lucideSvg(LUCIDE_ICON_MAP.Pointer, 'w-3 h-3')}<span>Chạm để Bỏ Vào Thùng</span>`
      : `${lucideSvg(LUCIDE_ICON_MAP.Trash2, 'w-3 h-3')}<span>[Space / E / Click] Drop in Bin</span>`;
  }

  if (!targetPos) {
    dom.proxLabel.classList.add('hidden');
    return;
  }

  projVec.copy(targetPos).project(camera);
  if (projVec.z > 1) {
    dom.proxLabel.classList.add('hidden');
    return;
  }

  const screenX = (projVec.x * 0.5 + 0.5) * window.innerWidth;
  const screenY = (-projVec.y * 0.5 + 0.5) * window.innerHeight;

  dom.proxLabel.style.left = `${screenX}px`;
  dom.proxLabel.style.top = `${screenY}px`;
  dom.proxLabel.classList.remove('hidden');
}

// --- INPUT LISTENERS (KEYBOARD + MOBA TOUCH + PC RAYCAST CLICK) ---
window.addEventListener('keydown', (e) => {
  // Do not hijack keys while typing in login box or library search input
  if (document.activeElement === dom.playerNameInput) {
    if (e.code === 'Enter') {
      e.preventDefault();
      handleLoginAndStart();
    }
    return;
  }
  if (document.activeElement === dom.libSearchInput) {
    if (e.code === 'Escape') {
      dom.libSearchInput.blur();
    }
    return;
  }

  keys[e.code] = true;

  if (e.code === 'Escape') {
    if (!dom.libModal.classList.contains('hidden')) {
      closeLibraryModal();
      return;
    }
    if (!dom.lbModal.classList.contains('hidden')) {
      closeLeaderboardModal();
      return;
    }
  }

  if (e.code === 'Space' || e.code === 'KeyE') {
    e.preventDefault();
    handleInteractAction();
  } else if (e.code === 'Enter' && state.phase === 'QUIZ' && state.quizAwaitingContinue) {
    e.preventDefault();
    closeQuizModal();
  } else if (state.phase === 'QUIZ' && !state.quizAwaitingContinue) {
    const numMap = { Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3 };
    if (e.code in numMap) {
      const btns = dom.quizOptions.querySelectorAll('button');
      if (btns[numMap[e.code]]) btns[numMap[e.code]].click();
    }
  }
});

window.addEventListener('keyup', (e) => {
  keys[e.code] = false;
});

// Direct Touch on Floating 3D Proximity Label & Mobile Carried Status Pill
let lastTouchActionAt = 0;

function bindInstantTap(el, handler) {
  if (!el) return;
  el.addEventListener(
    'touchstart',
    (e) => {
      e.preventDefault();
      e.stopPropagation();
      lastTouchActionAt = performance.now();
      handler();
    },
    { passive: false }
  );
  el.addEventListener('click', (e) => {
    e.stopPropagation();
    if (performance.now() - lastTouchActionAt < 380) return;
    handler();
  });
}

bindInstantTap(dom.proxCard, handleInteractAction);
bindInstantTap(dom.mobaCarryingPill, () => {
  if (state.phase === 'WON' || state.phase === 'LOST') {
    startNewGame();
  } else if (state.phase === 'PLAYING') {
    handleInteractAction();
  }
});

// Raycaster + Generous 2D Screen-Space Touch Halo for Direct Touch Pickup & Bin Sorting
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const tapProjVec = new THREE.Vector3();

function findTrashAtScreenPoint(clientX, clientY, haloPx) {
  pointer.x = (clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);

  const candidates = state.trashEntities.filter((t) => !t.sorted && t !== state.carriedItem);
  const activeMeshes = candidates.map((t) => t.mesh);

  // 1. Direct 3D mesh raycast
  const hits = raycaster.intersectObjects(activeMeshes, true);
  if (hits.length > 0) {
    let obj = hits[0].object;
    while (obj.parent && !activeMeshes.includes(obj)) {
      obj = obj.parent;
    }
    const exact = candidates.find((t) => t.mesh === obj);
    if (exact) return exact;
  }

  // 2. Generous 2D screen-space touch halo around small 3D trash items
  let bestItem = null;
  let bestDistPx = haloPx;
  for (const ent of candidates) {
    tapProjVec.copy(ent.mesh.position);
    tapProjVec.y += 0.22;
    tapProjVec.project(camera);
    if (tapProjVec.z > 1) continue;
    const sx = (tapProjVec.x * 0.5 + 0.5) * window.innerWidth;
    const sy = (-tapProjVec.y * 0.5 + 0.5) * window.innerHeight;
    const dPx = Math.hypot(clientX - sx, clientY - sy);
    if (dPx < bestDistPx) {
      bestDistPx = dPx;
      bestItem = ent;
    }
  }
  return bestItem;
}

function findBinAtScreenPoint(clientX, clientY, haloPx) {
  pointer.x = (clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);

  const binGroups = binSystem.bins.map((b) => b.group);
  const binHits = raycaster.intersectObjects(binGroups, true);
  if (binHits.length > 0) {
    let obj = binHits[0].object;
    while (obj.parent && !binGroups.includes(obj)) {
      obj = obj.parent;
    }
    const exactBin = binSystem.bins.find((b) => b.group === obj);
    if (exactBin) return exactBin;
  }

  // Screen-space halo check on both bin body and overhead signboard
  let bestBin = null;
  let bestDistPx = haloPx;
  for (const bin of binSystem.bins) {
    for (const yOffset of [0.9, 2.25]) {
      tapProjVec.copy(bin.position);
      tapProjVec.y += yOffset;
      tapProjVec.project(camera);
      if (tapProjVec.z > 1) continue;
      const sx = (tapProjVec.x * 0.5 + 0.5) * window.innerWidth;
      const sy = (-tapProjVec.y * 0.5 + 0.5) * window.innerHeight;
      const dPx = Math.hypot(clientX - sx, clientY - sy);
      if (dPx < bestDistPx) {
        bestDistPx = dPx;
        bestBin = bin;
      }
    }
  }
  return bestBin;
}

function handleSceneTap(clientX, clientY, isTouch) {
  if (state.phase !== 'PLAYING') return;

  const halo = isTouch ? 58 : 28;

  // 1. When empty-handed: tap any trash item to pick up (immediately if near, or auto-run & pick up!)
  if (!state.carriedItem) {
    const hitTrash = findTrashAtScreenPoint(clientX, clientY, halo);
    if (hitTrash) {
      const dist = player.root.position.distanceTo(hitTrash.mesh.position);
      if (dist <= 2.45) {
        pickUpTrash(hitTrash);
      } else if (!joystick.vector.active) {
        state.clickTarget = {
          pos: hitTrash.mesh.position.clone(),
          targetTrash: hitTrash,
          autoInteract: true
        };
        clickMarker.position.set(hitTrash.mesh.position.x, hitTrash.floorY + 0.03, hitTrash.mesh.position.z);
        state.markerAlpha = 0.95;
      } else if (state.nearestTrash) {
        pickUpTrash(state.nearestTrash);
      }
      return;
    }

    // Quick touch anywhere on right side while already standing next to trash -> instant pickup!
    if (isTouch && state.nearestTrash && clientX > window.innerWidth * 0.35) {
      pickUpTrash(state.nearestTrash);
      return;
    }
  }

  // 2. When carrying trash: tap any of the 3 bins to sort (immediately if near, or auto-run to bin & sort!)
  if (state.carriedItem) {
    const hitBin = findBinAtScreenPoint(clientX, clientY, isTouch ? 68 : 32);
    if (hitBin) {
      const dist = player.root.position.distanceTo(hitBin.position);
      if (dist <= 2.55) {
        sortIntoBin(hitBin);
      } else if (!joystick.vector.active) {
        const standSpot = hitBin.position.clone().add(new THREE.Vector3(0, 0, -1.35));
        state.clickTarget = {
          pos: standSpot,
          targetBin: hitBin,
          autoInteract: true
        };
        clickMarker.position.set(standSpot.x, 0.03, standSpot.z);
        state.markerAlpha = 0.95;
      } else if (state.activeBin) {
        sortIntoBin(state.activeBin);
      }
      return;
    }

    // Quick touch on right side while standing right in front of an open bin -> instant sort!
    if (isTouch && state.activeBin && clientX > window.innerWidth * 0.35) {
      sortIntoBin(state.activeBin);
      return;
    }
  }

  // 3. Tapping open floor when not holding MOBA joystick -> walk there
  if (!joystick.vector.active) {
    pointer.x = (clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);

    const hitPoint = new THREE.Vector3();
    if (raycaster.ray.intersectPlane(groundPlane, hitPoint)) {
      hitPoint.x = THREE.MathUtils.clamp(hitPoint.x, -10.0, 10.0);
      hitPoint.z = THREE.MathUtils.clamp(hitPoint.z, -8.7, 9.6);
      state.clickTarget = { pos: hitPoint, autoInteract: true };
      clickMarker.position.set(hitPoint.x, (hitPoint.z < -3.35 ? 0.14 : 0) + 0.03, hitPoint.z);
      state.markerAlpha = 0.85;
    }
  }
}

// Multi-touch support on 3D Canvas (works simultaneously while left thumb holds MOBA joystick!)
let lastCanvasTouchAt = 0;
renderer.domElement.addEventListener(
  'touchstart',
  (e) => {
    if (state.phase !== 'PLAYING') return;
    lastCanvasTouchAt = performance.now();
    for (let i = 0; i < e.changedTouches.length; i++) {
      const t = e.changedTouches[i];
      handleSceneTap(t.clientX, t.clientY, true);
    }
  },
  { passive: true }
);

renderer.domElement.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'touch' || performance.now() - lastCanvasTouchAt < 400) return;
  handleSceneTap(e.clientX, e.clientY, false);
});

// UI Button Listeners
dom.btnStart.addEventListener('click', handleLoginAndStart);
dom.btnClearName.addEventListener('click', () => {
  dom.playerNameInput.value = '';
  dom.playerNameInput.focus();
});
  dom.playerNameInput.addEventListener('input', () => {
  if (dom.playerNameInput.value.trim()) {
    dom.loginErrorMsg.classList.add('hidden');
    dom.loginErrorMsg.classList.remove('flex');
  }
});

dom.btnPlayAgain.addEventListener('click', startNewGame);
dom.btnSwitchPlayerHud.addEventListener('click', () => openSwitchPlayerScreen(true));
dom.btnSwitchPlayerEnd.addEventListener('click', () => openSwitchPlayerScreen(true));
dom.btnLbSwitchPlayer.addEventListener('click', () => openSwitchPlayerScreen(true));

dom.btnOpenLbHud.addEventListener('click', openLeaderboardModal);
dom.btnOpenLbStart.addEventListener('click', openLeaderboardModal);
dom.btnOpenLbEnd.addEventListener('click', openLeaderboardModal);
dom.btnCloseLb.addEventListener('click', closeLeaderboardModal);
dom.btnCloseLbBottom.addEventListener('click', closeLeaderboardModal);

// Mobile Library Modal Listeners
dom.btnOpenLibHud.addEventListener('click', () => openLibraryModal());
dom.btnOpenLibStart.addEventListener('click', () => openLibraryModal());
dom.btnCloseLib.addEventListener('click', closeLibraryModal);
dom.btnCloseLibBottom.addEventListener('click', closeLibraryModal);

document.querySelectorAll('.lib-tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    libState.tab = btn.dataset.libTab;
    renderLibraryContent();
    dom.libContentBody.scrollTop = 0;
  });
});

dom.libSearchInput.addEventListener('input', () => {
  libState.searchQuery = dom.libSearchInput.value;
  renderLibraryContent();
});

document.querySelectorAll('.waste-filter-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    libState.wasteFilter = btn.dataset.wasteFilter;
    renderLibraryContent();
    dom.libContentBody.scrollTop = 0;
  });
});

let resetConfirmPending = false;
let resetConfirmTimer = null;
const resetDefaultHtml = `${lucideSvg(LUCIDE_ICON_MAP.Trash2, 'w-3.5 h-3.5')}<span>Xóa BXH</span>`;
const resetWarnHtml = `${lucideSvg(LUCIDE_ICON_MAP.TriangleAlert, 'w-3.5 h-3.5')}<span>Bấm lần nữa để xóa</span>`;

dom.btnResetLb.addEventListener('click', () => {
  if (!resetConfirmPending) {
    resetConfirmPending = true;
    dom.btnResetLb.innerHTML = resetWarnHtml;
    if (resetConfirmTimer) clearTimeout(resetConfirmTimer);
    resetConfirmTimer = setTimeout(() => {
      resetConfirmPending = false;
      dom.btnResetLb.innerHTML = resetDefaultHtml;
    }, 3200);
    return;
  }
  resetConfirmPending = false;
  if (resetConfirmTimer) clearTimeout(resetConfirmTimer);
  dom.btnResetLb.innerHTML = resetDefaultHtml;
  clearLeaderboard();
  refreshAllLeaderboardViews();
  showToast('Đã làm mới Bảng Xếp Hạng!', 'Sẵn sàng cho lượt thi đấu mới.', 'info');
});

dom.btnAdmireFireworks.addEventListener('click', () => {
  dom.endModal.classList.add('hidden');
  dom.endModal.classList.remove('flex');
  showToast('Chúc Mừng Năm Mới!', 'Nhấn "Chơi Lại" hoặc biểu tượng Cúp bất cứ lúc nào.', 'success');
});

dom.btnAction.addEventListener('click', handleInteractAction);
dom.btnQuizContinue.addEventListener('click', closeQuizModal);

dom.btnSound.addEventListener('click', () => {
  const muted = sound.toggleMute();
  dom.btnSound.innerHTML = muted
    ? lucideSvg(LUCIDE_ICON_MAP.VolumeX, 'w-4 h-4 text-rose-300')
    : lucideSvg(LUCIDE_ICON_MAP.Volume2, 'w-4 h-4 text-amber-200');
});

function handleViewportResize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
}

window.addEventListener('resize', handleViewportResize);
window.addEventListener('orientationchange', () => {
  setTimeout(handleViewportResize, 120);
});
if (window.visualViewport) {
  window.visualViewport.addEventListener('resize', handleViewportResize);
}

// --- MAIN ANIMATION LOOP ---
const clock = new THREE.Clock();
const moveDir = new THREE.Vector3();
const desiredCamPos = new THREE.Vector3();
const lookTarget = new THREE.Vector3();

function animate() {
  requestAnimationFrame(animate);

  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.elapsedTime;

  moveDir.set(0, 0, 0);

  if (state.phase === 'PLAYING') {
    // Countdown timer (paused automatically during QUIZ or PAUSED_LB)
    state.timeLeft -= dt;
    const wholeSec = Math.ceil(state.timeLeft);
    if (wholeSec !== state.lastTickSecond) {
      state.lastTickSecond = wholeSec;
      if (wholeSec <= 15 && wholeSec > 0) {
        sound.playTick();
      }
      updateHUD();
    }

    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      updateHUD();
      triggerEndGame(false, 'Giao Thừa đã điểm trước khi bạn kịp dọn sạch toàn bộ rác Tết!');
    }

    // 1. Check MOBA Virtual Analog Joystick first
    if (joystick.vector.active && (Math.abs(joystick.vector.x) > 0.01 || Math.abs(joystick.vector.z) > 0.01)) {
      moveDir.set(joystick.vector.x, 0, joystick.vector.z);
      state.clickTarget = null;
    } else {
      // 2. Keyboard WASD / Arrow movement
      if (keys['KeyW'] || keys['ArrowUp']) moveDir.z -= 1;
      if (keys['KeyS'] || keys['ArrowDown']) moveDir.z += 1;
      if (keys['KeyA'] || keys['ArrowLeft']) moveDir.x -= 1;
      if (keys['KeyD'] || keys['ArrowRight']) moveDir.x += 1;

      if (moveDir.lengthSq() > 0) {
        moveDir.normalize();
        state.clickTarget = null;
      } else if (state.clickTarget) {
        // 3. PC Click-to-move
        const dx = state.clickTarget.pos.x - player.root.position.x;
        const dz = state.clickTarget.pos.z - player.root.position.z;
        const dist = Math.hypot(dx, dz);
        const targetTrash = state.clickTarget.targetTrash;
        const targetBin = state.clickTarget.targetBin;
        const arrivalRadius = targetTrash ? 1.15 : targetBin ? 0.85 : 0.35;

        if (dist > arrivalRadius) {
          moveDir.set(dx / dist, 0, dz / dist);
        } else {
          const shouldAuto = state.clickTarget.autoInteract;
          state.clickTarget = null;
          if (shouldAuto) {
            if (state.carriedItem && targetBin) {
              sortIntoBin(targetBin);
            } else if (!state.carriedItem && targetTrash && !targetTrash.sorted) {
              pickUpTrash(targetTrash);
            } else if (!state.carriedItem && state.nearestTrash) {
              pickUpTrash(state.nearestTrash);
            }
          }
        }
      }
    }
  }

  // Update Player & Bins
  player.updatePlayer(moveDir, Boolean(state.carriedItem), env.obstacles, dt);

  const prevBin = state.activeBin;
  state.activeBin = binSystem.updateBins(player.root.position, Boolean(state.carriedItem), dt, elapsed);

  // Find nearest unsorted trash item & animate golden quiz items
  let closest = null;
  let closestDist = 1.95;

  state.trashEntities.forEach((ent) => {
    if (ent.sorted || ent === state.carriedItem) return;

    if (ent.isQuizItem) {
      const gem = ent.mesh.getObjectByName('quizGem');
      const aura = ent.mesh.getObjectByName('quizAura');
      if (gem) {
        gem.rotation.y = elapsed * 2.6;
        gem.position.y = 0.66 + Math.sin(elapsed * 3.5 + ent.id) * 0.08;
      }
      if (aura) {
        const s = 1 + Math.sin(elapsed * 4 + ent.id) * 0.12;
        aura.scale.setScalar(s);
      }
    }

    const d = player.root.position.distanceTo(ent.mesh.position);
    if (d < closestDist) {
      closestDist = d;
      closest = ent;
    }
  });

  const prevNearest = state.nearestTrash;
  state.nearestTrash = closest;

  if (prevBin !== state.activeBin || prevNearest !== state.nearestTrash) {
    updateActionButtonsUI();
  }

  if (state.markerAlpha > 0) {
    state.markerAlpha = Math.max(0, state.markerAlpha - dt * 1.4);
    clickMarker.material.opacity = state.markerAlpha;
  }

  // Victory continuous 3D Sky Fireworks
  if (state.phase === 'WON') {
    state.fireworkTimer -= dt;
    if (state.fireworkTimer <= 0) {
      state.fireworkTimer = 0.55 + Math.random() * 0.55;
      particles.spawnFirework(
        new THREE.Vector3(
          (Math.random() - 0.5) * 16,
          5.5 + Math.random() * 4.5,
          -3 + (Math.random() - 0.5) * 9
        )
      );
      sound.playFirework();
    }
  }

  const cleanProgress = state.sortedCount / state.totalCount;
  env.updateAtmosphere(cleanProgress, state.globalTemp, elapsed);
  particles.updateParticles(dt);

  // Smooth Isometric Third-Person Camera Follow (adjust slightly wider on portrait mobile phones!)
  const isPortraitMobile = window.innerWidth < 640 && window.innerHeight > window.innerWidth;
  if (state.phase === 'WON') {
    desiredCamPos.set(0, isPortraitMobile ? 16.5 : 13.5, isPortraitMobile ? 21.5 : 17.5);
    lookTarget.set(0, 2.6, -2.5);
  } else {
    desiredCamPos.copy(player.root.position).add(cameraOffset);
    if (isPortraitMobile) {
      desiredCamPos.y += 2.6;
      desiredCamPos.z += 2.8;
    }
    desiredCamPos.x = THREE.MathUtils.clamp(desiredCamPos.x, -6.5, 6.5);
    lookTarget.copy(player.root.position);
    lookTarget.y += 0.85;
  }

  camera.position.lerp(desiredCamPos, Math.min(1, dt * 6.5));
  camera.lookAt(lookTarget);

  updateFloatingLabel();
  renderer.render(scene, camera);
}

animate();
