/**
 * Dynamic Island music player + Liquid / Fusion theme switcher.
 * Syncs with the page <audio id="audio"> element.
 */
export function initMusicIsland({ audioController } = {}) {
  const audio = document.getElementById('audio');
  if (!audio || document.getElementById('islandDock')) return;

  const dock = document.createElement('div');
  dock.id = 'islandDock';
  dock.className = 'island-dock';
  dock.innerHTML = `
    <div class="island glass" role="region" aria-label="Music Player" data-expanded="false">
      <button type="button" class="island-compact" aria-expanded="false" aria-label="Toggle music player">
        <span class="island-eq" aria-hidden="true"><i></i><i></i><i></i></span>
        <span class="island-title mono">Midnight Drive</span>
        <span class="island-state mono" data-island-state>PLAY</span>
      </button>
      <div class="island-panel" hidden>
        <div class="island-head">
          <div class="island-art" aria-hidden="true">N</div>
          <div class="island-meta">
            <div class="island-track">Midnight Drive</div>
            <div class="island-artist mono">Nova Inovation · OST</div>
          </div>
          <button type="button" class="island-play-btn mono" data-island-play>PAUSE</button>
        </div>
        <div class="island-progress-wrap">
          <div class="island-progress-bar"><div class="island-progress-fill" data-island-fill></div></div>
          <div class="island-times mono"><span data-island-cur>0:00</span><span data-island-dur>0:00</span></div>
        </div>
        <div class="island-footer">
          <span class="mono" style="opacity:.65;font-size:9px;letter-spacing:.12em;">SURFACE</span>
          <div class="island-theme-switch" role="group" aria-label="Glass theme">
            <button type="button" class="island-theme-btn active" data-theme-btn="liquid">Liquid</button>
            <button type="button" class="island-theme-btn" data-theme-btn="fusion">Fusion</button>
          </div>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(dock);

  const island = dock.querySelector('.island');
  const compactBtn = dock.querySelector('.island-compact');
  const panel = dock.querySelector('.island-panel');
  const stateLabel = dock.querySelector('[data-island-state]');
  const playBtn = dock.querySelector('[data-island-play]');
  const fill = dock.querySelector('[data-island-fill]');
  const curEl = dock.querySelector('[data-island-cur]');
  const durEl = dock.querySelector('[data-island-dur]');
  const themeBtns = dock.querySelectorAll('[data-theme-btn]');

  const fmt = (s) => {
    if (!Number.isFinite(s) || s < 0) return '0:00';
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${String(sec).padStart(2, '0')}`;
  };

  const syncAudio = () => {
    const playing = !audio.paused && !audio.ended && !audio.muted;
    island.classList.toggle('is-playing', playing);
    if (stateLabel) stateLabel.textContent = playing ? 'LIVE' : 'PAUSED';
    if (playBtn) playBtn.textContent = playing ? 'PAUSE' : 'PLAY';
    if (audio.duration) {
      const pct = Math.min(100, Math.max(0, (audio.currentTime / audio.duration) * 100));
      if (fill) fill.style.width = `${pct}%`;
      if (curEl) curEl.textContent = fmt(audio.currentTime);
      if (durEl) durEl.textContent = fmt(audio.duration);
    }
  };

  compactBtn.addEventListener('click', () => {
    const next = island.dataset.expanded !== 'true';
    island.dataset.expanded = String(next);
    compactBtn.setAttribute('aria-expanded', String(next));
    panel.hidden = !next;
  });

  playBtn.addEventListener('click', () => {
    if (audio.paused) {
      if(audioController?.play) audioController.play();
      else audio.play().catch(() => {});
    } else {
      if(audioController?.pause)audioController.pause();
      else audio.pause();
    }
    syncAudio();
  });

  themeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mode = btn.dataset.themeBtn;
      document.documentElement.dataset.glassTheme = mode;
      themeBtns.forEach((b) => b.classList.toggle('active', b === btn));
    });
  });

  audio.addEventListener('play', syncAudio);
  audio.addEventListener('pause', syncAudio);
  audio.addEventListener('volumechange', syncAudio);
  audio.addEventListener('timeupdate', syncAudio);
  audio.addEventListener('loadedmetadata', syncAudio);
  syncAudio();
}
