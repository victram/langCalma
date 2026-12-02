// Genera build/icon.png (512×512) dibujando el logotipo con Electron.
// Uso: npx electron scripts/make-icon.cjs
const { app, BrowserWindow } = require('electron');
const fs = require('node:fs');
const path = require('node:path');

const html = `<html><body style="margin:0;background:transparent">
<div style="width:512px;height:512px;border-radius:112px;background:linear-gradient(145deg,#6366f1,#4338ca);
display:flex;align-items:center;justify-content:center;font:800 230px 'Segoe UI',sans-serif;color:#fff;letter-spacing:-8px">En</div>
</body></html>`;

app.whenReady().then(async () => {
  const win = new BrowserWindow({ width: 512, height: 512, show: false, transparent: true, frame: false, useContentSize: true });
  await win.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(html));
  const img = await win.webContents.capturePage({ x: 0, y: 0, width: 512, height: 512 });
  const out = path.join(__dirname, '..', 'build', 'icon.png');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, img.resize({ width: 512, height: 512 }).toPNG());
  console.log('Icono guardado en', out);
  app.quit();
});
