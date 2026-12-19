(() => {
  const player = document.querySelector(".trailer");
  const video = player.querySelector("video");
  const bar = player.querySelector(".player-bar");
  const play = bar.querySelector(".play");
  const mute = bar.querySelector(".mute");
  const expand = bar.querySelector(".expand");
  const seek = bar.querySelector(".seek");
  const volume = bar.querySelector(".volume");
  let lastVolume = video.volume || 1;
  // Some mobile browsers reserve volume adjustment for the device buttons.
  const probe = document.createElement("video");
  probe.volume = 0.5;
  volume.hidden = probe.volume !== 0.5;
  const elapsed = bar.querySelector(".elapsed");
  const remaining = bar.querySelector(".remaining");

  function label(button, text) {
    button.title = text;
    button.setAttribute("aria-label", text);
  }

  function clock(seconds) {
    return Math.floor(seconds / 60) + ":" + String(Math.floor(seconds % 60)).padStart(2, "0");
  }

  function timeline() {
    const { duration, currentTime } = video;
    seek.disabled = !Number.isFinite(duration) || duration <= 0;
    if (seek.disabled) return;
    seek.max = Math.ceil(duration);
    seek.value = video.ended ? seek.max : Math.floor(currentTime);
    seek.style.setProperty("--played", (currentTime / duration) * 100 + "%");
    elapsed.textContent = clock(currentTime);
    remaining.textContent = "−" + clock(Math.ceil(Math.max(0, duration - currentTime)));
    seek.setAttribute("aria-valuetext", clock(currentTime) + " of " + clock(duration));
  }

  function sync() {
    const silent = video.muted || video.volume === 0;
    if (video.volume > 0) lastVolume = video.volume;
    volume.value = silent ? 0 : Math.round(video.volume * 100);
    volume.setAttribute("aria-valuetext", volume.value + "%");
    volume.style.setProperty("--played", volume.value + "%");
    bar.classList.toggle("playing", !video.paused);
    bar.classList.toggle("muted", silent);
    label(play, video.ended ? "Replay" : video.paused ? "Play" : "Pause");
    label(mute, silent ? "Unmute" : "Mute");
    label(expand, document.fullscreenElement === player ? "Exit fullscreen" : "Enter fullscreen");
  }

  function nativeControls() {
    bar.hidden = true;
    video.controls = true;
    video.onclick = null;
  }

  play.onclick = video.onclick = () => {
    if (video.paused) {
      video.play().catch((error) => {
        // Pausing before playback starts interrupts the pending play request.
        if (error.name !== "AbortError") nativeControls();
      });
    } else video.pause();
  };
  mute.onclick = () => {
    if (video.volume === 0) {
      video.volume = lastVolume;
      video.muted = false;
    } else video.muted = !video.muted;
  };
  volume.oninput = () => {
    video.volume = volume.valueAsNumber / 100;
    video.muted = video.volume === 0;
    sync();
  };
  seek.oninput = () => {
    video.currentTime = Math.min(video.duration, seek.valueAsNumber);
    timeline();
  };
  expand.hidden = !document.fullscreenEnabled && !video.webkitEnterFullscreen;
  expand.onclick = async () => {
    try {
      if (document.fullscreenElement === player) await document.exitFullscreen();
      else if (document.fullscreenEnabled) await player.requestFullscreen();
      else video.webkitEnterFullscreen();
    } catch {
      nativeControls();
    }
  };
  let idleTimer;
  function showBar() {
    clearTimeout(idleTimer);
    player.classList.remove("idle");
    if (document.fullscreenElement === player && !video.paused) {
      idleTimer = setTimeout(() => player.classList.add("idle"), 3000);
    }
  }
  for (const event of ["pointermove", "pointerdown", "keydown", "focusin", "play", "pause"])
    player.addEventListener(event, showBar, true);
  document.addEventListener("fullscreenchange", () => {
    showBar();
    sync();
  });
  for (const event of ["play", "pause", "ended", "volumechange"])
    video.addEventListener(event, sync);
  for (const event of ["durationchange", "timeupdate", "ended"])
    video.addEventListener(event, timeline);
  video.addEventListener("error", nativeControls);
  if (video.error) return;
  let resume = false;
  function motionChanged() {
    if (document.documentElement.classList.contains("paused")) {
      resume = !video.paused;
      video.autoplay = false;
      video.pause();
    } else if (resume) {
      resume = false;
      video.play().catch(sync);
    }
  }
  document.addEventListener("motionchange", motionChanged);
  motionChanged();
  sync();
  timeline();
  video.controls = false;
  bar.hidden = false;
})();
