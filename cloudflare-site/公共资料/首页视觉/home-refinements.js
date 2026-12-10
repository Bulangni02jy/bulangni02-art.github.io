(() => {
  'use strict';
  const host = document.getElementById('scene');
  const base = document.getElementById('base');
  const svgUrl = svg => 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '")';
  // The older right-rabbit retouches included a rectangular piece of differently
  // colored sky. Keep their character pixels, not their surrounding background.
  for (const patch of host.querySelectorAll('.pose-patch, .neck-patch')) {
    const encoded = patch.style.maskImage;
    const svg = decodeURIComponent(encoded.slice(encoded.indexOf(',') + 1).replace(/["')]+$/, ''));
    const silhouette = `<path d="${rabbit}" stroke="white" stroke-width="1" stroke-linejoin="round"/>`;
    patch.style.maskImage = svgUrl(svg.replace(/<rect\b(?=[^>]*\bx="1015")(?=[^>]*\by="245")[^>]*\/>/, silhouette));
  }
  const retouch = new Image();
  retouch.className = 'home-mascot-retouch';
  retouch.alt = '';
  retouch.setAttribute('aria-hidden', 'true');
  // Only these two local areas consume the generated retouch. All other artwork stays original.
  retouch.style.maskImage = svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1585 992"><defs><filter id="edge"><feGaussianBlur stdDeviation="2.5"/></filter></defs><g fill="white" filter="url(#edge)"><rect x="376" y="302" width="151" height="253" rx="15"/><path d="M847 600H886L902 674H849Z"/></g></svg>`);
  retouch.fetchPriority = 'low';
  retouch.src = 'opening-assets/mascot-retouch.webp';
  host.append(retouch);

  const neckImage = new Image();
  neckImage.fetchPriority = 'low';
  neckImage.src = 'opening-assets/mascot-neck.webp';
  const neckCanvas = document.createElement('canvas');
  neckCanvas.className = 'home-mascot-retouch';
  neckCanvas.width = 1585;
  neckCanvas.height = 992;
  neckCanvas.setAttribute('aria-hidden', 'true');
  neckCanvas.style.maskImage = svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1585 992"><defs><filter id="edge"><feGaussianBlur stdDeviation="3"/></filter></defs><path d="M851 578H903L917 682Q885 700 857 678Z" fill="white" filter="url(#edge)"/></svg>`);
  host.append(neckCanvas);
  neckImage.decode().then(() => {
    // The edit target is the exact 385x270 scene crop at (545, 530).
    neckCanvas.getContext('2d').drawImage(neckImage, 545, 530, 385, 270);
    host.dataset.neckReady = 'true';
  }).catch(error => {
    neckCanvas.remove();
    console.error('首页颈肩素材加载失败', error);
  });

  const canvas = document.createElement('canvas');
  canvas.id = 'sky-drift';
  canvas.width = 1585;
  canvas.height = 992;
  canvas.setAttribute('aria-hidden', 'true');
  // The mask stays fixed while the original sky moves underneath it. Exclude cloth and ears.
  // Allow for the full 70px source displacement, plus a soft-edge safety margin.
  // Excluding only the stationary curtain outline would expose a second moving fringe.
  const skyMask = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1585 992"><defs><linearGradient id="fade" x2="0" y2="1"><stop stop-color="white" stop-opacity="0"/><stop offset=".12" stop-color="white"/><stop offset=".78" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient><filter id="soft"><feGaussianBlur stdDeviation="8"/></filter><mask id="sky"><rect x="150" y="42" width="1285" height="293" fill="url(#fade)"/><g fill="black" stroke="black" stroke-width="220" filter="url(#soft)"><path d="${curtainLeft}"/><path d="${curtainRight}"/><path d="${rabbit}"/><ellipse cx="462" cy="355" rx="42" ry="56"/><ellipse cx="499" cy="380" rx="36" ry="29"/></g></mask></defs><rect width="1585" height="992" fill="white" mask="url(#sky)"/></svg>`;
  canvas.style.maskImage = svgUrl(skyMask);
  host.append(canvas);
  const ctx = canvas.getContext('2d');
  let lastTime = -1;
  const ready = Promise.all([base.decode(), retouch.decode()]);
  function render() {
    const t = reduced.matches ? 0 : windClock;
    if (t !== lastTime) {
      // Visible within a few seconds: about 7px/s initially, with smooth changes of direction.
      const x = 60 * Math.sin(t / 9) + 10 * Math.sin(t / 16);
      const y = 1.5 * Math.sin(t / 14);
      ctx.clearRect(0, 0, 1585, 992);
      ctx.drawImage(base, x, y, 1585, 992);
      host.dataset.skyTime = t.toFixed(3);
      host.dataset.skyOffset = JSON.stringify({ x: +x.toFixed(3), y: +y.toFixed(3) });
      lastTime = t;
    }
    requestAnimationFrame(render);
  }
  ready.then(() => {
    host.dataset.refinementsReady = 'true';
    requestAnimationFrame(render);
  }).catch(error => {
    canvas.remove();
    retouch.remove();
    console.error('首页局部素材加载失败', error);
  });
})();
