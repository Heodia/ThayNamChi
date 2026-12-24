const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('thayNamChi', {
  getGeminiApiKey: () => ipcRenderer.invoke('gemini-key:get'),
  saveGeminiApiKey: (apiKey) => ipcRenderer.invoke('gemini-key:save', apiKey),
  deleteGeminiApiKey: () => ipcRenderer.invoke('gemini-key:delete'),
  isSecureStorageAvailable: () => ipcRenderer.invoke('gemini-key:secure-storage-available'),
});
