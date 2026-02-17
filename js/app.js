/**
 * UI: rank view (duel), breakdown view (by show/season), show picker, persistence.
 */

(function () {
  const showSelect = document.getElementById('show-select');
  const breakdownShow = document.getElementById('breakdown-show');
  const breakdownSeason = document.getElementById('breakdown-season');
  const breakdownList = document.getElementById('breakdown-list');
  const breakdownEmpty = document.getElementById('breakdown-empty');
  const viewRank = document.getElementById('view-rank');
  const viewBreakdown = document.getElementById('view-breakdown');
  const progressFill = document.getElementById('progress-fill');
  const comparisonsCount = document.getElementById('comparisons-count');
  const cardA = document.getElementById('card-a');
  const cardB = document.getElementById('card-b');
  const titleA = document.getElementById('title-a');
  const titleB = document.getElementById('title-b');
  const metaASeason = document.getElementById('meta-a-season');
  const metaBSeason = document.getElementById('meta-b-season');
  const numA = document.getElementById('num-a');
  const numB = document.getElementById('num-b');
  const resetBtn = document.getElementById('reset-rankings');

  let currentShowId = null;
  let currentA = null;
  let currentB = null;

  function getEpisode(showId, episodeId) {
    const episodes = getShowEpisodes(showId);
    return episodes.find(e => e.id === episodeId);
  }

  function fillShowSelect(selectEl) {
    selectEl.innerHTML = '';
    getShowIds().forEach(id => {
      const show = getShowById(id);
      const opt = document.createElement('option');
      opt.value = id;
      opt.textContent = show.name;
      selectEl.appendChild(opt);
    });
  }

  function setShow(showId) {
    currentShowId = showId;
    showSelect.value = showId;
    breakdownShow.value = showId;
    var app = document.getElementById('app');
    if (app) app.setAttribute('data-show', showId || 'friends');
    fillBreakdownSeason();
    showNextDuel();
    updateComparisonCount();
    updateProgress();
    renderBreakdown();
  }

  function showNextDuel() {
    if (!currentShowId) return;
    const [idA, idB] = pickTwo(currentShowId);
    if (!idA || !idB) return;
    currentA = idA;
    currentB = idB;
    const epA = getEpisode(currentShowId, idA);
    const epB = getEpisode(currentShowId, idB);
    if (!epA || !epB) return;
    titleA.textContent = epA.title;
    titleB.textContent = epB.title;
    metaASeason.textContent = `Season ${epA.seasonNumber}`;
    metaBSeason.textContent = `Season ${epB.seasonNumber}`;
    numA.textContent = `Episode ${epA.episodeNumber}`;
    numB.textContent = `Episode ${epB.episodeNumber}`;
  }

  function onChoice(side) {
    if (!currentShowId || !currentA || !currentB) return;
    const winner = side === 'a' ? currentA : currentB;
    const loser = side === 'a' ? currentB : currentA;
    recordComparison(currentShowId, winner, loser);
    updateComparisonCount();
    updateProgress();
    showNextDuel();
    renderBreakdown();
  }

  function updateComparisonCount() {
    const n = getComparisonsCount(currentShowId || '');
    comparisonsCount.textContent = n === 1 ? '1 comparison' : `${n} comparisons`;
  }

  function updateProgress() {
    const episodes = currentShowId ? getShowEpisodes(currentShowId).length : 0;
    const n = getComparisonsCount(currentShowId || '');
    const maxComparisons = Math.min(n + 50, 500);
    const pct = episodes ? Math.min(100, (n / maxComparisons) * 100) : 0;
    progressFill.style.width = pct + '%';
  }

  function fillBreakdownSeason() {
    breakdownSeason.innerHTML = '<option value="">All seasons</option>';
    if (!currentShowId) return;
    getSeasons(currentShowId).forEach(num => {
      const opt = document.createElement('option');
      opt.value = String(num);
      opt.textContent = `Season ${num}`;
      breakdownSeason.appendChild(opt);
    });
  }

  function renderBreakdown() {
    const showId = breakdownShow.value || currentShowId;
    const seasonFilter = breakdownSeason.value || null;
    const list = getRankedList(showId, seasonFilter);
    breakdownEmpty.hidden = list.length > 0;
    breakdownList.innerHTML = '';
    list.forEach((ep, index) => {
      const li = document.createElement('li');
      li.className = 'breakdown-item';
      li.innerHTML = `
        <span class="breakdown-rank">${index + 1}</span>
        <span class="breakdown-meta">S${ep.seasonNumber} E${ep.episodeNumber}</span>
        <span class="breakdown-title">${escapeHtml(ep.title)}</span>
      `;
      breakdownList.appendChild(li);
    });
  }

  function escapeHtml(s) {
    const div = document.createElement('div');
    div.textContent = s;
    return div.innerHTML;
  }

  function switchView(viewId) {
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    if (viewId === 'rank') {
      viewRank.classList.add('active');
      document.querySelector('.nav-btn[data-view="rank"]').classList.add('active');
    } else {
      viewBreakdown.classList.add('active');
      document.querySelector('.nav-btn[data-view="breakdown"]').classList.add('active');
      renderBreakdown();
    }
  }

  function init() {
    fillShowSelect(showSelect);
    fillShowSelect(breakdownShow);
    const firstShowId = getShowIds()[0];
    if (firstShowId) setShow(firstShowId);

    showSelect.addEventListener('change', () => setShow(showSelect.value));
    breakdownShow.addEventListener('change', () => {
      currentShowId = breakdownShow.value;
      showSelect.value = currentShowId;
      var app = document.getElementById('app');
      if (app) app.setAttribute('data-show', currentShowId || 'friends');
      fillBreakdownSeason();
      renderBreakdown();
    });
    breakdownSeason.addEventListener('change', renderBreakdown);

    cardA.addEventListener('click', () => onChoice('a'));
    cardB.addEventListener('click', () => onChoice('b'));

    resetBtn.addEventListener('click', () => {
      if (!currentShowId) return;
      if (confirm('Clear all rankings for this show and start over?')) {
        resetRankings(currentShowId);
        setShow(currentShowId);
      }
    });

    document.querySelectorAll('.nav-btn').forEach(btn => {
      btn.addEventListener('click', () => switchView(btn.getAttribute('data-view')));
    });
  }

  init();
})();
