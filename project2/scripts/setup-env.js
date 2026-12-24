const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
try {
  fs.copyFileSync(path.join(root, '.env.example'), path.join(root, '.env'), fs.constants.COPYFILE_EXCL);
  console.log('Created .env. Set DB_PASSWORD before starting.');
} catch (error) {
  if (error.code !== 'EEXIST') throw error;
  console.log('.env already exists; preserved.');
}
