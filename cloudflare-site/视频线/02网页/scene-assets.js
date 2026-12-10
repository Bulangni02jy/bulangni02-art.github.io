(() => {
  'use strict';

  const images = new Map();

  function get(source, priority = 'low') {
    const url = new URL(source, document.baseURI).href;
    let entry = images.get(url);
    if (entry) {
      if (priority === 'high') entry.image.fetchPriority = priority;
      return entry;
    }

    const image = new Image();
    image.fetchPriority = priority;
    image.decoding = 'async';
    entry = { image, ready: false };
    images.set(url, entry);
    entry.done = new Promise(resolve => {
      let settled = false;
      function finish(ready) {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        image.onload = image.onerror = null;
        entry.ready = ready;
        if (!ready && images.get(url) === entry) images.delete(url);
        resolve(ready);
      }
      const timer = setTimeout(() => finish(false), 12000);
      image.onload = () => {
        if (image.decode) image.decode().then(() => finish(true), () => finish(false));
        else finish(image.naturalWidth > 0);
      };
      image.onerror = () => finish(false);
      image.src = url;
    });
    return entry;
  }

  function status(host, text) {
    let notice = host.querySelector(':scope > .scene-asset-status');
    if (!notice && text) {
      notice = document.createElement('p');
      notice.className = 'scene-asset-status';
      notice.setAttribute('role', 'status');
      host.append(notice);
    }
    if (notice) {
      notice.textContent = text;
      notice.hidden = !text;
    }
  }

  window.VideoSceneAssets = { get, status };
})();
