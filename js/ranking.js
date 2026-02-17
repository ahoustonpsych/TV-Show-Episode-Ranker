/**
 * Ranking state and logic. Uses Elo-like scores updated by pairwise comparisons.
 * Persists per-show scores and comparison count in localStorage.
 */

const ELO_K = 32;
const ELO_INITIAL = 1500;

function storageKey(showId) {
  return `episodeRanker_${showId}`;
}

function getShowEpisodes(showId) {
  const show = SHOWS.find(s => s.id === showId);
  if (!show) return [];
  const list = [];
  for (const season of show.seasons) {
    for (const ep of season.episodes) {
      list.push({
        ...ep,
        seasonNumber: season.number
      });
    }
  }
  return list;
}

function loadState(showId) {
  try {
    const raw = localStorage.getItem(storageKey(showId));
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function saveState(showId, state) {
  try {
    localStorage.setItem(storageKey(showId), JSON.stringify(state));
  } catch (e) {
    console.warn('Could not save ranking state', e);
  }
}

function getOrCreateScores(showId) {
  const episodes = getShowEpisodes(showId);
  const state = loadState(showId);
  const scores = state?.scores ?? {};
  const comparisons = state?.comparisons ?? 0;
  episodes.forEach(ep => {
    if (scores[ep.id] == null) scores[ep.id] = ELO_INITIAL;
  });
  return { scores, comparisons, episodeIds: episodes.map(e => e.id) };
}

function expectedScore(scoreA, scoreB) {
  return 1 / (1 + Math.pow(10, (scoreB - scoreA) / 400));
}

function recordComparison(showId, winnerId, loserId) {
  const { scores, comparisons } = getOrCreateScores(showId);
  const Ra = scores[winnerId];
  const Rb = scores[loserId];
  const Ea = expectedScore(Ra, Rb);
  const Eb = expectedScore(Rb, Ra);
  scores[winnerId] = Math.round(Ra + ELO_K * (1 - Ea));
  scores[loserId] = Math.round(Rb + ELO_K * (0 - Eb));
  saveState(showId, { scores, comparisons: comparisons + 1 });
  return { scores, comparisons: comparisons + 1 };
}

function pickTwo(showId) {
  const { scores, episodeIds } = getOrCreateScores(showId);
  if (episodeIds.length < 2) return [null, null];
  let a = episodeIds[Math.floor(Math.random() * episodeIds.length)];
  let b = episodeIds[Math.floor(Math.random() * episodeIds.length)];
  let attempts = 0;
  while (a === b && attempts < 50) {
    b = episodeIds[Math.floor(Math.random() * episodeIds.length)];
    attempts++;
  }
  if (a === b) b = episodeIds.find(id => id !== a) ?? episodeIds[0];
  return [a, b];
}

function getRankedList(showId, seasonFilter = null) {
  const episodes = getShowEpisodes(showId);
  const { scores } = getOrCreateScores(showId);
  let list = episodes.map(ep => ({
    ...ep,
    score: scores[ep.id] ?? ELO_INITIAL
  }));
  if (seasonFilter != null && seasonFilter !== '') {
    const seasonNum = parseInt(seasonFilter, 10);
    list = list.filter(ep => ep.seasonNumber === seasonNum);
  }
  list.sort((x, y) => (y.score - x.score));
  return list;
}

function getComparisonsCount(showId) {
  const state = loadState(showId);
  return state?.comparisons ?? 0;
}

function resetRankings(showId) {
  localStorage.removeItem(storageKey(showId));
}

function getShowIds() {
  return SHOWS.map(s => s.id);
}

function getShowById(showId) {
  return SHOWS.find(s => s.id === showId);
}

function getSeasons(showId) {
  const show = getShowById(showId);
  return show ? show.seasons.map(s => s.number) : [];
}
