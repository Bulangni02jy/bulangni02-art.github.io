(() => {
  function focus(target) {
    if (!target) return;
    target.tabIndex = -1;
    target.focus({preventScroll: true});
  }

  function paint(container, labels, current, rewind, locked = false) {
    container.querySelector(':scope > .video-reading-steps')?.remove();
    if (current < 0 || labels.length < 2) return;

    const steps = document.createElement('div');
    steps.className = 'video-reading-steps';
    steps.setAttribute('role', 'group');
    steps.setAttribute('aria-label', '本段阅读步骤');

    labels.forEach((label, index) => {
      const clickable = index < current && !locked;
      const mark = document.createElement(clickable ? 'button' : 'span');
      mark.className = 'video-reading-step';
      if (index <= current) mark.classList.add('is-reached');
      if (clickable) {
        mark.type = 'button';
        mark.dataset.captionRewind = index;
        mark.title = '返回' + label;
        mark.setAttribute('aria-label', mark.title);
        mark.onclick = () => {
          if (mark.closest('[inert]') || document.querySelector('dialog[open]')) return;
          rewind(index);
        };
      } else if (index === current) {
        mark.setAttribute('role', 'img');
        mark.setAttribute('aria-label', label);
        mark.setAttribute('aria-current', 'step');
      } else {
        mark.setAttribute('aria-hidden', 'true');
      }
      steps.append(mark);
    });
    container.append(steps);
  }

  window.VideoCaptionBacktrack = {paint, focus};
})();
