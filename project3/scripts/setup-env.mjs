import { copyFileSync, constants } from 'node:fs';
try {
  copyFileSync(new URL('../.env.example', import.meta.url), new URL('../.env', import.meta.url), constants.COPYFILE_EXCL);
  console.log('Created .env. Add your GEMINI_API_KEY.');
} catch (err) {
  if (err.code !== 'EEXIST') throw err;
  console.log('.env already exists; preserved.');
}
