const puppeteer = require('puppeteer-core');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const SHOTS = [
  { name: 'home-1440', url: 'http://localhost:3100/', width: 1440, height: 2400, fullPage: false },
  { name: 'home-375', url: 'http://localhost:3100/', width: 375, height: 2400, fullPage: false },
  { name: 'steelhouse4244-1440', url: 'http://localhost:3100/buy/42-44-steelhouse-lane-birmingham', width: 1440, height: 1600, fullPage: false },
];

(async () => {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox'] });
  for (const s of SHOTS) {
    const p = await browser.newPage();
    await p.setViewport({ width: s.width, height: 900 });
    await p.goto(s.url, { waitUntil: 'networkidle0', timeout: 60000 });
    await p.evaluate(() => window.scrollTo(0, 400));
    await new Promise(r => setTimeout(r, 1500));
    await p.evaluate(() => window.scrollTo(0, 0));
    await new Promise(r => setTimeout(r, 1500));
    await p.screenshot({ path: `/tmp/vm-shots2/${s.name}.png`, fullPage: true });
    console.log('saved', s.name);
    await p.close();
  }
  await browser.close();
})();
