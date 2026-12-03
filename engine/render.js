// usage: node render.js <out.mp4|frames:t1,t2,...> [duration] [fps]
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const http = require('http'), fs = require('fs'), path = require('path');

const root = __dirname;
const srv = http.createServer((req, res) => {
  const p = path.join(root, decodeURIComponent(req.url.split('?')[0]));
  if (!fs.existsSync(p)) { res.writeHead(404); return res.end(); }
  const ext = path.extname(p);
  res.writeHead(200, { 'Content-Type': ext === '.js' ? 'text/javascript' : 'text/html' });
  fs.createReadStream(p).pipe(res);
}).listen(+(process.env.PORT||8765));

(async () => {
  const target = process.argv[2];
  const dur = parseFloat(process.argv[3] || '19.6'), fps = parseInt(process.argv[4] || '30');
  const page_ = process.env.PAGE || 'scene.html';
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  page.on('console', m => console.log('[page]', m.text()));
  page.on('pageerror', e => console.log('[err]', e.message));
  await page.goto(`http://localhost:${process.env.PORT||8765}/${page_}`);
  await page.waitForFunction('window.READY === true && typeof window.renderFrame === "function"', null, { timeout: 60000 });
  if (target.startsWith('frames:')) {
    for (const t of target.slice(7).split(',')) {
      await page.evaluate(t => window.renderFrame(t), parseFloat(t));
      await page.screenshot({ path: path.join(root, `out/f_${t}.png`) });
    }
  } else {
    const ff = spawn('ffmpeg', ['-y', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', target], { stdio: ['pipe', 'ignore', 'inherit'] });
    const n = Math.round(dur * fps);
    for (let i = 0; i < n; i++) {
      await page.evaluate(t => window.renderFrame(t), i / fps);
      const buf = await page.screenshot({ type: 'jpeg', quality: 95 });
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      if (i % 60 === 0) console.log(`frame ${i}/${n}`);
    }
    ff.stdin.end();
    await new Promise(r => ff.on('close', r));
  }
  await browser.close(); srv.close();
})();
