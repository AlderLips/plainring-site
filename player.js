(() => {
  const tracks = [{"name": "Mom means business", "src": "mom.mp3", "duration": 19.39, "bars": [24, 31, 27, 28, 25, 29, 16, 20, 20, 17, 25, 21, 22, 21, 18, 25, 20, 22, 21, 18, 24, 30, 30, 32, 28, 19, 20, 21, 20, 18, 25, 22, 23, 21, 18, 24, 20, 22, 21, 18, 25, 29, 30, 28, 29, 27, 17, 21, 21, 18, 26, 22, 23, 22, 19, 25, 21, 22, 21, 18, 25, 34, 30, 25, 12, 25, 21, 21, 21, 18, 26, 23, 24, 24, 22, 25, 22, 23, 21, 16]}, {"name": "Just a quick question", "src": "boss.mp3", "duration": 18.64, "bars": [24, 31, 32, 29, 12, 26, 29, 25, 21, 18, 25, 21, 24, 22, 20, 25, 21, 24, 22, 20, 23, 31, 34, 30, 13, 21, 21, 22, 20, 19, 25, 20, 23, 21, 20, 25, 21, 23, 21, 20, 24, 33, 32, 32, 21, 31, 27, 31, 30, 19, 23, 21, 24, 22, 20, 25, 21, 24, 22, 20, 23, 32, 27, 30, 24, 19, 21, 22, 20, 19, 25, 21, 24, 22, 21, 25, 22, 23, 21, 17]}, {"name": "Five minutes away", "src": "late.mp3", "duration": 10.43, "bars": [24, 16, 31, 15, 26, 27, 24, 16, 22, 15, 14, 12, 20, 16, 19, 13, 24, 16, 30, 28, 26, 22, 25, 18, 17, 15, 17, 14, 23, 18, 20, 15, 23, 16, 27, 34, 29, 19, 25, 18, 16, 16, 20, 15, 22, 18, 19, 14, 24, 16, 20, 25, 25, 27, 23, 17, 17, 14, 18, 14, 23, 18, 20, 14, 24, 19, 21, 14, 24, 18, 20, 15, 24, 18, 20, 14, 24, 18, 20, 11]}];
  const el = selector => document.querySelector(selector);
  const deck = el('.deck'), audio = el('audio'), seek = el('.seek input'), play = el('#play');
  let i = 0;
  let attempt = 0;

  function updateButton() {
    const active = !audio.paused && !audio.ended;
    deck.classList.toggle('playing', active);
    play.setAttribute('aria-label', (active ? 'Pause ' : 'Play ') + tracks[i].name);
  }
  function progress() {
    const time = audio.ended ? 0 : audio.currentTime;
    const duration = audio.duration || tracks[i].duration;
    seek.max = duration;
    seek.value = time;
    seek.setAttribute('aria-valuetext', Math.round(time) + ' of ' + Math.round(duration) + ' seconds');
    el('#timer').textContent = '0:' + String(Math.max(0, Math.round(duration - time))).padStart(2, '0');
    const pos = time / duration * 80;
    Array.from(el('#wave').children).forEach((bar,n) => {bar.style.fill = n < pos ? 'var(--red)' : '';});
  }
  function display() {
    const t = tracks[i];
    el('#song').textContent = t.name;
    el('#num').textContent = '0' + (i + 1) + ' / 03';
    el('#wave').innerHTML = t.bars.map((h,n) => '<rect x="'+(n*5+1)+'" width="3.3" rx="1.65" y="'+(36-h)/2+'" height="'+h+'"/>').join('');
    audio.setAttribute('aria-label', t.name);
    el('#error').hidden = true;
    updateButton();
    progress();
  }
  async function start() {
    el('#error').hidden = true;
    const current = ++attempt;
    try {
      if (audio.ended) audio.currentTime = 0;
      await audio.play();
    } catch (e) {
      if (current !== attempt || e.name === 'AbortError') return;
      el('#error').innerHTML = 'Couldn’t start the preview. <a href="'+tracks[i].src+'">Open the audio file</a>';
      el('#error').hidden = false;
      updateButton();
    }
  }
  function change(step) {
    ++attempt;
    const resume = !audio.paused;
    audio.pause();
    i = (i + step + tracks.length) % tracks.length;
    audio.src = tracks[i].src;
    audio.load();
    display();
    if (resume) start();
  }
  el('#prev').onclick = () => change(-1);
  el('#next').onclick = () => change(1);
  play.onclick = () => audio.paused ? start() : audio.pause();
  seek.oninput = () => {
    const pos = Number(seek.value);
    const jump = () => { audio.currentTime = pos; progress(); };
    if (audio.readyState) jump();
    else {
      const current = i;
      audio.preload = 'metadata';
      audio.addEventListener('loadedmetadata', () => { if (i === current) jump(); }, {once:true});
    }
  };
  ['pause', 'play','ended'].forEach(event => audio.addEventListener(event, updateButton));
  ['timeupdate','seeked','loadedmetadata','ended'].forEach(event => audio.addEventListener(event, progress));
  display();
  audio.controls = false;
  el('.player').hidden = false;
})();
