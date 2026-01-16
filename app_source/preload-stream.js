const { contextBridge, ipcRenderer } = require('electron');

// Isolate this script
contextBridge.exposeInMainWorld('electronAPI', {
    // Minimal API needed? Maybe none for streaming sites to avoid detection
});

// Scrub Electron identity
window.addEventListener('DOMContentLoaded', () => {
    // Attempt to mask navigator properties
    const newProto = navigator.__proto__;
    delete newProto.webdriver;
    navigator.__proto__ = newProto;
});

// Overwrite user agent data if possible (though refined in webview tag)
Object.defineProperty(navigator, 'webdriver', {
    get: () => false,
});

// Remove window.electron if it leaks
delete window.electron;
delete window.contextBridge;
