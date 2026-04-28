const body = document.body;
const startScreen = document.getElementById("start-screen");
const storyScreen = document.getElementById("story-screen");
const cameraScreen = document.getElementById("camera-screen");
const startButton = document.getElementById("start-button");
const sceneLabel = document.getElementById("scene-label");
const sceneShell = document.getElementById("scene-shell");
const storyText = document.getElementById("story-text");
const mainPhoto = document.getElementById("main-photo");
const photoLine = document.getElementById("photo-line");
const birthdayTitle = document.getElementById("birthday-title");
const wishText = document.getElementById("wish-text");
const finalMessage = document.getElementById("final-message");
const cameraButton = document.getElementById("camera-button");
const cameraArea = document.getElementById("camera-area");
const cameraFeed = document.getElementById("camera-feed");
const eyeStatus = document.getElementById("eye-status");
const fallbackButton = document.getElementById("fallback-button");
const flame = document.getElementById("flame");
const canvas = document.getElementById("particle-canvas");
const ctx = canvas.getContext("2d");
const transitionWash = document.getElementById("transition-wash");
const introAudio = document.getElementById("intro-audio");
const birthdayAudio = document.getElementById("birthday-audio");

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

body.classList.add("phase-start");
introAudio.volume = 0;
introAudio.loop = true;
birthdayAudio.volume = 0;

const storyPhases = [
  {
    label: "",
    text: "hi sorry late...",
    phase: "start",
    particles: "none",
  },
  {
    label: "",
    text: "know that im so proud of you... beyond everything",
    phase: "start",
    particles: "none",
  },
  {
    label: "",
    moodPhoto: "./33fc2131-4574-4b6f-96ec-104088ad6b2d.jpg",
    photoAlt: "Benn portrait",
    type: "beyond",
    phase: "start",
    particles: "none",
  },
  {
    label: "From MUC",
    text: "From MUC, we are so proud of you for becoming the light of the group",
    photo: "./MUC.png",
    photoAlt: "MUC group photo",
    phase: "green",
    particles: "forest",
  },
  {
    label: "From Guhit SHAns",
    text: "From Guhit SHAns, that you managed with all your effort and hardwork",
    photo: "./651563101_1660421058476460_613319484235607705_n.jpg",
    photoAlt: "Guhit SHAns group photo",
    phase: "blue",
    particles: "starry",
  },
];

let particleMode = "none";
let particles = [];
let particleFrame = 0;
let rafId;
let tracker;
let eyeTrackState = {
  calibration: [],
  baseline: 0,
  closedCount: 0,
  openCount: 0,
  detectedClosed: false,
  completed: false,
  missingFaceFrames: 0,
};

function resizeCanvas() {
  canvas.width = window.innerWidth * window.devicePixelRatio;
  canvas.height = window.innerHeight * window.devicePixelRatio;
  ctx.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
}

function setPhase(phase) {
  body.classList.remove("phase-start", "phase-green", "phase-blue", "phase-black");
  body.classList.add(`phase-${phase}`);
}

function setParticles(mode) {
  particleMode = mode;
  body.classList.toggle("particles-on", mode !== "none");
  particles = createParticles(mode);
}

async function fadeAudio(audio, targetVolume, duration = 1800) {
  const startVolume = Number(audio.volume);
  const startTime = performance.now();

  if (targetVolume > 0 && audio.paused) {
    try {
      await audio.play();
    } catch (error) {
      return;
    }
  }

  return new Promise((resolve) => {
    const tick = (time) => {
      const progress = Math.min(1, (time - startTime) / duration);
      audio.volume = startVolume + ((targetVolume - startVolume) * progress);
      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        if (targetVolume === 0) {
          audio.pause();
          audio.currentTime = 0;
        }
        resolve();
      }
    };

    requestAnimationFrame(tick);
  });
}

async function primeAudio(audio) {
  const wasMuted = audio.muted;
  audio.muted = true;
  try {
    await audio.play();
    audio.pause();
    audio.currentTime = 0;
  } catch (error) {
    // ignore priming failures and let the visible play attempt happen later
  } finally {
    audio.muted = wasMuted;
  }
}

async function transitionPhase(phase, particlesMode) {
  if (body.classList.contains(`phase-${phase}`) && particleMode === particlesMode) {
    return;
  }

  transitionWash.classList.remove("active");
  void transitionWash.offsetWidth;
  transitionWash.classList.add("active");
  await sleep(320);
  setPhase(phase);
  setParticles(particlesMode);
  await sleep(1200);
}

function createParticles(mode) {
  if (mode === "forest") {
    return Array.from({ length: 58 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: Math.random() * 2.4 + 0.5,
      s: Math.random() * 0.3 + 0.12,
      hue: 60 + Math.random() * 35,
      alpha: Math.random() * 0.45 + 0.1,
    }));
  }

  if (mode === "starry") {
    return Array.from({ length: 95 }, () => ({
      x: Math.random() * window.innerWidth,
      y: Math.random() * window.innerHeight,
      r: Math.random() * 2.8 + 0.4,
      drift: Math.random() * Math.PI * 2,
      hue: 42 + Math.random() * 28,
      alpha: Math.random() * 0.7 + 0.18,
    }));
  }

  return [];
}

function drawParticles() {
  particleFrame += 1;
  ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

  if (particleMode === "forest") {
    particles.forEach((particle) => {
      particle.y -= particle.s;
      particle.x += Math.sin((particleFrame * 0.01) + particle.y * 0.02) * 0.18;
      if (particle.y < -10) {
        particle.y = window.innerHeight + 10;
        particle.x = Math.random() * window.innerWidth;
      }

      ctx.beginPath();
      ctx.fillStyle = `hsla(${particle.hue}, 90%, 72%, ${particle.alpha})`;
      ctx.arc(particle.x, particle.y, particle.r, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (particleMode === "starry") {
    particles.forEach((particle, index) => {
      const pulse = 0.35 + Math.sin((particleFrame * 0.02) + particle.drift + index) * 0.25;
      const x = particle.x + Math.sin((particleFrame * 0.004) + particle.drift) * 12;
      const y = particle.y + Math.cos((particleFrame * 0.005) + particle.drift) * 8;

      ctx.beginPath();
      ctx.fillStyle = `hsla(${particle.hue}, 100%, 78%, ${Math.max(0.12, particle.alpha + pulse)})`;
      ctx.arc(x, y, particle.r, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.strokeStyle = `hsla(${particle.hue + 8}, 95%, 72%, 0.16)`;
      ctx.lineWidth = 0.7;
      ctx.moveTo(x - 8, y);
      ctx.lineTo(x + 8, y);
      ctx.moveTo(x, y - 8);
      ctx.lineTo(x, y + 8);
      ctx.stroke();
    });
  }

  requestAnimationFrame(drawParticles);
}

function switchScreen(nextScreen) {
  [startScreen, storyScreen, cameraScreen].forEach((screen) => {
    screen.classList.toggle("screen--active", screen === nextScreen);
  });
}

async function typeText(element, text, speed = 70) {
  element.textContent = "";
  for (const char of text) {
    element.textContent += char;
    const delay = char === "." ? speed * 3 : char === "," ? speed * 1.9 : char === "\n" ? speed * 3 : speed;
    await sleep(delay);
  }
}

function setScenePhoto(source, altText = "Scene photo") {
  mainPhoto.classList.remove("visible", "fade-away");
  mainPhoto.src = source;
  mainPhoto.alt = altText;
}

async function morphWords() {
  const words = ["strength", "kindness", "effort", "light", "heart"];
  setScenePhoto("./33fc2131-4574-4b6f-96ec-104088ad6b2d.jpg", "Benn portrait");
  mainPhoto.classList.add("visible");
  photoLine.classList.add("visible");
  for (const word of words) {
    photoLine.textContent = `Beyond your ${word}`;
    await sleep(1100);
  }
  photoLine.textContent = "Beyond your everything";
  await sleep(2200);
  mainPhoto.classList.add("fade-away");
  photoLine.classList.add("fade-away");
  await sleep(2200);
  mainPhoto.classList.remove("visible", "fade-away");
  photoLine.classList.remove("visible", "fade-away");
  photoLine.textContent = "";
}

async function playStory() {
  switchScreen(storyScreen);

  for (const phase of storyPhases) {
    sceneLabel.textContent = phase.label || "";
    await transitionPhase(phase.phase, phase.particles);

    if (phase.type === "beyond") {
      await morphWords();
      continue;
    }

    if (phase.photo) {
      setScenePhoto(phase.photo, phase.photoAlt);
      mainPhoto.classList.add("visible");
    } else {
      mainPhoto.classList.remove("visible", "fade-away");
    }

    await typeText(storyText, phase.text, 78);
    await sleep(2200);
    storyText.textContent = "";
    if (phase.photo) {
      mainPhoto.classList.add("fade-away");
      await sleep(1100);
      mainPhoto.classList.remove("visible", "fade-away");
    }
  }

  setParticles("none");
  await sleep(500);
  await startFinale();
}

async function startFinale() {
  switchScreen(cameraScreen);
  await transitionPhase("black", "none");
  fadeAudio(introAudio, 0, 1800);
  birthdayAudio.currentTime = 0;
  fadeAudio(birthdayAudio, 0.42, 1800);
  await typeText(birthdayTitle, "Happy Birthday Benn", 82);
  await sleep(600);
  await typeText(wishText, "Close your eyes and make a wish", 72);
}

async function setupCamera() {
  cameraButton.disabled = true;
  cameraButton.textContent = "Opening...";

  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: {
        facingMode: "user",
      },
      audio: false,
    });

    cameraFeed.srcObject = stream;
    await cameraFeed.play();
    cameraArea.classList.remove("hidden");
    eyeStatus.classList.remove("hidden");
    eyeStatus.textContent = "Look at the camera for a second so I can read your eyes.";
    fallbackButton.classList.add("hidden");
    beginEyeDetection();
    cameraButton.classList.add("hidden");
  } catch (error) {
    cameraButton.disabled = false;
    cameraButton.textContent = "Open camera";
    eyeStatus.classList.remove("hidden");
    eyeStatus.textContent = "Camera permission was not granted. Please allow it to continue the birthday surprise.";
  }
}

function beginEyeDetection() {
  cancelAnimationFrame(rafId);
  eyeTrackState = {
    calibration: [],
    baseline: 0,
    closedCount: 0,
    openCount: 0,
    detectedClosed: false,
    completed: false,
    missingFaceFrames: 0,
  };

  if (!window.clm || !window.pModel) {
    eyeStatus.textContent = "Eye tracking couldn't load here. You can still continue the wish below.";
    fallbackButton.classList.remove("hidden");
    return;
  }

  tracker?.stop();
  tracker = new clm.tracker();
  tracker.init(pModel);
  tracker.start(cameraFeed);

  const distance = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

  const getEyeOpenness = (positions) => {
    const leftWidth = distance(positions[23], positions[25]);
    const leftHeight = distance(positions[24], positions[26]);
    const rightWidth = distance(positions[28], positions[30]);
    const rightHeight = distance(positions[29], positions[31]);
    return ((leftHeight / leftWidth) + (rightHeight / rightWidth)) / 2;
  };

  const loop = async () => {
    if (eyeTrackState.completed) {
      return;
    }

    const positions = tracker.getCurrentPosition();
    const score = tracker.getScore();
    const hasFace = Array.isArray(positions) && positions.length > 31 && score > 0.3;

    if (!hasFace) {
      eyeTrackState.missingFaceFrames += 1;
      eyeStatus.textContent = eyeTrackState.calibration.length < 18
        ? "Face me for a second so I can calibrate the wish."
        : "Center your face in the frame so I can catch the wish moment.";
      if (eyeTrackState.missingFaceFrames > 120) {
        fallbackButton.classList.remove("hidden");
      }
    } else {
      eyeTrackState.missingFaceFrames = 0;
      const openness = getEyeOpenness(positions);

      if (!eyeTrackState.baseline) {
        eyeTrackState.calibration.push(openness);
        eyeStatus.textContent = "Hold still... almost there.";

        if (eyeTrackState.calibration.length >= 24) {
          const sorted = [...eyeTrackState.calibration].sort((a, b) => a - b);
          eyeTrackState.baseline = sorted[Math.floor(sorted.length / 2)];
          eyeStatus.textContent = "Now close your eyes for a moment and make a wish.";
          fallbackButton.classList.remove("hidden");
        }
      } else {
        const closedThreshold = eyeTrackState.baseline * 0.68;
        const openThreshold = eyeTrackState.baseline * 0.84;

        if (!eyeTrackState.detectedClosed) {
          if (openness < closedThreshold) {
            eyeTrackState.closedCount += 1;
            eyeStatus.textContent = "Wish granted... now open your eyes.";
            if (eyeTrackState.closedCount >= 7) {
              eyeTrackState.detectedClosed = true;
              eyeTrackState.openCount = 0;
            }
          } else {
            eyeTrackState.closedCount = 0;
            eyeStatus.textContent = "Close your eyes for a moment and make a wish.";
          }
        } else if (openness > openThreshold) {
          eyeTrackState.openCount += 1;
          eyeStatus.textContent = "There you are...";
          if (eyeTrackState.openCount >= 7) {
            eyeTrackState.completed = true;
            tracker.stop();
            await completeWishSequence();
            return;
          }
        } else {
          eyeTrackState.openCount = 0;
        }
      }
    }

    rafId = requestAnimationFrame(loop);
  };

  loop();
}

async function completeWishSequence() {
  cancelAnimationFrame(rafId);
  fallbackButton.classList.add("hidden");
  flame.classList.add("out");
  await sleep(500);
  await typeText(finalMessage, "Happy Birthday! Enjoy your day. All Loves Jm", 64);
}

startButton.addEventListener("click", async () => {
  startButton.disabled = true;
  await primeAudio(birthdayAudio);
  await fadeAudio(introAudio, 0.34, 2200);
  await playStory();
});

cameraButton.addEventListener("click", setupCamera);
fallbackButton.addEventListener("click", async () => {
  if (!eyeTrackState.completed) {
    eyeTrackState.completed = true;
    tracker?.stop();
    await completeWishSequence();
  }
});

window.addEventListener("resize", () => {
  resizeCanvas();
  particles = createParticles(particleMode);
});

resizeCanvas();
drawParticles();
