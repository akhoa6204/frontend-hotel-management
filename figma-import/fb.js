(() => {
window.__FB = (() => {
  const figma = window.figma;
  const STY = ['Thin','ExtraLight','Light','Regular','Medium','SemiBold','Bold','ExtraBold','Black'];
  let avail = null; const loaded = {}; const imgCache = {};
  async function fontFor(f, wt, it) {
    if (!avail) { avail = {}; for (const x of await figma.listAvailableFontsAsync()) { (avail[x.fontName.family] = avail[x.fontName.family] || []).push(x.fontName.style); } }
    let fam = avail[f] ? f : (f === 'Roboto Mono' ? (avail['JetBrains Mono'] ? 'JetBrains Mono' : 'Inter') : 'Inter');
    const styles = avail[fam]; const norm = s => s.replace(/\s/g, '').toLowerCase();
    let idx = Math.max(0, Math.min(8, Math.round(wt / 100) - 1));
    let pick = null;
    for (let d = 0; d < 9 && !pick; d++) for (const k of [idx + d, idx - d]) {
      if (k < 0 || k > 8 || pick) continue;
      const want = norm(STY[k]) + (it ? 'italic' : '');
      const want2 = (k === 3 && it) ? 'italic' : want;
      pick = styles.find(s => norm(s) === want || norm(s) === want2);
    }
    if (!pick) pick = styles.find(s => /regular/i.test(s)) || styles[0];
    const fn = { family: fam, style: pick }; const key = fam + '|' + pick;
    if (!loaded[key]) { await figma.loadFontAsync(fn); loaded[key] = 1; }
    return fn;
  }
  const C = c => ({ r: c[0], g: c[1], b: c[2] });
  function gradPaint(g) {
    const a = (g.ang - 90) * Math.PI / 180; const cos = Math.cos(a), sin = Math.sin(a);
    // map: gradient along direction angle; use transform in unit space
    const t = [[cos, sin, 0.5 - cos / 2 - sin / 2], [-sin, cos, 0.5 + sin / 2 - cos / 2]];
    return { type: 'GRADIENT_LINEAR', gradientTransform: t, gradientStops: g.stops.map(s => ({ position: Math.max(0, Math.min(1, s.p)), color: { r: s.c[0], g: s.c[1], b: s.c[2], a: s.c[3] } })) };
  }
  function paints(fill, images, w, h) {
    const out = [];
    for (const f of fill || []) {
      if (f.c) out.push({ type: 'SOLID', color: C(f.c), opacity: f.c[3] });
      else if (f.g) out.push(gradPaint(f.g, w, h));
      else if (f.img && images[f.img]) out.push({ type: 'IMAGE', imageHash: images[f.img], scaleMode: f.fit || 'FILL' });
    }
    return out.reverse(); // css first layer is on top; figma last is on top
  }
  async function mk(n, parent, images, links) {
    if (n.t === 'T') {
      const t = figma.createText(); parent.appendChild(t);
      t.fontName = await fontFor(n.f, n.wt, n.it);
      t.characters = n.s; t.fontSize = n.sz;
      if (n.lh) t.lineHeight = { unit: 'PIXELS', value: n.lh };
      if (n.ls) t.letterSpacing = { unit: 'PIXELS', value: n.ls };
      t.fills = [{ type: 'SOLID', color: C(n.c), opacity: n.c[3] }];
      if (n.u) t.textDecoration = 'UNDERLINE'; if (n.st) t.textDecoration = 'STRIKETHROUGH';
      if (n.ml) { t.textAutoResize = 'HEIGHT'; t.resize(Math.max(1, n.w + 1), n.h); t.textAutoResize = 'HEIGHT'; if (n.al) t.textAlignHorizontal = { L: 'LEFT', C: 'CENTER', R: 'RIGHT' }[n.al]; }
      else { t.textAutoResize = 'WIDTH_AND_HEIGHT'; const L = [...n.s].length; if (L > 1 && t.width > n.w * 1.02 + 1) { t.letterSpacing = { unit: 'PIXELS', value: (n.ls || 0) + (n.w - t.width) / (L - 1) }; } }
      t.x = n.x; t.y = n.y; t.name = n.s.slice(0, 40);
      return;
    }
    if (n.t === 'S' && n.png) {
      const bin = atob(n.png); const u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
      const r = figma.createRectangle(); parent.appendChild(r); r.resize(Math.max(0.01, n.w), Math.max(0.01, n.h)); r.x = n.x; r.y = n.y; r.name = 'graphic';
      r.fills = [{ type: 'IMAGE', imageHash: figma.createImage(u8).hash, scaleMode: 'FILL' }];
      return;
    }
    if (n.t === 'S') {
      let s; try { s = figma.createNodeFromSvg(n.svg); } catch (e) { return; }
      parent.appendChild(s); s.x = n.x; s.y = n.y; s.name = 'icon';
      try { s.resize(Math.max(0.01, n.w), Math.max(0.01, n.h)); } catch (e) {}
      s.fills = [];
      return;
    }
    const f = figma.createFrame(); parent.appendChild(f);
    f.name = n.link ? ('→ ' + n.link) : (n.n || 'frame');
    f.resize(Math.max(0.01, n.w), Math.max(0.01, n.h)); f.x = n.x; f.y = n.y;
    f.fills = paints(n.fill, images, n.w, n.h);
    f.clipsContent = !!n.clip;
    if (n.r) { [f.topLeftRadius, f.topRightRadius, f.bottomRightRadius, f.bottomLeftRadius] = n.r; }
    if (n.st) {
      f.strokes = [{ type: 'SOLID', color: C(n.st.c), opacity: n.st.c[3] }]; f.strokeAlign = 'INSIDE';
      const [a, b, c, d] = n.st.w;
      if (a === b && b === c && c === d) f.strokeWeight = a; else { f.strokeTopWeight = a; f.strokeRightWeight = b; f.strokeBottomWeight = c; f.strokeLeftWeight = d; }
      if (n.st.d) f.dashPattern = [4, 3];
    }
    if (n.sh) f.effects = n.sh.map(s => ({ type: s.inset ? 'INNER_SHADOW' : 'DROP_SHADOW', color: { r: s.c[0], g: s.c[1], b: s.c[2], a: s.c[3] }, offset: { x: s.x, y: s.y }, radius: s.b, spread: s.s, visible: true, blendMode: 'NORMAL' }));
    if (n.o != null) f.opacity = n.o;
    if (n.link) links.push([f, n.link]);
    for (const c of n.ch || []) await mk(c, f, images, links);
  }
  async function images(imgs) { // {id: base64}
    const out = {};
    for (const [id, b64] of Object.entries(imgs || {})) {
      if (imgCache[id]) { out[id] = imgCache[id]; continue; }
      const bin = atob(b64); const u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
      out[id] = imgCache[id] = figma.createImage(u8).hash;
    }
    return out;
  }
  // build one screen into the given page at x,y; returns frame id + links (frameId, target)
  async function buildScreen(pageId, name, scr, x, y, imgHashes, sectionId) {
    const page = await figma.getNodeByIdAsync(pageId);
    const parent = sectionId ? await figma.getNodeByIdAsync(sectionId) : page;
    const links = [];
    const root = figma.createFrame(); parent.appendChild(root);
    root.name = name; root.resize(scr.w, scr.h); root.x = x; root.y = y; root.clipsContent = true;
    root.fills = paints(scr.root.fill, imgHashes, scr.w, scr.h);
    for (const c of scr.root.ch) await mk(c, root, imgHashes, links);
    return { id: root.id, links: links.map(([f, t]) => [f.id, t]) };
  }
  async function link(pairs, nameToId) {
    let ok = 0, miss = [];
    for (const [fid, tgt] of pairs) {
      const dest = nameToId[tgt]; if (!dest) { miss.push(tgt); continue; }
      const f = await figma.getNodeByIdAsync(fid); if (!f) continue;
      try { await f.setReactionsAsync([{ trigger: { type: 'ON_CLICK' }, actions: [{ type: 'NODE', destinationId: dest, navigation: 'NAVIGATE', transition: null, preserveScrollPosition: false, resetVideoPosition: false }] }]); ok++; } catch (e) { /* self-link */ }
    }
    return { ok, miss: [...new Set(miss)] };
  }
  async function makeSections(pageId, L) {
    const page = await figma.getNodeByIdAsync(pageId);
    await figma.setCurrentPageAsync(page);
    const map = {};
    for (const g of L.groups) {
      const gs = figma.createSection(); page.appendChild(gs); gs.name = g.title; gs.x = g.x; gs.y = g.y; gs.resizeWithoutConstraints(g.w, g.h);
      gs.fills = [{ type: 'SOLID', color: { r: 0.93, g: 0.93, b: 0.91 } }];
      for (const r of g.rows) {
        const rs = figma.createSection(); gs.appendChild(rs); rs.name = r.title; rs.x = r.x; rs.y = r.y; rs.resizeWithoutConstraints(r.w, r.h);
        rs.fills = [{ type: 'SOLID', color: { r: 1, g: 1, b: 1 } }];
        for (const s of r.screens) map[s.id] = { parent: rs.id, x: s.x, y: s.y, title: s.title };
      }
    }
    return map;
  }
  function runJob(pageId, items) {
    const J = window.__JOB = { done: 0, total: items.length, res: {}, err: [], fin: false };
    (async () => {
      const page = await figma.getNodeByIdAsync(pageId); await figma.setCurrentPageAsync(page);
      for (const it of items) {
        try { J.res[it.id] = await buildScreen(it.parent, it.title, window.__DATA[it.id], it.x, it.y, window.__IMG || {}); }
        catch (e) { J.err.push(it.id + ': ' + e.message); }
        J.done++;
      }
      J.fin = true;
    })();
    return 'started';
  }
  let MONO = 'Roboto Mono';
  function fixf(n) { if (n.t === 'T') { if (n.f === 'Noto Serif Display') n.f = 'Noto Serif'; } (n.ch || []).forEach(fixf); }
  function loadData() { window.__DATA = JSON.parse(window.__BUF.chunk.join('')); delete window.__BUF.chunk; for (const k in window.__DATA) fixf(window.__DATA[k].root); return Object.keys(window.__DATA).length; }
  async function loadImages() { window.__IMG = await images(JSON.parse(window.__BUF.img.join(''))); delete window.__BUF.img; return Object.keys(window.__IMG).length; }

  async function finishDS(pageId, styles) {
    const page = await figma.getNodeByIdAsync(pageId); await figma.setCurrentPageAsync(page);
    for (const st of await figma.getLocalPaintStylesAsync()) st.remove();
    for (const st of await figma.getLocalTextStylesAsync()) st.remove();
    let sets = 0, comps = 0;
    const setFrames = page.findAllWithCriteria({ types: ['FRAME'] }).filter(f => f.name.startsWith('SET:')).filter(f => { let p = f.parent; while (p) { if (p.type === 'FRAME' && /\//.test(p.name) && !p.name.startsWith('SET:') && p.name.includes('=')) return false; p = p.parent; } return true; });
    const errs = [];
    for (const sf of setFrames) {
      const name = sf.name.slice(4);
      if (sf.removed) continue;
      const all = sf.findAll(n => n.type === 'FRAME' && n.name.startsWith(name + '/'));
      const S = new Set(all);
      const items = all.filter(n => { let p = n.parent; while (p && p !== sf) { if (S.has(p)) return false; p = p.parent; } return true; });
      const cs = [];
      for (const it of items) { try { const nm = it.name.split('/').slice(1).join('/'); const c = figma.createComponentFromNode(it); c.name = nm; cs.push(c); comps++; } catch (e) { errs.push(name + ': ' + e.message); } }
      if (!cs.length) continue;
      const parent = sf.parent; const idx = parent.children.indexOf(sf);
      let set; try { set = figma.combineAsVariants(cs, parent, idx); } catch (e) { errs.push(name + ' set: ' + e.message); continue; }
      set.name = name;
      set.x = sf.x; set.y = sf.y;
      set.resizeWithoutConstraints(Math.max(sf.width, set.width), Math.max(sf.height, set.height));
      set.fills = [{ type: 'SOLID', color: { r: 1, g: 1, b: 1 } }];
      set.strokes = [{ type: 'SOLID', color: { r: 0.61, g: 0.42, b: 0.94 } }]; set.strokeWeight = 1.5; set.dashPattern = [5, 4]; set.cornerRadius = 6;
      sf.remove(); sets++;
    }
    let ps = 0;
    for (const [n, c, u] of styles.paint) {
      const st = figma.createPaintStyle(); st.name = n; if (u) st.description = u;
      const v = parseInt(c.slice(1), 16); st.paints = [{ type: 'SOLID', color: { r: (v >> 16 & 255) / 255, g: (v >> 8 & 255) / 255, b: (v & 255) / 255 } }]; ps++;
    }
    const T = [['Admin/Display 28', 28, 600, 34, 'Be Vietnam Pro'], ['Admin/H1 22', 22, 600, 28, 'Be Vietnam Pro'], ['Admin/H2 15', 15, 600, 20, 'Be Vietnam Pro'], ['Admin/Body 14', 14, 400, 20, 'Be Vietnam Pro'], ['Admin/Body sm 13.5', 13.5, 500, 18, 'Be Vietnam Pro'], ['Admin/Caption 12', 12, 400, 16, 'Be Vietnam Pro'], ['Admin/Label 11', 11, 500, 14, 'Be Vietnam Pro'], ['Admin/Number 12', 12, 400, 16, 'Roboto Mono'],
      ['Client/Hero 96', 96, 300, 94, 'Noto Serif'], ['Client/H2 52', 52, 300, 55, 'Noto Serif'], ['Client/H3 32', 32, 400, 38, 'Noto Serif'], ['Client/Body 16', 16, 400, 26, 'Be Vietnam Pro'], ['Client/Label 13', 13, 600, 18, 'Be Vietnam Pro']];
    let ts = 0;
    for (const [n, sz, w, lh, f] of T) { const fn = await fontFor(f, w, 0); const t = figma.createTextStyle(); t.name = n; t.fontName = fn; t.fontSize = sz; t.lineHeight = { unit: 'PIXELS', value: lh }; ts++; }
    return { sets, comps, ps, ts, errs };
  }
  return { fontFor, images, buildScreen, link, makeSections, runJob, loadData, loadImages, finishDS };
})();

return 'builder ok';
})()