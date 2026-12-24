import { cpSync, mkdirSync, rmSync } from 'node:fs';
// Only browser assets are served. No .env, tests, or server files in dist.
const dist = new URL('../dist/', import.meta.url);
rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });
for (const name of ['index.html', 'styles.css', 'src']) {
  cpSync(new URL('../' + name, import.meta.url), new URL(name, dist), { recursive: true });
}
