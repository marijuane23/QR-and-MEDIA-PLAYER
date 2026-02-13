/**
 * Scan Me! - QR Code Generator & Media Player
 * Built with Vanilla JavaScript ES6+
 */

// ===== GLOBAL STATE =====
let currentMediaElement = null;
let isPlaying = false;
let currentQRCode = null;

// ===== UTILITY FUNCTIONS =====

/**
 * Format time in MM:SS format
 */
function formatTime(seconds) {
  if (isNaN(seconds) || !isFinite(seconds)) return "0:00";

  const minutes = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${minutes}:${secs.toString().padStart(2, "0")}`;
}

/**
 * Validate URL format
 */
function isValidURL(string) {
  try {
    const url = new URL(string);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch (_) {
    return false;
  }
}

/**
 * Show error message with animation
 */
function showError(message, element) {
  element.textContent = message;
  element.classList.add("show");

  // Auto-hide after 5 seconds
  setTimeout(() => {
    element.classList.remove("show");
  }, 5000);
}

/**
 * Clear error message
 */
function clearError(element) {
  element.classList.remove("show");
  element.textContent = "";
}

/**
 * Download canvas as image
 */
function downloadCanvas(canvas, filename = "qrcode.png") {
  const link = document.createElement("a");
  link.download = filename;
  link.href = canvas.toDataURL();
  link.click();
}

/**
 * Copy text to clipboard
 */
async function copyToClipboard(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (err) {
    // Fallback for older browsers
    const textArea = document.createElement("textarea");
    textArea.value = text;
    textArea.style.position = "fixed";
    textArea.style.left = "-999999px";
    textArea.style.top = "-999999px";
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();

    try {
      document.execCommand("copy");
      textArea.remove();
      return true;
    } catch (err) {
      textArea.remove();
      return false;
    }
  }
}

/**
 * Detect file type
 */
function getFileType(file) {
  const mimeType = file.type;
  if (mimeType.startsWith("audio/")) return "audio";
  if (mimeType.startsWith("video/")) return "video";
  return "unknown";
}

// ===== QR CODE FEATURE =====

class QRCodeGenerator {
  constructor() {
    this.urlInput = document.getElementById("url-input");
    this.convertBtn = document.getElementById("convert-btn");
    this.copyBtn = document.getElementById("copy-url-btn");
    this.downloadBtn = document.getElementById("download-btn");
    this.qrContainer = document.getElementById("qr-code-container");
    this.errorElement = document.getElementById("url-error");

    this.init();
  }

  init() {
    // Event listeners
    this.convertBtn.addEventListener("click", () => this.generateQR());
    this.copyBtn.addEventListener("click", () => this.copyURL());
    this.downloadBtn.addEventListener("click", () => this.downloadQR());
    this.urlInput.addEventListener("input", () => this.handleInput());
    this.urlInput.addEventListener("keypress", (e) => {
      if (e.key === "Enter") this.generateQR();
    });
  }

  handleInput() {
    const url = this.urlInput.value.trim();

    // Clear error state
    this.urlInput.classList.remove("error");
    clearError(this.errorElement);

    // Enable/disable copy button
    this.copyBtn.disabled = !url;

    // Auto-generate QR for valid URLs (optional enhancement)
    if (url && isValidURL(url) && url !== this.lastGeneratedURL) {
      clearTimeout(this.debounceTimeout);
      this.debounceTimeout = setTimeout(() => {
        this.generateQR();
      }, 1000);
    }
  }

  async generateQR() {
    const url = this.urlInput.value.trim();

    // Validation
    if (!url) {
      this.urlInput.classList.add("error");
      showError("Please enter a URL", this.errorElement);
      this.urlInput.focus();
      return;
    }

    if (!isValidURL(url)) {
      this.urlInput.classList.add("error");
      showError(
        "Please enter a valid URL (must start with http:// or https://)",
        this.errorElement,
      );
      this.urlInput.focus();
      return;
    }

    // Show loading state
    this.convertBtn.classList.add("loading");
    this.convertBtn.disabled = true;

    try {
      // Clear previous QR code
      this.qrContainer.innerHTML = "";
      this.qrContainer.classList.remove("show");
      this.downloadBtn.style.display = "none";

      // Check if QRious library is loaded
      if (typeof QRious === "undefined") {
        throw new Error("QR code library not loaded");
      }

      // Generate new QR code using QRious
      const qr = new QRious({
        element: document.createElement("canvas"),
        value: url,
        size: 256,
        level: "M",
        foreground: "#1f2937",
        background: "#ffffff",
      });

      // Add to container with animation
      this.qrContainer.appendChild(qr.element);
      currentQRCode = qr.element;
      this.lastGeneratedURL = url;

      // Animate in
      setTimeout(() => {
        this.qrContainer.classList.add("show");
        this.downloadBtn.style.display = "inline-block";
      }, 100);

      // Enable copy button
      this.copyBtn.disabled = false;
    } catch (error) {
      console.error("QR Code generation failed:", error);
      let errorMessage = "Failed to generate QR code. ";

      if (error.message.includes("library not loaded")) {
        errorMessage +=
          "QR library failed to load. Please check your internet connection and try again.";
      } else {
        errorMessage += "Please try again.";
      }

      showError(errorMessage, this.errorElement);
    } finally {
      // Remove loading state
      this.convertBtn.classList.remove("loading");
      this.convertBtn.disabled = false;
    }
  }

  async copyURL() {
    const url = this.urlInput.value.trim();
    if (!url) return;

    const success = await copyToClipboard(url);

    // Visual feedback
    const originalText = this.copyBtn.innerHTML;
    this.copyBtn.innerHTML = success ? "✅ Copied!" : "❌ Failed";
    this.copyBtn.disabled = true;

    setTimeout(() => {
      this.copyBtn.innerHTML = originalText;
      this.copyBtn.disabled = false;
    }, 2000);
  }

  downloadQR() {
    if (currentQRCode && currentQRCode.tagName === "CANVAS") {
      const url = this.urlInput.value.trim();
      const filename = `qrcode-${Date.now()}.png`;
      downloadCanvas(currentQRCode, filename);
    }
  }
}

// ===== MEDIA PLAYER FEATURE =====

class MediaPlayer {
  constructor() {
    this.fileInput = document.getElementById("media-input");
    this.uploadArea = document.getElementById("upload-area");
    this.mediaPlayer = document.getElementById("media-player");
    this.videoPlayer = document.getElementById("video-player");
    this.audioPlayer = document.getElementById("audio-player");
    this.audioVisual = document.getElementById("audio-visual");

    // Control elements
    this.playPauseBtn = document.getElementById("play-pause-btn");
    this.stopBtn = document.getElementById("stop-btn");
    this.seekBar = document.getElementById("seek-bar");
    this.volumeBtn = document.getElementById("volume-btn");
    this.volumeBar = document.getElementById("volume-bar");
    this.currentTimeElement = document.getElementById("current-time");
    this.totalTimeElement = document.getElementById("total-time");

    // Info elements
    this.fileNameElement = document.getElementById("file-name");
    this.mediaTypeElement = document.getElementById("media-type");
    this.fileDurationElement = document.getElementById("file-duration");
    this.audioTitleElement = document.getElementById("audio-title");

    this.init();
  }

  init() {
    // Upload area events
    this.uploadArea.addEventListener("click", () => this.fileInput.click());
    this.fileInput.addEventListener("change", (e) => this.handleFileUpload(e));

    // Drag and drop events
    this.uploadArea.addEventListener("dragover", (e) => this.handleDragOver(e));
    this.uploadArea.addEventListener("dragleave", (e) =>
      this.handleDragLeave(e),
    );
    this.uploadArea.addEventListener("drop", (e) => this.handleDrop(e));

    // Control events
    this.playPauseBtn.addEventListener("click", () => this.togglePlayPause());
    this.stopBtn.addEventListener("click", () => this.stopMedia());
    this.seekBar.addEventListener("input", () => this.seek());
    this.volumeBtn.addEventListener("click", () => this.toggleMute());
    this.volumeBar.addEventListener("input", () => this.setVolume());

    // Media events (will be added when media is loaded)
    this.setupMediaEvents();
  }

  setupMediaEvents() {
    [this.videoPlayer, this.audioPlayer].forEach((player) => {
      player.addEventListener("loadedmetadata", () => this.onMediaLoaded());
      player.addEventListener("timeupdate", () => this.updateProgress());
      player.addEventListener("ended", () => this.onMediaEnded());
      player.addEventListener("error", (e) => this.onMediaError(e));
    });
  }

  handleDragOver(e) {
    e.preventDefault();
    this.uploadArea.classList.add("drag-over");
  }

  handleDragLeave(e) {
    e.preventDefault();
    this.uploadArea.classList.remove("drag-over");
  }

  handleDrop(e) {
    e.preventDefault();
    this.uploadArea.classList.remove("drag-over");

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      this.loadFile(files[0]);
    }
  }

  handleFileUpload(e) {
    const file = e.target.files[0];
    if (file) {
      this.loadFile(file);
    }
  }

  loadFile(file) {
    // Validate file type
    const fileType = getFileType(file);
    if (fileType === "unknown") {
      alert("Unsupported file type. Please select an audio or video file.");
      return;
    }

    // Clean up previous media
    this.cleanup();

    // Set current media element
    currentMediaElement =
      fileType === "video" ? this.videoPlayer : this.audioPlayer;

    // Create object URL and load media
    const url = URL.createObjectURL(file);
    currentMediaElement.src = url;

    // Update file info
    this.updateFileInfo(file, fileType);

    // Show appropriate player
    this.showPlayer(fileType, file.name);

    // Store object URL for cleanup
    this.currentObjectURL = url;
  }

  updateFileInfo(file, type) {
    this.fileNameElement.textContent = file.name;
    this.mediaTypeElement.textContent = type.toUpperCase();
    this.mediaTypeElement.className = `media-type ${type}`;
  }

  showPlayer(type, fileName) {
    // Hide upload area and show player
    this.uploadArea.style.display = "none";
    this.mediaPlayer.style.display = "block";

    // Show appropriate media element
    if (type === "video") {
      this.videoPlayer.style.display = "block";
      this.audioPlayer.style.display = "none";
      this.audioVisual.style.display = "none";
    } else {
      this.videoPlayer.style.display = "none";
      this.audioPlayer.style.display = "block";
      this.audioVisual.style.display = "flex";
      this.audioTitleElement.textContent = fileName;
    }

    // Reset controls
    this.resetControls();
  }

  onMediaLoaded() {
    const duration = currentMediaElement.duration;
    this.totalTimeElement.textContent = formatTime(duration);
    this.fileDurationElement.textContent = formatTime(duration);
    this.seekBar.max = 100;
    this.seekBar.value = 0;
  }

  updateProgress() {
    if (!currentMediaElement) return;

    const currentTime = currentMediaElement.currentTime;
    const duration = currentMediaElement.duration;

    this.currentTimeElement.textContent = formatTime(currentTime);

    if (duration > 0) {
      const percentage = (currentTime / duration) * 100;
      this.seekBar.value = percentage;
    }
  }

  togglePlayPause() {
    if (!currentMediaElement) return;

    if (isPlaying) {
      currentMediaElement.pause();
      this.playPauseBtn.innerHTML = '<span class="play-icon">▶️</span>';
      isPlaying = false;
    } else {
      currentMediaElement.play();
      this.playPauseBtn.innerHTML = '<span class="play-icon">⏸️</span>';
      isPlaying = true;
    }
  }

  stopMedia() {
    if (!currentMediaElement) return;

    currentMediaElement.pause();
    currentMediaElement.currentTime = 0;
    this.playPauseBtn.innerHTML = '<span class="play-icon">▶️</span>';
    isPlaying = false;
  }

  seek() {
    if (!currentMediaElement) return;

    const duration = currentMediaElement.duration;
    if (duration > 0) {
      const seekTime = (this.seekBar.value / 100) * duration;
      currentMediaElement.currentTime = seekTime;
    }
  }

  toggleMute() {
    if (!currentMediaElement) return;

    currentMediaElement.muted = !currentMediaElement.muted;
    this.volumeBtn.innerHTML = currentMediaElement.muted ? "🔇" : "🔊";

    // Update volume bar
    this.volumeBar.value = currentMediaElement.muted
      ? 0
      : currentMediaElement.volume * 100;
  }

  setVolume() {
    if (!currentMediaElement) return;

    const volume = this.volumeBar.value / 100;
    currentMediaElement.volume = volume;
    currentMediaElement.muted = volume === 0;

    // Update volume button
    if (volume === 0) {
      this.volumeBtn.innerHTML = "🔇";
    } else if (volume < 0.5) {
      this.volumeBtn.innerHTML = "🔉";
    } else {
      this.volumeBtn.innerHTML = "🔊";
    }
  }

  onMediaEnded() {
    this.playPauseBtn.innerHTML = '<span class="play-icon">▶️</span>';
    isPlaying = false;
    this.seekBar.value = 0;
    this.currentTimeElement.textContent = "0:00";
  }

  onMediaError(e) {
    console.error("Media playback error:", e);
    alert(
      "Error playing media file. The file may be corrupted or in an unsupported format.",
    );
    this.resetPlayer();
  }

  resetControls() {
    this.playPauseBtn.innerHTML = '<span class="play-icon">▶️</span>';
    this.seekBar.value = 0;
    this.volumeBar.value = 100;
    this.currentTimeElement.textContent = "0:00";
    this.totalTimeElement.textContent = "0:00";
    this.fileDurationElement.textContent = "";
    isPlaying = false;
  }

  resetPlayer() {
    this.cleanup();
    this.mediaPlayer.style.display = "none";
    this.uploadArea.style.display = "block";
    this.resetControls();
  }

  cleanup() {
    // Stop current media
    if (currentMediaElement) {
      currentMediaElement.pause();
      currentMediaElement.src = "";
      currentMediaElement = null;
    }

    // Revoke object URL to free memory
    if (this.currentObjectURL) {
      URL.revokeObjectURL(this.currentObjectURL);
      this.currentObjectURL = null;
    }

    isPlaying = false;
  }
}

// ===== INITIALIZATION =====

document.addEventListener("DOMContentLoaded", () => {
  // Check if QRious library is loaded
  if (typeof QRious === "undefined") {
    console.warn("QRious library failed to load from CDN");
    // Show a user-friendly message
    const qrSection = document.getElementById("qr-section");
    if (qrSection) {
      const warningDiv = document.createElement("div");
      warningDiv.style.cssText = `
                background: #fef3cd;
                border: 1px solid #facc15;
                border-radius: 8px;
                padding: 12px;
                margin-bottom: 16px;
                color: #92400e;
                font-size: 14px;
            `;
      warningDiv.innerHTML = `
                ⚠️ <strong>Network Issue:</strong> QR code library couldn't load. 
                Please check your internet connection and refresh the page.
            `;
      qrSection.insertBefore(warningDiv, qrSection.firstChild.nextSibling);
    }
  }

  // Initialize features
  const qrGenerator = new QRCodeGenerator();
  const mediaPlayer = new MediaPlayer();

  // Keyboard shortcuts (optional enhancement)
  document.addEventListener("keydown", (e) => {
    // Space bar to play/pause (when media player is visible)
    if (
      e.code === "Space" &&
      currentMediaElement &&
      document.getElementById("media-player").style.display !== "none"
    ) {
      e.preventDefault();
      mediaPlayer.togglePlayPause();
    }
  });

  // Console welcome message
  console.log(`
    🎉 Scan Me! - QR Code Generator & Media Player
    
    Features:
    ✅ QR Code Generation (Offline)
    ✅ Media Player (Audio & Video)
    ✅ Responsive Design
    ✅ Modern UI/UX
    ✅ Accessibility Support
    
    Built with Vanilla JavaScript ES6+ 🚀
    `);
});

// ===== ERROR HANDLING =====

window.addEventListener("error", (e) => {
  console.error("Global error:", e.error);
  // Don't show alerts to users for unexpected errors in production
});

window.addEventListener("unhandledrejection", (e) => {
  console.error("Unhandled promise rejection:", e.reason);
  // Don't show alerts to users for unexpected errors in production
});

// ===== CLEANUP ON PAGE UNLOAD =====

window.addEventListener("beforeunload", () => {
  // Cleanup object URLs
  if (window.mediaPlayer && window.mediaPlayer.currentObjectURL) {
    URL.revokeObjectURL(window.mediaPlayer.currentObjectURL);
  }
});
