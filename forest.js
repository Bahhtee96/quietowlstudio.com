(() => {
  const scene = document.querySelector('.scene');
  const toggle = document.querySelector('.motion');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const pupils = scene.querySelectorAll('.gaze');
  let paused, frame;
  function look(x, y) {
    pupils.forEach(p => p.setAttribute('transform', 'translate(' + x + ' ' + y + ')'));
  }
  function motion(off) {
    paused = off;
    cancelAnimationFrame(frame);
    scene.classList.toggle('still', off);
    toggle.textContent = off ? '▶' : 'Ⅱ';
    toggle.title = off ? 'Resume animation' : 'Pause animation';
    toggle.setAttribute('aria-label', toggle.title);
    if (off) look(0, 0);
  }
  motion(reduced.matches);
  toggle.hidden = false;
  toggle.onclick = () => motion(!paused);
  reduced.addEventListener('change', e => motion(e.matches));
  function track(e) {
    if (paused) return;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const rect = scene.getBoundingClientRect();
      const dx = e.clientX - rect.left - rect.width * 1514 / 1942;
      const dy = e.clientY - rect.top - rect.height * 257 / 809;
      const factor = 5 / Math.max(90, Math.hypot(dx, dy));
      look(dx * factor, dy * factor);
    });
  }
  const hero = document.querySelector('.forest');
  hero.addEventListener('pointermove', track);
  hero.addEventListener('pointerdown', track);
  hero.addEventListener('pointerleave', () => {cancelAnimationFrame(frame);look(0,0);});
  for (let i = 0; i < 22; i++) {
    const spark = document.createElement('i');
    spark.style.cssText = 'left:' + (16 + i * 37 % 82) + '%;top:' + (20 + i * 23 % 78)
      + '%;animation-delay:-' + i * .85 + 's;animation-duration:' + (5+i%6) + 's';
    scene.append(spark);
  }
})();

// Keep the full game pages in the document for visitors without scripting.
if (typeof HTMLDialogElement !== 'undefined' && HTMLDialogElement.prototype.showModal) {
  const intro = document.getElementById('intro');
  const movie = intro.querySelector('video');
  const dismiss = dialog => {
    dialog.querySelector('.close').onclick = () => dialog.close();
    dialog.addEventListener('click', e => {
      if (e.target === dialog) {
        const box = dialog.getBoundingClientRect();
        if (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom) dialog.close();
      }
    });
  };
  dismiss(intro);
  document.getElementById('watch').onclick = e => {
    e.preventDefault();
    intro.showModal();
    movie.currentTime = 0;
    movie.play().catch(() => {});
  };
  intro.onclose = () => movie.pause();
  document.querySelectorAll('.card').forEach(card => {
    const section = document.querySelector(card.hash);
    const dialog = document.createElement('dialog');
    dialog.setAttribute('aria-labelledby', section.getAttribute('aria-labelledby'));
    section.before(dialog);
    dialog.innerHTML = '<button class="close" aria-label="Close">×</button>';
    dialog.append(section);
    dismiss(dialog);
    card.onclick = e => {e.preventDefault();dialog.showModal();};
    if (location.hash === card.hash) dialog.showModal();
  });
}

(() => {
  const scene = document.querySelector('.scene');
  const pet = scene.querySelector('.pet');
  const paused = () => scene.classList.contains('still');
  let nap, rustle, taps = 0, last = 0;
  function ruffle() {
    if (paused() || scene.matches('.sleep,.flying')) return;
    scene.classList.add('ruffle');
    clearTimeout(rustle);
    rustle = setTimeout(() => scene.classList.remove('ruffle'), 800);
  }
  function wake() {
    clearTimeout(nap);
    scene.classList.remove('sleep');
    if (!paused()) nap = setTimeout(() => scene.classList.add('sleep'), 20000);
  }
  function sync() {
    document.body.classList.toggle('quiet', paused());
    scene.classList.remove('flying','ruffle');
    taps = 0;
    wake();
  }
  new MutationObserver(sync).observe(document.querySelector('.motion'), {attributes:true,attributeFilter:['aria-label']});
  sync();
  for (const e of ['pointerdown','pointermove','keydown','scroll']) {
    window.addEventListener(e,wake,{passive:true});
  }
  setInterval(() => {if (!document.hidden) ruffle()}, 14500);
  pet.onclick = () => {
    wake();
    if (paused() || scene.matches('.flying')) return;
    const now = Date.now();
    taps = now-last < 1100 ? taps+1 : 1;
    last = now;
    if (taps < 3) return ruffle();
    taps = 0;
    scene.classList.remove('ruffle');
    scene.classList.add('flying');
  };
  scene.addEventListener('animationend', e => {
    if (e.animationName === 'soar') scene.classList.remove('flying');
  });
  if (matchMedia('(hover:none)').matches && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) if (entry.isIntersecting) {
        const card = entry.target;
        card.classList.add('preview');
        setTimeout(() => card.classList.remove('preview'),1650);
        observer.unobserve(card);
      }
    },{threshold:.65});
    document.querySelectorAll('.card').forEach(card => observer.observe(card));
  }
})();

(() => {
  const byId = id => document.getElementById(id);
  const vault = byId('vault'), grid = byId('tiles'), score = byId('score');
  const seals = [...document.querySelectorAll('.seal')];
  const found = new Set();
  const key = 'quietowl.keeper.v1';
  let won = false, turns, pairs, first, timer, busy;
  try { won = localStorage.getItem(key) === 'won'; } catch {}
  const hint = byId('hint');
  function label() {
    hint.textContent = won ? '✦ Keeper’s Seal' : 'Three circles';
  }
  label();
  hint.onclick = () => {
    if (won || found.size === 3) return vault.showModal();
    byId('clue').textContent = 'Look for one ring on the owl and two on the branch.';
    document.querySelector('.scene').classList.add('hinted');
    seals.find(s => !found.has(s)).focus();
    document.querySelector('.view').scrollIntoView({block:'center'});
  };
  seals.forEach(seal => seal.onclick = () => {
    found.add(seal);
    seal.setAttribute('aria-pressed','true');
    byId('clue').textContent = found.size + ' of 3 circles found';
    if (found.size === 3) {
      byId('clue').textContent = '';
      hint.textContent = won ? '✦ Keeper’s Seal' : 'Open chamber';
      vault.showModal();
    }
  });
  vault.querySelector('.close').onclick = () => vault.close();
  function show(tile, visible) {
    tile.textContent = visible ? tile.dataset.symbol : '◇';
    tile.setAttribute('aria-pressed',String(visible));
    tile.setAttribute('aria-label','Tile '+tile.dataset.index+(visible ? ', '+tile.dataset.name : ', hidden'));
  }
  function flip(tile) {
    if (busy || tile === first || tile.classList.contains('done')) return;
    show(tile,true);
    if (!first) { first = tile; return; }
    turns++;
    const other = first;
    first = null;
    if (tile.dataset.symbol === other.dataset.symbol) {
      for (const t of [tile,other]) {
        t.classList.add('done');
        t.setAttribute('aria-disabled','true');
      }
      pairs++;
    } else {
      busy = true;
      timer = setTimeout(() => {show(tile,false);show(other,false);busy=false},850);
    }
    score.textContent = pairs+' of 3 pairs · '+turns+(turns===1?' turn':' turns');
    if (pairs === 3) {
      won = true;
      label();
      score.textContent = '✦ Keeper’s Seal earned in '+turns+' turns.';
      try { localStorage.setItem(key,'won'); } catch { score.textContent += ' Available for this visit only.'; }
    }
  }
  function shuffle() {
    clearTimeout(timer);
    first = null;
    pairs = turns = 0;
    busy = false;
    score.textContent = won ? '✦ Keeper’s Seal earned' : 'Choose two tiles.';
    const symbols = [['☾','Moon'],['✦','Star'],['☀','Sun']];
    const deck = symbols.concat(symbols);
    grid.replaceChildren();
    for (let i=1;deck.length;i++) {
      const [[symbol,name]] = deck.splice(Math.floor(Math.random()*deck.length),1);
      const tile = document.createElement('button');
      Object.assign(tile.dataset,{symbol,name,index:i});
      show(tile,false);
      tile.onclick = () => flip(tile);
      grid.append(tile);
    }
  }
  byId('again').onclick = shuffle;
  shuffle();
})();
