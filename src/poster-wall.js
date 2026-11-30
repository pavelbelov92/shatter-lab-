// Poster acquisition, the home shelf and its full collection share one real artwork.
window.PosterWall = (() => {
  const byId = id => document.getElementById(id);
  const dialog = byId("posterDialog");
  const grid = byId("posterGrid");
  const detail = byId("posterDetail");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const draws = new WeakMap();
  let items = [], selected, fromGrid = false, focusIndex = 0, scrollY = 0;

  async function paint(canvas, poster, animate = false) {
    const token = {};
    draws.set(canvas, token);
    try { await VenuePosters.ready(poster); }
    catch { /* The renderer can still show the song and venue if a layer is unavailable. */ }
    if (draws.get(canvas) !== token || !canvas.isConnected) return;
    const g = canvas.getContext("2d");
    let start;
    function frame(time) {
      if (draws.get(canvas) !== token || !canvas.isConnected || !canvas.getClientRects().length) return;
      if (start === undefined) start = time;
      const progress = animate && !motion.matches ? Math.min(1, (time - start) / 1050) : 1;
      VenuePosters.draw(g, poster, { progress });
      if (progress < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  const thumbObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const cv = entry.target;
      thumbObserver.unobserve(cv);
      const poster = items[Number(cv.dataset.index)];
      if (poster) paint(cv, poster);
    }
  }, {root: grid, rootMargin:"180px"});

  function caption(poster) {
    return [poster.v, poster.d, poster.r ? "Rare" : poster.g ? "Gold" : "", poster.h].filter(Boolean).join(" · ");
  }

  function showDetail(poster, index = -1) {
    selected = poster;
    fromGrid = index >= 0;
    if (fromGrid) { focusIndex = index; scrollY = grid.scrollTop; }
    grid.hidden = true;
    detail.hidden = false;
    byId("posterHeading").textContent = poster.t;
    byId("posterBack").textContent = fromGrid ? "Back to collection" : "Close";
    byId("posterCaption").textContent = caption(poster);
    if (!dialog.open) { window.PosterWall.onOpen(); dialog.showModal(); }
    byId("posterBack").focus({preventScroll:true});
    paint(byId("posterLarge"), poster, true);
  }

  function appendPage(start = 0) {
    const fragment = document.createDocumentFragment();
    const end = Math.min(start + 24, items.length);
    for (let index = start; index < end; index++) {
      const p = items[index];
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.index = String(index);
      button.setAttribute("aria-label", [p.t, caption(p)].join(", "));
      const cv = document.createElement("canvas");
      cv.width = 135; cv.height = 240; cv.dataset.index = String(index);
      cv.setAttribute("aria-hidden", "true");
      const title = document.createElement("strong");
      title.textContent = p.t;
      const venue = document.createElement("small");
      venue.textContent = p.v;
      button.append(cv, title, venue);
      fragment.append(button);
      thumbObserver.observe(cv);
    }
    const previous = grid.querySelector(".more-posters");
    previous?.remove();
    grid.append(fragment);
    if (end < items.length) {
      const more = document.createElement("button");
      more.className = "more-posters";
      more.type = "button";
      more.textContent = "Show more posters";
      more.onclick = () => { appendPage(end); grid.children[end].focus(); };
      grid.append(more);
    }
  }

  function showCollection(restore = false) {
    selected = null; fromGrid = false;
    byId("posterHeading").textContent = "Your posters";
    byId("posterBack").textContent = "Close";
    detail.hidden = true;
    grid.hidden = false;
    if (!dialog.open) { window.PosterWall.onOpen(); dialog.showModal(); }
    if (restore) {
      grid.scrollTop = scrollY;
      grid.children[focusIndex]?.focus({preventScroll:true});
    } else {
      thumbObserver.disconnect(); grid.replaceChildren(); appendPage(); grid.scrollTop = 0;
      byId("posterBack").focus({preventScroll:true});
    }
  }

  function back() {
    if (fromGrid) showCollection(true);
    else dialog.close();
  }
  byId("posterBack").onclick = back;
  dialog.addEventListener("cancel", e => {
    if (fromGrid) { e.preventDefault(); back(); }
  });
  dialog.addEventListener("close", () => {
    thumbObserver.disconnect(); grid.replaceChildren(); selected = null; fromGrid = false;
  });
  grid.onclick = e => {
    const b = e.target.closest("button[data-index]");
    if (b) showDetail(items[Number(b.dataset.index)], Number(b.dataset.index));
  };
  byId("posterCollection").onclick = () => showCollection();
  byId("posterLatest").onclick = () => { if (items[0]) showDetail(items[0]); };
  function home(posters) {
    items = posters.slice().reverse();
    const p = items[0];
    byId("home").classList.toggle("has-posters", !!p);
    byId("wall").hidden = !p;
    if (!p) return;
    byId("posterCollection").textContent = "All posters (" + items.length + ")";
    byId("latestTitle").textContent = p.t;
    byId("latestVenue").textContent = caption(p);
    byId("posterLatest").setAttribute("aria-label", "View poster: " + p.t + ", " + caption(p));
    paint(byId("posterHomeArt"), p);
  }

  function reward(poster, animate = true) {
    const b = byId("earnedPoster");
    b.hidden = !poster;
    byId("s-sum").dataset.posterVenue = poster?.v || "";
    byId("s-sum").classList.toggle("has-reward", !!poster);
    if (!poster) return;
    b.setAttribute("aria-label", "View your new poster: " + poster.t + ", " + caption(poster));
    b.onclick = () => showDetail(poster);
    paint(byId("earnedArt"), poster, animate);
  }

  async function save(poster) {
    if (!poster) return;
    try {
      await VenuePosters.ready(poster);
      const cv = document.createElement("canvas");
      cv.width = 1080; cv.height = 1920;
      VenuePosters.draw(cv.getContext("2d"), poster, {progress:1});
      const blob = await new Promise(resolve => cv.toBlob(resolve, "image/png"));
      if (!blob) throw Error("No PNG");
      window.__poster = blob;
      SIH.track("poster", "made");
      const file = new File([blob], "sing-it-home-poster.png", {type:"image/png"});
      if (navigator.canShare?.({files:[file]})) {
        try {
          await navigator.share({files:[file]}); SIH.track("poster", "shared"); return;
        } catch (e) { if (e.name === "AbortError") return; }
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url; a.download = file.name; document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
      SIH.track("poster", "exported");
    } catch { SIH.toast("Couldn't open this poster. Try again."); }
  }
  byId("posterSave").onclick = () => save(selected);
  return { home, reward, paint, save };
})();
