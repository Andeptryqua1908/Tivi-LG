// Persistent Player Login & Leaderboard System
// Includes in-memory fallback so Zalo / Messenger sandboxed WebViews never fail if localStorage is restricted

const STORAGE_KEY_LEADERBOARD = 'green_tet_3d_leaderboard_v1';
const STORAGE_KEY_CURRENT_PLAYER = 'green_tet_3d_current_player_v1';

let memoryPlayerName = '';
let memoryLeaderboard = null;

export function getSavedPlayerName() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY_CURRENT_PLAYER);
    if (saved) memoryPlayerName = saved;
  } catch {
    // Fallback to session memory inside strict WebViews
  }
  return memoryPlayerName;
}

export function saveCurrentPlayerName(name) {
  const clean = name.trim().slice(0, 24);
  memoryPlayerName = clean;
  try {
    localStorage.setItem(STORAGE_KEY_CURRENT_PLAYER, clean);
  } catch {
    // Fallback to session memory
  }
  return clean;
}

export function loadLeaderboard() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_LEADERBOARD);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        memoryLeaderboard = parsed;
        return [...parsed];
      }
    }
  } catch {
    // Fallback to session memory
  }
  return memoryLeaderboard ? [...memoryLeaderboard] : [];
}

function saveLeaderboard(entries) {
  memoryLeaderboard = [...entries];
  try {
    localStorage.setItem(STORAGE_KEY_LEADERBOARD, JSON.stringify(entries));
  } catch {
    // Fallback to session memory
  }
}

export function clearLeaderboard() {
  saveLeaderboard([]);
}

function sortEntries(entries) {
  return entries.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (b.cleanPct !== a.cleanPct) return b.cleanPct - a.cleanPct;
    if (a.globalTemp !== b.globalTemp) return a.globalTemp - b.globalTemp;
    return b.timeLeft - a.timeLeft;
  });
}

export function recordPlayerScore({
  playerName,
  score,
  cleanPct,
  globalTemp,
  timeLeft,
  quizzesCorrect,
  quizzesAnswered,
  won
}) {
  const cleanName = (playerName || 'Người chơi ẩn danh').trim().slice(0, 24);
  const key = cleanName.toLowerCase();
  const entries = loadLeaderboard();

  const existingIdx = entries.findIndex((e) => e.name.toLowerCase() === key);
  let isNewBest = false;
  let targetEntry;

  const candidate = {
    name: cleanName,
    score: Math.round(score),
    cleanPct: Math.round(cleanPct),
    globalTemp: Number(globalTemp.toFixed(2)),
    timeLeft: Math.max(0, Math.round(timeLeft)),
    quizzesCorrect,
    quizzesAnswered,
    won: Boolean(won),
    plays: 1,
    updatedAt: Date.now()
  };

  if (existingIdx === -1) {
    isNewBest = true;
    targetEntry = candidate;
    entries.push(targetEntry);
  } else {
    const prev = entries[existingIdx];
    const plays = (prev.plays || 1) + 1;
    const isBetter =
      candidate.score > prev.score ||
      (candidate.score === prev.score && candidate.cleanPct > prev.cleanPct) ||
      (candidate.score === prev.score &&
        candidate.cleanPct === prev.cleanPct &&
        candidate.globalTemp < prev.globalTemp);

    if (isBetter) {
      isNewBest = true;
      targetEntry = { ...candidate, plays };
      entries[existingIdx] = targetEntry;
    } else {
      prev.plays = plays;
      targetEntry = prev;
    }
  }

  sortEntries(entries);
  saveLeaderboard(entries);

  const rank = entries.findIndex((e) => e.name.toLowerCase() === key) + 1;

  return {
    entries,
    rank,
    isNewBest,
    playerEntry: targetEntry
  };
}
