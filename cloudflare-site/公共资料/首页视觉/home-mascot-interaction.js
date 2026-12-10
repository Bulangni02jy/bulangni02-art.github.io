(() => {
  const scene = document.getElementById('scene');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const urlNamespace = 'http://www.w3.org/2000/svg';
  const filterSvg = document.createElementNS(urlNamespace, 'svg');
  filterSvg.setAttribute('width', '0');
  filterSvg.setAttribute('height', '0');
  filterSvg.setAttribute('aria-hidden', 'true');
  filterSvg.style.position = 'absolute';
  filterSvg.innerHTML = '<defs><filter id="home-character-motion" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feImage x="0" y="0" width="100%" height="100%" preserveAspectRatio="none" result="motionField"/><feDisplacementMap in="SourceGraphic" in2="motionField" xChannelSelector="R" yChannelSelector="G" scale="0"/></filter></defs>';
  scene.append(filterSvg);
  const mapImage = filterSvg.querySelector('feImage');
  const displacement = filterSvg.querySelector('feDisplacementMap');
  const width = 1585;
  const height = 992;
  const characters = [
    { ears: [474, 354, 43, 43], belly: [448, 498, 49, 48] },
    { ears: [847, 508, 63, 56], belly: [843, 701, 69, 78] },
    { ears: [1176, 300, 54, 56], belly: [1084, 408, 56, 48] }
  ];
  let playing = 0;
  let layers = [];

  // The homepage characters are painted into the scene. The displacement
  // smoothly reaches zero at the edges of each animated area.
  function motionField([x, y, radiusX, radiusY], isEar) {
    const canvas = document.createElement('canvas');
    canvas.width = 396;
    canvas.height = 248;
    const ctx = canvas.getContext('2d');
    const pixels = ctx.createImageData(canvas.width, canvas.height);
    for (let row = 0; row < canvas.height; row++) {
      for (let column = 0; column < canvas.width; column++) {
        const dx = ((column + .5) * width / canvas.width - x) / radiusX;
        const dy = ((row + .5) * height / canvas.height - y) / radiusY;
        const weight = Math.max(0, 1 - dx * dx - dy * dy) ** 2;
        const offset = 4 * (row * canvas.width + column);
        pixels.data[offset] = 128 + weight * (isEar ? 73 : 97);
        pixels.data[offset + 1] = 128 + weight * (isEar ? -80 : -60 * dx);
        pixels.data[offset + 3] = 255;
      }
    }
    ctx.putImageData(pixels, 0, 0);
    return canvas.toDataURL();
  }

  function stop() {
    cancelAnimationFrame(playing);
    playing = 0;
    layers.forEach(layer => layer.style.removeProperty('filter'));
    layers = [];
  }

  function respond(field, part) {
    if (reduced.matches || !scene.classList.contains('opened')) return;
    stop();
    mapImage.setAttribute('href', field);
    displacement.setAttribute('scale', '0');
    layers = [...scene.querySelectorAll('#base, .pose-patch, .neck-patch, .home-mascot-retouch')];
    layers.forEach(layer => layer.style.filter = 'url(#home-character-motion)');
    const started = performance.now();
    const draw = now => {
      const age = (now - started) / 1000;
      if (age >= 1 || !scene.classList.contains('opened') || document.hidden) { stop(); return; }
      const bend = Math.sin(age * (part === 'ears' ? 4 : 3) * Math.PI) * (1 - age);
      displacement.setAttribute('scale', String(bend * scene.clientWidth / width * 20));
      playing = requestAnimationFrame(draw);
    };
    playing = requestAnimationFrame(draw);
  }

  for (const character of characters) {
    for (const [part, bbox] of Object.entries(character)) {
      const [x, y, rx, ry] = bbox;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'home-character-touch mascot-touch-zone';
      button.setAttribute('aria-label', part === 'ears' ? '轻碰吉祥物的耳朵' : '轻碰吉祥物的肚子');
      button.style.cssText = `left:${(x-rx*.64)/width*100}%;top:${(y-ry*.64)/height*100}%;width:${rx*1.28/width*100}%;height:${ry*1.28/height*100}%`;
      let field;
      button.addEventListener('click', () => {
        field ??= motionField(bbox, part === 'ears');
        respond(field, part);
      });
      scene.append(button);
    }
  }
})();
