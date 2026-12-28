// Home page: a 4x4 arrow board over the owl, and a slight screenshot tilt.
(() => {
  const N = 4, STEP = [[-1, 0], [0, 1], [1, 0], [0, -1]]; // up, right, down, left as [row, col]
  const NAME = ['up', 'right', 'down', 'left'];
  const board = document.getElementById('board');
  const note = document.getElementById('board-note');
  const reset = document.getElementById('board-reset');
  let cells;
  const daily=document.getElementById('daily');
  let race=false, started, day, timer, faults;
  daily.onclick=()=>{
    clearInterval(timer);
    day=Math.floor(Date.now()/86400000);
    race=true;
    faults=0;
    deal();
    board.scrollIntoView({block:'center'});
    started=performance.now();
    function tick(){
      const seconds=Math.ceil(60-(performance.now()-started)/1000);
      if(seconds<=0){
        clearInterval(timer);race=false;
        note.textContent='Time’s up. Finish for practice or start the daily again.';
      }else note.textContent=seconds+'s · '+left()+' arrows · '+faults+' blocked';
    }
    tick(); timer=setInterval(tick,500);
  };
  function finish(){
    const elapsed=performance.now()-started;
    if(!race)return;
    clearInterval(timer);race=false;
    if(elapsed>60000){note.textContent='Time’s up. Try the daily again.';return}
    const points=Math.max(1,6000-Math.ceil(elapsed/10)-faults*100);
    note.textContent='Cleared in '+(elapsed/1000).toFixed(1)+'s · '+points+' points!';
    window.dispatchEvent(new CustomEvent('result',{detail:{points,day}}));
  }


  // An arrow can leave when every cell between it and the edge it points at is empty.
  function free(c, i) {
    const [dr, dc] = STEP[c[i]];
    for (let r = (i / N | 0) + dr, k = i % N + dc; r >= 0 && r < N && k >= 0 && k < N; r += dr, k += dc)
      if (c[r * N + k] != null) return false;
    return true;
  }
  // Removing a free arrow never blocks another, so greedy removal decides solvability.
  function solvable(c) {
    c = c.slice();
    for (let moved = true; moved;) {
      moved = false;
      c.forEach((d, i) => { if (d != null && free(c, i)) { c[i] = null; moved = true; } });
    }
    return c.every(d => d == null);
  }
  console.assert(solvable(Array(N * N).fill(0)), 'all-up board must be solvable');
  console.assert(!solvable([1, 3, ...Array(N * N - 2).fill(null)]), 'two facing arrows must be stuck');

  function left() { return cells.filter(d => d != null).length; }

  function deal() {
    if(race)cells=dailyBoard(day);
    else do cells = Array.from({ length: N * N }, () => Math.random() * 4 | 0); while (!solvable(cells));
    board.querySelectorAll('.tile').forEach(t => t.remove());
    cells.forEach((d, i) => {
      const t = document.createElement('button');
      t.className = 'tile';
      t.style.cssText = `--dir:${d};--dx:${STEP[d][1]};--dy:${STEP[d][0]}`;
      t.setAttribute('aria-label', `Arrow pointing ${NAME[d]}, row ${(i / N | 0) + 1}, column ${i % N + 1}`);
      t.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20V4M5 11l7-7 7 7"/></svg>';
      t.onclick = () => tap(t, i);
      t.onanimationend = () => t.classList.remove('nope');
      board.append(t);
    });
    note.textContent = 'Tap an arrow. It slides off if nothing is in its way.';
    reset.hidden = false;
  }

  function tap(t, i) {
    if (!free(cells, i)) {
      if(race)faults++;
      t.classList.add('nope');
      note.textContent = 'That one is blocked. Clear its path first.';
      return;
    }
    cells[i] = null;
    t.classList.add('gone');
    t.disabled = true;
    const n = left();
    note.textContent = n ? `${n} ${n > 1 ? 'arrows' : 'arrow'} left` : 'Cleared. Arrowquilt has a thousand more of these.';
    if(!n){finish();window.dispatchEvent(new Event("cleared"))}
    // Disabling the tapped tile drops keyboard focus, so hand it to the next thing to press.
    (board.querySelector('.tile:not(:disabled)') || reset).focus({ preventScroll: true });
  }

  reset.onclick = () => {clearInterval(timer);race=false;deal()};
  deal();

  if (matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches)
    document.querySelectorAll('.shot').forEach(s => {
      s.onpointermove = e => {
        const b = s.getBoundingClientRect();
        s.style.setProperty('--ry', ((e.clientX - b.left) / b.width - .5) * 10 + 'deg');
        s.style.setProperty('--rx', (.5 - (e.clientY - b.top) / b.height) * 6 + 'deg');
      };
      s.onpointerleave = () => s.removeAttribute('style');
    });
})();

