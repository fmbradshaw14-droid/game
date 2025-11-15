// Preload script for Electron
// This runs in a secure context before the page loads

const { contextBridge } = require('electron');

// Expose protected methods that allow the renderer process to use
// the Electron APIs without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  platform: process.platform,
  version: process.versions.electron
});



