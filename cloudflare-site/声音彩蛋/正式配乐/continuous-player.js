(() => {
  const scriptBase = new URL('.', document.currentScript.src);
  const names = ['opening', 'bed', 'observe', 'organize', 'respond', 'recall'];
  const bedLevels = [.78, 1, 1, .87, .94];
  const eighthNote = 17 / 48;
  const chordOffsets = [0, -5, -3, -7, 0, -5];
  const handoffKey = 'liuhen-opening-score-handoff-v1';
  const bundleUrls = { opening: 'continuous-score-opening.js', later: 'continuous-score-later.js' };
  const bundles = new Map();

  function takeOpeningHandoff() {
    try {
      const handoff = JSON.parse(sessionStorage.getItem(handoffKey));
      if (handoff?.destination !== location.pathname) return null;
      sessionStorage.removeItem(handoffKey);
      return Number.isFinite(handoff.phase) && Date.now() - handoff.at < 8000 ? handoff : null;
    } catch { return null; }
  }

  function loadBundle(group) {
    if (!bundles.has(group)) bundles.set(group, new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = new URL(bundleUrls[group], scriptBase);
      script.fetchPriority = 'low';
      script.onload = () => resolve(window.ContinuousStoryAudioParts[group]);
      script.onerror = () => {
        bundles.delete(group);
        script.remove();
        reject(new Error('Continuous score failed to load'));
      };
      document.head.append(script);
    }));
    return bundles.get(group);
  }

  function warmOpeningScore() {
    try {
      if (localStorage.getItem('liuhen-message-sound') === 'off' ||
          localStorage.getItem('liuhen-master-volume') === '0' ||
          navigator.connection?.saveData) return;
    } catch {}
    if (window.AudioContext && window.OfflineAudioContext) loadBundle('opening').catch(() => {});
  }

  window.warmOpeningScore = warmOpeningScore;
  const homeScene = document.getElementById('scene');
  if (homeScene?.querySelector('#open-curtain')) {
    if (homeScene.dataset.introReady === 'true') warmOpeningScore();
    else homeScene.addEventListener('home-curtain-ready', warmOpeningScore, {once:true});
  }

  function ramp(param, value, time, speed) {
    if (typeof param.cancelAndHoldAtTime === 'function') param.cancelAndHoldAtTime(time);
    else {
      const held = param.value;
      param.cancelScheduledValues(time);
      param.setValueAtTime(held, time);
    }
    param.setTargetAtTime(value, time, speed);
  }

  function smoothLoop(buffer) {
    // Codec padding is removed in the bundle, but the first and final
    // samples can still shift slightly during decoding or resampling.
    const length = Math.round(buffer.sampleRate * .006);
    for (let index = 0; index < buffer.numberOfChannels; index++) {
      const data = buffer.getChannelData(index);
      const last = data.length - 1;
      const step = (data[1] - data[0] + data[last] - data[last - 1]) / 2;
      const correction = (data[last] + step - data[0]) / 2;
      for (let offset = 0; offset < length; offset++) {
        const weight = .5 + .5 * Math.cos(Math.PI * offset / length);
        data[offset] += correction * weight;
        data[last - offset] -= correction * weight;
      }
    }
    return buffer;
  }

  window.createContinuousStoryMusic = (onChange, fallback) => {
    const AudioEngine = window.AudioContext || window.webkitAudioContext;
    if (!AudioEngine) return fallback();
    let context, master, channels, failed;
    let target = 0;
    let allowed = false;
    let attempted = false;
    let waiting = false;
    let volume = 1;
    let stopTimer;
    let cueBuffer, scoreStarted, scoreDuration, cue, scoreLoading, laterLoading, recallPending;
    const openingHandoff = takeOpeningHandoff();

    function mix() {
      if (!channels) return;
      const audibleStage = !target || channels[target + 1] ? target : 0;
      const time = context.currentTime;
      channels.forEach((channel, index) => {
        const level = index === 1 ? bedLevels[audibleStage] : Number(index === (audibleStage ? audibleStage + 1 : 0));
        ramp(channel.gain, level, time, .26);
      });
    }

    function stopCue() {
      if (!cue) return;
      const time = context.currentTime;
      ramp(cue.gain.gain, 0, time, .015);
      cue.source.stop(time + .09);
      cue = null;
    }

    function playRecallCue() {
      if (!allowed || context?.state !== 'running') return;
      if (!cueBuffer) { recallPending = true; return; }
      recallPending = false;
      stopCue();
      const next = Math.max(0, Math.ceil((context.currentTime + .016 - scoreStarted) / eighthNote));
      const transposition = chordOffsets[Math.floor(next / 8) % chordOffsets.length];
      const source = context.createBufferSource();
      source.buffer = cueBuffer;
      source.playbackRate.value = 2 ** (transposition / 12);
      const gain = context.createGain();
      const start = scoreStarted + next * eighthNote;
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(.91, start + .025);
      source.connect(gain).connect(master);
      cue = { source, gain };
      source.onended = () => {
        if (cue?.source === source) cue = null;
        source.disconnect();
        gain.disconnect();
      };
      source.start(start);
    }

    function useFallback() {
      if (failed) return;
      failed = fallback();
      void context?.close().catch(() => {});
      failed.setVolume(volume);
      failed.setStage(target);
      failed.sync(allowed);
      onChange();
    }

    function prepare() {
      context = new AudioEngine({ latencyHint: 'playback' });
      master = context.createGain();
      master.gain.value = 0;
      master.connect(context.destination);
      context.addEventListener('statechange', () => {
        waiting = allowed && context.state !== 'running';
        if (context.state === 'running' && allowed) {
          ramp(master.gain, volume, context.currentTime, .045);
          startScore();
          if (target) startLaterScore();
        }
        onChange();
      });
      if (context.state === 'running') startScore();
    }

    function startScore() {
      if (scoreLoading || failed) return;
      scoreLoading = true;
      loadBundle('opening').then(async data => {
        // Keep the six decoded buffers small while the live context uses the
        // device's own output rate. The entire score is well below 12 kHz.
        const decoder = new OfflineAudioContext(2, 1, 24000);
        const decode = name => decoder.decodeAudioData(
          Uint8Array.from(atob(data[name]), byte => byte.charCodeAt(0)).buffer
        );
        const buffers = await Promise.all(names.slice(0, 2).map(name => decode(name).then(smoothLoop)));
        const start = context.currentTime + .06;
        scoreDuration = buffers[0].duration;
        const offset = openingHandoff
          ? (openingHandoff.phase + Math.max(0, Date.now() - openingHandoff.at) / 1000 + .06) % scoreDuration
          : 0;
        scoreStarted = start - offset;
        channels = buffers.map((buffer, index) => {
          return startStem(buffer, start, offset, index === 1 ? bedLevels[0] : 1);
        });
        if (target) startLaterScore();
        onChange();
      }).catch(useFallback);
    }

    function startStem(buffer, start, offset, level) {
      if (buffer.duration !== scoreDuration) throw new Error('Continuous stems are not aligned');
      const source = context.createBufferSource();
      source.buffer = buffer;
      source.loop = true;
      const channel = context.createGain();
      channel.gain.value = 0;
      if (level) {
        channel.gain.setValueAtTime(0, start);
        channel.gain.linearRampToValueAtTime(level, start + .09);
      }
      source.connect(channel).connect(master);
      source.start(start, offset);
      return channel;
    }

    function startLaterScore() {
      if (!channels || !allowed || laterLoading || failed) return;
      laterLoading = true;
      loadBundle('later').then(async data => {
        const decoder = new OfflineAudioContext(2, 1, 24000);
        const decode = name => decoder.decodeAudioData(Uint8Array.from(atob(data[name]), byte => byte.charCodeAt(0)).buffer);
        const buffers = await Promise.all(names.slice(2).map(name => decode(name).then(smoothLoop)));
        cueBuffer = await decode('recallEntry');
        const start = context.currentTime + .06;
        const offset = (start - scoreStarted) % scoreDuration;
        buffers.forEach((buffer, index) => { channels[index + 2] = startStem(buffer, start, offset, 0); });
        mix();
        if (target === 4 && recallPending) playRecallCue();
      }).catch(useFallback);
    }

    return {
      handoffOpening(href) {
        if (target !== 0 || !allowed || volume === 0 || !channels || context.state !== 'running') return;
        const destination = new URL(href, location.href);
        if (destination.origin !== location.origin) return;
        try {
          sessionStorage.setItem(handoffKey, JSON.stringify({
            destination: destination.pathname, phase: Math.max(0, context.currentTime - scoreStarted), at: Date.now(),
          }));
        } catch {}
      },
      setStage(stage) {
        if (!Number.isInteger(stage) || stage < 0 || stage > 4 || stage === target) return;
        const previous = target;
        target = stage;
        if (failed) failed.setStage(stage);
        else {
          if (stage !== 4) { recallPending = false; stopCue(); }
          if (stage) startLaterScore();
          mix();
          if (previous === 3 && stage === 4) playRecallCue();
        }
      },
      sync(value) {
        if (failed) {
          allowed = value;
          failed.sync(value);
          return;
        }
        const changed = allowed !== value;
        allowed = value;
        if (!value) {
          attempted = false;
          waiting = false;
          if (!changed || context?.state !== 'running') return;
          ramp(master.gain, 0, context.currentTime, .014);
          stopTimer = setTimeout(() => {
            if (!allowed && context.state === 'running') {
              context.suspend().then(() => {
                if (allowed) return context.resume();
              }).catch(() => {});
            }
          }, 90);
          return;
        }
        clearTimeout(stopTimer);
        if (!context) {
          try { prepare(); } catch { useFallback(); return; }
        }
        if (context.state === 'running') {
          if (changed) ramp(master.gain, volume, context.currentTime, .045);
          if (target) startLaterScore();
          return;
        }
        if (attempted) return;
        attempted = true;
        waiting = true;
        context.resume().then(() => {
          if (!allowed && context.state === 'running') void context.suspend().catch(() => {});
        }).catch(() => { waiting = allowed; onChange(); });
      },
      setVolume(value) {
        if (value === volume) return;
        volume = value;
        if (failed) failed.setVolume(value);
        else if (allowed && context?.state === 'running') ramp(master.gain, value, context.currentTime, .035);
      },
      retryOnInteraction() {
        if (failed) failed.retryOnInteraction();
        else attempted = false;
      },
      waitingForInteraction() { return failed?.waitingForInteraction() ?? waiting; },
      clearWaiting() {
        if (failed) failed.clearWaiting();
        waiting = false;
      },
      paused() { return failed?.paused() ?? (!allowed || context?.state !== 'running'); },
    };
  };
})();

