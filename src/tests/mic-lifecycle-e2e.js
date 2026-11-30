const assert = require("node:assert/strict");
const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch({
    channel: process.env.SIH_BROWSER_CHANNEL,
    args: ["--autoplay-policy=no-user-gesture-required"]
  });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  try {
    await page.addInitScript(() => {
      const probe = window.micProbe = { tracks: [], played: 0, requests: 0 };
      const start = AudioBufferSourceNode.prototype.start;
      AudioBufferSourceNode.prototype.start = function (...args) {
        probe.played++;
        return start.apply(this, args);
      };
      let audio, gain;
      navigator.mediaDevices.getUserMedia = async () => {
        probe.requests++;
        if (probe.deny) throw new DOMException("Test microphone is busy", "NotReadableError");
        if (probe.hold) await new Promise(resolve => { probe.release = resolve; });
        if (!audio) {
          audio = new AudioContext();
          const signal = audio.createOscillator();
          gain = audio.createGain();
          signal.frequency.value = 440 * 2 ** ((60 - 69) / 12);
          gain.gain.value = 0;
          signal.connect(gain); signal.start();
          await audio.resume();
        }
        const output = audio.createMediaStreamDestination();
        gain.connect(output);
        gain.gain.value = 0;
        probe.sing = () => { gain.gain.value = 0.12; };
        probe.tracks.push(output.stream.getAudioTracks()[0]);
        return output.stream;
      };
    });
    const url = process.env.SIH_URL || "http://127.0.0.1:8765/?nostats";
    await page.goto(url);
    await page.locator("#btnPlay").click();
    await page.waitForFunction(() => window.__sih.state() === "listen");
    await page.evaluate(() => micProbe.sing());
    await page.locator("#pafter").waitFor();
    assert.equal(await page.locator("#vt").textContent(), "Gold");
    assert.equal(await page.evaluate(() => micProbe.tracks.every(t => t.readyState === "ended")), true);
    const before = await page.evaluate(() => micProbe.played);
    await page.locator("#btnHear").click();
    assert.ok(await page.evaluate(() => micProbe.played) > before);
    assert.equal(await page.evaluate(() => micProbe.requests), 1);

    // Leaving while the next request is pending must discard the late stream.
    await page.evaluate(() => { micProbe.hold = true; });
    await page.locator("#btnNext").click();
    await page.waitForFunction(() => typeof micProbe.release === "function");
    await page.locator("#s-play a.x").click();
    await page.locator("#s-land").waitFor();
    await page.evaluate(() => { micProbe.hold = false; micProbe.release(); });
    await page.waitForFunction(() => micProbe.tracks.length === 2 && micProbe.tracks.every(t => t.readyState === "ended"));
    assert.equal(await page.locator("#s-land").isVisible(), true);
    assert.equal(await page.locator("#help").isVisible(), false);

    // An unavailable input offers a way back. A later successful request uses the old playback context.
    await page.evaluate(() => { micProbe.deny = true; });
    await page.locator("#btnPlay").click();
    await page.locator("#help").waitFor();
    await page.locator("#btnHelpBack").click();
    await page.evaluate(() => { micProbe.deny = false; });
    await page.locator("#btnPlay").click();
    await page.waitForFunction(() => window.__sih.state() === "listen");
    assert.equal(await page.evaluate(() => micProbe.tracks.at(-1).readyState), "live");
    await page.locator("#s-play a.x").click();
    assert.equal(await page.evaluate(() => micProbe.tracks.every(t => t.readyState === "ended")), true);

    await page.locator("#btnPlay").click();
    await page.waitForFunction(() => window.__sih.state() === "listen");
    await page.evaluate(() => window.dispatchEvent(new Event("pagehide")));
    await page.locator("#s-land").waitFor();
    assert.equal(await page.evaluate(() => micProbe.tracks.every(t => t.readyState === "ended")), true);

    const chorus = new URL(url);
    chorus.searchParams.set("song", "lights-up");
    await page.goto(chorus.href);
    await page.locator("#btnPlay").click();
    await page.waitForFunction(() => window.__sih.state() === "chorusListen");
    await page.evaluate(() => micProbe.sing());
    await page.locator("#s-sum").waitFor({ timeout: 45000 });
    assert.equal(await page.evaluate(() => micProbe.tracks.every(t => t.readyState === "ended")), true);
    assert.deepEqual(errors, []);
    console.log("OK microphone closes at a result, on exit, on page hide and after a chorus. Replay, late permission and retry all work.");
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
