const assert = require("node:assert/strict");
const path = require("node:path");
const { chromium } = require("playwright");

const url = process.env.SIH_URL || "http://127.0.0.1:8765/?nostats";

async function open(browser, returning, width = 390) {
  const page = await browser.newPage({ viewport: { width, height: 844 } });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.route("**/*", route => {
    if (new URL(route.request().url()).origin === new URL(url).origin) return route.continue();
    return route.abort();
  });
  await page.addInitScript(isReturning => {
    if (isReturning) localStorage.setItem("sih-landed", "1");
    navigator.mediaDevices.getUserMedia = async () => {
      const audio = new AudioContext();
      const signal = audio.createOscillator();
      const gain = audio.createGain();
      const output = audio.createMediaStreamDestination();
      gain.gain.value = 0;
      signal.connect(gain).connect(output);
      signal.start();
      await audio.resume();
      window.singTestNote = midi => {
        if (midi !== null) signal.frequency.value = 440 * 2 ** ((midi - 69) / 12);
        gain.gain.value = midi === null ? 0 : 0.12;
      };
      return output.stream;
    };
  }, returning);
  return { page, errors };
}

async function sing(page, midi, nextMidi) {
  await page.waitForFunction(() => window.__sih.state() === "listen");
  await page.evaluate(midi => window.singTestNote(midi), midi);
  if (nextMidi !== undefined) {
    await page.waitForTimeout(450);
    await page.evaluate(midi => window.singTestNote(midi), nextMidi);
  }
  await page.waitForFunction(() => window.__sih.state() === "done");
  await page.evaluate(() => window.singTestNote(null));
  await page.locator("#pafter").waitFor();
}

async function screenshot(page, name) {
  if (process.env.SIH_SCREENSHOTS) {
    await page.screenshot({ path: path.join(process.env.SIH_SCREENSHOTS, name + ".png") });
  }
}

async function firstRound(browser) {
  const { page, errors } = await open(browser, false);
  try {
    await page.goto(url);
    assert.equal(await page.locator("#btnWarm").isVisible(), false);
    await page.locator("#btnPlay").click();
    await page.getByText("Listen first. Then finish the line.", { exact: true }).waitFor();
    assert.equal(await page.locator("#pstatus").textContent(), "Don't sing yet");
    await sing(page, 64);
    await sing(page, 64);
    await page.waitForFunction(() => JSON.parse(localStorage.getItem("sih-ev"))["round-target-hint"] === 1);
    await page.locator("#btnAgain").click();
    await sing(page, 60);
    assert.equal((await page.evaluate(() => window.__sih.res()))[0], "g");

    assert.equal(await page.locator("#btnNext").evaluate(button => button.classList.contains("auto")), false);
    await page.locator("#btnHear").click();
    assert.equal(await page.evaluate(() => window.__sih.state()), "done");

    for (const notes of [[57], [64], [57, 55], [65]]) {
      await page.locator("#btnNext").click();
      await sing(page, ...notes);
    }
    await page.locator("#btnNext").click();
    await page.locator("#s-sum").waitFor();
    assert.equal(await page.locator("#sumH").textContent(), "5 of 5 home");
    assert.equal(await page.locator("#sumRetry").textContent(), "1 line landed on a retry.");
    assert.equal(await page.locator("#biglights i").first().getAttribute("title"), "Gold on a retry");
    assert.deepEqual(errors, []);
    assert.equal(await page.locator("#sumDetails").evaluate(details => details.open), false);
    assert.equal(await page.locator("#sumRetry").isVisible(), false);
    await screenshot(page, "set-summary");
    await page.locator("#sumDetails summary").click();
    assert.equal(await page.locator("#sumRetry").isVisible(), true);
    await page.locator("#sumDetails summary").click();
    await page.locator("#s-sum a.x").click();
    await page.reload();
    assert.match(await page.locator("#playTxt").textContent(), /Continue.*Garage 2/i);
    await screenshot(page, "resume-tour");
    await page.locator("#btnPlay").click();
    await page.locator("#s-play").waitFor();
    assert.equal(await page.evaluate(() => window.__sih.setNo()), 1);
    assert.deepEqual(errors, []);
    console.log("OK first Gold waits for the player, retry counts, closing a completed set resumes Garage 2");
  } finally {
    await page.close();
  }
}

async function yesterday(browser) {
  const { page, errors } = await open(browser, true, 360);
  try {
    await page.clock.setFixedTime(new Date(2026, 10, 29, 12));
    await page.goto(url);
    await page.locator("#btnWarm").click();
    await page.locator("#s-hum").waitFor();
    await page.locator("#btnWarmSkip").click();
    await page.locator("#s-land").waitFor();
    assert.equal(await page.locator("#btnPractice").isVisible(), false);

    await page.locator("#btnPlay").click();
    await page.locator("#s-play").waitFor();
    assert.equal(await page.locator("#s-hum").isVisible(), false);
    await sing(page, 61);
    assert.equal(await page.locator("#vt").textContent(), "So close");
    await page.locator("#btnMoveOn").click();
    await sing(page, 58);
    assert.equal(await page.locator("#vt").textContent(), "So close");
    await page.locator("#btnNext").click();
    await sing(page, 57);
    await page.locator("#s-play a.x").click();
    assert.equal(await page.locator("#btnPractice").isVisible(), false);

    await page.clock.setFixedTime(new Date(2026, 10, 30, 12));
    await page.reload();
    await page.locator("#btnPractice").waitFor();
    await screenshot(page, "returning-home");
    await page.locator("#btnPractice").click();
    await sing(page, 60);
    assert.equal(await page.locator("#ptitle").textContent(), "Neon Mile");
    assert.equal(await page.locator("#vp").textContent(), "You got yesterday's line.");
    await page.locator("#btnNext").click();
    await page.locator("#s-land").waitFor();
    assert.equal(await page.locator("#btnPractice").isVisible(), false);
    assert.equal(await page.evaluate(() => localStorage.getItem("sih-daily")), null);

    await page.locator("#btnDaily").click();
    await sing(page, 59);
    await page.locator("#btnNext").click();
    await page.locator("#s-daily").waitFor();
    assert.equal(await page.locator("#dH").textContent(), "Gold.");
    assert.equal((await page.locator("#dWord").textContent()).toUpperCase(), "LOUD");
    for (const width of [320, 390]) {
      await page.setViewportSize({ width, height: 844 });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForFunction(() => {
        const word = document.getElementById("dWord"), range = document.createRange();
        range.selectNodeContents(word.firstElementChild || word);
        const lines = range.getClientRects(), box = word.getBoundingClientRect();
        return lines.length === 1 && lines[0].left >= box.left - 1 && lines[0].right <= box.right + 1;
      }, null, { timeout: 5000 });
    }
    assert.deepEqual(await page.evaluate(() => window.__sih.daily().tries), ["g"]);
    await page.locator("#btnDTour").click();
    await page.waitForFunction(() => window.__sih.mode() === "tour" && window.__sih.state() === "play");
    assert.deepEqual(await page.evaluate(() => window.__sih.set()), ["h1", "h2", "h5", "h4", "h3"]);

    assert.deepEqual(errors, []);
    console.log("OK optional warm-up, next-day practice, Daily Drop state stays separate");
  } finally {
    await page.close();
  }
}

async function skipSet(browser) {
  const { page, errors } = await open(browser, false, 375);
  try {
    await page.goto(url);
    await page.locator("#btnPlay").click();
    const skip = page.getByRole("button", { name: "Skip this line", exact: true });
    for (let i = 0; i < 5; i++) {
      await skip.waitFor();
      assert.equal(await page.locator("#roundno").textContent(), (i + 1) + "/5");
      assert.ok((await skip.boundingBox()).height >= 44);
      await skip.click();
    }
    await page.locator("#s-sum").waitFor();
    assert.equal(await page.locator("#sumH").textContent(), "0 of 5 home");
    assert.equal(await page.locator("#sumSkipped").textContent(), "5 lines skipped.");
    assert.equal(await page.locator("#biglights i[title=Skipped]").count(), 5);
    assert.deepEqual(await page.evaluate(() => window.__sih.res()), ["x", "x", "x", "x", "x"]);
    assert.equal(await page.evaluate(() => localStorage.getItem("sih-landed")), null);
    assert.deepEqual(errors, []);
    console.log("OK skipped lines advance without recording a sung attempt");
  } finally {
    await page.close();
  }
}

(async () => {
  const browser = await chromium.launch({
    channel: process.env.SIH_BROWSER_CHANNEL,
    args: ["--autoplay-policy=no-user-gesture-required"]
  });
  try {
    await skipSet(browser);
    await firstRound(browser);
    await yesterday(browser);
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
