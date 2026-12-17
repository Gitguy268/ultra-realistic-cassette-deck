// "Clean my rip" in a real browser: the bundled LvW-DeCrackle kernel compiles and cleans a file that is played.
// Usage: npm run build && npm run preview, then: node scripts/check-clean-rip.js
import { BASE_URL, check, finish, makeWav, openPage } from './lib.js';

const { browser, page, errors } = await openPage();
await page.addInitScript(() => sessionStorage.setItem('ultra-cassette.intro-seen', '1'));
await page.goto(`${BASE_URL}?debug`);
await page.waitForFunction(() => window.__deck);
await page.evaluate(() => {
  const box = document.getElementById('clean-rip');
  box.checked = true;
  box.dispatchEvent(new Event('change', { bubbles: true }));
});
await page.setInputFiles('#file', {
  name: 'Clicky Tone.wav',
  mimeType: '',
  buffer: makeWav(10, 440),
});
await page.waitForFunction(() => document.querySelectorAll('#tracks li').length === 1);
await page.locator('#tracks .track').first().click();
const played = await page
  .waitForFunction(
    () => window.__deck.state().heard === 0 && window.__deck.state().currentTime > 0.3,
    null,
    {
      timeout: 60000,
    },
  )
  .then(
    () => true,
    () => false,
  );
check('a 10 s file is cleaned and plays', played);
check(
  'the setting is saved',
  await page.evaluate(() => JSON.stringify(localStorage).includes('cleanRip')),
);
await browser.close();
finish(errors);
