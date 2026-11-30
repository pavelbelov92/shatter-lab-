const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const path = require("node:path");
const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch({channel:process.env.SIH_BROWSER_CHANNEL});
  const base = process.env.SIH_APP_URL || "http://localhost:8765/";
  const shots = process.env.SIH_SCREENSHOTS;
  if (shots) await fs.mkdir(shots, {recursive:true});
  try {
    for (const [width, height] of [[390,844],[320,568]]) {
      const page = await browser.newPage({viewport:{width,height}, reducedMotion:"reduce"});
      const errors = [];
      page.on("pageerror", e => errors.push(e.message));
      if (process.env.SIH_BUNDLE) {
        const bundle = path.resolve(process.env.SIH_BUNDLE);
        await page.route("**/*", route => {
          const u = new URL(route.request().url());
          if (u.origin !== new URL(base).origin) return route.abort();
          return route.fulfill({path:path.join(bundle, u.pathname === "/" ? "index.html" : u.pathname)});
        });
      }
      const capture = async name => {
        if (shots && width === 390) await page.screenshot({path:path.join(shots, name + ".png")});
      };
      for (const venue of ["Garage", "Bar", "Club", "Theater", "Arena"]) {
        await page.goto(base + "?nostats&tour=all&venue=" + venue.toLowerCase());
        await page.evaluate(() => window.__sih.sum());
        await page.locator("#earnedPoster").waitFor();
        await page.waitForFunction(() => document.getElementById("earnedArt").getContext("2d").getImageData(1,1,1,1).data[3] === 255);
        assert.equal(await page.locator("#s-sum").getAttribute("data-poster-venue"),venue);
        const first = await page.evaluate(() => JSON.parse(localStorage.getItem("sih-wall")).length);
        await page.evaluate(() => window.__sih.sum());
        assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem("sih-wall")).length),first);
        const primary = await page.locator("#btnMore").boundingBox();
        assert(primary && primary.y >= 0 && primary.y + primary.height <= height, venue + " hides Next");
        await capture(venue + "-result");
        await page.locator("#earnedPoster").click();
        await page.waitForFunction(() => document.getElementById("posterLarge").getContext("2d").getImageData(1,1,1,1).data[3] === 255);
        await capture(venue + "-poster");
        assert.match(await page.locator("#posterCaption").innerText(),new RegExp(venue));
        await page.locator("#posterBack").click();
      }
      await page.evaluate(() => {
        const collection = JSON.parse(localStorage.getItem("sih-wall"));
        for (let i=0;i<64;i++) collection.unshift({t:"Earlier gig "+i,v:i%2?"Daily #2":"Garage",d:"Nov 28",c:"#e95432"});
        localStorage.setItem("sih-wall", JSON.stringify(collection));
      });
      await page.reload();
      await capture("returning-home");
      await page.locator("#posterCollection").click();
      await page.locator("#posterGrid .more-posters").click();
      await page.locator("#posterGrid .more-posters").click();
      assert.equal(await page.locator("#posterGrid button[data-index]").count(),69);
      await page.waitForFunction(() => document.querySelector("#posterGrid canvas").getContext("2d").getImageData(1,1,1,1).data[3] > 0);
      await capture("collection");
      const oldest = page.locator("#posterGrid button").last();
      await oldest.click();
      assert.match(await page.locator("#posterHeading").innerText(),/Earlier gig/);
      await page.locator("#posterBack").click();
      assert(await oldest.evaluate(b=>document.activeElement===b));
      await page.locator("#posterBack").click();
      await page.locator("#posterLatest").click();
      await page.evaluate(() => Object.defineProperty(navigator,"canShare",{value:()=>false, configurable:true}));
      const download = page.waitForEvent("download");
      await page.locator("#posterSave").click();
      assert.equal((await download).suggestedFilename(),"sing-it-home-poster.png");
      const size = await page.evaluate(async () => {
        const im = await createImageBitmap(window.__poster);
        return [im.width,im.height];
      });
      assert.deepEqual(size,[1080,1920]);
      assert.deepEqual(errors,[]);
      console.log(width + ": five venues, rewards, legacy collection, navigation and export passed");
      await page.close();
    }
  } finally { await browser.close(); }
})().catch(err => {console.error(err); process.exitCode = 1;});
