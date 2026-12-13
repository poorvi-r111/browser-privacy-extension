# CleanLink Privacy Guard (Browser Privacy Extension)

A lightweight Chrome extension built with Manifest V3 and JavaScript that automatically strips tracking parameters from URLs before navigation completes and displays real-time tracker stats in a popup dashboard.

## Core Features
- **Declarative URL Sanitization:** Uses Chrome's `declarativeNetRequest` API to strip common analytics and ad-tracking query parameters (`utm_*`, `fbclid`, `gclid`, `msclkid`, `mc_eid`, `igshid`, `ref`) at the network layer without slowing down page loads.
- **Per-Tab Badge & Persistent Counters:** Tracks stripped parameters per tab and cumulative blocked trackers via `chrome.storage.local` and updates the toolbar badge dynamically.
- **Interactive Popup Dashboard:** Displays per-tab and total blocked counts, pill badges of stripped parameter names on the active page, a pause/resume toggle, and a one-click stats reset.

## Project Structure
```text
browser-privacy-extension/
├── manifest.json      # Chrome Extension Manifest V3 configuration & permissions
├── background.js      # Service worker managing dynamic DNR rules & badge updates
├── popup.html         # Popup dashboard structure
├── popup.css          # Dark-mode popup styling
├── popup.js           # Popup state rendering, toggle switch & stats reset
└── README.md