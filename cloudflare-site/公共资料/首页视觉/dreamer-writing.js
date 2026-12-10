/* Trace the supplied Dreamer font's ink centre lines; render the font itself through the reveal mask. */
(() => {
  const canvas = document.getElementById('ink');
  const context = canvas.getContext('2d');
  const pen = document.getElementById('pen');
  const pause = document.getElementById('pause');
  const replay = document.getElementById('replay');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const strokes = [];
  const glyphs = [];
  const fontSize = 210;
  const glyphWidth = 430;
  const glyphHeight = 420;
  const baseline = 260;
  const inset = 65;
  const gap = 60;
  const duration = 6800;
  const writingOrigin = {x: 260, y: 565};
  const paperAngle = 6 * Math.PI / 180;
  let elapsed = 0;
  let last = null;
  let frame = 0;
  let playing = false;
  let wordScale = 1;
  const controlled = document.body.dataset.writerControlled === 'true';

  function complete() {
    document.dispatchEvent(new CustomEvent('dreamer-complete'));
  }

  function paperPoint(x, y) {
    return {
      x: writingOrigin.x + x * Math.cos(paperAngle) - y * Math.sin(paperAngle),
      y: writingOrigin.y + x * Math.sin(paperAngle) + y * Math.cos(paperAngle)
    };
  }

  function neighbors(index, pixels, width) {
    const candidates = [-width, -width + 1, 1, width + 1, width, width - 1, -1, -width - 1];
    return candidates.map(delta => index + delta).filter(other => {
      if (!pixels[other]) return false;
      const dx = other % width - index % width;
      const dy = Math.floor(other / width) - Math.floor(index / width);
      // Cardinal neighbours already connect diagonal pixels at a staircase.
      return !dx || !dy || (!pixels[index + dx] && !pixels[index + dy * width]);
    });
  }

  function centreLines(image) {
    const width = image.width, height = image.height;
    const data = image.data;
    const pixels = new Uint8Array(width * height);
    for (let i = 0; i < pixels.length; i++) pixels[i] = data[i * 4 + 3] > 45 ? 1 : 0;
    const original = pixels.slice();
    let changed = true;
    while (changed) {
      changed = false;
      for (let phase = 0; phase < 2; phase++) {
        const remove = [];
        for (let y = 1; y < height - 1; y++) {
          for (let x = 1; x < width - 1; x++) {
            const i = y * width + x;
            if (!pixels[i]) continue;
            const n = [pixels[i-width], pixels[i-width+1], pixels[i+1], pixels[i+width+1],
              pixels[i+width], pixels[i+width-1], pixels[i-1], pixels[i-width-1]];
            const count = n.reduce((sum, value) => sum + value, 0);
            let transitions = 0;
            for (let j = 0; j < 8; j++) if (!n[j] && n[(j + 1) % 8]) transitions++;
            const tripleA = phase ? n[0] * n[2] * n[6] : n[0] * n[2] * n[4];
            const tripleB = phase ? n[0] * n[4] * n[6] : n[2] * n[4] * n[6];
            if (count >= 2 && count <= 6 && transitions === 1 && !tripleA && !tripleB) remove.push(i);
          }
        }
        for (const i of remove) pixels[i] = 0;
        if (remove.length) changed = true;
      }
    }
    const nodes = [];
    for (let i = 0; i < pixels.length; i++) if (pixels[i]) nodes.push(i);
    const visited = new Set();
    const edge = (a, b) => a < b ? a + ':' + b : b + ':' + a;
    const paths = [];
    const endpoints = nodes.filter(i => neighbors(i, pixels, width).length !== 2);
    for (const start of [...endpoints, ...nodes]) {
      for (const next of neighbors(start, pixels, width)) {
        if (visited.has(edge(start, next))) continue;
        const path = [start];
        let previous = start, current = next;
        visited.add(edge(previous, current));
        for (;;) {
          path.push(current);
          const onward = neighbors(current, pixels, width).filter(i => i !== previous);
          if (onward.length !== 1 || visited.has(edge(current, onward[0]))) break;
          previous = current;
          current = onward[0];
          visited.add(edge(previous, current));
        }
        if (path.length >= 4) paths.push(path.map(i => {
          const x = i % width, y = Math.floor(i / width);
          let radius = 1;
          while (radius < 10 && original[i-radius] && original[i+radius]
            && original[i-radius*width] && original[i+radius*width]) radius++;
          return {x, y, radius: radius + 1.6};
        }));
      }
    }
    return paths.sort((a, b) => b.length - a.length);
  }

  function positionPen(point, lifted) {
    pen.style.left = point.x / canvas.width * 100 + '%';
    pen.style.top = point.y / canvas.height * 100 + '%';
    pen.style.transform = 'rotate(128deg) translateY(' + (lifted ? -4 : 0) + 'px)';
  }

  function drawStroke(glyph, points, distance) {
    const brush = glyph.brush.getContext('2d');
    brush.fillStyle = '#000';
    const limit = Math.min(points.length, Math.ceil(distance));
    for (let i = 0; i < limit; i++) {
      const point = points[i];
      brush.beginPath();
      brush.arc(point.x, point.y, point.radius, 0, Math.PI * 2);
      brush.fill();
    }
  }

  function paint(time) {
    context.clearRect(0, 0, canvas.width, canvas.height);
    for (const glyph of glyphs) glyph.brush.getContext('2d').clearRect(0, 0, glyphWidth, glyphHeight);
    let tip = strokes[0].points[0], activeGlyph = strokes[0].glyph, lifted = false, activeIndex = 0;
    for (const [index, stroke] of strokes.entries()) {
      if (time < stroke.start) break;
      const fraction = Math.max(0, Math.min(1, (time - stroke.start) / stroke.duration));
      drawStroke(stroke.glyph, stroke.points, fraction * stroke.points.length);
      tip = stroke.points[Math.min(stroke.points.length - 1, Math.floor(fraction * (stroke.points.length - 1)))];
      activeGlyph = stroke.glyph;
      activeIndex = index;
      lifted = fraction === 1;
    }
    for (const glyph of glyphs) {
      const mask = glyph.mask.getContext('2d');
      mask.clearRect(0, 0, glyphWidth, glyphHeight);
      mask.globalCompositeOperation = 'source-over';
      mask.drawImage(glyph.source, 0, 0);
      if (time < glyph.end) {
        mask.globalCompositeOperation = 'destination-in';
        mask.drawImage(glyph.brush, 0, 0);
      }
      context.save();
      context.translate(writingOrigin.x, writingOrigin.y);
      context.rotate(paperAngle);
      context.drawImage(glyph.mask, glyph.x + (glyph.offset - inset) * glyph.scale,
        glyph.y - baseline * glyph.scale, glyphWidth * glyph.scale, glyphHeight * glyph.scale);
      context.restore();
    }
    let penPoint = paperPoint(activeGlyph.x + (activeGlyph.offset + tip.x - inset) * activeGlyph.scale,
      activeGlyph.y + (tip.y - baseline) * activeGlyph.scale);
    const next = strokes[activeIndex + 1];
    if (lifted && next) {
      const stroke = strokes[activeIndex];
      const end = stroke.start + stroke.duration;
      const t = Math.min(1, Math.max(0, (time - end) / (next.start - end)));
      const ease = t * t * (3 - 2 * t);
      const destination = paperPoint(next.glyph.x + (next.glyph.offset + next.points[0].x - inset) * next.glyph.scale,
        next.glyph.y + (next.points[0].y - baseline) * next.glyph.scale);
      penPoint = {x: penPoint.x + (destination.x - penPoint.x) * ease,
        y: penPoint.y + (destination.y - penPoint.y) * ease};
    }
    const finalStroke = strokes[strokes.length - 1];
    const finishTime = finalStroke.start + finalStroke.duration;
    if (time >= finishTime) {
      const t = Math.min(1, (time - finishTime) / 420);
      const ease = t * t * (3 - 2 * t);
      const resting = paperPoint(415, 485);
      penPoint = {x: penPoint.x + (resting.x - penPoint.x) * ease,
        y: penPoint.y + (resting.y - penPoint.y) * ease};
      lifted = true;
    }
    positionPen(penPoint, lifted);
    if (time >= duration) {
      pen.style.opacity = '.65';
      pause.textContent = '继续';
    } else pen.style.opacity = '1';
  }

  function tick(now) {
    if (last !== null) elapsed = Math.min(duration, elapsed + Math.min(60, now - last));
    last = now;
    paint(elapsed);
    if (elapsed < duration) frame = requestAnimationFrame(tick);
    else { playing = false; complete(); }
  }

  function play() {
    cancelAnimationFrame(frame);
    elapsed = 0;
    last = null;
    if (reducedMotion.matches) { elapsed = duration; paint(elapsed); playing = false; complete(); return; }
    playing = true;
    pause.textContent = '暂停';
    frame = requestAnimationFrame(tick);
  }

  async function init() {
    await document.fonts.load(fontSize + 'px Dreamer');
    await document.querySelector('.prop img').decode();
    const measuring = document.createElement('canvas').getContext('2d');
    measuring.font = fontSize + 'px Dreamer';
    const words = [
      {text: 'Perception', x: 0, y: 0, width: 425},
      {text: 'notice', x: 5, y: 160, width: 180},
      {text: 'imagine', x: 160, y: 292, width: 225},
      {text: 'choose', x: 15, y: 440, width: 195}
    ];
    for (const word of words) {
    wordScale = word.width / measuring.measureText(word.text).width;
    let prefix = '';
    for (const letter of word.text) {
      const source = document.createElement('canvas');
      source.width = glyphWidth;
      source.height = glyphHeight;
      const ink = source.getContext('2d', {willReadFrequently: true});
      ink.font = fontSize + 'px Dreamer';
      ink.fillStyle = '#4f7095';
      ink.fillText(letter, inset, baseline);
      const mask = source.cloneNode(), brush = source.cloneNode();
      const glyph = {source, mask, brush, offset: measuring.measureText(prefix).width,
        x: word.x, y: word.y, scale: wordScale, end: 0};
      const paths = centreLines(ink.getImageData(0, 0, glyphWidth, glyphHeight));
      for (const points of paths) strokes.push({glyph, points});
      glyphs.push(glyph);
      prefix += letter;
    }
    }
    // A small observation sketch, drawn by the same nib rather than revealed as a sticker.
    function sketch(paths, y = 360) {
      const source = document.createElement('canvas');
      source.width = glyphWidth; source.height = glyphHeight;
      const ink = source.getContext('2d');
      ink.strokeStyle = '#64809f'; ink.lineWidth = 2.3;
      ink.lineCap = 'round'; ink.lineJoin = 'round';
      const glyph = {source, mask: source.cloneNode(), brush: source.cloneNode(),
        offset: 0, x: 265, y, scale: 1, end: 0};
      for (const path of paths) {
        ink.beginPath(); ink.moveTo(path[0][0] + inset, path[0][1] + baseline);
        const points = [];
        for (let i = 1; i < path.length; i++) {
          const a = path[i - 1], b = path[i];
          ink.lineTo(b[0] + inset, b[1] + baseline);
          const steps = Math.max(1, Math.ceil(Math.hypot(b[0]-a[0], b[1]-a[1])));
          for (let n = 0; n <= steps; n++) points.push({
            x: inset + a[0] + (b[0]-a[0])*n/steps,
            y: baseline + a[1] + (b[1]-a[1])*n/steps, radius: 3.5});
        }
        ink.stroke(); strokes.push({glyph, points});
      }
      glyphs.push(glyph);
    }
    sketch([
      [[0,7],[8,4],[24,3],[45,5],[51,8],[43,12],[24,13],[7,11],[0,7]],
      [[1,9],[5,40],[10,55],[19,60],[35,60],[43,55],[48,40],[51,8]],
      [[50,16],[64,14],[72,19],[74,29],[69,40],[58,44],[47,43]],
      [[12,-8],[8,-18],[12,-30]],
      [[32,-8],[28,-20],[33,-33]],
      [[-8,69],[8,73],[43,74],[62,70]]
    ], 410);
    sketch([
      [[-65,-70],[-45,-65],[-26,-52],[-14,-37]],
      [[-22,-41],[-14,-37],[-14,-46]]
    ], 390);
    const length = strokes.reduce((sum, stroke) => sum + stroke.points.length, 0);
    const writingDuration = duration - 450;
    const available = writingDuration - Math.min(strokes.length * gap, writingDuration * .30);
    const pauseTime = (writingDuration - available) / strokes.length;
    let start = 0;
    for (const stroke of strokes) {
      stroke.start = start;
      stroke.duration = stroke.points.length / length * available;
      start += stroke.duration + pauseTime;
      stroke.glyph.end = start - pauseTime;
    }
    replay.disabled = false;
    pause.disabled = false;
    window.DreamerWriter = {
      play,
      pause() { cancelAnimationFrame(frame); playing = false; last = null; pause.textContent = '继续'; },
      resume() {
        if (playing || elapsed >= duration) return;
        playing = true; last = null; pause.textContent = '暂停'; frame = requestAnimationFrame(tick);
      },
      reset() {
        cancelAnimationFrame(frame); playing = false; elapsed = 0; last = null;
        context.clearRect(0, 0, canvas.width, canvas.height); pen.style.opacity = '0';
        pause.textContent = '继续';
      },
      seek(value) {
        cancelAnimationFrame(frame); playing = false; last = null;
        elapsed = Math.max(0, Math.min(1, Number(value) || 0)) * duration;
        paint(elapsed);
      },
      get progress() { return elapsed / duration; },
      get playing() { return playing; }
    };
    document.body.dataset.ready = 'true';
    if (controlled) window.DreamerWriter.reset(); else play();
    document.dispatchEvent(new CustomEvent('dreamer-ready'));
  }
  if (!controlled) replay.addEventListener('click', play);
  if (!controlled) pause.addEventListener('click', () => {
    if (playing) { cancelAnimationFrame(frame); playing = false; pause.textContent = '继续'; }
    else if (elapsed < duration) { last = null; playing = true; pause.textContent = '暂停'; frame = requestAnimationFrame(tick); }
    else play();
  });
  reducedMotion.addEventListener('change', () => {
    if (!controlled) play();
    else if (playing && reducedMotion.matches) {
      cancelAnimationFrame(frame); elapsed = duration; playing = false; paint(elapsed); complete();
    }
  });
  init().catch(error => {
    document.getElementById('error').hidden = false;
    console.error(error);
  });
})();
