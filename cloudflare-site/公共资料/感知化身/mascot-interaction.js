(() => {
  'use strict';

  const characters = new WeakMap();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const faceDuration = 1000;
  const responseByExpression = {
    smile: { amplitude: 1, eyeWidth: 16, eyeCurve: 21, peakStart: .19, peakEnd: .74 },
    round: { amplitude: .68, eyeWidth: 13, eyeCurve: 13, peakStart: .26, peakEnd: .67 },
    flat: { amplitude: .43, eyeWidth: 11, eyeCurve: 8, peakStart: .32, peakEnd: .60 }
  };
  let confirming;

  function available(root) {
    return root.isConnected && !document.hidden &&
      !root.closest('[hidden], [inert], [data-paused="true"], .desk-paused, .blinds-paused, .materials-open, .is-paused') &&
      (!document.querySelector('dialog[open]') || root.closest('dialog[open]'));
  }

  function addButtons(host, respond, face = false) {
    const parts = [['ears', '轻碰吉祥物的耳朵'], ['belly', '轻碰吉祥物的肚子']];
    if (face) parts.splice(1, 0, ['face', '轻碰吉祥物的脸，连续点击可改变表情']);
    for (const [part, label] of parts) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'mascot-touch-zone';
      button.dataset.part = part;
      button.setAttribute('aria-label', label);
      button.addEventListener('click', () => respond(part));
      host.append(button);
    }
  }

  function faceSequence(root, render) {
    let level = 0;
    let activeFor = 0;
    let lastFrame = 0;
    let frame;
    function reset() {
      cancelAnimationFrame(frame);
      if (!level) return;
      level = 0;
      delete root.dataset.faceReaction;
      render(0);
    }
    function follow(now) {
      if (!root.isConnected) { reset(); return; }
      if (available(root)) activeFor += Math.min(now - lastFrame, 50);
      lastFrame = now;
      if (activeFor >= 2000) reset();
      else frame = requestAnimationFrame(follow);
    }
    function poke() {
      if (!available(root)) return;
      level = Math.min(level + 1, 3);
      root.dataset.faceReaction = String(level);
      render(level);
      cancelAnimationFrame(frame);
      activeFor = 0;
      lastFrame = performance.now();
      frame = requestAnimationFrame(follow);
    }
    return { poke, reset };
  }

  function drawPoke(item, level) {
    const { root, pokeMouth } = item;
    if (!level) {
      root.style.removeProperty('--poke-eye-height');
      return;
    }
    stopAnimations(item);
    const amount = { smile: 1, round: .78, flat: .58 }[root.dataset.expression] ?? 1;
    root.style.setProperty('--poke-eye-height', [1 + .20 * amount, 1 - .28 * amount, 1 - .12 * amount][level - 1]);
    if (level === 1) {
      const halfWidth = 17 + 6 * amount;
      const bottom = 387 + 13 * amount;
      pokeMouth.setAttribute('d', ['M', 265 - halfWidth, 379, 'Q', 265, 384, 265 + halfWidth, 379,
        'Q', 279, bottom, 265, bottom, 'Q', 251, bottom, 265 - halfWidth, 379, 'Z'].join(' '));
      pokeMouth.setAttribute('fill', '#7086b8');
      pokeMouth.setAttribute('stroke', 'none');
      return;
    }
    const corner = level === 2 ? 382 : 383 + 4 * amount;
    const center = level === 2 ? 382 : 383 - 6 * amount;
    const halfWidth = level === 2 ? 15 : 14;
    pokeMouth.setAttribute('d', ['M', 265 - halfWidth, corner, 'Q', 265, center, 265 + halfWidth, corner].join(' '));
    pokeMouth.setAttribute('fill', 'none');
    pokeMouth.setAttribute('stroke', '#7086b8');
    pokeMouth.setAttribute('stroke-width', '6');
    pokeMouth.setAttribute('stroke-linecap', 'round');
  }

  function makePath(layer, outline) {
    const path = document.createElementNS(layer.namespaceURI, 'path');
    path.setAttribute('d', outline);
    path.classList.add('mascot-reaction-face');
    path.setAttribute('fill', '#7086b8');
    layer.append(path);
    return path;
  }

  function attach(root) {
    if (characters.has(root)) return;
    const eyes = root.querySelector('.vm-eyes');
    const mouth = root.querySelector('.text-state-mouth, .video-state-mouth');
    if (!eyes || !mouth) return;
    const mouthOverlay = document.createElementNS(mouth.namespaceURI, 'svg');
    mouthOverlay.setAttribute('viewBox', '0 0 543 837');
    mouthOverlay.setAttribute('aria-hidden', 'true');
    mouthOverlay.classList.add('mascot-reaction-mouth');
    mouth.after(mouthOverlay);
    const item = {
      root,
      eyes,
      originalEyes: [...eyes.children],
      originalMouth: mouth.querySelector('path'),
      eyeLeft: makePath(eyes, 'M181 365 Q197 344 213 365'),
      eyeRight: makePath(eyes, 'M317 365 Q333 344 349 365'),
      smile: makePath(mouthOverlay, 'M243 379 Q265 386 287 379 Q283 399 265 398 Q247 399 243 379Z'),
      wink: makePath(mouthOverlay, 'M247 382 Q270 386 286 376 Q280 396 263 396 Q252 395 247 382Z'),
      animations: []
    };
    item.pokeMouth = makePath(mouthOverlay, '');
    item.pokeMouth.classList.add('mascot-poke-mouth');
    item.face = faceSequence(root, level => drawPoke(item, level));
    characters.set(root, item);
    root.dataset.interactiveMascot = '';
    root.setAttribute('role', 'group');
    addButtons(root, part => {
      if (part === 'face') item.face.poke();
      else play(item, part);
    }, true);
    if (confirming?.root.matches('[data-mascot-root]') && root.matches('[data-mascot-root]') &&
        !confirming.root.isConnected && performance.now() - confirming.started < faceDuration) {
      confirming.root = root;
      play(item, confirming.kind, confirming.expression, performance.now() - confirming.started);
    }
  }

  function poseFrames(angles, amplitude) {
    return angles.map((angle, index) => ({
      offset: [0, .21, .42, .62, .8, 1][index],
      rotate: `${angle * amplitude}deg`
    }));
  }

  function eyeCurve(center, response) {
    const { eyeWidth, eyeCurve: lift } = response;
    return `M${center - eyeWidth} 365 Q${center} ${365 - lift} ${center + eyeWidth} 365`;
  }

  function stopAnimations(item) {
    cancelAnimationFrame(item.monitor);
    item.animations.forEach(animation => animation.cancel());
    item.animations = [];
  }

  function play(item, kind, expression = item.root.dataset.expression, elapsed = 0) {
    if (!available(item.root) || reduced.matches) return;
    item.face.reset();
    stopAnimations(item);
    const animate = (target, frames, duration) => {
      const animation = target.animate(frames, { duration, easing: 'ease-in-out' });
      animation.currentTime = elapsed;
      item.animations.push(animation);
    };
    const response = responseByExpression[expression] ?? responseByExpression.smile;
    const { amplitude } = response;
    if (kind === 'ears') {
      const [left, right] = item.root.querySelectorAll('.vm-ear-left, .vm-ear-right');
      const angles = [0, 15, -8, 8, -3, 0];
      animate(left, poseFrames(angles, amplitude), 1000);
      animate(right, poseFrames(angles, -amplitude), 1000);
    } else if (kind === 'belly') {
      animate(item.root.querySelector('.pc-posture'), [
        { offset: 0, rotate: '0deg', scale: '1' },
        { offset: .16, rotate: '0deg', scale: `${1 + .08 * amplitude} ${1 - .08 * amplitude}` },
        { offset: .37, rotate: `${-7 * amplitude}deg`, scale: '1' },
        { offset: .59, rotate: `${5 * amplitude}deg` },
        { offset: .79, rotate: `${-2 * amplitude}deg` },
        { offset: 1, rotate: '0deg', scale: '1' }
      ], 1100);
    } else {
      const smile = kind === 'smile';
      item.eyeLeft.setAttribute('d', eyeCurve(197, response));
      item.eyeRight.setAttribute('d', eyeCurve(333, response));
      const fade = (element, from, to) => animate(element, [
        { opacity: from }, { offset: .09, opacity: from }, { offset: response.peakStart, opacity: to },
        { offset: response.peakEnd, opacity: to }, { offset: .91, opacity: from }, { opacity: from }
      ], faceDuration);
      const [left, right, highlights] = item.originalEyes;
      animate(item.eyes, [{ transform: 'none' }, { transform: 'none' }], faceDuration);
      fade(left, 1, 0);
      fade(item.eyeLeft, 0, 1);
      if (smile) {
        fade(right, 1, 0);
        fade(item.eyeRight, 0, 1);
      }
      const dot = highlights?.querySelector('ellipse');
      if (dot) fade(dot, 1, 0);
      if (smile && highlights) fade(highlights, Number(highlights.style.opacity || 1), 0);
      // The quieter states retain their mouth shape while acknowledging a choice.
      if (expression === 'smile') {
        fade(item.originalMouth, 1, 0);
        fade(smile ? item.smile : item.wink, 0, 1);
      }
    }
    item.monitor = requestAnimationFrame(function followPause() {
      if (!item.root.isConnected || reduced.matches) {
        item.animations.forEach(animation => animation.cancel());
        return;
      }
      const live = item.animations.filter(animation => !['idle', 'finished'].includes(animation.playState));
      if (!live.length) return;
      const visible = available(item.root);
      for (const animation of live) {
        if (!visible && animation.playState === 'running') animation.pause();
        if (visible && animation.playState === 'paused') animation.play();
      }
      item.monitor = requestAnimationFrame(followPause);
    });
  }

  function current() {
    return [...document.querySelectorAll('[data-interactive-mascot]')].find(available);
  }

  function confirm(kind, expression) {
    const root = current();
    if (!root) return;
    const priorExpression = expression ?? root.dataset.expression;
    confirming = { kind, expression: priorExpression, root, started: performance.now() };
    play(characters.get(root), kind, priorExpression);
  }

  function attachGarden(root, respond, renderFace) {
    if (!root) return;
    const controls = document.createElement('div');
    controls.className = 'mascot-reaction-controls';
    root.append(controls);
    const face = renderFace && faceSequence(root, renderFace);
    if (face) controls.dataset.faceTouch = '';
    addButtons(controls, part => {
      if (part === 'face') { face.poke(); return; }
      face?.reset();
      if (available(root) && !reduced.matches) respond(part);
    }, Boolean(face));
    return face;
  }

  window.MascotInteraction = {
    attach, confirm, attachGarden,
    resetFace(root) { characters.get(root)?.face.reset(); }
  };
})();
