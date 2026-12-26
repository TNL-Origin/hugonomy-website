/* The footer plays a single local recording on request. No autoplay or saved preferences. */
(() => {
  const root = document.querySelector('[data-radio]');
  if (!root) return;

  const track = {
    title: 'Babylon Can’t Download My Soul',
    artist: 'Chamlin & The Hugonomy All-Stars',
    url: '/assets/audio/babylon-cant-download-my-soul.mp3',
    seconds: 60,
    // Relative energy of successive excerpts of this recording, precomputed offline.
    peaks: [28,25,19,26,18,14,20,15,18,21,25,21,24,25,14,19,14,18,15,32,29,21,
      29,19,14,22,20,22,21,28,26,26,28,13,24,20,21,17,31,29,25,29,20,21,
      23,18,21,23,29,24,27,26,16,22,19,22,18,32,31,19,28,24,20,20,15,22,
      22,26,22,24,24,13,19,14,16,17,26,27,18,26,19,14,20,15,17,9,2,2]
  };
  root.innerHTML = `
    <audio preload="none"></audio>
    <div class="hr-band">
      <button type="button" data-radio-toggle>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path class="hr-play" d="M7 4 20 12 7 20Z"/><path class="hr-pause" d="M6 5h4v14H6zm8 0h4v14h-4z"/></svg>
      </button>
      <div class="hr-track">
        <span class="hr-station"><svg viewBox="0 0 24 20" aria-hidden="true">
          <circle cx="12" cy="10" r="2" fill="currentColor" stroke="none"/>
          <path d="M8 6a6 6 0 0 0 0 8m8-8a6 6 0 0 1 0 8M5 3a10 10 0 0 0 0 14M19 3a10 10 0 0 1 0 14"/>
        </svg>Hugonomy Radio</span>
        <strong class="hr-title"></strong>
        <span class="hr-artist"><span class="hr-name"></span><span class="hr-credit">AI-generated with ElevenLabs</span></span>
      </div>
      <div class="hr-position">
        <div class="hr-wave">
          <div class="hr-bars" aria-hidden="true"></div>
          <input type="range" data-radio-seek min="0" step="0.1" value="0" aria-label="Track position" disabled>
        </div>
        <span class="hr-time" aria-hidden="true"></span>
      </div>
      <div class="hr-level">
        <button type="button" data-radio-mute>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3 9h4l5-4v14l-5-4H3Z"/>
            <path class="hr-loud" d="M16 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12"/>
            <path class="hr-silent" d="m16 9 6 6m0-6-6 6"/>
          </svg>
        </button>
        <input type="range" data-radio-volume min="0" max="100" value="15" aria-label="Music volume">
      </div>
    </div>
    <div class="hr-error" role="status"></div>`;

  const find = selector => root.querySelector(selector);
  const audio = find('audio');
  const toggle = find('[data-radio-toggle]');
  const mute = find('[data-radio-mute]');
  const volume = find('[data-radio-volume]');
  const seek = find('[data-radio-seek]');
  const error = find('.hr-error');
  const clock = find('.hr-time');
  const bars = find('.hr-bars');
  find('.hr-title').textContent = track.title;
  find('.hr-name').textContent = track.artist;
  for (const peak of track.peaks) {
    const bar = document.createElement('i');
    bar.style.height = peak + 'px';
    bars.append(bar);
  }

  const time = n => Math.floor(n / 60) + ':' + String(Math.floor(n % 60)).padStart(2, '0');
  function progress() {
    const duration = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : track.seconds;
    const position = audio.currentTime || 0;
    seek.max = duration;
    seek.value = position;
    seek.disabled = !audio.readyState || !!audio.error;
    seek.setAttribute('aria-valuetext', time(position) + ' of ' + time(duration));
    clock.textContent = time(position) + ' / ' + time(duration);
    root.style.setProperty('--hr-progress', Math.min(100, 100 * position / duration) + '%');
  }
  function label(button, text) {
    button.setAttribute('aria-label', text);
    button.title = text;
  }
  function playback() {
    const playing = !audio.paused && !audio.ended && !audio.error;
    root.classList.toggle('hr-playing', playing);
    const action = playing ? 'Pause' : audio.error ? 'Retry' : audio.ended ? 'Replay' : 'Play';
    label(toggle, action + ' ' + track.title);
  }

  // Some mobile browsers ignore media element volume. In that case use a gain node
  // after the first gesture so the track never starts at full system volume.
  let context, gain, lastVolume = 15;
  function setLevel() {
    const level = Number(volume.value) / 100;
    if (level) lastVolume = Number(volume.value);
    if (gain) gain.gain.value = level;
    else {
      try { audio.volume = level; } catch { /* Checked before playback. */ }
    }
    const silent = audio.muted || level === 0;
    root.classList.toggle('hr-muted', silent);
    label(mute, silent ? 'Unmute music' : 'Mute music');
    volume.setAttribute('aria-valuetext', volume.value + '%');
    root.style.setProperty('--hr-volume', volume.value + '%');
  }
  function prepareLevel() {
    setLevel();
    if (!gain && Math.abs(audio.volume - Number(volume.value) / 100) > 0.001) {
      const AudioEngine = window.AudioContext || window.webkitAudioContext;
      if (!AudioEngine) return false;
      context = new AudioEngine();
      gain = context.createGain();
      gain.gain.value = Number(volume.value) / 100;
      context.createMediaElementSource(audio).connect(gain).connect(context.destination);
    }
    return true;
  }
  volume.addEventListener('input', () => {
    audio.muted = false;
    setLevel();
  });
  mute.addEventListener('click', () => {
    if (Number(volume.value) === 0) {
      volume.value = lastVolume;
      audio.muted = false;
    } else {
      audio.muted = !audio.muted;
    }
    setLevel();
  });
  seek.addEventListener('input', () => {
    audio.currentTime = Number(seek.value);
    progress();
  });
  function failed() {
    audio.pause();
    error.textContent = 'Music couldn’t play. Press play to try again.';
    playback();
    progress();
  }
  toggle.addEventListener('click', async () => {
    if (!audio.paused && !audio.error) return audio.pause();
    error.textContent = '';
    try {
      if (!prepareLevel()) {
        error.textContent = 'This browser can’t set a quiet starting volume.';
        return;
      }
      if (!audio.hasAttribute('src') || audio.error) audio.src = track.url;
      if (audio.ended) audio.currentTime = 0;
      const ready = context && context.state !== 'running' ? context.resume() : null;
      await Promise.all([ready, audio.play()]);
    } catch (e) {
      if (e.name !== 'AbortError') failed();
    }
  });
  // An explicit play always wins. Ending a video never restarts music.
  document.addEventListener('play', event => {
    if (event.target === audio && !audio.paused) {
      document.querySelectorAll('video').forEach(video => { if (!video.paused) video.pause(); });
    } else if (event.target instanceof HTMLVideoElement && !event.target.paused) {
      audio.pause();
      // One Studios episode at a time.
      document.querySelectorAll('.studio-film video').forEach(video => { if (video !== event.target && !video.paused) video.pause(); });
    }
  }, true);
  window.addEventListener('pagehide', () => audio.pause());
  for (const type of ['play', 'pause', 'ended']) audio.addEventListener(type, playback);
  for (const type of ['loadedmetadata', 'durationchange', 'timeupdate', 'ended']) {
    audio.addEventListener(type, progress);
  }
  audio.addEventListener('error', failed);
  setLevel();
  playback();
  progress();
  root.hidden = false;
})();
