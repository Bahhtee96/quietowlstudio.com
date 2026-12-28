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
