/**
 * Home Page - Scan Me!
 * Simple navigation and welcome functionality
 */

document.addEventListener("DOMContentLoaded", () => {
  // Add smooth scroll behavior for any future anchor links
  document.documentElement.style.scrollBehavior = "smooth";

  // Add keyboard navigation for feature cards
  const featureCards = document.querySelectorAll(".feature-nav-card");

  featureCards.forEach((card, index) => {
    // Make cards focusable
    card.setAttribute("tabindex", "0");
    card.setAttribute("role", "button");

    // Add keyboard support
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        card.click();
      }
    });

    // Add ARIA labels
    const title = card.querySelector(".feature-nav-title").textContent;
    card.setAttribute("aria-label", `Navigate to ${title}`);
  });

  // Add smooth entrance animation
  setTimeout(() => {
    featureCards.forEach((card, index) => {
      card.style.animation = `fadeInUp 0.6s ease forwards ${index * 0.2}s`;
      card.style.opacity = "0";
      card.style.transform = "translateY(20px)";
    });
  }, 100);

  // Console welcome message
  console.log(`
    🏠 Welcome to Scan Me! Home Page
    
    Available Features:
    📱 QR Code Generator
    🎵 Media Player
    
    Built with Vanilla JavaScript ES6+ 🚀
    `);
});

// Add CSS animation keyframes dynamically
const style = document.createElement("style");
style.textContent = `
    @keyframes fadeInUp {
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }
`;
document.head.appendChild(style);
