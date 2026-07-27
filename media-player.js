/**
 * Media Player - Clean Working Version
 * Built with Vanilla JavaScript ES6+
 */

console.log("Starting Media Player...");

// ===== MEDIA FILES CONFIGURATION =====
const MEDIA_FILES = [
  {
    name: "Ali Gatie - Can't Let You Go (Lyrics).mp3",
    type: "audio",
    displayName: "Ali Gatie - Can't Let You Go",
    src: "./assets/Ali Gatie - Can't Let You Go (Lyrics).mp3",
  },
  {
    name: "Ali Gatie - Can't Lie (Lyrics).mp3",
    type: "audio",
    displayName: "Ali Gatie - Can't Lie",
    src: "./assets/Ali Gatie - Can't Lie (Lyrics).mp3",
  },
  {
    name: "Ali Gatie - Crying in the Rain Lyrics.mp3",
    type: "audio",
    displayName: "Ali Gatie - Crying in the Rain",
    src: "./assets/Ali Gatie - Crying in the Rain Lyrics.mp3",
  },
  {
    name: "Ali Gatie - If I Fall In Love (Official Music Video with Lyrics).mp3",
    type: "audio",
    displayName: "Ali Gatie - If I Fall In Love",
    src: "./assets/Ali Gatie - If I Fall In Love (Official Music Video with Lyrics).mp3",
  },
  {
    name: "Ali Gatie - It's You lyrics.mp3",
    type: "audio",
    displayName: "Ali Gatie - It's You",
    src: "./assets/Ali Gatie - It's You lyrics.mp3",
  },
  {
    name: "Ali Gatie - Its You (Official Music Video).mp3",
    type: "audio",
    displayName: "Ali Gatie - Its You (Official Video)",
    src: "./assets/Ali Gatie - Its You (Official Music Video).mp3",
  },
  {
    name: "Ali Gatie - Moonlight (Official Lyric Video).mp3",
    type: "audio",
    displayName: "Ali Gatie - Moonlight",
    src: "./assets/Ali Gatie - Moonlight (Official Lyric Video).mp3",
  },
  {
    name: "Ali Gatie - Remedy (Lyrics  Lyric Video).mp3",
    type: "audio",
    displayName: "Ali Gatie - Remedy",
    src: "./assets/Ali Gatie - Remedy (Lyrics  Lyric Video).mp3",
  },
  {
    name: "Ali Gatie - Running On My Mind (Official Lyric Video).mp3",
    type: "audio",
    displayName: "Ali Gatie - Running On My Mind",
    src: "./assets/Ali Gatie - Running On My Mind (Official Lyric Video).mp3",
  },
  {
    name: "Ali Gatie - Say to You (Lyrics).mp3",
    type: "audio",
    displayName: "Ali Gatie - Say to You",
    src: "./assets/Ali Gatie - Say to You (Lyrics).mp3",
  },
  {
    name: "Ali Gatie - Sunshine (Official Lyric Video).mp3",
    type: "audio",
    displayName: "Ali Gatie - Sunshine",
    src: "./assets/Ali Gatie - Sunshine (Official Lyric Video).mp3",
  },
  {
    name: "Ali Gatie - The Idea of Her (Official Music Lyric Video).mp3",
    type: "audio",
    displayName: "Ali Gatie - The Idea of Her",
    src: "./assets/Ali Gatie - The Idea of Her (Official Music Lyric Video).mp3",
  },
  {
    name: "Ali Gatie - Used to You (Official Music Video with Lyrics).mp3",
    type: "audio",
    displayName: "Ali Gatie - Used to You",
    src: "./assets/Ali Gatie - Used to You (Official Music Video with Lyrics).mp3",
  },
  {
    name: "Ali Gatie - What If I Told You That I Love You (Official Lyric Video).mp3",
    type: "audio",
    displayName: "Ali Gatie - What If I Told You That I Love You",
    src: "./assets/Ali Gatie - What If I Told You That I Love You (Official Lyric Video).mp3",
  },
  {
    name: "Ali Gatie x Tate McRae - lie to me.mp3",
    type: "audio",
    displayName: "Ali Gatie x Tate McRae - Lie to Me",
    src: "./assets/Ali Gatie x Tate McRae - lie to me.mp3",
  },
  {
    name: "FB_17709882434170.m4a",
    type: "audio",
    displayName: "Audio Track - FB Recording",
    src: "./assets/FB_17709882434170.m4a",
  },
  {
    name: "FB_17709882434170.mp4",
    type: "video",
    displayName: "Video Track - FB Recording",
    src: "./assets/FB_17709882434170.mp4",
  },
];

console.log("Media files configured:", MEDIA_FILES);

// ===== SIMPLE MEDIA PLAYER CLASS =====
class SimpleMediaPlayer {
  constructor() {
    console.log("Initializing Media Player...");

    // Get DOM elements
    this.musicPlaylist = document.getElementById("music-playlist");
    this.videoPlaylist = document.getElementById("video-playlist");
    this.fileName = document.getElementById("file-name");
    this.mediaType = document.getElementById("media-type");
    this.fileDuration = document.getElementById("file-duration");

    // Get media elements
    this.audioPlayer = document.getElementById("audio-player");
    this.videoPlayer = document.getElementById("video-player");
    this.audioVisual = document.getElementById("audio-visual");
    this.audioTitle = document.getElementById("audio-title");
    this.vinylDisc = document.getElementById("vinyl-disc");
    this.audioSpectrum = document.getElementById("audio-spectrum");

    // Current player state
    this.currentPlayer = null;
    this.currentFile = null;

    // Search input
    this.musicSearchInput = document.getElementById("music-search-input");
    if (this.musicSearchInput) {
      this.musicSearchInput.addEventListener("input", () => this.filterMusicPlaylist());
    }

    // Check if elements exist
    if (!this.musicPlaylist || !this.videoPlaylist) {
      console.error("Playlist elements not found!");
      console.log("Music playlist element:", this.musicPlaylist);
      console.log("Video playlist element:", this.videoPlaylist);
      return;
    }

    console.log("DOM elements found successfully");

    // Load playlists immediately
    this.loadPlaylists();

    // Setup media event listeners
    this.setupMediaEvents();
  }

  filterMusicPlaylist() {
    if (!this.musicSearchInput) return;
    const query = this.musicSearchInput.value.toLowerCase().trim();
    const musicFiles = MEDIA_FILES.filter((file) => file.type === "audio");
    const filtered = musicFiles.filter((file) =>
      file.displayName.toLowerCase().includes(query) || file.name.toLowerCase().includes(query)
    );
    this.renderPlaylist(filtered, this.musicPlaylist, "music");
  }

  loadPlaylists() {
    console.log("Loading playlists...");
    console.log("Available files:", MEDIA_FILES);

    // Separate files by type
    const musicFiles = MEDIA_FILES.filter((file) => file.type === "audio");
    const videoFiles = MEDIA_FILES.filter((file) => file.type === "video");

    console.log("Music files found:", musicFiles.length);
    console.log("Video files found:", videoFiles.length);

    // Render playlists
    this.renderPlaylist(musicFiles, this.musicPlaylist, "music");
    this.renderPlaylist(videoFiles, this.videoPlaylist, "video");
  }

  renderPlaylist(files, container, type) {
    console.log(`Rendering ${type} playlist with ${files.length} files...`);

    if (!container) {
      console.error(`Container not found for ${type}`);
      return;
    }

    // Clear container
    container.innerHTML = "";

    if (files.length === 0) {
      container.innerHTML = `
                <div class="playlist-empty">
                    <div class="empty-icon">${type === "music" ? '<i class="fa-solid fa-music"></i>' : '<i class="fa-solid fa-film"></i>'}</div>
                    <p>No ${type} files found</p>
                    <span class="empty-hint">Check MEDIA_FILES configuration or search query</span>
                </div>
            `;
      console.log(`No ${type} files to display`);
      return;
    }

    // Create playlist items wrapper
    const itemsWrapper = document.createElement("div");
    itemsWrapper.className = "playlist-items-wrapper";

    files.forEach((file, index) => {
      const playlistItem = document.createElement("div");
      playlistItem.className = "playlist-item";
      playlistItem.dataset.file = file.name;
      playlistItem.dataset.type = file.type;

      const icon = file.type === "audio" ? '<i class="fa-solid fa-music"></i>' : '<i class="fa-solid fa-film"></i>';
      const extension = file.name.split(".").pop().toUpperCase();
      const trackIndexStr = String(index + 1).padStart(2, "0");

      playlistItem.innerHTML = `
                <span class="track-index code-font">${trackIndexStr}</span>
                <div class="playlist-icon">${icon}</div>
                <div class="playlist-info">
                    <div class="playlist-name">${file.displayName}</div>
                    <div class="playlist-meta">
                        <span class="file-ext code-font">${extension}</span>
                        <span class="play-status">
                            <span class="status-label">Ready</span>
                            <span class="eq-wave">
                                <span></span><span></span><span></span>
                            </span>
                        </span>
                    </div>
                </div>
                <div class="playlist-actions">
                    <button class="playlist-btn play-btn" type="button"><i class="fa-solid fa-play"></i> Play</button>
                </div>
            `;

      // Add click listener
      playlistItem.addEventListener("click", () => {
        console.log(`User clicked: ${file.displayName}`);
        this.selectFile(file);
      });

      itemsWrapper.appendChild(playlistItem);
    });

    container.appendChild(itemsWrapper);

    // Add summary
    const summary = document.createElement("div");
    summary.className = "playlist-summary";
    summary.innerHTML = `
            <p class="summary-text">
                <i class="fa-solid fa-folder"></i> ${files.length} ${type} file${files.length !== 1 ? "s" : ""} ready
            </p>
        `;
    container.appendChild(summary);

    console.log(
      `${type} playlist rendered successfully with ${files.length} files`,
    );
  }

  selectFile(file) {
    console.log(`Selected file: ${file.displayName}`);

    this.currentFile = file;

    // Update file info
    if (this.fileName) this.fileName.textContent = file.displayName;
    if (this.mediaType)
      this.mediaType.textContent = file.name.split(".").pop().toUpperCase();
    if (this.fileDuration) this.fileDuration.textContent = "Loading...";

    // Update active states
    document.querySelectorAll(".playlist-item").forEach((item) => {
      item.classList.remove("active", "playing");
    });

    const activeItem = document.querySelector(`[data-file="${file.name}"]`);
    if (activeItem) {
      activeItem.classList.add("active", "playing");
      console.log("Item marked as active and playing");
    }

    // Determine media type and play
    if (file.type === "audio") {
      this.playAudioFile(file);
    } else if (file.type === "video") {
      this.playVideoFile(file);
    }

    // Log file info
    console.log(`File ready: ${file.src}`);
    console.log(`Type: ${file.type}`);
    console.log(`Source: ${file.src}`);
  }

  // Play audio file
  playAudioFile(file) {
    console.log("Loading audio file:", file.name);

    // Stop current playback
    if (this.currentPlayer) {
      this.currentPlayer.pause();
      this.currentPlayer.currentTime = 0;
    }

    // Hide video player, show audio visual
    if (this.videoPlayer) this.videoPlayer.style.display = "none";
    if (this.audioVisual) this.audioVisual.style.display = "flex";

    // Set audio source and play
    if (this.audioPlayer) {
      this.audioPlayer.src = file.src;
      this.currentPlayer = this.audioPlayer;

      // Update audio visual
      if (this.audioTitle) this.audioTitle.textContent = file.displayName;

      // Load and attempt to play
      this.audioPlayer.load();
      this.audioPlayer.play().catch((error) => {
        console.error("Audio play error:", error);
        if (this.mediaType) this.mediaType.textContent = "ERROR";
      });
    }
  }

  // Play video file
  playVideoFile(file) {
    console.log("Loading video file:", file.name);

    // Stop current playback
    if (this.currentPlayer) {
      this.currentPlayer.pause();
      this.currentPlayer.currentTime = 0;
    }

    // Hide audio visual, show video player
    if (this.audioVisual) this.audioVisual.style.display = "none";
    if (this.videoPlayer) this.videoPlayer.style.display = "block";

    // Set video source and play
    if (this.videoPlayer) {
      this.videoPlayer.src = file.src;
      this.currentPlayer = this.videoPlayer;

      // Load and attempt to play
      this.videoPlayer.load();
      this.videoPlayer.play().catch((error) => {
        console.error("Video play error:", error);
        if (this.mediaType) this.mediaType.textContent = "ERROR";
      });
    }
  }

  // Setup media event listeners
  setupMediaEvents() {
    console.log("Setting up media events...");

    // Audio events
    if (this.audioPlayer) {
      this.audioPlayer.addEventListener("loadedmetadata", () => {
        const duration = this.formatTime(this.audioPlayer.duration);
        if (this.fileDuration) this.fileDuration.textContent = duration;
        console.log("Audio loaded, duration:", duration);
      });

      this.audioPlayer.addEventListener("play", () => {
        console.log("Audio started playing");
        if (this.mediaType) this.mediaType.textContent = "PLAYING";
        if (this.vinylDisc) this.vinylDisc.classList.add("spinning");
        if (this.audioSpectrum) this.audioSpectrum.classList.add("active");
      });

      this.audioPlayer.addEventListener("pause", () => {
        console.log("Audio paused");
        if (this.mediaType) this.mediaType.textContent = "PAUSED";
        if (this.vinylDisc) this.vinylDisc.classList.remove("spinning");
        if (this.audioSpectrum) this.audioSpectrum.classList.remove("active");
      });

      this.audioPlayer.addEventListener("ended", () => {
        console.log("Audio ended");
        if (this.mediaType) this.mediaType.textContent = "ENDED";
        if (this.vinylDisc) this.vinylDisc.classList.remove("spinning");
        if (this.audioSpectrum) this.audioSpectrum.classList.remove("active");
      });

      this.audioPlayer.addEventListener("error", (e) => {
        console.error("Audio error:", e);
        if (this.mediaType) this.mediaType.textContent = "ERROR";
      });
    }

    // Video events
    if (this.videoPlayer) {
      this.videoPlayer.addEventListener("loadedmetadata", () => {
        const duration = this.formatTime(this.videoPlayer.duration);
        if (this.fileDuration) this.fileDuration.textContent = duration;
        console.log("Video loaded, duration:", duration);
      });

      this.videoPlayer.addEventListener("play", () => {
        console.log("Video started playing");
        if (this.mediaType) this.mediaType.textContent = "PLAYING";
      });

      this.videoPlayer.addEventListener("pause", () => {
        console.log("Video paused");
        if (this.mediaType) this.mediaType.textContent = "PAUSED";
      });

      this.videoPlayer.addEventListener("ended", () => {
        console.log("Video ended");
        if (this.mediaType) this.mediaType.textContent = "ENDED";
      });

      this.videoPlayer.addEventListener("error", (e) => {
        console.error("Video error:", e);
        if (this.mediaType) this.mediaType.textContent = "ERROR";
      });
    }
  }

  // Format time in minutes:seconds
  formatTime(seconds) {
    if (isNaN(seconds)) return "00:00";

    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  }
}

// ===== INITIALIZATION =====
console.log("DOM loading state:", document.readyState);

function initializePlayer() {
  console.log("Attempting to initialize player...");

  try {
    const player = new SimpleMediaPlayer();
    window.mediaPlayer = player; // For debugging
    console.log("Media Player initialized successfully!");
    return true;
  } catch (error) {
    console.error("Error initializing media player:", error);

    // Manual fallback display
    const musicPlaylist = document.getElementById("music-playlist");
    const videoPlaylist = document.getElementById("video-playlist");

    if (musicPlaylist) {
      musicPlaylist.innerHTML =
        '<div class="playlist-empty"><div class="empty-icon"><i class="fa-solid fa-triangle-exclamation"></i></div><p>Error loading music playlist</p></div>';
    }
    if (videoPlaylist) {
      videoPlaylist.innerHTML =
        '<div class="playlist-empty"><div class="empty-icon"><i class="fa-solid fa-triangle-exclamation"></i></div><p>Error loading video playlist</p></div>';
    }
    return false;
  }
}

// Multiple initialization strategies
document.addEventListener("DOMContentLoaded", () => {
  console.log("DOM Content Loaded event fired");
  initializePlayer();
});

// Fallback for already loaded DOM
if (document.readyState === "loading") {
  console.log("Waiting for DOM to load...");
} else {
  console.log("DOM already loaded - initializing immediately...");
  setTimeout(initializePlayer, 100);
}

// Additional fallback
setTimeout(() => {
  if (!window.mediaPlayer) {
    console.log("Final fallback attempt...");
    initializePlayer();
  }
}, 1000);

console.log("Media Player script loaded successfully");
