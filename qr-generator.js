/**
 * QR Code Generator - Scan Me!
 * Built with Vanilla JavaScript ES6+
 */

// ===== GLOBAL STATE =====
let currentQRCode = null;
let historyManager = null;

// ===== HISTORY MANAGEMENT =====
class QRHistory {
  constructor() {
    this.storageKey = "qr-history";
    this.maxItems = 50; // Limit history to prevent storage bloat
    this.historyList = document.getElementById("history-list");
    this.historyEmpty = document.getElementById("history-empty");
    this.clearHistoryBtn = document.getElementById("clear-history-btn");

    this.init();
  }

  init() {
    this.clearHistoryBtn.addEventListener("click", () => this.clearHistory());
    this.loadHistory();
  }

  saveToHistory(url, qrDataUrl) {
    const history = this.getHistory();
    const newItem = {
      id: Date.now(),
      url: url,
      qrDataUrl: qrDataUrl,
      timestamp: new Date().toISOString(),
      dateFormatted: new Date().toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    // Remove duplicate URLs
    const filteredHistory = history.filter((item) => item.url !== url);

    // Add new item to the beginning
    filteredHistory.unshift(newItem);

    // Keep only the latest items
    const trimmedHistory = filteredHistory.slice(0, this.maxItems);

    localStorage.setItem(this.storageKey, JSON.stringify(trimmedHistory));
    this.displayHistory();
  }

  getHistory() {
    try {
      return JSON.parse(localStorage.getItem(this.storageKey)) || [];
    } catch (error) {
      console.error("Failed to load history:", error);
      return [];
    }
  }

  loadHistory() {
    this.displayHistory();
  }

  displayHistory() {
    const history = this.getHistory();

    if (history.length === 0) {
      this.historyEmpty.style.display = "block";
      this.historyList.classList.remove("has-items");
      this.clearHistoryBtn.style.display = "none";
      return;
    }

    this.historyEmpty.style.display = "none";
    this.historyList.classList.add("has-items");
    this.clearHistoryBtn.style.display = "inline-block";

    this.historyList.innerHTML = "";

    history.forEach((item, index) => {
      const historyItem = this.createHistoryItem(item, index);
      this.historyList.appendChild(historyItem);
    });
  }

  createHistoryItem(item, index) {
    const itemElement = document.createElement("div");
    itemElement.className = "history-item";
    itemElement.style.animationDelay = `${index * 0.1}s`;

    // Create QR image
    const qrImg = document.createElement("img");
    qrImg.src = item.qrDataUrl;
    qrImg.alt = `QR Code for ${item.url}`;

    itemElement.innerHTML = `
      <div class="history-qr">
        ${qrImg.outerHTML}
      </div>
      <div class="history-info">
        <div class="history-url" title="${item.url}">${this.truncateUrl(item.url)}</div>
        <div class="history-meta">
          <span class="history-date">
            🕒 ${item.dateFormatted}
          </span>
        </div>
      </div>
      <div class="history-actions">
        <button class="history-btn" onclick="historyManager.copyHistoryUrl('${item.url}', this)" title="Copy URL">
          📋 Copy
        </button>
        <button class="history-btn" onclick="historyManager.downloadHistoryQR('${item.qrDataUrl}', '${item.url}', this)" title="Download QR">
          📥 Download
        </button>
        <button class="history-btn danger" onclick="historyManager.deleteHistoryItem(${item.id}, this)" title="Delete">
          🗑️ Delete
        </button>
      </div>
      <div class="history-success">✅ Done!</div>
    `;

    return itemElement;
  }

  truncateUrl(url, maxLength = 50) {
    if (url.length <= maxLength) return url;
    return url.substring(0, maxLength) + "...";
  }

  async copyHistoryUrl(url, buttonElement) {
    const success = await copyToClipboard(url);
    this.showActionFeedback(
      buttonElement,
      success ? "✅ Copied!" : "❌ Failed",
    );
  }

  downloadHistoryQR(dataUrl, url, buttonElement) {
    const link = document.createElement("a");
    const filename = `qrcode-${this.sanitizeFilename(url)}-${Date.now()}.png`;
    link.download = filename;
    link.href = dataUrl;
    link.click();

    this.showActionFeedback(buttonElement, "✅ Downloaded!");
  }

  sanitizeFilename(url) {
    return url.replace(/[^a-z0-9]/gi, "_").substring(0, 20);
  }

  deleteHistoryItem(itemId, buttonElement) {
    const history = this.getHistory();
    const filteredHistory = history.filter((item) => item.id !== itemId);

    localStorage.setItem(this.storageKey, JSON.stringify(filteredHistory));

    // Animate out the item
    const historyItem = buttonElement.closest(".history-item");
    historyItem.style.transform = "translateX(-100%)";
    historyItem.style.opacity = "0";

    setTimeout(() => {
      this.displayHistory();
    }, 300);
  }

  showActionFeedback(buttonElement, message) {
    const historyItem = buttonElement.closest(".history-item");
    const successElement = historyItem.querySelector(".history-success");

    successElement.textContent = message;
    successElement.classList.add("show");

    setTimeout(() => {
      successElement.classList.remove("show");
    }, 2000);
  }

  clearHistory() {
    if (
      confirm(
        "Are you sure you want to clear all QR code history? This action cannot be undone.",
      )
    ) {
      localStorage.removeItem(this.storageKey);
      this.displayHistory();
    }
  }
}

// ===== UTILITY FUNCTIONS =====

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

// ===== QR CODE GENERATOR CLASS =====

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

    // Focus on input when page loads
    this.urlInput.focus();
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

      // Save to history
      if (historyManager) {
        const qrDataUrl = qr.element.toDataURL();
        historyManager.saveToHistory(url, qrDataUrl);
      }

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
      qrSection.insertBefore(warningDiv, qrSection.firstChild);
    }
  }

  // Initialize QR Generator
  const qrGenerator = new QRCodeGenerator();

  // Initialize History Manager
  historyManager = new QRHistory();

  // Console message
  console.log(`
    🔗 QR Code Generator Ready!
    
    Features:
    ✅ Offline QR Generation
    ✅ Download Support
    ✅ URL Validation
    ✅ Copy to Clipboard
    ✅ QR Code History
    ✅ LocalStorage Persistence
    
    Built with Vanilla JavaScript ES6+ 🚀
    `);
});

// ===== ERROR HANDLING =====

window.addEventListener("error", (e) => {
  console.error("Global error:", e.error);
});

window.addEventListener("unhandledrejection", (e) => {
  console.error("Unhandled promise rejection:", e.reason);
});

// ===== UTILITY FUNCTIONS FOR HISTORY =====

/**
 * Global function to handle history URL copying (called from onclick)
 */
window.copyHistoryUrl = function (url, buttonElement) {
  if (historyManager) {
    historyManager.copyHistoryUrl(url, buttonElement);
  }
};

/**
 * Global function to handle history QR downloading (called from onclick)
 */
window.downloadHistoryQR = function (dataUrl, url, buttonElement) {
  if (historyManager) {
    historyManager.downloadHistoryQR(dataUrl, url, buttonElement);
  }
};

/**
 * Global function to handle history item deletion (called from onclick)
 */
window.deleteHistoryItem = function (itemId, buttonElement) {
  if (historyManager) {
    historyManager.deleteHistoryItem(itemId, buttonElement);
  }
};
