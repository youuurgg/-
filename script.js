const photo = document.querySelector("#artist-photo");
const photoPlaceholder = document.querySelector("#portrait-placeholder");
const player = document.querySelector(".player");
const audio = document.querySelector("#audio-player");
const playerTitle = document.querySelector("#player-title");
const playerCover = document.querySelector("#player-cover");
const coverPlaceholder = document.querySelector("#player-cover-placeholder");
const playButton = document.querySelector("#player-play");
const seekBar = document.querySelector("#seek-bar");
const volumeBar = document.querySelector("#volume-bar");
const currentTime = document.querySelector("#current-time");
const duration = document.querySelector("#duration");
const trackList = document.querySelector("#track-list");
let activeTrack = -1;

function updatePhoto() {
  const loaded = photo.complete && photo.naturalWidth > 0;
  photo.hidden = !loaded;
  photoPlaceholder.hidden = loaded;
}

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return "0:00";
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = String(Math.floor(seconds % 60)).padStart(2, "0");
  return `${minutes}:${remainingSeconds}`;
}

function updatePlayButtons() {
  const playing = !audio.paused;
  playButton.querySelector(".play-icon").textContent = playing ? "Ⅱ" : "▶";
  playButton.setAttribute("aria-label", playing ? "Пауза" : "Воспроизвести");

  document.querySelectorAll(".track-play").forEach((button) => {
    const isCurrentTrack = Number(button.dataset.index) === activeTrack;
    const isPlaying = isCurrentTrack && playing;
    button.querySelector(".track-play-icon").textContent = isPlaying ? "Ⅱ" : "▶";
    button.classList.toggle("is-playing", isPlaying);
  });
}

function showCover(path) {
  playerCover.hidden = true;
  coverPlaceholder.hidden = false;
  playerCover.onload = () => {
    playerCover.hidden = false;
    coverPlaceholder.hidden = true;
  };
  playerCover.onerror = () => {
    playerCover.hidden = true;
    coverPlaceholder.hidden = false;
  };
  playerCover.src = path;

  if (playerCover.complete && playerCover.naturalWidth) {
    playerCover.hidden = false;
    coverPlaceholder.hidden = true;
  }
}

function playTrack(track, index) {
  activeTrack = index;
  player.classList.add("is-visible");
  document.body.classList.add("player-active");
  playerTitle.textContent = track.title;
  showCover(track.cover || "assets/artist.jpg");
  audio.src = track.audio;
  playButton.disabled = false;
  seekBar.disabled = false;
  audio.play().catch(() => {
    playerTitle.textContent = `${track.title} · файл не найден`;
    updatePlayButtons();
  });
}

photo.addEventListener("load", updatePhoto);
photo.addEventListener("error", updatePhoto);
if (photo.complete) updatePhoto();

audio.volume = 0.2;

window.ARTIST_TRACKS.forEach((track, index) => {
  const row = document.createElement("article");
  row.className = "track";
  row.innerHTML = `
    <div class="track-main">
      <span class="track-number">${String(index + 1).padStart(2, "0")}</span>
      <span class="track-title"></span>
      <button class="track-play" type="button" aria-label="Слушать">
        <span class="track-play-icon" aria-hidden="true">▶</span>
      </button>
    </div>`;
  row.querySelector(".track-title").textContent = track.title;
  row.querySelector(".track-play").dataset.index = index;
  row.querySelector(".track-play").addEventListener("click", () => {
    if (activeTrack === index && !audio.paused) audio.pause();
    else if (activeTrack === index) audio.play().catch(() => {});
    else playTrack(track, index);
  });
  trackList.append(row);
});

playButton.addEventListener("click", () => {
  if (audio.paused) audio.play().catch(() => {});
  else audio.pause();
});

audio.addEventListener("play", updatePlayButtons);
audio.addEventListener("pause", updatePlayButtons);
audio.addEventListener("ended", updatePlayButtons);
audio.addEventListener("loadedmetadata", () => {
  duration.textContent = formatTime(audio.duration);
});
audio.addEventListener("timeupdate", () => {
  currentTime.textContent = formatTime(audio.currentTime);
  if (audio.duration && !seekBar.matches(":active")) {
    seekBar.value = String(Math.round(audio.currentTime / audio.duration * 1000));
  }
});

seekBar.addEventListener("input", () => {
  if (audio.duration) audio.currentTime = Number(seekBar.value) / 1000 * audio.duration;
});
volumeBar.addEventListener("input", () => {
  audio.volume = Number(volumeBar.value);
});
