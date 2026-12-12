(() => {
  "use strict";

  document.documentElement.classList.add("js");

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const coarsePointer = window.matchMedia("(hover: none), (pointer: coarse)").matches;
  const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  const lowPower = Boolean(
    connection?.saveData ||
    (navigator.deviceMemory && navigator.deviceMemory <= 4) ||
    (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4)
  );

  document.documentElement.dataset.performance = lowPower ? "lite" : "full";

  const body = document.body;
  const envelopeStage = $("#envelopeStage");
  const openLetterButton = $("#openLetter");
  const scrollHint = $("#scrollHint");
  const letterSection = $("#carta");
  const typedHeader = $("#typed-header");
  const typedBody = $("#typed-text");
  const clock = $("#relojAmor");
  const petalLayer = $("#petalLayer");
  const replayButton = $("#replayButton");
  const musicPlayer = $("#musicPlayer");
  const audio = $("#bgMusic");
  const playToggle = $("#playToggle");
  const muteToggle = $("#muteToggle");
  const seekRange = $("#seekRange");
  const volumeRange = $("#volumeRange");
  const currentTimeEl = $("#currentTime");
  const durationTimeEl = $("#durationTime");

  const headerText = "¡Feliz cumpleaños, tía Lupe!";
  const bodyText = "Espero que se la pase increíble, que disfrute mucho su día y que esté lleno de alegría y momentos bonitos.\n\nLe mando un fuerte abrazo y mis mejores deseos. Que esta nueva vuelta al sol le regale salud, sueños cumplidos y muchísimas razones para sonreír. ❤️";
  const memoryDate = new Date("2024-06-10T00:00:00");

  let opened = false;
  let typingStarted = false;
  let typingToken = 0;
  let clockInterval = 0;
  let parallaxFrame = 0;

  function wait(ms) {
    return new Promise((resolve) => window.setTimeout(resolve, ms));
  }

  async function typeWriter(element, text, speed, token) {
    element.textContent = "";
    element.classList.add("typing");

    if (reducedMotion) {
      element.textContent = text;
      element.classList.remove("typing");
      return true;
    }

    for (const character of text) {
      if (token !== typingToken) {
        element.classList.remove("typing");
        return false;
      }
      element.textContent += character;
      await wait(character === "\n" ? speed * 2 : speed);
    }

    element.classList.remove("typing");
    return true;
  }

  function calcularTiempoRestante() {
    const elapsed = Math.max(0, Date.now() - memoryDate.getTime());
    const totalSeconds = Math.floor(elapsed / 1000);
    const days = Math.floor(totalSeconds / 86400);
    const hours = Math.floor((totalSeconds % 86400) / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    return { days, hours, minutes, seconds };
  }

  function calcularTextoReloj() {
    const { days, hours, minutes, seconds } = calcularTiempoRestante();
    return `De: Irving Europa \n${days} días · ${hours} horas · ${minutes} minutos · ${seconds} segundos`;
  }

  function actualizarTiempo() {
    clock.textContent = calcularTextoReloj();
  }

  function iniciarReloj() {
    window.clearInterval(clockInterval);
    actualizarTiempo();
    clock.classList.add("is-visible");
    clockInterval = window.setInterval(actualizarTiempo, 1000);
  }

  async function iniciarMensaje() {
    if (typingStarted || !opened) return;
    typingStarted = true;
    const token = ++typingToken;

    const headerCompleted = await typeWriter(typedHeader, headerText, 48, token);
    if (!headerCompleted) return;
    await wait(reducedMotion ? 0 : 180);
    const bodyCompleted = await typeWriter(typedBody, bodyText, 21, token);
    if (bodyCompleted && token === typingToken) iniciarReloj();
  }

  function formatTime(seconds) {
    if (!Number.isFinite(seconds)) return "0:00";
    const minutes = Math.floor(seconds / 60);
    const remaining = Math.floor(seconds % 60).toString().padStart(2, "0");
    return `${minutes}:${remaining}`;
  }

  function setRangeProgress(input, percent) {
    input.style.setProperty("--range-progress", `${clamp(percent, 0, 100)}%`);
  }

  function updateMusicState() {
    const isPlaying = !audio.paused && !audio.ended;
    musicPlayer.classList.toggle("is-playing", isPlaying);
    playToggle.setAttribute("aria-label", isPlaying ? "Pausar música" : "Reproducir música");
  }

  async function startMusic() {
    musicPlayer.classList.add("is-visible");
    audio.volume = Number(volumeRange.value);
    try {
      await audio.play();
    } catch {
      updateMusicState();
    }
  }

  function toggleMusic() {
    if (audio.paused) {
      startMusic();
    } else {
      audio.pause();
    }
  }

  function updateTimeline() {
    const duration = audio.duration || 0;
    const percent = duration ? (audio.currentTime / duration) * 100 : 0;
    seekRange.value = String(percent);
    setRangeProgress(seekRange, percent);
    currentTimeEl.textContent = formatTime(audio.currentTime);
    durationTimeEl.textContent = formatTime(duration);
  }

  function createPetals() {
    if (reducedMotion) return;
    petalLayer.replaceChildren();
    const count = lowPower ? 9 : 18;
    const fragment = document.createDocumentFragment();

    for (let index = 0; index < count; index += 1) {
      const petal = document.createElement("span");
      petal.className = "petal";
      petal.style.setProperty("--x", `${Math.random() * 100}vw`);
      petal.style.setProperty("--drift", `${-70 + Math.random() * 140}px`);
      petal.style.setProperty("--fall", `${5.5 + Math.random() * 4}s`);
      petal.style.setProperty("--delay", `${Math.random() * 1.7}s`);
      petal.style.transform = `scale(${0.65 + Math.random() * 0.7})`;
      petal.addEventListener("animationend", () => petal.remove(), { once: true });
      fragment.append(petal);
    }

    petalLayer.append(fragment);
  }

  function openLetter() {
    if (opened) return;
    opened = true;
    body.classList.remove("is-locked");
    envelopeStage.classList.add("letter-open");
    document.querySelector(".intro").classList.add("letter-open");
    openLetterButton.setAttribute("aria-expanded", "true");
    musicPlayer.classList.add("is-visible");
    startMusic();

    window.setTimeout(() => {
      letterSection.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
      createPetals();
    }, reducedMotion ? 0 : 520);
  }

  function resetExperience() {
    opened = false;
    typingStarted = false;
    typingToken += 1;
    window.clearInterval(clockInterval);
    typedHeader.textContent = "";
    typedBody.textContent = "";
    clock.textContent = "";
    clock.classList.remove("is-visible");
    envelopeStage.classList.remove("letter-open");
    document.querySelector(".intro").classList.remove("letter-open");
    openLetterButton.setAttribute("aria-expanded", "false");
    window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });

    window.setTimeout(() => {
      if (window.scrollY < 10) body.classList.add("is-locked");
    }, reducedMotion ? 0 : 700);
  }

  openLetterButton.addEventListener("click", openLetter);
  scrollHint.addEventListener("click", openLetter);
  replayButton.addEventListener("click", resetExperience);

  playToggle.addEventListener("click", toggleMusic);
  audio.addEventListener("play", updateMusicState);
  audio.addEventListener("pause", updateMusicState);
  audio.addEventListener("timeupdate", updateTimeline);
  audio.addEventListener("loadedmetadata", updateTimeline);
  audio.addEventListener("durationchange", updateTimeline);
  audio.addEventListener("error", () => {
    musicPlayer.classList.add("has-error");
    $(".music-player__info strong").textContent = "No fue posible cargar la música";
  });

  seekRange.addEventListener("input", () => {
    if (!audio.duration) return;
    audio.currentTime = (Number(seekRange.value) / 100) * audio.duration;
    updateTimeline();
  });

  volumeRange.addEventListener("input", () => {
    audio.volume = Number(volumeRange.value);
    audio.muted = audio.volume === 0;
    setRangeProgress(volumeRange, audio.volume * 100);
    muteToggle.setAttribute("aria-label", audio.muted ? "Activar sonido" : "Silenciar música");
  });

  muteToggle.addEventListener("click", () => {
    audio.muted = !audio.muted;
    muteToggle.classList.toggle("is-muted", audio.muted);
    muteToggle.querySelector("span").textContent = audio.muted ? "×" : "♪";
    muteToggle.setAttribute("aria-label", audio.muted ? "Activar sonido" : "Silenciar música");
  });

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add("in-view");
    });
  }, { rootMargin: "0px 0px -8%", threshold: 0.12 });

  $$(".reveal-on-scroll").forEach((element) => revealObserver.observe(element));

  const letterObserver = new IntersectionObserver((entries) => {
    if (entries.some((entry) => entry.isIntersecting && entry.intersectionRatio > 0.28)) {
      iniciarMensaje();
    }
  }, { threshold: [0.28, 0.55] });

  letterObserver.observe(letterSection);

  if (!coarsePointer && !reducedMotion) {
    envelopeStage.addEventListener("pointermove", (event) => {
      const bounds = envelopeStage.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - 0.5;
      const y = (event.clientY - bounds.top) / bounds.height - 0.5;
      window.cancelAnimationFrame(parallaxFrame);
      parallaxFrame = window.requestAnimationFrame(() => {
        envelopeStage.style.setProperty("--tilt-x", `${y * -3.5}deg`);
        envelopeStage.style.setProperty("--tilt-y", `${x * 5}deg`);
      });
    });

    envelopeStage.addEventListener("pointerleave", () => {
      envelopeStage.style.setProperty("--tilt-x", "0deg");
      envelopeStage.style.setProperty("--tilt-y", "0deg");
    });
  }

  setRangeProgress(volumeRange, Number(volumeRange.value) * 100);

  function initFireEffect() {
    const canvas = $("#fire-overlay");
    if (!canvas || reducedMotion) {
      canvas?.classList.add("is-hidden");
      return;
    }

    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: false,
      depth: false,
      powerPreference: lowPower ? "low-power" : "high-performance",
      preserveDrawingBuffer: false
    }) || canvas.getContext("experimental-webgl");

    if (!gl) {
      canvas.classList.add("is-hidden");
      return;
    }

    const compileShader = (source, type) => {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.warn("No se pudo compilar el efecto de fuego.", gl.getShaderInfoLog(shader));
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vertexShader = compileShader($("#vertShader").textContent, gl.VERTEX_SHADER);
    const fragmentShader = compileShader($("#fragShader").textContent, gl.FRAGMENT_SHADER);
    if (!vertexShader || !fragmentShader) {
      canvas.classList.add("is-hidden");
      return;
    }

    const program = gl.createProgram();
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.warn("No se pudo iniciar el efecto de fuego.", gl.getProgramInfoLog(program));
      canvas.classList.add("is-hidden");
      return;
    }

    gl.useProgram(program);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

    const position = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

    const uniforms = {
      resolution: gl.getUniformLocation(program, "u_resolution"),
      progress: gl.getUniformLocation(program, "u_progress"),
      time: gl.getUniformLocation(program, "u_time")
    };

    let currentProgress = 0.35;
    let targetProgress = 0.35;
    let frameId = 0;
    let lastFrame = 0;
    let active = true;
    const minimumFrameTime = lowPower ? 1000 / 24 : 1000 / 45;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, lowPower ? 1 : 1.5);

    const resize = () => {
      const width = Math.max(1, Math.floor(window.innerWidth * pixelRatio));
      const height = Math.max(1, Math.floor(window.innerHeight * pixelRatio));
      if (canvas.width === width && canvas.height === height) return;
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
      gl.uniform2f(uniforms.resolution, width, height);
    };

    const updateFromScroll = () => {
      const distance = Math.max(window.innerHeight * 0.95, 1);
      const scrollProgress = clamp(window.scrollY / distance, 0, 1);
      targetProgress = 0.35 + scrollProgress * 0.47;
      const shouldHide = scrollProgress > 0.965;
      canvas.classList.toggle("is-hidden", shouldHide);
      active = !shouldHide && !document.hidden;
      if (active && !frameId) frameId = window.requestAnimationFrame(render);
    };

    const render = (time) => {
      frameId = 0;
      if (!active) return;

      if (time - lastFrame >= minimumFrameTime) {
        currentProgress += (targetProgress - currentProgress) * 0.075;
        gl.uniform1f(uniforms.time, time);
        gl.uniform1f(uniforms.progress, currentProgress);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        lastFrame = time;
      }

      frameId = window.requestAnimationFrame(render);
    };

    let resizeFrame = 0;
    window.addEventListener("resize", () => {
      window.cancelAnimationFrame(resizeFrame);
      resizeFrame = window.requestAnimationFrame(resize);
    }, { passive: true });

    window.addEventListener("scroll", updateFromScroll, { passive: true });
    document.addEventListener("visibilitychange", () => {
      active = !document.hidden && !canvas.classList.contains("is-hidden");
      if (active && !frameId) frameId = window.requestAnimationFrame(render);
    });

    canvas.addEventListener("webglcontextlost", (event) => {
      event.preventDefault();
      active = false;
      if (frameId) window.cancelAnimationFrame(frameId);
      canvas.classList.add("is-hidden");
    }, { once: true });

    resize();
    updateFromScroll();
  }

  initFireEffect();
})();
