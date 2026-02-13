PROJECT OVERVIEW



Create a single-page web application with two main features:



## **FEATURE 1 — Link to QR Code Converter**



Functional Requirements:



1. User inputs any valid URL into a text field.
   
2. When the "Convert" button is clicked:

* A QR code is generated below.
* The QR code must NOT expire.
* It must encode exactly the entered URL.



3\. Add a “Download QR Code” button.



4\. Add validation:

* If empty → show error.
* If invalid URL → show error.



5\. QR code updates if a new link is entered.



Technical Requirements:



* Use a reliable open-source JavaScript QR library.
* Do NOT rely on temporary external QR API services.
* Generate QR locally in browser.
* Use canvas or SVG output.





## FEATURE 2 — Media Player (Music + Video)



Functional Requirements:



1. Upload button for:

* Audio files (mp3, wav)
* Video files (mp4)



2\. Display media player UI.



3\. Controls:



* Play / Pause toggle
* Stop
* Volume control
* Seek bar



4\. Show file name.



5\. Display media type dynamically (Audio or Video).



6\. If video → show video player.



7\. If audio → show audio-only layout.



8\. Clean toggle buttons with icons.



Technical Requirements:

* Use native HTML5 <audio> and <video> APIs.
* Implement custom controls (not default browser controls).
* Handle file type detection in JavaScript.
* Ensure media is loaded via URL.createObjectURL().





## UI/UX REQUIREMENTS



* Minimal modern design
* Soft shadow cards
* Rounded corners
* Smooth hover transitions
* Responsive layout (mobile-first)
* Section divider between the two features
* Clean typography (Google Fonts allowed)



Color theme:



* Light background
* Accent color for buttons
* Subtle gradients allowed





## STRUCTURE REQUIREMENTS



Organize code clearly:

* index.html
* style.css
* script.js



Use:

* Semantic HTML
* Clean indentation
* Clear comments
* Modular JavaScript functions



## EXTRA QUALITY REQUIREMENTS



* No console errors
* No deprecated APIs
* Fully client-side
* Works offline except font loading
* Graceful error handling
* Clean code readability



## BONUS (if possible)



* Add dark mode toggle
* Add copy-to-clipboard for URL
* Animate QR code fade-in
* Show file duration in media player
* Deliver complete working code.





## Optional Technical Recommendation



For best QR stability:

Use:



* qrcode.js

or

* QRCode.js lightweight library

or

* qrious



Avoid:



* Google Chart API (may expire or rate-limit)
