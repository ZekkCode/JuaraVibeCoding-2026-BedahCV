import fs from 'fs';
import https from 'https';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const destDir = path.join(__dirname, '../public/screenshots');

if (!fs.existsSync(destDir)) {
  fs.mkdirSync(destDir, { recursive: true });
}

const pages = [
  { name: 'landing', url: 'https://cv-roast-and-rescue-579995989574.asia-southeast2.run.app' },
  { name: 'roast', url: 'https://cv-roast-and-rescue-579995989574.asia-southeast2.run.app/roast' },
  { name: 'dashboard', url: 'https://cv-roast-and-rescue-579995989574.asia-southeast2.run.app/dashboard' },
  { name: 'auth', url: 'https://cv-roast-and-rescue-579995989574.asia-southeast2.run.app/auth' }
];

async function downloadScreenshot(page) {
  const apiUrl = `https://api.microlink.io/?url=${encodeURIComponent(page.url)}&screenshot=true&meta=false`;
  
  return new Promise((resolve, reject) => {
    https.get(apiUrl, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          if (json.data && json.data.screenshot) {
            const file = fs.createWriteStream(path.join(destDir, `${page.name}.png`));
            https.get(json.data.screenshot.url, response => {
              response.pipe(file);
              file.on('finish', () => {
                file.close();
                console.log(`Saved ${page.name}.png`);
                resolve();
              });
            }).on('error', reject);
          } else {
            console.log(`No screenshot in response for ${page.name}`);
            resolve();
          }
        } catch (e) {
          console.log(`Error parsing JSON for ${page.name}`);
          resolve();
        }
      });
    }).on('error', reject);
  });
}

async function run() {
  for (const page of pages) {
    await downloadScreenshot(page);
  }
  console.log('All screenshots downloaded.');
}

run();
