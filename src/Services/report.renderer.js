// One student's career report as a PDF, identical to the one the student
// saves from careerAI's results page. Headless Chrome loads the real
// careerAI page (career_results.html); only its API client script
// (/scripts/careerapi_mock.js) is swapped for a stub that holds this
// student's data, so the page's own code draws the report. Then Chrome
// prints it the way "Save as PDF" does.
import { existsSync, statSync } from 'node:fs';
import { copyFile, mkdir, readdir } from 'node:fs/promises';
import { join, win32 } from 'node:path';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';
import { ApiError } from '../DTO/ApiError.js';

const DEFAULT_CAREERAI_URL = 'https://career-ai-six-plum.vercel.app';
const RENDER_TIMEOUT_MS = 20_000;
// How long closing a page (or a browser) may take before we give up on it.
const CLOSE_TIMEOUT_MS = 3_000;
const REPORT_TIMEZONE = 'Asia/Kolkata';
const STUB_PATH = '/scripts/careerapi_mock.js';
// Chrome's own A4 (210 x 297 mm) in CSS px: 594.96 x 841.92 pt.
const A4_WIDTH = '793.28px';
const A4_HEIGHT = '1122.56px';
// Chrome's print dialog's default margins, as an @page rule. 1 cm, except
// the right one: the dialog lays the report out 718 px wide (793.28 - 2 x
// 37.8 rounded up), and a 1 cm right margin here gives 717 px, which moves
// right-aligned text (bar values, badges) 0.75 pt left of a student's PDF.
const PRINT_DEFAULTS_CSS = '@page { margin: 1cm 37.5px 1cm 1cm; }';

// The JS served in place of careerapi_mock.js: just what the results page
// calls on load. There is no saveCareerQuiz, so cqSaveRun does nothing.
// me.get is the last call the page makes; __reportReady is set a tick after
// it resolves, so the page has put the greeting in by then.
export function apiStubSource({ student, run, careers }) {
  const json = v => JSON.stringify(v).replace(/</g, '\\u003c');
  return `(function () {
  var student = ${json(student)};
  var run = ${json(run)};
  var careers = ${json(careers)};
  window.CareerAPI = {
    auth: { hasSession: function () { return true; } },
    me: {
      access: function () { return Promise.resolve({ has_access: true }); },
      get: function () {
        return Promise.resolve({ student: student }).then(function (r) {
          setTimeout(function () { window.__reportReady = true; }, 0);
          return r;
        });
      },
      latestCareerQuiz: function () { return Promise.resolve({ result: run }); }
    },
    careers: { list: function () { return Promise.resolve({ careers: careers }); } },
    leaderboardName: function (n) { return n; }
  };
})();
`;
}

// Fonts for Chrome on Vercel. careerAI's Inter has no ₹ (U+20B9), which every
// career's salary uses, and @sparticuz/chromium brings only Open Sans (no ₹
// either). On Windows the ₹ falls back to Segoe UI; on Vercel it falls back to
// Noto Sans from here (assets/fonts: Noto Sans Regular and Bold, unhinted TTF,
// from github.com/notofonts/notofonts.github.io; SIL OFL 1.1, see OFL.txt).
const FONTS_SRC = fileURLToPath(new URL('../../assets/fonts/', import.meta.url));
// One of the folders in @sparticuz/chromium's fonts.conf. It has no font API
// of its own (v148: args, executablePath, setGraphicsMode, graphics).
const VERCEL_FONTS_DIR = '/tmp/fonts';

// Copies the TTFs in `src` into `dest`/careerapi, skipping ones already there.
// Resolves to the copied paths.
export async function installFonts(dest, src = FONTS_SRC) {
  const dir = join(dest, 'careerapi');
  await mkdir(dir, { recursive: true });
  const files = (await readdir(src)).filter(f => /\.ttf$/i.test(f));
  return Promise.all(files.map(async f => {
    const from = join(src, f), to = join(dir, f);
    if (!existsSync(to) || statSync(to).size !== statSync(from).size) await copyFile(from, to);
    return to;
  }));
}

// Launched once per warm instance and shared by every render. Cleared when
// the launch fails, the browser goes away, or a render times out (see
// resetBrowser), so the next render relaunches.
let browserPromise = null;

// Chrome runs on India time, so the print date is the IST date even when a
// page's own timezone override is refused (see renderReportPdf). LANG and
// LANGUAGE back up --lang on Linux.
const BROWSER_ENV = () => ({ ...process.env, TZ: REPORT_TIMEZONE, LANG: 'en_US.UTF-8', LANGUAGE: 'en_US' });

// Where a Chrome or Edge is on this machine, for local runs (Vercel uses its
// bundled one). CHROME_PATH, if set and present, wins; else the standard
// install paths for `platform`. null when none exists.
export function findLocalChrome(env = process.env, exists = existsSync, platform = process.platform) {
  const candidates = [];
  if (env.CHROME_PATH) candidates.push(env.CHROME_PATH);
  if (platform === 'win32') {
    const bases = [env.PROGRAMFILES, env['PROGRAMFILES(X86)'], env.LOCALAPPDATA].filter(Boolean);
    for (const rel of ['Google\\Chrome\\Application\\chrome.exe', 'Microsoft\\Edge\\Application\\msedge.exe']) {
      for (const b of bases) candidates.push(win32.join(b, rel));
    }
  } else if (platform === 'darwin') {
    candidates.push('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
      '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge');
  } else {
    candidates.push('/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium',
      '/usr/bin/chromium-browser', '/usr/bin/microsoft-edge');
  }
  return candidates.find(p => exists(p)) || null;
}

async function launch() {
  if (process.env.VERCEL) {
    const { default: chromium } = await import('@sparticuz/chromium');
    const executablePath = await chromium.executablePath();
    // Only after executablePath(): it skips unpacking its own fonts
    // (fonts.tar.br, with fonts.conf) when /tmp/fonts already exists.
    try {
      await installFonts(VERCEL_FONTS_DIR);
    } catch (err) {
      console.error('report font install failed:', err && err.message);
    }
    return puppeteer.launch({
      executablePath,
      args: [...chromium.args, '--lang=en-US'],
      headless: 'shell',
      env: BROWSER_ENV(),
    });
  }
  const executablePath = findLocalChrome();
  if (!executablePath) throw new Error('no Chrome or Edge found; install one or set CHROME_PATH');
  return puppeteer.launch({
    executablePath,
    args: ['--lang=en-US'],
    headless: true,
    env: BROWSER_ENV(),
  });
}

function getBrowser() {
  if (!browserPromise) {
    const p = launch().then(browser => {
      browser.on('disconnected', () => {
        // Still the shared browser, so nothing here closed it: Chrome died.
        if (browserPromise === p) {
          browserPromise = null;
          console.error('report browser disconnected unexpectedly');
        }
      });
      return browser;
    });
    p.catch(() => { if (browserPromise === p) browserPromise = null; });
    browserPromise = p;
  }
  return browserPromise;
}

// Closes the shared browser (tests; a serverless instance just ends).
export async function closeBrowser() {
  const p = browserPromise;
  browserPromise = null;
  if (p) await p.then(b => b.close(), () => { });
}

// Resolves true if p settles within ms, false if not.
function settlesWithin(p, ms) {
  let t;
  return Promise.race([
    Promise.resolve(p).then(() => true, () => true),
    new Promise(res => { t = setTimeout(() => res(false), ms); }),
  ]).finally(() => clearTimeout(t));
}

// Drops browser `p` after a render timed out or its page wouldn't close:
// a hung page can hang the whole browser (under @sparticuz/chromium's
// --single-process every page shares one renderer). The next render launches
// a fresh one. Renders still running on the old browser fail with
// report_failed (the admin page retries each PDF once). Not awaited.
function resetBrowser(p, why) {
  if (!p) return;
  if (browserPromise === p) browserPromise = null;
  console.error('report browser reset:', why);
  p.then(browser => {
    const proc = browser.process();
    const kill = setTimeout(() => { try { proc && proc.kill('SIGKILL'); } catch { } }, CLOSE_TIMEOUT_MS);
    browser.close().catch(() => { }).finally(() => clearTimeout(kill));
  }, () => { });
}

// What to do with a request from the report page: serve the API stub, let it
// through, or block it. Only careerAI's own origin (and data:/blob: URLs) is
// allowed: @sparticuz/chromium turns web security off.
export function requestAction(url, origin) {
  let u;
  try { u = new URL(url); } catch { return 'abort'; }
  if (u.protocol === 'data:' || u.protocol === 'blob:') return 'continue';
  if (u.origin !== origin) return 'abort';
  return u.pathname.endsWith(STUB_PATH) ? 'stub' : 'continue';
}

// Make the page's clock read `nowMs` (still ticking), for tests. new Date(x),
// Date.parse and Date.UTC work as normal.
function fakeClock(nowMs) {
  const RealDate = Date;
  const offset = nowMs - RealDate.now();
  function FakeDate(...args) {
    const d = args.length ? new RealDate(...args) : new RealDate(RealDate.now() + offset);
    return new.target ? d : d.toString();
  }
  FakeDate.prototype = RealDate.prototype;
  FakeDate.now = () => RealDate.now() + offset;
  FakeDate.parse = RealDate.parse;
  FakeDate.UTC = RealDate.UTC;
  window.Date = FakeDate;
}

// data: { student, run, careers } (admin.report.service reportData).
// Resolves to the PDF; any failure or a render over 20 s rejects with
// 503 report_failed.
export async function renderReportPdf(data, { now } = {}) {
  let page = null;
  let finished = false;
  let timedOut = false;
  let used = null;   // the browser promise this render runs on, once launched
  let timer;
  const base = (process.env.CAREERAI_URL || DEFAULT_CAREERAI_URL).replace(/\/+$/, '');

  const work = (async () => {
    const p = getBrowser();
    const browser = await p;
    // A timeout during a slow launch (cold start) leaves the browser alone:
    // the next render can use it.
    used = p;
    // A new page in the browser's default context, not a new browser
    // context: under @sparticuz/chromium's --single-process, opening a page
    // in a second context crashes Chrome ("Target.createTarget: Target
    // closed"; the package's README, "BrowserContext isn't working
    // properly"). Students still don't share state: the results page keeps
    // everything per student in sessionStorage, which belongs to the page,
    // and the stub makes no API calls, so no cookies are set. localStorage
    // (shared) holds only the theme, which a render never sets.
    const pg = await browser.newPage();
    if (finished) { await pg.close().catch(() => { }); throw new Error('timed out'); }
    page = pg;
    // Timezone and locale overrides are best effort: under
    // @sparticuz/chromium's --single-process every page shares one renderer,
    // and Chrome refuses a second override while another page holds one.
    // The browser's TZ (BROWSER_ENV) and --lang are the fallbacks.
    try {
      await page.emulateTimezone(REPORT_TIMEZONE);
    } catch (err) {
      console.error('report timezone override skipped:', err && err.message);
    }
    // The print date is toLocaleDateString(undefined, …). --lang sets the
    // locale on Windows; this pins it on Linux (Vercel) too.
    try {
      const cdp = await page.createCDPSession();
      await cdp.send('Emulation.setLocaleOverride', { locale: 'en-US' });
    } catch (err) {
      console.error('report locale override skipped:', err && err.message);
    }
    // Shows up in the function logs if careerAI's page code throws.
    page.on('pageerror', err => console.error('report page error:', err && err.message));
    if (now) await page.evaluateOnNewDocument(fakeClock, now.getTime());

    const stub = apiStubSource(data);
    const origin = new URL(base).origin;
    await page.setRequestInterception(true);
    page.on('request', req => {
      const action = requestAction(req.url(), origin);
      if (action === 'abort') console.error('report request blocked:', req.url().slice(0, 200));
      const done = action === 'stub'
        ? req.respond({ status: 200, contentType: 'application/javascript', body: stub })
        : action === 'continue' ? req.continue() : req.abort();
      Promise.resolve(done).catch(() => { });
    });

    await page.goto(base + '/pages/career_results.html', { waitUntil: 'networkidle0', timeout: RENDER_TIMEOUT_MS });
    await page.waitForFunction(
      () => window.__reportReady === true && document.body.style.visibility !== 'hidden',
      { timeout: RENDER_TIMEOUT_MS });
    await page.evaluate(() => document.fonts.ready.then(() => true));
    // The page's print-time changes: light theme, title.
    await page.evaluate(() => { dispatchEvent(new Event('beforeprint')); });
    // Chrome's print dialog applies its default margins the way an @page
    // rule does. page.pdf's margin option alone lands the content 0.75 pt
    // off (Chrome snaps it), so the page gets that rule too. It goes first
    // in <head>, so an @page rule of careerAI's own would win. page.pdf
    // still gets 1 cm margins below: they set the print media width that
    // careerAI's CSS lays out against, as in the dialog.
    await page.evaluate(css => {
      const style = document.createElement('style');
      style.textContent = css;
      document.head.prepend(style);
    }, PRINT_DEFAULTS_CSS);

    // Chrome's "Save as PDF" defaults: A4, 1 cm margins (the rule above),
    // backgrounds on, no header/footer. The size is the A4 Chrome's print
    // dialog uses (594.96 x 841.92 pt, as in a student's saved PDF);
    // puppeteer's format: 'A4' rounds to 8.27 in and comes out 595.92 pt
    // wide. careerAI has no @page size, so preferCSSPageSize changes
    // nothing today but follows the page if it ever sets one.
    const pdf = await page.pdf({
      width: A4_WIDTH,
      height: A4_HEIGHT,
      printBackground: true,
      preferCSSPageSize: true,
      displayHeaderFooter: false,
      margin: { top: '1cm', right: '1cm', bottom: '1cm', left: '1cm' },
      timeout: RENDER_TIMEOUT_MS,
    });
    return Buffer.isBuffer(pdf) ? pdf : Buffer.from(pdf);
  })();
  work.catch(() => { });

  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => { timedOut = true; reject(new Error('timed out')); }, RENDER_TIMEOUT_MS);
  });

  try {
    return await Promise.race([work, timeout]);
  } catch (err) {
    if (err && err.name === 'TimeoutError') timedOut = true;   // puppeteer's own 20 s limits
    console.error('report render failed:', err && err.message);
    throw new ApiError(503, 'report_failed', 'Couldn\'t make this report. Try again.');
  } finally {
    finished = true;
    clearTimeout(timer);
    // After a timeout the page (maybe the browser) is stuck: drop the
    // browser rather than wait on it. Otherwise close the page, for at
    // most 3 s.
    if (timedOut) resetBrowser(used, 'render timed out');
    else if (page && !(await settlesWithin(page.close(), CLOSE_TIMEOUT_MS))) {
      resetBrowser(used, 'page close timed out');
    }
  }
}
