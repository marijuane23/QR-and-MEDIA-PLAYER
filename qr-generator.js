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
    this.itemsPerPage = 7;
    this.currentPage = 1;

    this.historyList = document.getElementById("history-list");
    this.historyEmpty = document.getElementById("history-empty");
    this.clearHistoryBtn = document.getElementById("clear-history-btn");

    // Pagination elements
    this.paginationContainer = document.getElementById("history-pagination");
    this.prevPageBtn = document.getElementById("prev-page-btn");
    this.nextPageBtn = document.getElementById("next-page-btn");
    this.pageNumbersContainer = document.getElementById("page-numbers");
    this.historyInfoCount = document.getElementById("history-info-count");

    // Modal elements
    this.modal = document.getElementById("qr-modal");
    this.closeModalBtn = document.getElementById("close-modal-btn");
    this.modalQrImage = document.getElementById("modal-qr-image");
    this.modalQrName = document.getElementById("modal-qr-name");
    this.modalNameGroup = document.getElementById("modal-name-group");
    this.modalQrUrl = document.getElementById("modal-qr-url");
    this.modalQrDate = document.getElementById("modal-qr-date");
    this.modalQrProtocol = document.getElementById("modal-qr-protocol");
    this.modalQrId = document.getElementById("modal-qr-id");
    this.modalCopyBtn = document.getElementById("modal-copy-btn");
    this.modalDownloadBtn = document.getElementById("modal-download-btn");
    this.copyUrlInlineBtn = document.getElementById("copy-url-inline-btn");

    this.init();
  }

  init() {
    if (this.clearHistoryBtn) {
      this.clearHistoryBtn.addEventListener("click", () => this.clearHistory());
    }

    // Pagination event listeners
    if (this.prevPageBtn) {
      this.prevPageBtn.addEventListener("click", () => this.goToPage(this.currentPage - 1));
    }
    if (this.nextPageBtn) {
      this.nextPageBtn.addEventListener("click", () => this.goToPage(this.currentPage + 1));
    }

    // Modal event listeners
    if (this.closeModalBtn) {
      this.closeModalBtn.addEventListener("click", () => this.closeModal());
    }
    if (this.modal) {
      this.modal.addEventListener("click", (e) => {
        if (e.target === this.modal) this.closeModal();
      });
    }
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && this.modal && this.modal.classList.contains("show")) {
        this.closeModal();
      }
    });

    this.loadHistory();
  }

  goToPage(page) {
    this.currentPage = page;
    this.displayHistory();
  }

  saveToHistory(url, qrDataUrl, name = "") {
    const history = this.getHistory();
    const newItem = {
      id: Date.now(),
      name: name ? name.trim() : "",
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
    this.currentPage = 1; // Reset to first page on new item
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
      if (this.paginationContainer) this.paginationContainer.style.display = "none";
      if (this.historyInfoCount) this.historyInfoCount.style.display = "none";
      return;
    }

    this.historyEmpty.style.display = "none";
    this.historyList.classList.add("has-items");
    this.clearHistoryBtn.style.display = "inline-block";

    const totalPages = Math.ceil(history.length / this.itemsPerPage);
    if (this.currentPage > totalPages) this.currentPage = totalPages;
    if (this.currentPage < 1) this.currentPage = 1;

    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = Math.min(startIndex + this.itemsPerPage, history.length);
    const pageItems = history.slice(startIndex, endIndex);

    this.historyList.innerHTML = "";

    pageItems.forEach((item, index) => {
      const historyItem = this.createHistoryItem(item, index);
      this.historyList.appendChild(historyItem);
    });

    this.renderPagination(totalPages, history.length, startIndex, endIndex);
  }

  renderPagination(totalPages, totalItems, startIndex, endIndex) {
    if (!this.paginationContainer) return;

    if (totalPages <= 1) {
      this.paginationContainer.style.display = "none";
      if (this.historyInfoCount) {
        this.historyInfoCount.style.display = "block";
        this.historyInfoCount.textContent = `Showing all ${totalItems} item${totalItems !== 1 ? 's' : ''}`;
      }
      return;
    }

    this.paginationContainer.style.display = "flex";

    // Update prev/next buttons
    this.prevPageBtn.disabled = this.currentPage === 1;
    this.nextPageBtn.disabled = this.currentPage === totalPages;

    // Render page numbers
    if (this.pageNumbersContainer) {
      this.pageNumbersContainer.innerHTML = "";
      for (let i = 1; i <= totalPages; i++) {
        const pageBtn = document.createElement("button");
        pageBtn.type = "button";
        pageBtn.className = `page-number-btn ${i === this.currentPage ? "active" : ""}`;
        pageBtn.textContent = i;
        pageBtn.addEventListener("click", () => this.goToPage(i));
        this.pageNumbersContainer.appendChild(pageBtn);
      }
    }

    if (this.historyInfoCount) {
      this.historyInfoCount.style.display = "block";
      this.historyInfoCount.textContent = `Showing ${startIndex + 1}–${endIndex} of ${totalItems} items (Page ${this.currentPage} of ${totalPages})`;
    }
  }

  createHistoryItem(item, index) {
    const itemElement = document.createElement("div");
    itemElement.className = "history-item";
    itemElement.style.animationDelay = `${index * 0.05}s`;
    itemElement.title = "Click row to view details";

    // Row click handler to trigger Details Modal
    itemElement.addEventListener("click", (e) => {
      // Prevent modal opening when clicking action buttons inside row
      if (e.target.closest(".history-actions")) return;
      this.openModal(item);
    });

    // Create QR image
    const qrImg = document.createElement("img");
    qrImg.src = item.qrDataUrl;
    qrImg.alt = item.name ? `QR Code for ${item.name}` : `QR Code for ${item.url}`;

    const safeUrl = escapeHtml(item.url);
    const safeName = item.name ? escapeHtml(item.name) : "";
    const nameHtml = safeName
      ? `<div class="history-name" title="${safeName}"><i class="fa-solid fa-tag"></i> ${safeName}</div>`
      : "";

    itemElement.innerHTML = `
      <div class="history-qr">
        ${qrImg.outerHTML}
      </div>
      <div class="history-info">
        ${nameHtml}
        <div class="history-url" title="${safeUrl}">${this.truncateUrl(item.url)}</div>
        <div class="history-meta">
          <span class="history-date">
            <i class="fa-solid fa-clock"></i> ${item.dateFormatted}
          </span>
        </div>
      </div>
      <div class="history-actions">
        <button class="history-btn" onclick="event.stopPropagation(); historyManager.copyHistoryUrl('${safeUrl}', this)" title="Copy URL">
          <i class="fa-solid fa-copy"></i> Copy
        </button>
        <button class="history-btn" onclick="event.stopPropagation(); historyManager.downloadHistoryQR('${item.qrDataUrl}', '${safeUrl}', this, '${safeName}')" title="Download QR">
          <i class="fa-solid fa-download"></i> Download
        </button>
        <button class="history-btn danger" onclick="event.stopPropagation(); historyManager.deleteHistoryItem(${item.id}, this)" title="Delete">
          <i class="fa-solid fa-trash"></i> Delete
        </button>
      </div>
      <div class="history-success"><i class="fa-solid fa-circle-check"></i> Done!</div>
    `;

    return itemElement;
  }

  openModal(item) {
    if (!this.modal) return;

    if (this.modalQrImage) this.modalQrImage.src = item.qrDataUrl;
    if (this.modalQrName && this.modalNameGroup) {
      if (item.name) {
        this.modalQrName.textContent = item.name;
        this.modalNameGroup.style.display = "flex";
      } else {
        this.modalNameGroup.style.display = "none";
      }
    }
    if (this.modalQrUrl) {
      this.modalQrUrl.textContent = item.url;
      this.modalQrUrl.href = item.url;
    }
    if (this.modalQrDate) this.modalQrDate.textContent = item.dateFormatted;
    if (this.modalQrProtocol) {
      const isHttps = item.url.toLowerCase().startsWith("https://");
      this.modalQrProtocol.innerHTML = isHttps
        ? '<span class="badge secure"><i class="fa-solid fa-lock"></i> HTTPS (Secure)</span>'
        : '<span class="badge insecure"><i class="fa-solid fa-globe"></i> HTTP</span>';
    }
    if (this.modalQrId) this.modalQrId.textContent = `#${item.id}`;

    // Action button handlers in modal
    if (this.modalCopyBtn) {
      this.modalCopyBtn.onclick = () => this.copyHistoryUrl(item.url, this.modalCopyBtn);
    }
    if (this.copyUrlInlineBtn) {
      this.copyUrlInlineBtn.onclick = () => this.copyHistoryUrl(item.url, this.copyUrlInlineBtn);
    }
    if (this.modalDownloadBtn) {
      this.modalDownloadBtn.onclick = () => this.downloadHistoryQR(item.qrDataUrl, item.url, this.modalDownloadBtn, item.name);
    }

    this.modal.classList.add("show");
    this.modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden"; // Prevent background scroll
  }

  closeModal() {
    if (!this.modal) return;
    this.modal.classList.remove("show");
    this.modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  truncateUrl(url, maxLength = 50) {
    if (url.length <= maxLength) return url;
    return url.substring(0, maxLength) + "...";
  }

  async copyHistoryUrl(url, buttonElement) {
    const success = await copyToClipboard(url);
    this.showActionFeedback(
      buttonElement,
      success ? '<i class="fa-solid fa-check"></i> Copied!' : '<i class="fa-solid fa-xmark"></i> Failed',
    );
  }

  downloadHistoryQR(dataUrl, url, buttonElement, name = "") {
    const link = document.createElement("a");
    const labelForFile = name || url;
    const filename = `qrcode-${this.sanitizeFilename(labelForFile)}-${Date.now()}.png`;
    link.download = filename;
    link.href = dataUrl;
    link.click();

    this.showActionFeedback(buttonElement, '<i class="fa-solid fa-check"></i> Downloaded!');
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
    if (historyItem) {
      historyItem.style.transform = "translateX(-100%)";
      historyItem.style.opacity = "0";
    }

    setTimeout(() => {
      this.displayHistory();
    }, 300);
  }

  showActionFeedback(buttonElement, messageHtml) {
    const historyItem = buttonElement.closest(".history-item");
    if (historyItem) {
      const successElement = historyItem.querySelector(".history-success");
      if (successElement) {
        successElement.innerHTML = messageHtml;
        successElement.classList.add("show");
        setTimeout(() => {
          successElement.classList.remove("show");
        }, 2000);
        return;
      }
    }

    const originalContent = buttonElement.innerHTML;
    buttonElement.innerHTML = messageHtml;
    buttonElement.disabled = true;
    setTimeout(() => {
      buttonElement.innerHTML = originalContent;
      buttonElement.disabled = false;
    }, 2000);
  }

  clearHistory() {
    if (
      confirm(
        "Are you sure you want to clear all QR code history? This action cannot be undone.",
      )
    ) {
      localStorage.removeItem(this.storageKey);
      this.currentPage = 1;
      this.displayHistory();
    }
  }
}

// ===== UTILITY FUNCTIONS =====

/**
 * Escape HTML special characters to prevent XSS
 */
function escapeHtml(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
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

// ===== QR CODE GENERATOR CLASS =====

class QRCodeGenerator {
  constructor() {
    this.urlInput = document.getElementById("url-input");
    this.clearUrlBtn = document.getElementById("clear-url-btn");
    this.qrNameInput = document.getElementById("qr-name-input");
    this.clearNameBtn = document.getElementById("clear-name-btn");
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
    
    // URL input & clear button
    this.urlInput.addEventListener("input", () => this.handleInput());
    this.urlInput.addEventListener("keypress", (e) => {
      if (e.key === "Enter") this.generateQR();
    });
    if (this.clearUrlBtn) {
      this.clearUrlBtn.addEventListener("click", () => this.clearUrlInput());
    }

    // QR Name input & clear button
    if (this.qrNameInput) {
      this.qrNameInput.addEventListener("input", () => this.handleNameInput());
      this.qrNameInput.addEventListener("keypress", (e) => {
        if (e.key === "Enter") this.generateQR();
      });
    }
    if (this.clearNameBtn) {
      this.clearNameBtn.addEventListener("click", () => this.clearNameInput());
    }

    // Focus on input when page loads
    this.urlInput.focus();
  }

  clearUrlInput() {
    this.urlInput.value = "";
    if (this.clearUrlBtn) this.clearUrlBtn.style.display = "none";
    this.urlInput.classList.remove("error");
    clearError(this.errorElement);
    this.copyBtn.disabled = true;
    this.urlInput.focus();
  }

  clearNameInput() {
    if (this.qrNameInput) {
      this.qrNameInput.value = "";
    }
    if (this.clearNameBtn) {
      this.clearNameBtn.style.display = "none";
    }
    if (this.qrNameInput) {
      this.qrNameInput.focus();
    }
  }

  handleInput() {
    const url = this.urlInput.value.trim();

    // Toggle clear URL button visibility
    if (this.clearUrlBtn) {
      this.clearUrlBtn.style.display = this.urlInput.value.length > 0 ? "flex" : "none";
    }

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

  handleNameInput() {
    if (this.clearNameBtn && this.qrNameInput) {
      this.clearNameBtn.style.display = this.qrNameInput.value.length > 0 ? "flex" : "none";
    }
  }

  async generateQR() {
    const url = this.urlInput.value.trim();
    const qrName = this.qrNameInput ? this.qrNameInput.value.trim() : "";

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

      // Save to history with name
      if (historyManager) {
        const qrDataUrl = qr.element.toDataURL();
        historyManager.saveToHistory(url, qrDataUrl, qrName);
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
    this.copyBtn.innerHTML = success ? '<i class="fa-solid fa-check"></i> Copied!' : '<i class="fa-solid fa-xmark"></i> Failed';
    this.copyBtn.disabled = true;

    setTimeout(() => {
      this.copyBtn.innerHTML = originalText;
      this.copyBtn.disabled = false;
    }, 2000);
  }

  sanitizeFilename(string) {
    return string.replace(/[^a-z0-9]/gi, "_").substring(0, 20);
  }

  downloadQR() {
    if (currentQRCode && currentQRCode.tagName === "CANVAS") {
      const url = this.urlInput.value.trim();
      const qrName = this.qrNameInput ? this.qrNameInput.value.trim() : "";
      const labelForFile = qrName || url;
      const filename = `qrcode-${this.sanitizeFilename(labelForFile)}-${Date.now()}.png`;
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
                <i class="fa-solid fa-triangle-exclamation"></i> <strong>Network Issue:</strong> QR code library couldn't load. 
                Please check your internet connection and refresh the page.
            `;
      qrSection.insertBefore(warningDiv, qrSection.firstChild);
    }
  }

  // Initialize QR Generator
  const qrGenerator = new QRCodeGenerator();

  // Initialize History Manager
  historyManager = new QRHistory();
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
window.downloadHistoryQR = function (dataUrl, url, buttonElement, name = "") {
  if (historyManager) {
    historyManager.downloadHistoryQR(dataUrl, url, buttonElement, name);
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

