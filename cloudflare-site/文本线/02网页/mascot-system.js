const MASCOT_SYSTEM = (() => {
  const ASSET_ROOT = 'assets/images/mascot/current';
  const CONFIG = {
    gaze: {
      companion: { maxX: 2, maxY: 1.5, responseMs: 220 },
      responsive: { maxX: 2, maxY: 1.5, responseMs: 190 },
      wavering: { maxX: 0.75, maxY: 0.55, responseMs: 420 },
      returnDelayMs: 360,
      targets: {
        front: [0, 0], computer: [-1.7, -0.7], notebook: [-1.3, -0.15],
        polaroid: [-1.8, -1], recording: [-1.45, -0.35], message: [-1.8, -0.55]
      }
    },
    lightPoints: [
      [366, 437, 16, 3.4, 0], [190, 455, 14, 5.1, -1.3], [294, 467, 16, 6.8, -2.6],
      [227, 497, 15, 4.4, -0.2], [347, 513, 16, 6.1, -1.5], [161, 523, 13, 3.7, -2.8],
      [279, 550, 17, 5.4, -0.4], [237, 592, 15, 7.1, -1.7], [342, 605, 16, 4.7, -3],
      [159, 604, 12, 6.4, -0.6], [405, 635, 18, 4, -1.9], [198, 641, 15, 5.7, -3.2],
      [271, 662, 15, 7.4, -0.8], [134, 679, 12, 5, -2.1], [368, 695, 18, 6.7, -3.4],
      [199, 711, 14, 4.3, -1], [300, 715, 17, 6, -2.3]
    ]
  };

  const preset = (mascotState, expression, gazeTarget = 'front', stateIntensity = 'normal') => ({
    mascotState, expression, gazeTarget, stateIntensity, endingModifier: 'none'
  });
  const companion = (target = 'front') => preset('companion', 'neutral', target);
  const responsive = (target = 'front') => preset('responsive', 'focused', target);
  const wavering = (target = 'front', intensity = 'normal') => preset('wavering', 'unsteady', target, intensity);

  const ENTRY_PRESETS = {
    'NODE-1': companion(),
    'NODE-2A': wavering('computer', 'soft'),
    'NODE-2B': responsive('notebook'),
    'NODE-3P1': wavering('message'),
    'NODE-3P2': companion(),
    'NODE-3P3': wavering('message', 'soft'),
    'NODE-4': companion()
  };

  const RESULT_PRESETS = {
    'R-N1A': [responsive('computer'), responsive('computer'), responsive(), companion()],
    'R-N1B': [responsive('notebook'), responsive('notebook'), responsive('notebook'), responsive('notebook')],
    'R-1A2A': [responsive('recording'), responsive('recording'), responsive(), responsive()],
    'R-1A2B': [responsive('recording'), responsive('recording'), responsive(), responsive()],
    'R-1B2A': [responsive('computer'), responsive('notebook'), responsive(), companion()],
    'R-1B2B': [responsive('notebook'), responsive('notebook'), responsive(), responsive()],
    'R-N3P1A': [responsive('recording'), responsive('notebook'), responsive(), companion()],
    'R-N3P1B': [responsive('recording'), responsive('recording'), responsive(), companion()],
    'R-N3P2A': [companion('computer'), responsive('notebook'), responsive(), companion()],
    'R-N3P2B': [responsive('notebook'), responsive('notebook'), responsive(), companion()],
    'R-N3P3A': [wavering('computer', 'soft'), responsive('notebook'), responsive(), companion()],
    'R-N3P3B': [responsive('notebook'), responsive('notebook'), responsive(), companion()],
    'R-N4A': [responsive('computer'), responsive('recording'), responsive(), companion()],
    'R-N4B': [responsive('notebook'), responsive('recording'), responsive(), companion()]
  };

  let controller = null;
  let endingPlayback = null;

  function resolve(context) {
    if (context.mascotOverride) {
      return { ...context.mascotOverride, paused: Boolean(context.paused) };
    }
    // Persistent appearance now follows actual review records, never the A/B path.
    let resolved;
    if (context.storyStep === 'result' && RESULT_PRESETS[context.currentResult]) {
      resolved = RESULT_PRESETS[context.currentResult][context.resultPage] || companion();
    } else if (context.storyStep === 'send' || context.storyStep === 'final') {
      resolved = companion();

    } else {
      resolved = ENTRY_PRESETS[context.currentEntry] || companion();
    }

    if (context.activeObject) {
      const target = context.activeObject === 'polaroid' ? 'polaroid' : context.activeObject;
      resolved = { ...resolved, gazeTarget: target };
    }
    return { ...resolved, paused: Boolean(context.paused) };
  }

  function renderLightPoints(ending = false) {
    return CONFIG.lightPoints.map(([x, y, radius, duration, delay], index) => {
      const xPercent = (x / 543 * 100).toFixed(3);
      const yPercent = (y / 837 * 100).toFixed(3);
      const sizePercent = (radius * 2 / 543 * 100).toFixed(3);
      const point = `<i class="mascot-light-point light-group-${index % 4}" style="--light-x:${xPercent}%;--light-y:${yPercent}%;--light-size:${sizePercent}%;--light-duration:${duration}s;--light-delay:${delay}s"></i>`;
      return ending ? `<span class="mascot-light-envelope ${[6, 8, 12].includes(index) ? 'is-retained' : 'is-fading'}">${point}</span>` : point;
    }).join('');
  }

  function render(context) {
    const status = resolve(context);
    const ending = status.endingModifier === 'endingA';
    const body = `<img class="mascot-part mascot-body" src="${ASSET_ROOT}/mascot-body-base.png" alt="">`;
    const leftEar = `<img class="mascot-part mascot-ear mascot-ear-left" src="${ASSET_ROOT}/mascot-ear-left.png" alt="">`;
    const rightEar = `<img class="mascot-part mascot-ear mascot-ear-right" src="${ASSET_ROOT}/mascot-ear-right.png" alt="">`;
    const joints = `<img class="mascot-part mascot-ear-joints" src="${ASSET_ROOT}/mascot-ear-joints.png" alt="">`;
    const pigment = ending
      ? `<div class="mascot-pigment">${body}<div class="mascot-ear-rest mascot-rest-left">${leftEar}</div><div class="mascot-ear-rest mascot-rest-right">${rightEar}</div>${joints}</div>`
      : body + leftEar + rightEar + joints;
    const eyes = ending
      ? '<svg class="mascot-part mascot-eyes" viewBox="0 0 543 837"><ellipse cx="197" cy="361" rx="10" ry="13" fill="#6378ba"/><ellipse cx="333" cy="361" rx="10" ry="13" fill="#6378ba"/></svg>'
      : `<img class="mascot-part mascot-eyes" src="${ASSET_ROOT}/mascot-eyes-open.png" alt=""><img class="mascot-part mascot-eyes-highlight" src="${ASSET_ROOT}/mascot-eyes-open.png" alt="">`;
    const mouth = ending
      ? '<svg class="mascot-part mascot-mouth" viewBox="0 0 543 837" aria-hidden="true"><path d="M257 379 Q265 382 273 379" fill="none" stroke="#697db8" stroke-width="4" stroke-linecap="round"/></svg>'
      : `<img class="mascot-part mascot-mouth" src="${ASSET_ROOT}/mascot-mouth-neutral.png" alt="">`;
    const classes = [
      'mascot-companion', `mascot--${status.mascotState}`, `expression--${status.expression}`,
      `intensity--${status.stateIntensity}`, status.endingModifier === 'endingA' ? 'mascot--ending-a' : '',
      status.paused ? 'is-motion-paused' : ''
    ].filter(Boolean).join(' ');
    return `<aside class="${classes}" data-mascot-root data-mascot-state="${status.mascotState}" data-expression="${status.expression}" data-gaze-target="${status.gazeTarget}" data-ending-modifier="${status.endingModifier}" data-paused="${status.paused}" role="img" aria-label="安静陪伴在场的感知化身">
      <div class="mascot-breath-layer">
        ${pigment}
        <div class="mascot-gaze-layer" aria-hidden="true">
          ${eyes}
        </div>
        ${mouth}
        <div class="mascot-lights" aria-hidden="true">${renderLightPoints(ending)}</div>
      </div>
    </aside>`;
  }

  function unmount() {
    if (!controller) return;
    controller.destroy();
    controller = null;
  }

  function mount(context) {
    unmount();
    const root = document.querySelector('[data-mascot-root]');
    if (!root) return;
    const stage = root.closest('.scene-window') || root.closest('.final-view') || root.parentElement;
    const gaze = root.querySelector('.mascot-gaze-layer');
    const status = resolve(context);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const rule = CONFIG.gaze[status.mascotState] || CONFIG.gaze.companion;
    const fixedTarget = CONFIG.gaze.targets[status.gazeTarget] || CONFIG.gaze.targets.front;
    const narrativeLocked = status.gazeTarget !== 'front' || status.endingModifier === 'endingA';
    const motionScale = reducedMotion ? 0.35 : 1;
    let targetX = fixedTarget[0] * motionScale;
    let targetY = fixedTarget[1] * motionScale;
    let currentX = 0;
    let currentY = 0;
    let frameId = 0;
    let returnTimer = 0;
    let lastTime = performance.now();

    function moveTarget(event) {
      if (status.paused || narrativeLocked || event.target.closest('button')) return;
      window.clearTimeout(returnTimer);
      const rect = root.getBoundingClientRect();
      const nx = Math.max(-1, Math.min(1, (event.clientX - (rect.left + rect.width / 2)) / Math.max(rect.width / 2, 1)));
      const ny = Math.max(-1, Math.min(1, (event.clientY - (rect.top + rect.height * 0.44)) / Math.max(rect.height / 2, 1)));
      targetX = nx * rule.maxX * motionScale;
      targetY = ny * rule.maxY * motionScale;
    }

    function returnToFront() {
      if (narrativeLocked) return;
      window.clearTimeout(returnTimer);
      returnTimer = window.setTimeout(() => { targetX = 0; targetY = 0; }, CONFIG.gaze.returnDelayMs);
    }

    function animate(now) {
      const delta = Math.min(48, now - lastTime);
      lastTime = now;
      if (!status.paused) {
        const response = rule.responseMs * (reducedMotion ? 1.8 : 1);
        const ease = 1 - Math.exp(-delta / response);
        currentX += (targetX - currentX) * ease;
        currentY += (targetY - currentY) * ease;
        gaze.style.setProperty('--gaze-x', `${currentX.toFixed(3)}px`);
        gaze.style.setProperty('--gaze-y', `${currentY.toFixed(3)}px`);
      }
      frameId = window.requestAnimationFrame(animate);
    }

    stage.addEventListener('pointermove', moveTarget);
    stage.addEventListener('pointerleave', returnToFront);
    frameId = window.requestAnimationFrame(animate);

    if (status.endingModifier === 'endingA') {
      root.classList.add('is-ending-active');
      if (context.storyStep !== 'send') root.classList.add('is-ending-settled');
      // Restore animation time after the page re-renders (including blind pause).
      // The analysis page holds the completed colour change and continues idle motion.
      const counts = new Map();
      for (const animation of root.getAnimations({ subtree: true })) {
        const name = animation.animationName;
        const index = counts.get(name) || 0;
        counts.set(name, index + 1);
        const time = endingPlayback?.get(`${name}:${index}`);
        if (time != null) animation.currentTime = time;
      }
    } else {
      endingPlayback = null;
    }

    controller = {
      destroy() {
        if (status.endingModifier === 'endingA') {
          const counts = new Map();
          endingPlayback = new Map();
          for (const animation of root.getAnimations({ subtree: true })) {
            const name = animation.animationName;
            const index = counts.get(name) || 0;
            counts.set(name, index + 1);
            endingPlayback.set(`${name}:${index}`, animation.currentTime);
          }
        }
        stage.removeEventListener('pointermove', moveTarget);
        stage.removeEventListener('pointerleave', returnToFront);
        window.clearTimeout(returnTimer);
        window.cancelAnimationFrame(frameId);
      }
    };
  }

  return { CONFIG, resolve, render, mount, unmount };
})();
