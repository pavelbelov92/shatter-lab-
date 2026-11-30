// The art uses a 720 × 1280 master. Only venue lettering is baked into the scenery.
window.VenuePosters = (() => {
  const sans = '"Roboto Flex", Helvetica, Arial, sans-serif';
  const serif = '"Instrument Serif", Georgia, serif';
  const mono = '"IBM Plex Mono", Menlo, monospace';
  const layers = {
    garage: ['garage', 'garage-strip'],
    bar: ['bar'],
    club: ['club'],
    theater: ['theater', 'theater-left', 'theater-right'],
    arena: ['arena', 'arena-lights']
  };
  const assets = new Map(), phrases = new Map();
  const defaultBase = /\/play\/(?:[^/]*)$/.test(location.pathname) ? '../posters/' : 'posters/';
  const clamp = x => Math.max(0, Math.min(1, x));
  const ease = x => { x = clamp(x); return x * x * (3 - 2 * x); };
  const clean = value => String(value ?? '').replace(/\s+/g, ' ').trim().slice(0, 100);
  const venueKey = p => clean(p.v).toLowerCase();
  const upper = s => s.toUpperCase();
  const hero = p => clean(p.w) || clean(p.t) || clean(p.v) || 'Live';
  const song = p => clean(p.w) && clean(p.w).toLowerCase() !== clean(p.t).toLowerCase() ? clean(p.t) : '';
  let fonts;

  function request(name) {
    const url = api.assetBase + name + '.webp';
    if (assets.has(url)) return assets.get(url);
    const img = new Image();
    const item = { img, loaded: false };
    item.ready = new Promise((resolve, reject) => {
      img.onload = () => { item.loaded = true; resolve(); };
      img.onerror = () => { assets.delete(url); reject(new Error('Could not load poster layer ' + name)); };
      img.src = url;
    });
    assets.set(url, item);
    return item;
  }

  function ready(p) {
    if (!fonts) {
      fonts = document.fonts ? Promise.allSettled([
        document.fonts.load('850 24px "Roboto Flex"'),
        document.fonts.load('italic 24px "Instrument Serif"'),
        document.fonts.load('500 24px "IBM Plex Mono"')
      ]).then(() => { phrases.clear(); layoutCache.clear(); }) : Promise.resolve();
    }
    const key = venueKey(p);
    const names = Object.hasOwn(layers, key) ? layers[key] : [];
    return Promise.all([fonts, ...names.map(name => request(name).ready)]);
  }

  function layer(g, name, ...position) {
    const item = assets.get(api.assetBase + name + '.webp');
    if (item?.loaded) g.drawImage(item.img, ...position);
  }

  // Fit the painted bounds (including italic overhang) into the sign or printed area.
  function lettering(g, text, x, y, width, height, face, color, stretch = true) {
    if (!text || width <= 0 || height <= 0) return;
    g.save();
    g.font = face;
    g.textBaseline = 'alphabetic';
    g.textAlign = 'left';
    const m = g.measureText(text);
    const left = m.actualBoundingBoxLeft || 0;
    const ascent = m.actualBoundingBoxAscent || 70;
    const inkW = Math.max(1, left + (m.actualBoundingBoxRight || m.width));
    const sy = height / Math.max(1, ascent + (m.actualBoundingBoxDescent || 0));
    const sx = stretch ? width / inkW : Math.min(sy, width / inkW);
    const drawnY = stretch ? sy : sx;
    g.translate(x, y + height * (1 - drawnY / sy) / 2); g.scale(sx, drawnY);
    g.fillStyle = color; g.fillText(text, left, ascent);
    g.restore();
  }

  function splitTitle(text) {
    const words = text.split(' ');
    if (words.length === 1) return [text, ''];
    let split = 1, diff = Infinity;
    for (let i = 1; i < words.length; i++) {
      const d = Math.abs(words.slice(0, i).join(' ').length - words.slice(i).join(' ').length);
      if (d < diff) { diff = d; split = i; }
    }
    return [words.slice(0, split).join(' '), words.slice(split).join(' ')];
  }

  // Measure at a common cap height, then choose the largest legible setting that fits
  // the mount. Short words retain the original one-word compositions.
  const layoutCache = new Map();
  function lineLayout(text, width, height, face, measure) {
    const key = JSON.stringify([text,width,height,face]);
    if (layoutCache.has(key)) return layoutCache.get(key);
    const words = text.split(' ');
    let boxes = [{text,x:0,y:0,w:width,h:height}];
    if (words.length > 1 || text.length > 6) {
      let bestSize = 0, bestRows = [];
      const widths = new Map();
      const span = row => {
        if (!widths.has(row)) widths.set(row, Math.max(1,measure(row)));
        return widths.get(row);
      };
      function consider(rows) {
        const size = Math.min(height/(rows.length + (rows.length-1)*.20),
          width*100/Math.max(...rows.map(span)));
        if (size > bestSize + .01) { bestSize = size; bestRows = rows; }
      }
      consider([text]);
      for (let a=1; a<words.length; a++) {
        const first = words.slice(0,a).join(' ');
        consider([first, words.slice(a).join(' ')]);
        for (let b=a+1; b<words.length; b++) {
          consider([first,words.slice(a,b).join(' '),words.slice(b).join(' ')]);
        }
      }
      const top = (height-bestSize*(bestRows.length*1.20-.20))/2;
      boxes = bestRows.map((row,i)=>({
        text:row,x:0,y:top+i*bestSize*1.20,w:span(row)*bestSize/100,h:bestSize
      }));
    }
    if (layoutCache.size >= 80) layoutCache.delete(layoutCache.keys().next().value);
    layoutCache.set(key,boxes);
    return boxes;
  }

  function typeRows(g,text,width,height,face) {
    g.save(); g.font=face;
    const cap=g.measureText('H').actualBoundingBoxAscent || 72;
    const rows=lineLayout(text,width,height,face,row=>g.measureText(row).width*100/cap);
    g.restore();
    return rows;
  }

  function headline(g,text,x,y,width,height,face,color) {
    for (const row of typeRows(g,text,width,height,face)) {
      lettering(g,row.text,x+row.x,y+row.y,row.w,row.h,face,color);
    }
  }

  function credits(g, p, x, y, width, color) {
    const top = clean(p.band), date = clean(p.d);
    const stamp = [date, clean(p.h), p.r ? 'Rare' : p.g ? 'Gold' : ''].filter(Boolean).join('  ·  ');
    lettering(g, upper(top), x, y, width, 15, '500 100px ' + mono, color, false);
    lettering(g, upper(stamp), x, y + 26, width, 13, '400 100px ' + mono, color, false);
  }

  function garage(g, p, progress) {
    layer(g, 'garage', 0, 0, 720, 1280);
    const [a, b] = splitTitle(upper(song(p)));
    lettering(g, a, 62, b ? 348 : 395, 502, b ? 84 : 106, '950 100px ' + sans, '#f4efdc', false);
    lettering(g, b, 62, 451, 502, 82, '850 100px ' + sans, '#f4efdc', false);
    const drop = ease(progress / .62);
    if (drop > 0) {
      const bounce = Math.sin(clamp((progress - .52) / .48) * 2 * Math.PI) * (1 - progress);
      g.save();
      g.translate(317, 601 - (1 - drop) * 205 + bounce * 22);
      g.rotate((3.5 + (1 - drop) * 11 - bounce * 4) * Math.PI / 180);
      g.scale(1, Math.max(.02, drop + bounce * .13));
      g.shadowColor = 'rgba(0,0,45,.4)'; g.shadowOffsetY = 3;
      layer(g, 'garage-strip', -280, 0, 561, 293);
      g.shadowOffsetY = 0; g.shadowColor = 'transparent';
      headline(g, upper(hero(p)), -244, 24, 474, 233, '780 100px ' + sans, '#1b1b1d');
      g.restore();
    }
    // Typeset the colophon on the darker shutter clear of the guitar.
    credits(g, p, 355, 1170, 330, '#f8f2d9');
  }

  // A single centreline for each bent glass letter. Rounded ends stay visible before ignition.
  const tubes = {
    A:'M0 94 L24 6 Q26 0 29 7 L52 94 M10 63 L43 63',
    B:'M0 94 L0 2 L25 2 C58 2 58 45 26 46 L2 46 M25 46 C61 46 62 94 27 94 L2 94',
    C:'M51 12 C24 -15 0 8 0 48 C0 87 24 110 51 84',
    D:'M0 94 L0 2 L15 2 C65 2 66 94 15 94 Z',
    E:'M50 2 L5 2 Q0 2 0 9 L0 87 Q0 94 6 94 L50 94 M0 46 L40 46',
    F:'M0 94 L0 8 Q0 2 6 2 L50 2 M0 47 L39 47',
    G:'M51 13 C24 -14 0 8 0 49 C0 92 32 111 51 82 L51 55 L29 55',
    H:'M0 2 L0 94 M51 2 L51 94 M0 48 L51 48',
    I:'M0 2 L0 94',
    J:'M42 2 L42 70 C42 101 4 103 0 76',
    K:'M0 2 L0 94 M49 2 L1 50 L52 94',
    L:'M0 2 L0 86 Q0 94 7 94 L50 94',
    M:'M0 94 L0 7 Q0 0 4 8 L25 61 Q27 65 29 60 L50 7 Q53 0 53 7 L53 94',
    N:'M0 94 L0 3 L52 94 L52 2',
    O:'M27 1 C-9 1 -9 95 27 95 C64 95 64 1 27 1 Z',
    P:'M0 94 L0 2 L25 2 C61 2 61 51 25 51 L1 51',
    Q:'M26 2 C-9 2 -9 94 26 94 C62 94 62 2 26 2 Z M30 72 L53 97',
    R:'M0 94 L0 2 L24 2 C62 2 61 51 23 51 L3 51 M24 51 L53 94',
    S:'M49 13 C17 -16 -12 15 8 39 C20 51 49 51 50 71 C51 99 19 105 0 82',
    T:'M0 2 L53 2 M27 3 L27 94',
    U:'M0 2 L0 67 C0 105 51 105 51 67 L51 2',
    V:'M0 2 L24 91 Q26 96 28 90 L53 2',
    W:'M0 2 L12 92 L26 32 L41 92 L54 2',
    X:'M0 2 L52 94 M51 2 L0 94',
    Y:'M0 2 L26 48 L52 2 M26 48 L26 94',
    Z:'M0 2 L52 2 L0 94 L52 94',
    "'":'M4 1 L0 16', '’':'M4 1 L0 16', '-':'M0 49 L27 49', ':':'M3 33 L3 36 M3 78 L3 81',
    '.':'M2 91 L2 93', '!':'M4 2 L4 65 M4 90 L4 93', '/':'M0 94 L40 2'
  };

  function canvas(w, h) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; return c;
  }

  function cached(key, create) {
    if (phrases.has(key)) return phrases.get(key);
    if (phrases.size >= 7) phrases.delete(phrases.keys().next().value);
    const value = create(); phrases.set(key, value); return value;
  }

  function barTube(word, lit) {
    return cached('bar-' + lit + word, () => {
      const c = canvas(632, 319), g = c.getContext('2d');
      const chars = Array.from(word);
      const advance = ch => ch === 'I' ? 23 : ch === ' ' ? 30 : "':’.!".includes(ch) ? 20 : 74;
      const units = text => Math.max(18, Array.from(text).reduce((n,ch)=>n+advance(ch),0)-16);
      const rows = lineLayout(word,465,203,'glass',text=>units(text)*100/94);
      const path = new Path2D();
      const allTubes = chars.every(ch => Object.hasOwn(tubes, ch) || ch === ' ');
      if (allTubes) {
        for (const row of rows) {
          const sx=row.w/units(row.text), sy=row.h/96;
          let xpos=0;
          for (const ch of row.text) {
            if (tubes[ch]) path.addPath(new Path2D(tubes[ch]),new DOMMatrix([
              sx,0,-.061*sy,sy,64+xpos*sx,52+row.y
            ]));
            xpos+=advance(ch);
          }
        }
      }
      const passes = lit
        ? [[13,'#ed6134',22,'#ff4322'],[9,'#ffb578',9,'#ff6536'],[3.5,'#fff0c5',0,'transparent']]
        : [[13,'#241820',4,'#1d1118'],[9,'#795a56',0,'transparent'],[4,'#463338',0,'transparent']];
      g.lineJoin = 'round'; g.lineCap = 'round';
      for (const [weight, color, blur, shadow] of passes) {
        g.shadowBlur = blur; g.shadowColor = shadow;
        if (allTubes) {
          g.lineWidth = weight * Math.max(.32, rows[0].h/203);
          g.strokeStyle = color; g.stroke(path);
        } else {
          headline(g, word, 54, 53, 479, 203, '450 100px ' + sans, color);
        }
      }
      return c;
    });
  }

  function bar(g, p, progress) {
    layer(g, 'bar', 0, 0, 720, 1280);
    lettering(g, song(p), 78, 493, 548, 69, 'italic 100px ' + serif, '#e6cbb7', false);
    const w = upper(hero(p)), power = ease((progress - .16) / .56);
    g.drawImage(barTube(w, false), 41, 613);
    if (power > 0) {
      g.save(); g.globalAlpha = power;
      const glow = g.createRadialGradient(345, 777, 12, 345, 777, 318);
      glow.addColorStop(0, 'rgba(239,62,20,.14)'); glow.addColorStop(1, 'rgba(239,62,20,0)');
      g.fillStyle = glow; g.fillRect(23, 464, 644, 620);
      g.drawImage(barTube(w, true), 41, 613); g.restore();
    }
    credits(g, p, 102, 1071, 494, '#d6ac85');
  }

  // Repeated exposures of the actual letters follow the same curved path as the Club study.
  function clubType(g, word, t, stroke, color) {
    const x = 61 + (152*t + 423*t*t + 25*Math.sin(1.7*Math.PI*t))*2/3;
    const y = 594 - (1040*t + 35*t*t)*2/3;
    const w = 476 * (1 + .72*t), h = 201 * (1 - .5*t);
    const angle = (-3 - 8.5*t + 6*t*t) * Math.PI / 180;
    const shear = .105*(1-t) + .89*t**1.45;
    g.save();
    g.transform(Math.cos(angle), Math.sin(angle), -shear, Math.cos(angle), x + shear*h, y);
    const face='870 100px '+sans;
    g.scale(w/476,h/201); g.font=face; g.textBaseline='alphabetic';
    for (const row of typeRows(g,word,476,201,face)) {
      const m=g.measureText(row.text), left=m.actualBoundingBoxLeft || 0;
      const ah=m.actualBoundingBoxAscent || 72;
      g.save(); g.translate(row.x,row.y);
      g.scale(row.w/Math.max(1,left+(m.actualBoundingBoxRight || m.width)),
        row.h/Math.max(1,ah+(m.actualBoundingBoxDescent || 0)));
      if (stroke) {
        g.lineWidth=stroke; g.strokeStyle=color; g.strokeText(row.text,left,ah);
      } else {
        g.fillStyle=color; g.fillText(row.text,left,ah);
      }
      g.restore();
    }
    g.restore();
  }

  function clubTrail(word) {
    return cached('trail-' + word, () => {
      const c = canvas(540, 607), g = c.getContext('2d'); g.scale(.75,.75);
      g.globalCompositeOperation = 'lighter';
      for (let i=100; i>0; i--) {
        const t = i/100;
        const stripe = (.25 + .75 * (1 + Math.cos(t*32-.8))/2)**2;
        clubType(g, word, t, 1.8, 'rgba(25,65,215,' + (.024 + .15*stripe)*(1-.59*t) + ')');
        if ([3,14,28,45,67,89].includes(i)) {
          clubType(g, word, t, 0, 'rgba(29,73,230,.16)');
        }
      }
      return c;
    });
  }

  function club(g, p, progress) {
    layer(g, 'club', 0, 0, 720, 1280);
    const word = upper(hero(p)), reach = ease((progress-.10)/.76);
    if (reach < 1) {
      g.save(); g.globalAlpha = 1 - reach; g.lineWidth = 2;
      for (const [x0,x1,y1,color] of [[553,710,72,'#203d36'],[631,526,0,'#471c2b'],[411,743,461,'#142444']]) {
        g.beginPath(); g.strokeStyle = color; g.moveTo(x0,1280); g.lineTo(x1,y1); g.stroke();
      }
      g.restore();
    }
    if (reach > 0) {
      g.save(); g.beginPath(); g.rect(0, 604*(1-reach), 720, 820); g.clip();
      g.globalAlpha = Math.min(1,reach*3.4); g.drawImage(clubTrail(word), 0,0,720,607/.75);
      g.restore();
    }
    const [a,b] = splitTitle(upper(song(p)));
    lettering(g, a, 63, 388, 440, b ? 34 : 90, '650 100px ' + sans, '#c7d4e2', false);
    lettering(g, b, 61, 436, 515, 96, '750 100px ' + sans, '#e1e9ee', false);
    const silver = ease(progress/.44);
    clubType(g,word,0,.7,'#46536b');
    if (silver > 0) {
      g.save(); g.globalAlpha = silver; clubType(g,word,0,0,'#e1eaf2'); g.restore();
    }
    credits(g, p, 62, 984, 508, '#afbed0');
  }

  function theater(g, p, progress) {
    layer(g, 'theater', 0,0,720,1280);
    const open = ease(progress/.91);
    headline(g, hero(p), 120, 658, 418, 195, 'italic 100px ' + serif, '#ffebbf');
    g.save(); g.beginPath();
    for (let x=24; x<=696; x+=8) {
      const y = 74 + 71 * Math.abs(x/360-1)**2.6;
      if (x===24) g.moveTo(x,y); else g.lineTo(x,y);
    }
    g.lineTo(696,1060); g.lineTo(24,1060); g.closePath(); g.clip();
    for (const [idx,name] of ['theater-left','theater-right'].entries()) {
      const img = assets.get(api.assetBase + name + '.webp')?.img;
      if (!img?.naturalWidth) continue;
      // The centre gathers first. Cloth at the top and the hem lags behind.
      for (let y=72; y<1058; y+=12) {
        const h = Math.min(12,1058-y), t = (y+h/2)/1279;
        const spread = 1 - .34*Math.exp(-(((t-.095)/.22)**2)) - .18*(t-.56)**2;
        const width = 720*(.51 - open*(idx ? .30 : .38)*spread + .014*Math.sin(t*6+idx));
        const sourceY = (y-72)/986*img.height;
        g.drawImage(img, 0,sourceY,img.width,h/986*img.height, idx ? 695-width : 24,y,width,h+.55);
      }
    }
    g.restore();
    lettering(g, 'SING IT HOME', 82,177,116,14,'500 100px '+mono,'#f4d2a5');
    lettering(g, 'Theater',82,205,146,52,'italic 100px '+serif,'#ffe0b8');
    const [a,b] = splitTitle(song(p));
    lettering(g, a, 113, 398, 423, 80, 'italic 100px '+serif, '#fee7c4', false);
    lettering(g, b, 143, 478, 400, 80, 'italic 100px '+serif, '#fee7c4', false);
    credits(g, p, 92, 1169, 480, '#d7b798');
  }

  function scoreboard(p) {
    const title = upper(song(p)), word = upper(hero(p));
    return cached('arena-' + JSON.stringify([word,title]), () => {
      const face = canvas(940,670), g = face.getContext('2d');
      headline(g,word,54,125,823,412,'440 100px '+sans,'#f0e2f5');
      lettering(g,title,58,568,818,36,'500 100px '+mono,'#e0cfe9',false);
      // The LED grid stays registered to the type and the physical face of the rig.
      g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(62,23,94,.20)';
      for (let x=0;x<940;x+=5) g.fillRect(x,0,1.3,670);
      for (let y=0;y<670;y+=5) g.fillRect(0,y,940,1.3);
      return face;
    });
  }

  function arena(g,p,progress) {
    layer(g,'arena',0,0,720,1280);
    const on = ease(progress/.42), face = scoreboard(p);
    g.save(); g.globalAlpha = on;
    // The suspended display is a trapezoid. Its mapped columns follow both physical edges.
    for (let x=0;x<940;x+=12) {
      const end = Math.min(x+12,940), u = x/940;
      const mapX = u => u/(1.195-.195*u);
      const a = mapX(u), b = mapX(end/940), width = (b-a)*531;
      const y = 341-42*a, h = 334+65*a;
      g.save(); g.transform(1,-42/531,0,1,35+a*531,y);
      g.drawImage(face,x,0,end-x,670,0,0,width+.4,h); g.restore();
    }
    g.restore();
    if (progress > .10 && progress < 1) {
      const waveX = -160 + 1050*clamp((progress-.10)/.9);
      const item = assets.get(api.assetBase + 'arena-lights.webp');
      if (item?.loaded) {
        for (let x=Math.max(0,Math.floor(waveX-154));x<Math.min(720,waveX+154);x+=12) {
          const width = Math.min(12,720-x);
          g.save(); g.globalAlpha = Math.exp(-.5*((x+width/2-waveX)/65)**2);
          g.drawImage(item.img,x,0,width,652,x,628,width,652); g.restore();
        }
      }
    }
    credits(g,p,63,1156,590,'#eee0f4');
  }

  function neutral(g,p) {
    g.fillStyle = '#58477b'; g.fillStyle = clean(p.c) || '#58477b';
    g.fillRect(0,0,720,1280);
    const shade = g.createLinearGradient(0,0,720,1280);
    shade.addColorStop(0,'rgba(9,8,18,.44)'); shade.addColorStop(1,'rgba(9,8,18,.64)');
    g.fillStyle = shade; g.fillRect(0,0,720,1280);
    g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth=2; g.strokeRect(38,42,644,1196);
    lettering(g,'SING IT HOME',69,116,185,20,'500 100px '+mono,'#f4eeeb');
    lettering(g,upper(clean(p.v) || 'Live'),69,185,574,56,'750 100px '+sans,'#fff7ef',false);
    lettering(g,song(p),70,432,574,68,'italic 100px '+serif,'#fff0dd',false);
    headline(g,upper(hero(p)),65,583,588,173,'830 100px '+sans,'#fff9f1');
    credits(g,p,70,1094,575,'#fff4e9');
  }

  const scenes = {garage,bar,club,theater,arena};
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  function draw(g,p,{progress=1}={}) {
    g.save();
    try {
      g.setTransform(g.canvas.width/720,0,0,g.canvas.height/1280,0,0);
      g.globalAlpha=1; g.globalCompositeOperation='source-over'; g.clearRect(0,0,720,1280);
      const key = venueKey(p);
      if (Object.hasOwn(scenes,key) && assets.get(api.assetBase+key+'.webp')?.loaded) {
        scenes[key](g,p,reduced?.matches || !Number.isFinite(progress) ? 1 : clamp(progress));
      } else {
        neutral(g,p);
      }
    } finally { g.restore(); }
  }

  const api = {ready,draw,assetBase:defaultBase};
  return api;
})();
