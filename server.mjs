import http from 'node:http';
import fs from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import { dirname, resolve, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = dirname(fileURLToPath(import.meta.url));
const types = {'.html':'text/html; charset=utf-8','.css':'text/css','.mjs':'text/javascript','.js':'text/javascript','.wasm':'application/wasm'};
const server = http.createServer(async (req,res) => {
  try {
    const path = decodeURIComponent(new URL(req.url,'http://localhost').pathname);
    if (!['localhost','127.0.0.1'].includes(req.headers.host?.split(':')[0])) return res.writeHead(403).end();
    const allowed = ['/', '/style.css','/game.mjs','/world.mjs','/model.mjs','/construction.mjs','/book.mjs'];
    if (req.method !== 'GET' || (!allowed.includes(path) && !/^\/node_modules\/(three|@dimforge\/rapier3d-compat)\//.test(path))) return res.writeHead(404).end();
    const file = resolve(root,'.'+ (path==='/'?'/index.html':path));
    const actual = await fs.realpath(file);
    if (!actual.startsWith(root+sep) || !(await fs.stat(actual)).isFile() || !types[extname(actual)]) return res.writeHead(404).end();
    res.writeHead(200,{'Content-Type':types[extname(actual)],'X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'self'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'; img-src 'self' data: blob:; style-src 'self'; connect-src 'self' data: blob:; object-src 'none'; base-uri 'none'"});
    createReadStream(actual).on('error',()=>res.destroy()).pipe(res);
  } catch { res.writeHead(404).end(); }
});
const port = Number(process.env.REALITY_PORT || 47320);
server.on('error', error => { console.error(error.code==='EADDRINUSE'?'Port ocupat. Inchide fereastra Reality Builder deja deschisa.':error.message); process.exitCode=1; });
server.listen(port,'127.0.0.1',() => {
  const url = 'http://127.0.0.1:'+server.address().port;
  console.log(url+' — Ctrl+C pentru oprire.');
});