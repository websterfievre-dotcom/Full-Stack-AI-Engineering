import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import handler from '../api/chat.js';

const root = fileURLToPath(new URL('../dist/', import.meta.url)).replace(/\/$/, '');
const mime = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.png':'image/png' };
const routes = new Set(['/', '/home', '/chat', '/about']);
const port = Number(process.env.PORT || 3000);
const server = createServer(async (req,res) => {
  try {
    const pathname = new URL(req.url,'http://localhost').pathname;
    if (pathname === '/api/chat') {
      let chunks=[], bytes=0;
      for await (const chunk of req) {
        bytes += chunk.length;
        if (bytes > 100000) {
          res.writeHead(413, {'Content-Type':'application/json'});
          return res.end(JSON.stringify({error:'Request too large'}));
        }
        chunks.push(chunk);
      }
      const adapter = {
        setHeader: (name,value) => res.setHeader(name,value),
        status(code) { res.statusCode=code; return this; },
        json(value) { res.setHeader('Content-Type','application/json'); res.end(JSON.stringify(value)); },
      };
      return await handler({method:req.method,body:Buffer.concat(chunks).toString('utf8')},adapter);
    }
    const route = pathname.replace(/\/$/,'') || '/';
    const relative = routes.has(route) ? 'index.html' : decodeURIComponent(pathname).replace(/^\/+/, '');
    const file=resolve(root,relative);
    if (!file.startsWith(root+sep)) { res.writeHead(404); return res.end(); }
    const data=await readFile(file);
    res.writeHead(200,{'Content-Type':mime[extname(file)] || 'application/octet-stream'});
    res.end(data);
  } catch {
    if (!res.headersSent) res.writeHead(404);
    res.end('Not found');
  }
});
server.listen(port,'127.0.0.1',()=>console.log(`Local chat: http://localhost:${port}`));
