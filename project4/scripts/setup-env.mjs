import { copyFileSync, constants } from 'node:fs';
try {
  copyFileSync(new URL('../.env.example', import.meta.url), new URL('../.env', import.meta.url), constants.COPYFILE_EXCL);
  console.log('Created .env. Fill in your Firebase and SES configuration.');
} catch (error) {
  if (error.code !== 'EEXIST') throw error;
  console.log('.env already exists; preserved.');
}
