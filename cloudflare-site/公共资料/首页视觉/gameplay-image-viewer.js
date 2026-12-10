(() => {
  const viewer = document.createElement('dialog');
  viewer.className = 'gameplay-image-viewer';
  viewer.setAttribute('aria-label', '玩法示意图');
  viewer.innerHTML = `<figure>
    <button type="button" class="gameplay-image-close" aria-label="关闭大图">×</button>
    <div class="gameplay-image-art"><img alt=""><span class="gameplay-rewind-arrow" aria-hidden="true" hidden></span></div>
    <figcaption></figcaption>
  </figure>`;
  document.body.append(viewer);
  const closeButton = viewer.querySelector('button');
  const art = viewer.querySelector('.gameplay-image-art');
  const preview = art.querySelector('img');
  const arrow = art.querySelector('.gameplay-rewind-arrow');
  const caption = viewer.querySelector('figcaption');
  let opener;

  function show(thumbnail) {
    if (viewer.open) return;
    opener = thumbnail;
    const source = thumbnail.currentSrc || thumbnail.src;
    const fit = () => {
      if (preview.naturalHeight) art.style.setProperty('--image-ratio', preview.naturalWidth / preview.naturalHeight);
    };
    art.style.removeProperty('--image-ratio');
    preview.onload = fit;
    preview.src = source;
    fit();
    caption.textContent = thumbnail.alt;
    arrow.hidden = !thumbnail.closest('.gameplay-rewind-example');
    viewer.showModal();
    closeButton.focus({preventScroll: true});
  }

  closeButton.addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
  viewer.addEventListener('close', () => {
    opener?.focus({preventScroll: true});
    opener = null;
  });

  window.GameplayImageViewer = {
    isOpen: () => viewer.open,
    prepare(root) {
      for (const image of root.querySelectorAll('.gameplay-comic img')) {
        image.tabIndex = 0;
        image.setAttribute('role', 'button');
        image.setAttribute('aria-label', '放大查看：' + image.alt);
        image.setAttribute('aria-haspopup', 'dialog');
        image.addEventListener('click', () => show(image));
        image.addEventListener('keydown', event => {
          if (event.key !== 'Enter' && event.key !== ' ') return;
          event.preventDefault();
          show(image);
        });
      }
    }
  };
})();
