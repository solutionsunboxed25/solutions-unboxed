(function () {
  'use strict';
  let current = null;
  window.RescueReadAlong = ({button, status, label = 'Read to me'}) => {
    const audio = document.createElement('audio');
    audio.preload = 'auto';
    const pace = document.createElement('button');
    pace.type = 'button';
    pace.className = 'read-pace';
    pace.textContent = 'Slower';
    pace.setAttribute('aria-pressed', 'false');
    pace.hidden = true;
    status.insertAdjacentElement('afterend', pace);
    let key, words = [], cues = [], pos = -1, playing = false;
    let slowed = false, frame = 0, run = 0;
    const setHighlight = index => {
      if (pos === index) return;
      if (pos >= 0) words[pos]?.classList.remove('read-word-active');
      pos = index;
      if (pos >= 0) words[pos]?.classList.add('read-word-active');
    };
    const speed = () => slowed ? .84 : 1;
    const stop = () => {
      run++;
      playing = false;
      cancelAnimationFrame(frame);
      audio.pause();
      if (audio.readyState) audio.currentTime = 0;
      setHighlight(-1);
      button.textContent = label;
      if (current === stop) current = null;
    };
    const follow = () => {
      if (!playing) return;
      let hit = -1;
      const time = audio.currentTime;
      for (const [at, index] of cues) {
        if (at > time) break;
        hit = index;
      }
      setHighlight(hit);
      frame = requestAnimationFrame(follow);
    };
    const start = () => {
      if (!key) return;
      current?.();
      status.textContent = '';
      pace.hidden = false;
      if (audio.readyState) audio.currentTime = 0;
      audio.playbackRate = speed();
      audio.preservesPitch = true;
      const id = ++run;
      playing = true;
      current = stop;
      button.textContent = 'Stop reading';
      audio.play().then(() => {
        if (playing && id === run) {
          cancelAnimationFrame(frame);
          follow();
        }
      }).catch(() => {
        if (id !== run) return;
        stop();
        status.textContent = 'Could not play the voice. Tap Read to me to try again.';
      });
    };
    audio.addEventListener('ended', () => {
      if (!playing || !audio.ended) return;
      stop();
      button.textContent = label === 'Read to me' ? 'Read again' : label;
      status.textContent = 'Your turn. Try saying it out loud.';
    });
    button.onclick = () => playing ? stop() : start();
    pace.onclick = () => {
      slowed = !slowed;
      pace.setAttribute('aria-pressed', String(slowed));
      if (playing) audio.playbackRate = speed();
      else start();
    };
    window.addEventListener('pagehide', stop);
    return {
      get active() { return playing; },
      step(next, targets) {
        stop();
        key = next;
        const clip = window.RescueNarration[next];
        status.textContent = '';
        words = [];
        const matches = [...clip.text.matchAll(/\S+/g)];
        // The bridge title and body are separate on screen but share one recording.
        const headCount = targets.length > 1 ? targets[0].textContent.trim().split(/\s+/).length : 0;
        const groups = headCount ? [matches.slice(0, headCount), matches.slice(headCount)] : [matches];
        targets.forEach((target, k) => {
          const fragment = document.createDocumentFragment();
          groups[k].forEach((match, i) => {
            if (i) fragment.append(' ');
            const span = document.createElement('span');
            span.textContent = match[0];
            span.className = 'read-word';
            words.push(span);
            fragment.append(span);
          });
          target.replaceChildren(fragment);
        });
        cues = clip.timings.map(([offset, time]) => [time, matches.findIndex(m => offset >= m.index && offset < m.index + m[0].length)]).filter(([,i]) => i >= 0);
        audio.src = './narration/' + key + '.wav';
        audio.load();
      }
    };
  };
})();
