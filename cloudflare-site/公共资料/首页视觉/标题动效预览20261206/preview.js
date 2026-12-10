(() => {
  const scene = document.getElementById('scene');
  if (!scene) return;

  const folder = new URL('.', document.currentScript.src);
  const stylesheet = document.createElement('link');
  stylesheet.rel = 'stylesheet';
  stylesheet.href = new URL('preview.css?v=center-title', folder);
  document.head.append(stylesheet);

  const layers = [
    { file: 'star.png', x: 0, y: 88, width: 51, height: 50, type: 'star-left' },
    { file: 'star.png', x: 754, y: 230, width: 51, height: 50, type: 'star-right' },
    { file: 'dots.png', x: 81, y: 27, width: 27, height: 17, type: 'dots' },
  ];
  const bounds = ({ x, y, width, height }) =>
    `x="${x}" y="${y}" width="${width}" height="${height}"`;
  const layerImage = (layer) =>
    `<image href="${new URL(layer.file, folder).href}" ${bounds(layer)}/>`;
  const shapeMask = (layer) =>
    `<mask id="title-shape-${layer.type}" maskUnits="userSpaceOnUse" ${bounds(layer)} style="mask-type:alpha">${layerImage(layer)}</mask>`;
  const colorLayer = (layer) =>
    `<rect class="title-spark title-${layer.type}" ${bounds(layer)} mask="url(#title-shape-${layer.type})"/>`;
  const [leftStar, rightStar, dots] = layers;
  // Center the visible lettering and subtitle independently within the source image.
  const letterOffset = -24;
  const subtitleOffset = -5;

  const heading = document.createElement('h1');
  heading.className = 'home-title-preview';
  heading.setAttribute('aria-label', '分辨率，在屏幕与生活之间');
  heading.hidden = true;
  heading.innerHTML = `
    <svg viewBox="0 0 812 324" aria-hidden="true">
      <defs>
        <clipPath id="title-letter-area"><rect width="812" height="265"/></clipPath>
        <clipPath id="title-subtitle-area">
          <rect y="265" width="282" height="59"/>
          <rect x="366" y="265" width="45" height="59"/>
          <rect x="497" y="265" width="315" height="59"/>
        </clipPath>
        <clipPath id="title-screen-area"><rect x="282" y="265" width="84" height="59"/></clipPath>
        <clipPath id="title-life-area"><rect x="411" y="265" width="86" height="59"/></clipPath>
        <filter id="title-spark-cut" color-interpolation-filters="sRGB">
          <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"/>
        </filter>
        <mask id="title-base-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="812" height="324">
          <rect width="812" height="324" fill="white"/>
          <g filter="url(#title-spark-cut)">${layers.map(layerImage).join('')}</g>
        </mask>
        ${layers.map(shapeMask).join('')}
      </defs>
      <g class="title-letters" transform="translate(${letterOffset})">
        <image href="${new URL('title.png', folder).href}" width="812" height="324"
          clip-path="url(#title-letter-area)" mask="url(#title-base-mask)"/>
      </g>
      <g class="title-subtitle-layout" transform="translate(${subtitleOffset})">
        <image class="title-subtitle" href="${new URL('title.png', folder).href}" width="812" height="324"
          clip-path="url(#title-subtitle-area)" mask="url(#title-base-mask)"/>
        <image class="title-subtitle-word title-screen-word" href="${new URL('title.png', folder).href}" width="812" height="324"
          clip-path="url(#title-screen-area)"/>
        <image class="title-subtitle-word title-life-word" href="${new URL('title.png', folder).href}" width="812" height="324"
          clip-path="url(#title-life-area)"/>
      </g>
      <g class="title-spark-overlay">
        ${colorLayer(leftStar)}
        ${colorLayer(rightStar)}
        <g transform="translate(${letterOffset})">${colorLayer(dots)}</g>
      </g>
    </svg>`;
  scene.append(heading);
  heading.addEventListener('animationend', event => {
    if (event.animationName === 'home-life-word-arrive') scene.classList.add('home-subtitle-ready');
  });
  stylesheet.addEventListener('load', () => { heading.hidden = false; }, { once: true });
  stylesheet.addEventListener('error', () => { scene.classList.add('home-subtitle-ready'); }, { once: true });

  const reflectVisibility = () => {
    heading.classList.toggle('title-backgrounded', document.hidden);
  };
  document.addEventListener('visibilitychange', reflectVisibility);
  reflectVisibility();
})();
