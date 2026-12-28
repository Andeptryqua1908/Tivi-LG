// Persistent Player Login & Leaderboard System (LocalStorage)

const STORAGE_KEY_LEADERBOARD = 'green_tet_3d_leaderboard_v1';
const STORAGE_KEY_CURRENT_PLAYER = 'green_tet_3d_current_player_v1';

export function getSavedPlayerName() {
  try {
    return localStorage.getItem(STORAGE_KEY_CURRENT_PLAYER) || '';
  } catch {
    return '';
  }
}

export function saveCurrentPlayerName(name) {
  const clean = name.trim().slice(0, 24);
  try {
    localStorage.setItem(STORAGE_KEY_CURRENT_PLAYER, clean);
  } catch {
    // ignore storage quota issues
  }
  return clean;
}

export function loadLeaderboard() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_LEADERBOARD);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveLeaderboard(entries) {
  try {
    localStorage.setItem(STORAGE_KEY_LEADERBOARD, JSON.stringify(entries));
  } catch {
    // ignore storage quota issues
  }
}

export function clearLeaderboard() {
  saveLeaderboard([]);
}

function sortEntries(entries) {
  return entries.sort((a, b) => {
    // 1. Higher total score wins
    if (b.score !== a.score) return b.score - a.score;
    // 2. Higher cleaning percentage wins
    if (b.cleanPct !== a.cleanPct) return b.cleanPct - a.cleanPct;
    // 3. Lower global temperature wins
    if (a.globalTemp !== b.globalTemp) return a.globalTemp - b.globalTemp;
    // 4. Faster time (more timeLeft) wins
    return b.timeLeft - a.timeLeft;
  });
}

/**
 * Records a player's score. Keeps each unique player's BEST record (case-insensitive match,
 * preserving display capitalization) and increments play count.
 * Returns { entries, rank, isNewBest, playerEntry }
 */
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
