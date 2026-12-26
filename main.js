const { app, BrowserWindow } = require('electron');
const path = require('path');
const fs = require('fs');

function loadFaces() {
  const candidates = [
    path.join(__dirname, 'faces'),
    path.join(__dirname, '..', 'faces'),
    path.join(path.dirname(process.execPath), 'faces'),
  ];
  let dir = null, files = [];
  for (const c of candidates) {
    try {
      if (fs.existsSync(c) && fs.statSync(c).isDirectory()) {
        const f = fs.readdirSync(c).filter(x => /\.(png|jpe?g|webp|gif)$/i.test(x));
        if (f.length) { dir = c; files = f; break; }
      }
    } catch (e) {}
  }
  if (!dir) {
    dir = path.join(path.dirname(process.execPath), 'faces');
    try { fs.mkdirSync(dir, { recursive: true }); } catch (e) {}
  }
  const map = {};
  const out = [];
  const internal = dir === path.join(__dirname, 'faces');
  files.forEach(f => {
    const full = path.join(dir, f);
    let url = null;
    if (internal) {
      url = 'faces/' + encodeURIComponent(f);
    } else {
      try {
        const buf = fs.readFileSync(full);
        const low = f.toLowerCase();
        const mime = low.endsWith('.png') ? 'image/png' : low.endsWith('.webp') ? 'image/webp' : low.endsWith('.gif') ? 'image/gif' : 'image/jpeg';
        url = 'data:' + mime + ';base64,' + buf.toString('base64');
      } catch (e) { url = null; }
    }
    if (url) { map[f] = url; out.push(f); }
  });
  return { files: out, map };
}

function criarJanela() {
  const janela = new BrowserWindow({
    width: 1366,
    height: 768,
    minWidth: 1024,
    minHeight: 650,
    title: 'SuperFoot',
    icon: path.join(__dirname, 'SuperFoot-Icon.ico'),
    autoHideMenuBar: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  const faces = loadFaces();
  janela.loadFile('index.html');
  janela.webContents.on('did-finish-load', () => {
    try {
      janela.webContents.executeJavaScript('window.SF_FACE_FILES=' + JSON.stringify(faces.files) + ';window.SF_FACE_MAP=' + JSON.stringify(faces.map) + ';');
    } catch (e) {}
  });
}

app.whenReady().then(() => {
  criarJanela();
});

app.on('window-all-closed', () => {
  app.quit();
});
