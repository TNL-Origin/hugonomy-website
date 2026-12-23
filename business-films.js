/* SEBANORI stories. A visitor chooses when to play and when to change films. */
(() => {
  'use strict';
  const shelf = document.querySelector('[data-stories]');
  if (!shelf) return;
  const find = selector => shelf.querySelector(selector);
  const player = find('[data-player]');
  const base = '/assets/video/sebanori/stories/';
  const films = [
    {
      key: 'flagship', label: 'Grocery receiving', time: '1:10', weeklyReview: true,
      title: find('h3').textContent, synopsis: find('.sf-synopsis').textContent,
      visual: 'Theo compares the slip with the boxes. Mira adds a backup to the guide. On the next delivery, Theo uses it. A photo of Hugonomy founder Joseph Tingling, touched up with AI, appears near the end.'
    },
    {
      key: 'law', label: 'Law firm', time: '1:10', weeklyReview: true,
      title: 'Do the dates really disagree?',
      synopsis: 'Nina, a new paralegal, finds two dates in a file. Her supervising attorney shows her how to tell two events apart. The next day, two witnesses describe one call.',
      visual: 'The case timeline separates shipping from arrival. Two clocks then show different times for the same call. Nina keeps both accounts and flags the difference for Daniel.'
    },
    {
      key: 'analysis', label: 'Research', time: '1:10', weeklyReview: true,
      title: 'Which images belong in the analysis?',
      synopsis: 'Sam and a colleague favour different images. Dr. Ellis shows Sam how the lab decided what to include before anyone saw the results.',
      visual: 'Illustrations of neurons appear in pairs. The study list explains why B belongs in the first comparison and both C and D belong in the second. Dr. Ellis reviews Sam’s reasoning.'
    },
    {
      key: 'office', label: 'Office', time: '1:50',
      title: 'Which copy goes out?',
      synopsis: 'It’s five o’clock. Theo has two versions of the meeting notes. Mira shows him how to check which one the chair approved.',
      visual: 'Two versions of meeting notes appear. Mira reviews a short guide and Theo practises with a diagram. The next day, Mira watches him check another set of notes.'
    },
    {
      key: 'lab', label: 'Lab training', time: '1:50',
      title: 'What can Theo review on his own?',
      synopsis: 'Mira teaches the lab skill in person. A separate diagram helps Theo prepare questions for their review the following morning.',
      visual: 'Mira selects an in-person lesson. Theo shares a note and uses a question diagram. The two meet again in the lab to review his work.'
    },
    {
      key: 'grocery', label: 'Grocery training', time: '1:50',
      title: 'How can Theo revisit a lesson?',
      synopsis: 'Mira turns a routine delivery check into a guide. Theo can replay the steps before his next shift and bring his questions to Mira on the shop floor.',
      visual: 'Mira edits and approves a checklist. After Theo asks for help, she selects “With help”. On a later delivery she changes his mark to “Independent”.'
    }
  ];
  const strip = find('.sf-strip');
  const play = find('.sf-play');
  const error = find('.sf-error');
  const words = find('.sf-words');
  const transcript = find('.sf-transcript');
  const count = find('.sf-count');
  const dialog = document.querySelector('.sf-dialog');
  const preview = dialog.querySelector('video');
  const pad = n => String(n).padStart(2, '0');
  let current = 0;
  let captionsOn = true;

  // The transcript uses the same words as the active caption track.
  function showTranscript(track) {
    const link = document.createElement('a');
    link.href = track.src;
    link.textContent = 'Open the English caption file';
    words.replaceChildren(link);
    const render = () => {
      if (track.parentElement !== player || !track.track.cues?.length) return;
      const cues = Array.from(track.track.cues, cue => cue.text.replace(/\s+/g, ' ').trim());
      words.replaceChildren();
      let line = '';
      for (const cue of cues) {
        if (line && (cue.startsWith('[') || line.startsWith('[') || line.length > 220)) {
          words.append(Object.assign(document.createElement('p'), {textContent: line}));
          line = '';
        }
        line += (line ? ' ' : '') + cue;
      }
      if (line) words.append(Object.assign(document.createElement('p'), {textContent: line}));
    };
    track.addEventListener('load', render, {once: true});
    track.track.mode = captionsOn ? 'showing' : 'hidden';
    render();
  }
  const cards = films.map((film, index) => {
    const card = document.createElement('button');
    card.type = 'button';
    card.dataset.film = film.key;
    card.setAttribute('aria-label', 'Play ' + film.label + ', ' + film.time + '. ' + film.title);
    const image = new Image(416, 234);
    image.alt = '';
    image.src = base + film.key + '-thumb.jpg';
    const duration = document.createElement('span');
    duration.textContent = film.time;
    card.append(image, duration, document.createTextNode(film.label));
    card.addEventListener('click', () => {
      select(index, true);
      const box = player.getBoundingClientRect();
      if (box.top < 0 || box.bottom > innerHeight) player.scrollIntoView({block: 'center'});
    });
    strip.append(card);
    return card;
  });

  function updateButton() {
    const paused = player.paused || player.ended || player.error;
    play.firstElementChild.textContent = paused ? '▶' : '❚❚';
    play.lastElementChild.textContent = player.error ? 'Retry film' : player.ended ? 'Replay film' : paused ? 'Play film' : 'Pause';
  }
  function start() {
    error.hidden = true;
    // A failed media element keeps its error until another load is requested.
    if (player.error) player.load();
    player.play().catch(e => {
      if (e.name !== 'AbortError') error.hidden = false;
    });
  }
  function select(index, playNow) {
    const film = films[index];
    if (index !== current) {
      const oldTrack = player.querySelector('track');
      captionsOn = oldTrack.track.mode === 'showing';
      player.pause();
      oldTrack.remove();
      player.poster = base + film.key + '.jpg';
      player.src = base + film.key + '.mp4';
      const track = document.createElement('track');
      track.kind = 'captions';
      track.srclang = 'en';
      track.label = 'English';
      track.default = captionsOn;
      track.src = base + film.key + '.en.vtt';
      player.append(track);
      error.querySelector('a').href = player.src;
      error.hidden = true;
      current = index;
    }
    player.setAttribute('aria-label', film.label + '. ' + film.title);
    find('h3').textContent = film.title;
    find('.sf-meta').textContent = film.label + ' · ' + film.time;
    find('.sf-synopsis').textContent = film.synopsis;
    find('.sf-scope span').hidden = !film.weeklyReview;
    find('.sf-visual').textContent = film.visual;
    count.textContent = pad(index + 1) + ' / ' + pad(films.length);
    cards.forEach((card, i) => card.setAttribute('aria-pressed', String(i === index)));
    const active = cards[index];
    if (strip.scrollWidth > strip.clientWidth) {
      strip.scrollLeft = active.offsetLeft - (strip.clientWidth - active.offsetWidth) / 2;
    }
    const track = player.querySelector('track');
    if (!track.dataset.bound) {
      track.dataset.bound = 'true';
      showTranscript(track);
    }
    updateButton();
    if (playNow) start();
  }
  function step(delta) {
    select((current + delta + films.length) % films.length, !player.paused);
  }
  find('.sf-next').addEventListener('click', () => step(1));
  find('.sf-prev').addEventListener('click', () => step(-1));
  strip.addEventListener('keydown', event => {
    const index = cards.indexOf(event.target);
    if (index < 0) return;
    const keys = {ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: films.length - 1};
    if (!Object.hasOwn(keys, event.key)) return;
    event.preventDefault();
    cards[(keys[event.key] + films.length) % films.length].focus();
  });
  play.addEventListener('click', () => player.paused || player.error ? start() : player.pause());
  // The demo page also has navigation and in-page links outside the player.
  document.querySelectorAll('a[href$="#example"], a[data-lab-start]').forEach(link => {
    link.addEventListener('click', () => player.pause());
  });
  for (const type of ['play', 'pause', 'ended', 'emptied']) player.addEventListener(type, updateButton);
  player.addEventListener('error', () => { error.hidden = false; updateButton(); });
  player.addEventListener('play', () => { preview.pause(); error.hidden = true; });
  select(0, false);
  play.hidden = transcript.hidden = find('.sf-controls').hidden = false;

  if (typeof dialog.showModal !== 'function') return;
  const opener = document.querySelector('[data-reel]');
  const sound = dialog.querySelector('.sf-sound');
  const soundState = sound.querySelector('span[aria-hidden]');
  const hasSound = () => !preview.muted && preview.volume > 0;
  let lastVolume = 1;
  function syncSound() {
    if (preview.volume > 0) lastVolume = preview.volume;
    sound.setAttribute('aria-pressed', String(hasSound()));
    soundState.textContent = hasSound() ? 'on' : 'off';
  }
  preview.addEventListener('volumechange', syncSound);
  sound.addEventListener('click', () => {
    const mute = hasSound();
    if (!mute && preview.volume === 0) preview.volume = lastVolume;
    preview.muted = mute;
    syncSound();
  });
  syncSound();

  opener.hidden = false;
  opener.addEventListener('click', () => {
    player.pause();
    dialog.showModal();
    preview.currentTime = 0;
    preview.play().catch(e => {
      // A browser may require a separate gesture for sound. Keep native play available.
      if (e.name !== 'NotAllowedError' || !dialog.open || !hasSound()) return;
      preview.muted = true;
      syncSound();
      preview.play().catch(() => {});
    });
  });
  preview.addEventListener('play', () => player.pause());
  dialog.querySelector('.sf-dialog-bar button').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => preview.pause());
  dialog.querySelector('a[href="#videos"]').addEventListener('click', () => {
    dialog.close();
    shelf.focus({preventScroll: true});
  });
})();
