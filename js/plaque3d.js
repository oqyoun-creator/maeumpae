/* 마음패 3D 엔진 — 파라미터형 감사패 (재질·명판·글꼴·장식·모양·배경)
   window.Plaque3D.create(el) → { set, setDesign, setContent, setMessages, flip, front, close, reveal, showNow, snapshot } */
(function () {
  const TW = 1000, TH = 1360, PW = 2.5, PH = 3.4, U = PW / TW;
  const W = 3, H = 4, D = 0.26;
  const PS = {
    gold: { bg: ['#e9cf84', '#c49a45', '#f1d98f', '#b88d3a'], ink: '#3a2a0f', hi: 'rgba(255,245,210,.55)', acc: '#5a4118', frame: 0xc9a24f, metal: true },
    silver: { bg: ['#eef0f3', '#bfc4cb', '#f4f5f7', '#a9aeb6'], ink: '#1f242b', hi: 'rgba(255,255,255,.6)', acc: '#3b424c', frame: 0xc7ccd3, metal: true },
    rose: { bg: ['#f3d2c1', '#d9a08a', '#f6dccd', '#c98c76'], ink: '#4a2418', hi: 'rgba(255,240,230,.55)', acc: '#6e3a28', frame: 0xd7a38c, metal: true },
    blackgold: { bg: ['#151517', '#0c0c0e', '#1b1b1e', '#0a0a0b'], ink: '#d9b765', hi: null, acc: '#c9a554', frame: 0xc9a24f, metal: false },
    etch: { bg: null, ink: 'rgba(255,255,255,.93)', hi: 'rgba(255,255,255,.18)', acc: 'rgba(255,255,255,.75)', frame: 0, metal: false }
  };
  const FONTS = {
    myeongjo: { fam: '"Nanum Myeongjo", serif', b: 800, r: 400, k: 1 },
    gothic: { fam: '"Noto Sans KR", sans-serif', b: 700, r: 400, k: .94 },
    hand: { fam: '"Nanum Pen Script", cursive', b: 400, r: 400, k: 1.32 }
  };
  const BG = {
    forest: ['#25382f', '#14201b', '#0b110e'], night: ['#222b45', '#10141f', '#07090f'],
    wine: ['#4a1f2a', '#24101a', '#12080c'], dawn: ['#5a4e44', '#2e2823', '#161311']
  };
  const bgCss = k => { const c = BG[k] || BG.forest; return `radial-gradient(120% 80% at 50% 20%,${c[0]} 0%,${c[1]} 45%,${c[2]} 100%)`; };

  function shapePath(p, kind, w, h) {
    const x = -w / 2, y = -h / 2, r = Math.min(w, h) * .04;
    p.moveTo(x + r, y); p.lineTo(x + w - r, y); p.quadraticCurveTo(x + w, y, x + w, y + r);
    if (kind === 'arch') {
      const ah = w * .3;
      p.lineTo(x + w, y + h - ah);
      p.bezierCurveTo(x + w, y + h - ah * .05, x + w * .78, y + h, x + w / 2, y + h);
      p.bezierCurveTo(x + w * .22, y + h, x, y + h - ah * .05, x, y + h - ah);
    } else if (kind === 'shield') {
      const c = w * .13;
      p.lineTo(x + w, y + h - c); p.quadraticCurveTo(x + w - c, y + h - c, x + w - c, y + h);
      p.lineTo(x + c, y + h); p.quadraticCurveTo(x + c, y + h - c, x, y + h - c);
    } else {
      p.lineTo(x + w, y + h - r); p.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      p.lineTo(x + r, y + h); p.quadraticCurveTo(x, y + h, x, y + h - r);
    }
    p.lineTo(x, y + r); p.quadraticCurveTo(x, y, x + r, y);
    return p;
  }
  function cvPath(c, kind, insetPx) {
    c.beginPath(); c.save(); c.translate(TW / 2, TH / 2); c.scale(1 / U, -1 / U);
    shapePath(c, kind, PW - 2 * insetPx * U, PH - 2 * insetPx * U); c.restore(); c.closePath();
  }
  function wrap(c, text, maxW) {
    const out = [];
    for (const para of String(text || '').split('\n')) {
      let line = '';
      for (const ch of para) { const t = line + ch; if (c.measureText(t).width > maxW && line) { out.push(line); line = ch.trim() ? ch : ''; } else line = t; }
      out.push(line);
    }
    return out;
  }
  function star(c, x, y, R) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? R * .45 : R; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); c.fill(); }
  function laurel(c, col, cy) {
    c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 3;
    for (const s of [-1, 1]) {
      const p0 = [TW / 2 + s * 18, cy + 30], p1 = [TW / 2 + s * 150, cy + 48], p2 = [TW / 2 + s * 270, cy - 18];
      c.beginPath(); c.moveTo(...p0); c.quadraticCurveTo(...p1, ...p2); c.stroke();
      for (let i = 1; i <= 9; i++) {
        const t = i / 10, x = (1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0], y = (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1];
        const dx = 2 * (1 - t) * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]), dy = 2 * (1 - t) * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1]), a = Math.atan2(dy, dx);
        for (const side of [-1, 1]) { c.save(); c.translate(x, y); c.rotate(a + side * .7 * s); c.beginPath(); c.ellipse(16 * s, 0, 17, 7, 0, 0, Math.PI * 2); c.fill(); c.restore(); }
      }
    }
  }

  function create(el, opts = {}) {
    const st = { content: {}, design: { body: 'walnut', plate: 'gold', font: 'myeongjo', orn: 'classic', shape: 'rect', bg: 'forest' }, messages: [], serial: '', emptyBack: '' };
    el.style.background = bgCss(st.design.bg);
    const R = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.outputEncoding = THREE.sRGBEncoding; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
    R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
    R.domElement.style.cssText = 'display:block;width:100%;height:100%;touch-action:none';
    el.appendChild(R.domElement);
    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, .1, 100);
    {
      const es = new THREE.Scene();
      es.add(new THREE.Mesh(new THREE.BoxGeometry(20, 20, 20), new THREE.MeshBasicMaterial({ color: 0x1a2420, side: THREE.BackSide })));
      const add = (w, h, x, y, z, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(i, i, i), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); es.add(m); };
      add(8, 3, 0, 9, 3, 3); add(3, 8, -9, 2, 4, 1.6); add(3, 8, 9, 1, 5, 1.2); add(10, 2, 0, -2, 9, .8); add(8, 3, 0, 6, -8, 1.4);
      scene.environment = new THREE.PMREMGenerator(R).fromScene(es, .04).texture;
    }
    scene.add(new THREE.HemisphereLight(0xfff3dd, 0x1a2420, .35));
    const spot = new THREE.SpotLight(0xfff1d6, 1.6, 30, .5, .5, 1); spot.position.set(2.5, 8, 6); spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); spot.shadow.bias = -.0005; scene.add(spot);
    const spotB = new THREE.SpotLight(0xfff1d6, 1.1, 30, .5, .5, 1); spotB.position.set(-2.5, 7, -6); scene.add(spotB);
    const rim = new THREE.DirectionalLight(0xbfd8ff, .35); rim.position.set(-5, 3, -4); scene.add(rim);
    const gnd = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: .45 })); gnd.rotation.x = -Math.PI / 2; gnd.position.y = -2.38; gnd.receiveShadow = true; scene.add(gnd);
    const root = new THREE.Group(), plaque = new THREE.Group(); root.add(plaque); scene.add(root); plaque.position.y = .02; plaque.rotation.x = -.06;
    const mk = () => { const c = document.createElement('canvas'); c.width = TW; c.height = TH; return c; };
    const fCv = mk(), bCv = mk();
    const tex = cv => { const t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding; t.anisotropy = R.capabilities.getMaxAnisotropy(); return t; };
    const texF = tex(fCv), texB = tex(bCv);
    const parts = [];

    // --- materials
    const texCache = {};
    function woodTex(a, b) {
      const k = a + b; if (texCache[k]) return texCache[k];
      const cv = document.createElement('canvas'); cv.width = cv.height = 512; const c = cv.getContext('2d');
      c.fillStyle = a; c.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 140; i++) {
        const x = (i * 97.3) % 512; c.strokeStyle = b; c.globalAlpha = .15 + ((i * 37) % 35) / 100; c.lineWidth = 1 + (i % 4); c.beginPath();
        for (let y = 0; y <= 512; y += 16) { const xx = x + Math.sin(y / 60 + i) * 6 + Math.sin(y / 17 + i * 3) * 1.5; y ? c.lineTo(xx, y) : c.moveTo(xx, y); }
        c.stroke();
      }
      c.globalAlpha = 1; const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.encoding = THREE.sRGBEncoding; t.repeat.set(.33, .25);
      return texCache[k] = t;
    }
    function marbleTex() {
      if (texCache.marble) return texCache.marble;
      const cv = document.createElement('canvas'); cv.width = cv.height = 512; const c = cv.getContext('2d');
      c.fillStyle = '#f1efea'; c.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 22; i++) {
        c.strokeStyle = i % 3 ? 'rgba(120,118,112,.18)' : 'rgba(90,88,84,.35)'; c.lineWidth = i % 3 ? 1 : 2.2; c.beginPath();
        let x = (i * 53) % 512, y = 0; c.moveTo(x, y);
        for (let s = 0; s < 14; s++) { x += Math.sin(i * 1.7 + s) * 28 + 12; y += 40; c.lineTo(x % 540, y); }
        c.stroke();
      }
      const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.encoding = THREE.sRGBEncoding; t.repeat.set(.3, .25);
      return texCache.marble = t;
    }
    function mat(kind) {
      if (kind === 'walnut') return new THREE.MeshStandardMaterial({ map: woodTex('#5a3520', '#3b2112'), roughness: .5, envMapIntensity: .6 });
      if (kind === 'maple') return new THREE.MeshStandardMaterial({ map: woodTex('#c9a477', '#a7814f'), roughness: .5, envMapIntensity: .6 });
      if (kind === 'marble') return new THREE.MeshPhysicalMaterial({ map: marbleTex(), roughness: .18, clearcoat: .8, clearcoatRoughness: .1, envMapIntensity: .9 });
      if (kind === 'crystal') return new THREE.MeshPhysicalMaterial({ color: 0xcfe9f2, roughness: .04, transparent: true, opacity: .32, clearcoat: 1, clearcoatRoughness: .03, envMapIntensity: 2.2, depthWrite: false });
      if (kind === 'navy') return new THREE.MeshPhysicalMaterial({ color: 0x14213f, roughness: .2, metalness: .15, clearcoat: 1, clearcoatRoughness: .05 });
      return new THREE.MeshPhysicalMaterial({ color: 0x0b0b0d, roughness: .18, metalness: .25, clearcoat: 1, clearcoatRoughness: .05 });
    }

    // --- painting
    function F(w, size) { const f = FONTS[st.design.font] || FONTS.myeongjo; return `${w === 'b' ? f.b : f.r} ${Math.round(size * f.k)}px ${f.fam}`; }
    function ground(c, s) {
      const kind = st.design.shape, orn = st.design.orn;
      c.clearRect(0, 0, TW, TH);
      if (s.bg) {
        c.save(); cvPath(c, kind, 0); c.clip();
        const g = c.createLinearGradient(0, 0, TW, TH); s.bg.forEach((col, i) => g.addColorStop(i / (s.bg.length - 1), col)); c.fillStyle = g; c.fillRect(0, 0, TW, TH);
        c.globalAlpha = .05; for (let y = 0; y < TH; y += 3) { c.fillStyle = (y * 7919 % 13) > 6 ? '#fff' : '#000'; c.fillRect(0, y, TW, 1); }
        c.restore();
      }
      c.strokeStyle = s.acc;
      if (orn === 'classic') { c.lineWidth = 4; cvPath(c, kind, 44); c.stroke(); c.lineWidth = 1.5; cvPath(c, kind, 60); c.stroke(); }
      else if (orn === 'none') { c.lineWidth = 1.5; cvPath(c, kind, 50); c.stroke(); }
      else { c.lineWidth = 3; cvPath(c, kind, 48); c.stroke(); }
      c.fillStyle = s.acc;
      if (orn === 'classic' && kind === 'rect') for (const [x, y] of [[44, 44], [TW - 44, 44], [44, TH - 44], [TW - 44, TH - 44]]) { c.save(); c.translate(x, y); c.rotate(Math.PI / 4); c.fillRect(-11, -11, 22, 22); c.restore(); }
      if (orn === 'star') for (const [x, y] of [[110, TH - 110], [TW - 110, TH - 110]].concat(kind === 'arch' ? [] : [[110, 110], [TW - 110, 110]])) star(c, x, y, 16);
      c.textBaseline = 'alphabetic';
    }
    function writer(c, s) {
      return (txt, y, font, x = TW / 2, al = 'center') => { c.font = font; c.textAlign = al; if (s.hi) { c.fillStyle = s.hi; c.fillText(txt, x + 2, y + 2); } c.fillStyle = s.ink; c.fillText(txt, x, y); };
    }
    function underTitle(c, s, y) {
      const orn = st.design.orn; c.strokeStyle = s.acc; c.fillStyle = s.acc;
      if (orn === 'laurel') return laurel(c, s.acc, y - 10);
      if (orn === 'none') return;
      c.lineWidth = 2; c.beginPath(); c.moveTo(TW / 2 - 200, y); c.lineTo(TW / 2 - 26, y); c.moveTo(TW / 2 + 26, y); c.lineTo(TW / 2 + 200, y); c.stroke();
      if (orn === 'star') star(c, TW / 2, y, 14); else { c.save(); c.translate(TW / 2, y); c.rotate(Math.PI / 4); c.fillRect(-8, -8, 16, 16); c.restore(); }
    }
    function paintFront() {
      const s = PS[st.design.plate] || PS.gold, c = fCv.getContext('2d'), t = writer(c, s), C = st.content, off = st.design.shape === 'arch' ? 60 : 0;
      ground(c, s);
      t(C.title || '감 사 패', 250 + off, F('b', 120)); underTitle(c, s, 300 + off);
      if (C.role) t(C.role, 405 + off, F('r', 38));
      t(C.name || '', 485 + off, F('b', 66));
      let fs = 46, lines; const top0 = 580 + off, box = 440 - off;
      for (; fs >= 28; fs -= 2) { c.font = F('r', fs); lines = wrap(c, C.body, 740); if (lines.length * fs * 1.7 <= box) break; }
      const lh = fs * 1.7, top = top0 + (box - lines.length * lh) / 2 + fs;
      lines.forEach((l, i) => t(l, top + i * lh, F('r', fs)));
      t(C.date || '', TH - 290, F('r', 38)); t(C.from || '', TH - 205, F('b', 50));
      if (st.serial) t(st.serial, TH - 105, '500 24px "Noto Sans KR", sans-serif');
      texF.needsUpdate = true;
    }
    function paintBack() {
      const s = PS[st.design.plate] || PS.gold, c = bCv.getContext('2d'), t = writer(c, s), off = st.design.shape === 'arch' ? 70 : 0;
      ground(c, s);
      t('함께한 마음들', 200 + off, F('b', 78)); underTitle(c, s, 250 + off);
      const list = st.messages, top = 320 + off, bottom = TH - 130, avail = bottom - top;
      if (!list.length) { const e = st.emptyBack || '아직 남겨진 한마디가 없습니다'; t(e, TH / 2, F('r', 38)); texB.needsUpdate = true; return; }
      let fs = 40, shown = list.length, blocks = [];
      const layout = (f, n) => { c.font = F('r', f); let h = 0; const b = list.slice(0, n).map(m => { const ls = wrap(c, m.body || '', 780); const bh = ls.length * f * 1.5 + f * 2.1; h += bh; return { ls, bh, sig: m.sig || '' }; }); return { b, h: h + (n < list.length ? f * 1.6 : 0) }; };
      for (;;) { const L = layout(fs, shown); if (L.h <= avail) { blocks = L.b; break; } if (fs > 24) { fs -= 2; continue; } shown--; if (shown < 1) { blocks = []; break; } }
      const more = list.length - shown, tot = blocks.reduce((a, b) => a + b.bh, 0) + (more ? fs * 1.6 : 0);
      let y = top + (avail - tot) / 2 + fs;
      for (const b of blocks) { b.ls.forEach(l => { t(l, y, F('r', fs)); y += fs * 1.5; }); t('— ' + b.sig, y + fs * .1, F('b', fs * .8), TW - 150, 'right'); y += fs * 2.1; }
      if (more) t(`외 ${more}명의 마음이 더 있습니다`, y + fs * .4, F('r', fs * .8));
      texB.needsUpdate = true;
    }

    // --- geometry
    function build() {
      parts.splice(0).forEach(m => m.parent.remove(m));
      const d = st.design, s = PS[d.plate] || PS.gold, crystal = d.body === 'crystal';
      const bodyShape = shapePath(new THREE.Shape(), d.shape, W - .08, H - .08);
      const bg = new THREE.ExtrudeGeometry(bodyShape, { depth: D - .08, bevelEnabled: true, bevelThickness: .04, bevelSize: .04, bevelSegments: 4, curveSegments: 16 }); bg.translate(0, 0, -(D - .08) / 2);
      const body = new THREE.Mesh(bg, mat(d.body)); body.castShadow = !crystal; body.receiveShadow = true; plaque.add(body); parts.push(body);
      if (crystal) { const e = new THREE.LineSegments(new THREE.EdgesGeometry(bg, 30), new THREE.LineBasicMaterial({ color: 0xe6f6ff, transparent: true, opacity: .35 })); plaque.add(e); parts.push(e); }
      const fz = D / 2;
      for (const side of [1, -1]) {
        const g = new THREE.Group(), tx = side > 0 ? texF : texB;
        if (crystal || d.plate === 'etch') {
          const m = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false })); m.position.z = fz + .003; m.renderOrder = 2; g.add(m);
        } else {
          const fg = new THREE.ExtrudeGeometry(shapePath(new THREE.Shape(), d.shape, PW + .08, PH + .08), { depth: .03, bevelEnabled: false, curveSegments: 16 });
          const fr = new THREE.Mesh(fg, new THREE.MeshStandardMaterial({ color: s.frame, metalness: 1, roughness: .25 })); fr.position.z = fz; fr.castShadow = true; g.add(fr);
          const face = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), new THREE.MeshStandardMaterial({ map: tx, transparent: true, alphaTest: .5, metalness: s.metal ? .75 : .2, roughness: s.metal ? .32 : .3, envMapIntensity: s.metal ? 1.1 : .8 }));
          face.position.z = fz + .031; g.add(face);
        }
        if (side < 0) g.rotation.y = Math.PI;
        plaque.add(g); parts.push(g);
      }
      const baseMat = (d.body === 'walnut' || d.body === 'maple' || d.body === 'marble') ? mat(d.body) : mat('black');
      const base = new THREE.Mesh(new THREE.BoxGeometry(3.7, .34, 1.3), baseMat); base.position.y = -H / 2 - .19; base.castShadow = base.receiveShadow = true; root.add(base); parts.push(base);
      const slot = new THREE.Mesh(new THREE.BoxGeometry(3.2, .02, .34), new THREE.MeshStandardMaterial({ color: 0, roughness: 1 })); slot.position.y = -H / 2 - .019; root.add(slot); parts.push(slot);
      el.style.background = bgCss(d.bg);
      paintFront(); paintBack();
    }

    // --- cloth & confetti
    const clothGeo = new THREE.PlaneGeometry(4.6, 5.4, 30, 30);
    { const p = clothGeo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, Math.sin(x * 4.2) * .07 * (1 - (y + 2.7) / 6) + Math.sin(x * 9 + y) * .015); } clothGeo.computeVertexNormals(); }
    const cloth = new THREE.Mesh(clothGeo, new THREE.MeshStandardMaterial({ color: 0x6a1426, roughness: .75, metalness: .05, side: THREE.DoubleSide, transparent: true }));
    cloth.position.set(0, -.05, .55); cloth.visible = false; scene.add(cloth);
    const N = 260, cGeo = new THREE.BufferGeometry(), cPos = new Float32Array(N * 3), cVel = new Float32Array(N);
    const seed = () => { for (let i = 0; i < N; i++) { cPos[i * 3] = (Math.random() - .5) * 9; cPos[i * 3 + 1] = 3 + Math.random() * 5; cPos[i * 3 + 2] = (Math.random() - .5) * 4 + .5; cVel[i] = .6 + Math.random() * .9; } };
    cGeo.setAttribute('position', new THREE.BufferAttribute(cPos, 3));
    const dot = document.createElement('canvas'); dot.width = dot.height = 32;
    { const c = dot.getContext('2d'), g = c.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, 'rgba(255,240,200,1)'); g.addColorStop(.4, 'rgba(230,190,100,.9)'); g.addColorStop(1, 'rgba(230,190,100,0)'); c.fillStyle = g; c.fillRect(0, 0, 32, 32); }
    const conf = new THREE.Points(cGeo, new THREE.PointsMaterial({ size: .09, map: new THREE.CanvasTexture(dot), transparent: true, depthWrite: false, opacity: 0 })); scene.add(conf);

    // --- motion
    const ctl = new THREE.OrbitControls(cam, R.domElement);
    ctl.enableDamping = true; ctl.dampingFactor = .08; ctl.enablePan = false; ctl.minDistance = 4.2; ctl.maxDistance = 16; ctl.target.set(0, -.2, 0); ctl.maxPolarAngle = Math.PI * .58;
    let sway = true, baseY = 0, curY = 0, phase = 'idle', tr = 0, confT = -1, onRevealed = null;
    ctl.addEventListener('start', () => { sway = false; opts.onInteract && opts.onInteract(); });
    const fit = () => { const a = el.clientWidth / Math.max(1, el.clientHeight); return a < .8 ? Math.min(15, 9.8 / a * .72) : 9.6; };
    const front = () => { cam.position.set(0, .4, fit() * (opts.zoom || 1)); ctl.target.set(0, -.2, 0); ctl.update(); };
    const resize = () => { const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
    new ResizeObserver(() => { resize(); }).observe(el); resize(); front();
    const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
    const cl = x => Math.max(0, Math.min(1, x)), io = x => x < .5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2, eo = x => 1 - Math.pow(1 - x, 3);
    let last = performance.now();
    (function loop(now) {
      requestAnimationFrame(loop); const dt = Math.min(.05, (now - last) / 1000); last = now;
      if (phase === 'reveal') {
        const k = (now - tr) / 1000, a = io(cl(k / 1.7));
        cloth.position.y = -.05 + a * 6.5; cloth.rotation.x = -a * .5; cloth.material.opacity = 1 - cl((k - .9) / .8); cloth.visible = k < 1.8;
        spot.intensity = .22 + 1.38 * eo(cl((k - .3) / 1.3)); spotB.intensity = .1 + eo(cl((k - .3) / 1.3));
        curY = (1 - eo(cl((k - .9) / 3))) * -Math.PI * 2; root.rotation.y = curY;
        if (k > 1.6 && confT < 0) { confT = now; seed(); }
        if (k > 4) { phase = 'idle'; curY = 0; ctl.enabled = true; onRevealed && onRevealed(); }
      } else if (phase === 'idle') {
        curY += (baseY - curY) * Math.min(1, dt * 3);
        root.rotation.y = curY + (sway && !reduce ? Math.sin(now / 1000 * .45) * .3 : 0);
      }
      if (confT >= 0) {
        const ck = (now - confT) / 1000; conf.material.opacity = ck < 6 ? .95 : Math.max(0, .95 - (ck - 6) / 1.5);
        for (let i = 0; i < N; i++) { cPos[i * 3 + 1] -= cVel[i] * dt; cPos[i * 3] += Math.sin(now / 600 + i) * dt * .15; }
        cGeo.attributes.position.needsUpdate = true; if (ck > 7.6) confT = -1;
      }
      ctl.update(); R.render(scene, cam);
    })(last);

    let repaintT;
    const api = {
      set(o) { if (o.content) st.content = { ...o.content }; if (o.design) st.design = { ...st.design, ...o.design }; if (o.messages) st.messages = o.messages; if ('serial' in o) st.serial = o.serial; if ('emptyBack' in o) st.emptyBack = o.emptyBack; build(); },
      setContent(cn) { st.content = { ...cn }; clearTimeout(repaintT); repaintT = setTimeout(paintFront, 100); },
      setDesign(dz) { st.design = { ...st.design, ...dz }; build(); },
      setMessages(m, serial) { st.messages = m || []; if (serial !== undefined) st.serial = serial; paintBack(); paintFront(); },
      flip(toBack) { baseY = toBack ? Math.PI : 0; sway = true; front(); },
      front() { baseY = 0; sway = true; front(); },
      close() { phase = 'closed'; cloth.visible = true; cloth.position.y = -.05; cloth.rotation.x = 0; cloth.material.opacity = 1; spot.intensity = .22; spotB.intensity = .1; root.rotation.y = curY = baseY = 0; conf.material.opacity = 0; ctl.enabled = false; },
      reveal(cb) { onRevealed = cb; front(); if (reduce) { api.showNow(); cb && cb(); return; } tr = performance.now(); phase = 'reveal'; },
      showNow() { phase = 'idle'; cloth.visible = false; spot.intensity = 1.6; spotB.intensity = 1.1; ctl.enabled = true; },
      repaint() { paintFront(); paintBack(); },
      async snapshot(lines = []) {
        R.render(scene, cam);
        const w = R.domElement.width, h = R.domElement.height, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
        const cs = BG[st.design.bg] || BG.forest, g = x.createRadialGradient(w / 2, h * .2, 0, w / 2, h * .2, Math.max(w, h));
        g.addColorStop(0, cs[0]); g.addColorStop(.45, cs[1]); g.addColorStop(1, cs[2]); x.fillStyle = g; x.fillRect(0, 0, w, h);
        x.drawImage(R.domElement, 0, 0); x.textAlign = 'center';
        if (lines[0]) { x.fillStyle = '#efe8d6'; x.font = `700 ${Math.round(Math.min(w, h * .75) * .05)}px "Nanum Myeongjo", serif`; x.fillText(lines[0], w / 2, h * .08); }
        if (lines[1]) { x.fillStyle = '#b3ae9e'; x.font = `400 ${Math.round(Math.min(w, h * .75) * .03)}px "Noto Sans KR", sans-serif`; x.fillText(lines[1], w / 2, h * .08 + Math.min(w, h * .75) * .055); }
        return c;
      }
    };
    build();
    if (document.fonts) Promise.all(['800 60px "Nanum Myeongjo"', '400 40px "Nanum Myeongjo"', '700 40px "Noto Sans KR"', '400 40px "Noto Sans KR"', '400 40px "Nanum Pen Script"'].map(f => document.fonts.load(f))).then(() => api.repaint(), () => {});
    return api;
  }
  window.Plaque3D = { create, bgCss };
})();
