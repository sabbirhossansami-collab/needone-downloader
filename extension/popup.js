'use strict';
// Show the real version from the manifest in the popup.
try {
  document.getElementById('ver').textContent = chrome.runtime.getManifest().version;
} catch (e) { /* keep the static fallback */ }
