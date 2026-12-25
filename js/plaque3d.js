/* 마음패 3D 엔진 — 파라미터형 감사패 (재질·명판·글꼴·장식·모양·배경)
   window.Plaque3D.create(el) → { set, setDesign, setContent, setMessages, flip, front, close, reveal, showNow, snapshot } */
(function () {
  const TW = 1000, TH = 1360, PW = 2.5, PH = 3.4, U = PW / TW;
  const W = 3, H = 4, D = 0.26;
  const PS = {
    gold: { bg: ['#e9cf84', '#c49a45', '#f1d98f', '#b88d3a'], ink: '#24180a', hi: 'rgba(255,246,214,.38)', acc: '#4a3412', frame: 0xc9a24f, metal: true },
    silver: { bg: ['#eef0f3', '#bfc4cb', '#f4f5f7', '#a9aeb6'], ink: '#0b0e13', heavy: true, hi: 'rgba(255,255,255,.45)', acc: '#161b22', frame: 0xc7ccd3, metal: true },
    rose: { bg: ['#f3d2c1', '#d9a08a', '#f6dccd', '#c98c76'], ink: '#34140b', hi: 'rgba(255,240,230,.4)', acc: '#5e2e1f', frame: 0xd7a38c, metal: true },
    bronze: { bg: ['#d9a66f', '#a06c3a', '#e2b37f', '#93602f'], ink: '#1c0d05', heavy: true, hi: 'rgba(255,228,190,.36)', acc: '#4a2810', frame: 0xb27a46, metal: true },
    blackgold: { bg: ['#151517', '#0c0c0e', '#1b1b1e', '#0a0a0b'], ink: '#ecca7a', hi: null, acc: '#d1ad5c', frame: 0xc9a24f, metal: false },
    etch: { bg: null, ink: 'rgba(255,255,255,.97)', hi: null, glow: 'rgba(170,225,255,.75)', acc: 'rgba(235,248,255,.8)', frame: 0, metal: false }
  };
  const FONTS = {
    myeongjo: { fam: '"Nanum Myeongjo", serif', b: 800, r: 400, k: 1 },
    gothic: { fam: '"Noto Sans KR", sans-serif', b: 700, r: 400, k: .94 },
    hand: { fam: '"Nanum Pen Script", cursive', b: 400, r: 400, k: 1.32 }
  };
  const BG = {
    forest: ['#25382f', '#14201b', '#0b110e'], night: ['#222b45', '#10141f', '#07090f'],
    wine: ['#4a1f2a', '#24101a', '#12080c'], dawn: ['#5a4e44', '#2e2823', '#161311'], green: ['#2f5a3a', '#183424', '#0b1a11']
  };
  // 분류별 전용 장식 (제목으로 고름). 금빛 선화 PNG를 밝은 금속판에는 각인색으로 물들여 음각처럼 얹는다
  const ORN_IMG = { '승진축하패': 'promo-1', '취임축하패': 'promo-2', '영전축하패': 'promo-3', '월척패': 'fish-3', '대물패': 'fish-1', '기록패': 'fish-2', '완등패': 'mountain-1', '등정패': 'mountain-2', '종주패': 'mountain-3' };
  const REC_T = /^(월척패|대물패|기록패|완등패|등정패|종주패)$/, FAM_T = /^(환갑|칠순|팔순|결혼|생신).*패$/;
  const ORN_BASE = (() => { try { return new URL('../ornaments/web/', document.currentScript.src).href; } catch (e) { return '/ornaments/web/'; } })();
  const IMG = {}, TINT = {};
  function ornImg(key, cb) {
    let e = IMG[key];
    if (!e) { e = IMG[key] = { img: new Image(), ok: false, cbs: [] }; e.img.onload = () => { e.ok = true; e.cbs.splice(0).forEach(f => { try { f(); } catch (x) { } }); }; e.img.src = ORN_BASE + key + '.png'; }
    if (e.ok) return e.img; if (cb && !e.cbs.includes(cb)) e.cbs.push(cb); return null;
  }
  function tinted(key, img, col) {
    const k = key + col; if (TINT[k]) return TINT[k];
    const cv = document.createElement('canvas'); cv.width = img.naturalWidth; cv.height = img.naturalHeight; const c = cv.getContext('2d');
    c.drawImage(img, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = col; c.fillRect(0, 0, cv.width, cv.height);
    return TINT[k] = cv;
  }
  function ribbonRose(c, col, cx, cy, k) {
    // 리본 매듭 + 양옆 장미 두 송이 (부모님·가족 기념패)
    c.save(); c.translate(cx, cy); c.scale(k, k); c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 4; c.lineJoin = 'round'; c.lineCap = 'round';
    for (const s of [-1, 1]) {
      c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(s * 40, -46, s * 92, -40, s * 82, -4); c.bezierCurveTo(s * 76, 22, s * 36, 14, 0, 0); c.stroke();
      c.beginPath(); c.moveTo(s * 6, 8); c.quadraticCurveTo(s * 26, 40, s * 20, 70); c.lineTo(s * 34, 60); c.lineTo(s * 40, 74); c.quadraticCurveTo(s * 44, 38, s * 14, 6); c.stroke();
      const rx = s * 150, ry = 6;
      c.beginPath(); c.arc(rx, ry, 30, 0, Math.PI * 2); c.stroke();
      c.beginPath(); for (let a = 0; a < Math.PI * 5; a += .2) { const r = 3 + a * 1.55; c.lineTo(rx + Math.cos(a) * r, ry + Math.sin(a) * r * .9); } c.stroke();
      for (const [lx, ly, ang] of [[s * 104, 22, s * .5], [s * 192, 24, -s * .5]]) { c.save(); c.translate(lx, ly); c.rotate(ang); c.beginPath(); c.ellipse(0, 0, 19, 8, 0, 0, Math.PI * 2); c.fill(); c.restore(); }
    }
    c.beginPath(); c.ellipse(0, 2, 13, 11, 0, 0, Math.PI * 2); c.fill();
    c.restore();
  }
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
  // 낱말이 중간에서 끊기지 않게 띄어쓰기에서 줄을 바꿈 (한 낱말이 너무 길면 글자 단위로)
  function wrapWords(c, text, maxW) {
    const out = [];
    for (const para of String(text || '').split('\n')) {
      let line = '';
      for (const w of para.split(' ')) { const t = line ? line + ' ' + w : w; if (c.measureText(t).width <= maxW) { line = t; continue; } if (line) out.push(line); const p = wrap(c, w, maxW); out.push(...p.slice(0, -1)); line = p[p.length - 1]; }
      out.push(line);
    }
    return out;
  }
  function star(c, x, y, R) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? R * .45 : R; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } c.closePath(); c.fill(); }
  function golfMark(c, col, x, y, k = 1) {
    c.save(); c.translate(x, y); c.scale(k, k); c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 3;
    c.beginPath(); c.moveTo(-6, 26); c.lineTo(-6, -34); c.stroke();
    c.beginPath(); c.moveTo(-6, -34); c.lineTo(30, -24); c.lineTo(-6, -14); c.closePath(); c.fill();
    c.beginPath(); c.ellipse(-6, 28, 26, 6, 0, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.arc(18, 20, 7, 0, Math.PI * 2); c.fill(); c.restore();
  }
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
    const st = { kind: 'plaque', witness: 0, content: {}, design: { body: 'walnut', plate: 'gold', font: 'myeongjo', orn: 'classic', shape: 'rect', bg: 'forest' }, messages: [], serial: '', emptyBack: '' };
    el.style.background = bgCss(st.design.bg);
    // 기기 성능에 따라 품질 단계 선택 (저사양 폰은 가벼운 효과로)
    const low = opts.low != null ? opts.low : ((navigator.deviceMemory && navigator.deviceMemory <= 3) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4));
    const R = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
    R.setPixelRatio(Math.min(devicePixelRatio, low ? 1.5 : 2)); R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.NeutralToneMapping; R.toneMappingExposure = 1.18;
    R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap;
    R.domElement.style.cssText = 'display:block;width:100%;height:100%;touch-action:none';
    el.appendChild(R.domElement);
    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, .1, 100);
    // 스튜디오 조명 환경 (금속·유리 반사용) + 키 조명·뒷조명·윤곽광
    {
      // 어두운 전시장 + 소프트박스 조명판: 금속의 대비를 살리는 반사 환경
      const es = new THREE.Scene();
      es.add(new THREE.Mesh(new THREE.BoxGeometry(20, 20, 20), new THREE.MeshBasicMaterial({ color: 0x141b18, side: THREE.BackSide })));
      const add = (w, h, x, y, z, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(i, i, i), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); es.add(m); };
      add(8, 3, 0, 9, 3, 3.2); add(3, 8, -9, 2, 4, 1.7); add(3, 8, 9, 1, 5, 1.3); add(10, 1.6, 0, -2, 9, .7); add(14, 7, 0, 1.5, 9, .78); add(8, 3, 0, 6, -8, 1.5); add(2, 6, 6, 3, -6, .9);
      scene.environment = new THREE.PMREMGenerator(R).fromScene(es, .035).texture;
    }
    const PI = Math.PI, SPOT = 1.75 * PI, SPOTB = 1.15 * PI;
    scene.add(new THREE.HemisphereLight(0xfffaf2, 0x1a2420, .4 * PI));
    const spot = new THREE.SpotLight(0xfffaf0, SPOT, 30, .5, .55, 0); spot.position.set(2.5, 8, 6); spot.castShadow = true; spot.shadow.mapSize.set(low ? 1024 : 2048, low ? 1024 : 2048); spot.shadow.bias = -.0004; spot.shadow.normalBias = .02; spot.shadow.radius = 4; scene.add(spot);
    const spotB = new THREE.SpotLight(0xfffaf0, SPOTB, 30, .5, .55, 0); spotB.position.set(-2.5, 7, -6); scene.add(spotB);
    const rim = new THREE.DirectionalLight(0xbfd8ff, .35 * PI); rim.position.set(-5, 3, -4); scene.add(rim);
    const gnd = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), new THREE.ShadowMaterial({ opacity: .5 })); gnd.rotation.x = -Math.PI / 2; gnd.position.y = -2.38; gnd.receiveShadow = true; scene.add(gnd);
    // 진열장 핀 조명이 바닥에 만드는 빛 웅덩이
    const pcv = document.createElement('canvas'); pcv.width = pcv.height = 256; { const c = pcv.getContext('2d'), g = c.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(.45, 'rgba(255,255,255,.28)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 256, 256); }
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(8, 4.2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(pcv), transparent: true, depthWrite: false, opacity: .2, color: 0xfff1dc }));
    pool.rotation.x = -Math.PI / 2; pool.position.set(.3, -2.375, .1); scene.add(pool);
    const MOOD = {
      forest: { key: 0xfff3e2, rim: 0xc9dcff, rimI: .4, pool: 0xffe9c8 },
      green: { key: 0xfff0d6, rim: 0xffe0a8, rimI: .55, pool: 0xfff0c0 },
      night: { key: 0xf1f5ff, rim: 0x8db6ff, rimI: .75, pool: 0xcfe0ff },
      wine: { key: 0xffeedd, rim: 0xffc29a, rimI: .5, pool: 0xffd8c0 },
      dawn: { key: 0xfff6ee, rim: 0xe6ecff, rimI: .45, pool: 0xfff1e4 }
    };
    const root = new THREE.Group(), plaque = new THREE.Group(); root.add(plaque); scene.add(root); plaque.position.y = .02; plaque.rotation.x = -.06;
    const mk = () => { const c = document.createElement('canvas'); c.width = TW; c.height = TH; return c; };
    const fCv = mk(), bCv = mk();
    const tex = cv => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = R.capabilities.getMaxAnisotropy(); return t; };
    const texF = tex(fCv), texB = tex(bCv);
    const doneF = () => { texF.needsUpdate = true; }, doneB = () => { texB.needsUpdate = true; };
    const parts = [];

    // --- materials
    const texCache = {};
    function woodTex(a, b) {
      const k = a + b; if (texCache[k]) return texCache[k];
      const N = 1024, cv = document.createElement('canvas'); cv.width = cv.height = N; const c = cv.getContext('2d');
      const g = c.createLinearGradient(0, 0, N, 0); g.addColorStop(0, a); g.addColorStop(.5, b); g.addColorStop(1, a); c.fillStyle = a; c.fillRect(0, 0, N, N);
      for (let band = 0; band < 9; band++) { c.globalAlpha = .08; c.fillStyle = band % 2 ? b : '#ffffff'; c.fillRect((band * 131) % N, 0, 40 + (band * 23) % 70, N); }
      for (let i = 0; i < 260; i++) {
        const x = (i * 61.7) % N; c.strokeStyle = b; c.globalAlpha = .1 + ((i * 37) % 30) / 100; c.lineWidth = .8 + (i % 5) * .55; c.beginPath();
        for (let y = 0; y <= N; y += 12) { const xx = x + Math.sin(y / 110 + i * .7) * 9 + Math.sin(y / 29 + i * 3) * 1.6; y ? c.lineTo(xx, y) : c.moveTo(xx, y); }
        c.stroke();
      }
      c.globalAlpha = .18; c.fillStyle = '#000'; for (let i = 0; i < 2600; i++) c.fillRect((i * 389) % N, (i * 727) % N, 1, 2 + (i % 4));
      c.globalAlpha = 1; const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.repeat.set(.33, .25); t.anisotropy = 8;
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
      const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.repeat.set(.3, .25);
      return texCache.marble = t;
    }
    function mat(kind) {
      if (kind === 'walnut') return new THREE.MeshPhysicalMaterial({ map: woodTex('#4b2a17', '#28150a'), roughness: .48, clearcoat: .55, clearcoatRoughness: .22, envMapIntensity: .7 });
      if (kind === 'maple') return new THREE.MeshPhysicalMaterial({ map: woodTex('#cfa979', '#a37a48'), roughness: .48, clearcoat: .5, clearcoatRoughness: .22, envMapIntensity: .7 });
      if (kind === 'marble') return new THREE.MeshPhysicalMaterial({ map: marbleTex(), roughness: .18, clearcoat: .8, clearcoatRoughness: .1, envMapIntensity: .9 });
      // 크리스탈: 배경이 그대로 비치는 맑은 유리 + 강한 표면 반사
      if (kind === 'crystal') return new THREE.MeshPhysicalMaterial({ color: 0xf4fbff, metalness: 0, roughness: .015, transparent: true, opacity: .09, clearcoat: 1, clearcoatRoughness: .01, specularIntensity: 1, ior: 1.5, envMapIntensity: 4.2, depthWrite: false, side: THREE.DoubleSide, flatShading: true });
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
      if (orn === 'golf') for (const [x, y] of [[100, TH - 100], [TW - 100, TH - 100]]) { c.beginPath(); c.arc(x, y, 9, 0, Math.PI * 2); c.fill(); }
      if (orn === 'star') for (const [x, y] of [[110, TH - 110], [TW - 110, TH - 110]].concat(kind === 'arch' ? [] : [[110, 110], [TW - 110, 110]])) star(c, x, y, 16);
      c.textBaseline = 'alphabetic';
    }
    // 한글 웹폰트는 글자 묶음별로 나눠 받는다. 캔버스에 쓰는 글자의 묶음을 미리 받아야 다른 글꼴로 섞여 그려지지 않는다
    // (글꼴 파일은 글자 묶음마다 따로 오므로, 하나가 늦거나 실패해도 도착한 것부터 다시 그린다)
    const GL = new Map(); let glT, glR, glTry = 0, glRe;
    function needGlyphs(font, txt) {
      if (!document.fonts || !txt) return;
      const k = font.replace(/\d+px/, '40px'), prev = GL.get(k) || ''; let add = '';
      for (const ch of String(txt)) if (ch.trim() && !prev.includes(ch) && !add.includes(ch)) add += ch;
      if (!add) return; GL.set(k, prev + add); clearTimeout(glT); glT = setTimeout(loadGlyphs, 0);
    }
    const glyphsIn = () => { clearTimeout(glR); glR = setTimeout(() => repaintAll(), 40); };
    function loadGlyphs() {
      clearTimeout(glT);
      // check()는 브라우저에 따라 아직 안 온 묶음도 왔다고 답할 때가 있어 믿지 않고 늘 load()로 기다린다 (이미 있으면 바로 끝남)
      const ps = []; for (const [k, t] of GL) { try { ps.push(document.fonts.load(k, t).then(glyphsIn, refetchGlyphs)); } catch (e) { } }
      return Promise.all(ps);
    }
    // 받다가 실패한 묶음은 브라우저가 다시 받지 않으므로, 글꼴 스타일시트를 한 번 더 붙여 다시 받는다 (최대 2번. 그래도 안 오면 기본 글꼴로 보임)
    function refetchGlyphs() {
      if (glRe || glTry >= 2) return; glTry++;
      glRe = setTimeout(() => {
        glRe = 0; const L = document.querySelector('link[rel=stylesheet][href*="Nanum"]'); if (!L) return;
        const n = L.cloneNode(); n.onload = loadGlyphs; document.head.append(n);
      }, 1500 * glTry);
    }
    // 화면이 그려진 뒤에 도착한 글꼴 묶음이 있으면 언제든 다시 그린다
    if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', glyphsIn);
    // 사진·미리보기 그림을 뜨기 전에 글꼴을 기다림 (최대 3초)
    const glyphsReady = () => Promise.race([loadGlyphs(), new Promise(r => setTimeout(r, 3000))]).then(() => { clearTimeout(glR); repaintAll(); });
    function writer(c, s) {
      // 가독성: 작은 글자는 획을 살짝 두껍게, 각인 하이라이트는 은은하게, 크리스탈은 빛나는 각인
      return (txt, y, font, x = TW / 2, al = 'center') => {
        needGlyphs(font, txt); c.font = font; c.textAlign = al; const px = +(font.match(/(\d+)px/) || [0, 40])[1];
        if (s.hi) { c.fillStyle = s.hi; c.fillText(txt, x + 1.5, y + 1.5); }
        if (s.glow) { c.save(); c.shadowColor = s.glow; c.shadowBlur = px * .35; c.fillStyle = s.ink; c.fillText(txt, x, y); c.restore(); }
        c.fillStyle = s.ink; c.fillText(txt, x, y);
        if (px <= 44 || (s.heavy && px <= 130)) { c.lineWidth = s.heavy ? (px <= 30 ? 1.4 : px <= 70 ? 1.6 : 2) : px <= 30 ? 1.1 : .8; c.strokeStyle = s.ink; c.lineJoin = 'round'; c.strokeText(txt, x, y); }
      };
    }
    function underTitle(c, s, y) {
      const orn = st.design.orn; c.strokeStyle = s.acc; c.fillStyle = s.acc;
      if (orn === 'laurel') return laurel(c, s.acc, y - 10);
      if (orn === 'golf') { c.lineWidth = 2; c.beginPath(); c.moveTo(TW / 2 - 200, y); c.lineTo(TW / 2 - 40, y); c.moveTo(TW / 2 + 40, y); c.lineTo(TW / 2 + 200, y); c.stroke(); return golfMark(c, s.acc, TW / 2 + 4, y - 4, .75); }
      if (orn === 'none') return;
      c.lineWidth = 2; c.beginPath(); c.moveTo(TW / 2 - 200, y); c.lineTo(TW / 2 - 26, y); c.moveTo(TW / 2 + 26, y); c.lineTo(TW / 2 + 200, y); c.stroke();
      if (orn === 'star') star(c, TW / 2, y, 14); else { c.save(); c.translate(TW / 2, y); c.rotate(Math.PI / 4); c.fillRect(-8, -8, 16, 16); c.restore(); }
    }
    const repaintAll = () => { paintFront(); paintBack(); };
    const titleKey = () => (st.content.title || '').replace(/\s/g, '');
    function crestKind() { if (st.kind === 'golf') return null; const T = titleKey(); return ORN_IMG[T] ? 'img' : FAM_T.test(T) ? 'family' : null; }
    function drawCrest(c, s, cx, cy, maxW, maxH) {
      const k = crestKind(); if (!k) return false;
      if (k === 'family') { ribbonRose(c, s.acc, cx, cy + maxH * .28, Math.min(maxW / 440, maxH / 120)); return true; }
      const key = ORN_IMG[titleKey()], img = ornImg(key, repaintAll); if (!img) return true;
      const r = Math.min(maxW / img.naturalWidth, maxH / img.naturalHeight), w = img.naturalWidth * r, h = img.naturalHeight * r, x = cx - w / 2, y = cy - h / 2;
      const p = st.design.plate;
      if (p === 'blackgold') { c.drawImage(img, x, y, w, h); }
      else if (p === 'etch') { c.save(); c.shadowColor = s.glow; c.shadowBlur = 10; c.drawImage(tinted(key, img, '#ffffff'), x, y, w, h); c.restore(); }
      else { c.save(); if (s.hi) c.drawImage(tinted(key, img, s.hi), x + 2, y + 2, w, h); c.shadowColor = 'rgba(0,0,0,.25)'; c.shadowBlur = 2; c.shadowOffsetY = -1; c.drawImage(tinted(key, img, s.acc), x, y, w, h); if (p === 'silver' || p === 'rose' || p === 'bronze') { c.shadowColor = 'transparent'; c.drawImage(tinted(key, img, s.acc), x, y, w, h); } c.restore(); }
      return true;
    }
    function wreath(c, col, cx, cy, k) { c.save(); c.translate(cx, cy); c.scale(k, k); c.translate(-TW / 2, -cy); laurel(c, col, cy); c.restore(); c.fillStyle = col; star(c, cx, cy - 6, 20); }
    // 골프 기록 읽기는 js/golf.js (없으면 예전처럼 golf.type만 봄)
    function golfInfo() {
      const C = st.content, G = C.golf || {}, K = globalThis.MaeumGolf, has = (G.card || []).some(v => typeof v === 'number');
      if (!K) { const h = G.type === 'holeinone' || G.type === 'eagle'; return { hole: h, label: G.type === 'best' ? '라이프 베스트' : G.type === 'eagle' ? '이글' : h ? '홀인원' : '싱글', f: null, has }; }
      const x = K.info(C); return { hole: !!K.TYPES[x.type].hole, label: K.label(C), f: has && x.par ? K.read(x.par, G.card) : null, has };
    }
    // 타수 한 칸: 이글보다 좋으면 채운 동그라미, 버디는 빈 동그라미
    function scoreCell(c, s, t, f, i, x, y, px) {
      const v = f.card[i]; if (v == null) return; const d = v === 1 ? -9 : v - f.par[i], r = px * .72, cy = y - px * .35;
      if (d <= -1) {
        c.beginPath(); c.arc(x, cy, r, 0, Math.PI * 2);
        if (d <= -2) {
          c.fillStyle = s.ink; c.fill(); const font = F('b', px), dark = st.design.plate === 'blackgold' || st.design.plate === 'etch';
          needGlyphs(font, String(v)); c.font = font; c.textAlign = 'center'; c.fillStyle = dark ? '#14181a' : '#fff6dc'; c.fillText(String(v), x, y); return;
        }
        c.strokeStyle = s.ink; c.lineWidth = 2.5; c.stroke();
      }
      t(String(v), y, F('b', px), x);
    }
    function paintGolfFront() {
      const s = PS[st.design.plate] || PS.gold, c = fCv.getContext('2d'), t = writer(c, s), C = st.content, G = C.golf || {}, off = st.design.shape === 'arch' ? 50 : 0;
      const I = golfInfo(), sans = '"Noto Sans KR", sans-serif', fitF = (txt, w, px, max) => { c.font = F(w, px); const m = c.measureText(txt).width; return F(w, m > max ? Math.floor(px * max / m) : px); };
      ground(c, s);
      c.save(); c.globalAlpha = st.design.plate === 'etch' ? .06 : .045; golferIcon(c, s.acc, TW / 2 + 10, 760 + off, 3.4); c.restore();
      const T0 = C.title || '싱 글 패', cd = !!I.f, Y = cd ? { t: 205, u: 252, n: 334, b: 508, l: 566, p: 618 } : { t: 220, u: 268, n: 352, b: 555, l: 625, p: 700 }, bp = cd ? 168 : 190;
      const lau = cd && st.design.orn === 'laurel'; // 월계수 잎이 긴 제목·이름을 덮지 않게
      t(T0, Y.t + off, fitF(T0, 'b', 110, lau ? 480 : 780)); underTitle(c, s, Y.u + off);
      t(C.name || '', Y.n + (lau ? 22 : 0) + off, F('b', lau ? 54 : 60));
      const big = (txt, small) => { c.font = F('b', bp); const w = c.measureText(txt).width; c.font = F('r', 54); const w2 = small ? c.measureText(small).width + 10 : 0; const x0 = TW / 2 - (w + w2) / 2; t(txt, Y.b + off, F('b', bp), x0, 'left'); if (small) t(small, Y.b + off, F('r', 54), x0 + w + 10, 'left'); };
      if (I.hole) { if (String(G.hole || '').trim()) big(String(G.hole).trim(), '번 홀'); }
      else if (String(G.score || '').trim()) big(String(G.score).trim(), '타');
      const lab = [I.label, I.hole && G.dist && (G.dist + (/[a-z가-힣]/i.test(G.dist) ? '' : 'm')), I.hole && G.iron].filter(Boolean).join(' · ');
      c.font = `600 32px ${sans}`; const lw = c.measureText(lab).width; t(lab, Y.l + off, `600 ${lw > 800 ? Math.floor(32 * 800 / lw) : 32}px ${sans}`);
      const place = [G.club, G.course].filter(Boolean).join(' · ');
      let top0, box;
      if (cd) {
        const pd = [place, C.date].filter(Boolean).join(' · '); t(pd, Y.p + off, fitF(pd, 'r', 34, 800));
        // 앞면 홀별 스코어: 전반·후반 두 줄
        const f = I.f, x0 = 110, cw = (TW - 220) / 10;
        for (let b = 0; b < 2; b++) {
          const y = 645 + off + b * 92, s0 = b * 9; c.save(); c.globalAlpha = .55; c.strokeStyle = s.acc; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x0, y); c.lineTo(TW - x0, y); if (b) { c.moveTo(x0, y + 92); c.lineTo(TW - x0, y + 92); } c.stroke(); c.restore();
          for (let i = 0; i < 9; i++) { const x = x0 + (i + .5) * cw; t(String(s0 + i + 1), y + 26, `500 20px ${sans}`, x); scoreCell(c, s, t, f, s0 + i, x, y + 73, 38); }
          const sm = b ? f.inn : f.out; t(b ? '후반' : '전반', y + 26, `700 20px ${sans}`, x0 + 9.5 * cw); t(sm ? String(sm) : '', y + 73, F('b', 38), x0 + 9.5 * cw);
        }
        top0 = 845 + off; box = (G.mates ? 1068 : 1105) - top0;
      } else { t(place, 700 + off, F('r', 40)); t(C.date || '', 752 + off, F('r', 32)); top0 = 790 + off; box = 230 - off; }
      let fs = 36, lines;
      for (; fs >= 24; fs -= 2) { c.font = F('r', fs); lines = wrapWords(c, C.body, 720); if (lines.length * fs * 1.6 <= box && !(cd && fs > 28 && lines.length > 1 && lines[lines.length - 1].length < 5)) break; }
      const lh = fs * 1.6, top = top0 + (box - lines.length * lh) / 2 + fs; lines.forEach((l, i) => t(l, top + i * lh, F('r', fs)));
      if (G.mates) t('동반자  ' + G.mates, TH - 250, F('r', 32));
      t(C.from || '', TH - 185, F('b', 44));
      const badge = [st.serial, st.witness ? `동반자 확인 ${st.witness}명` : ''].filter(Boolean).join('   ·   ');
      if (badge) t(badge, TH - 105, '500 24px "Noto Sans KR", sans-serif');
      doneF();
    }
    function paintFront() {
      if (st.kind === 'golf') return paintGolfFront();
      const s = PS[st.design.plate] || PS.gold, c = fCv.getContext('2d'), t = writer(c, s), C = st.content, off = st.design.shape === 'arch' ? 60 : 0;
      ground(c, s);
      const cr = !!crestKind(), rec = REC_T.test(titleKey());
      if (cr) drawCrest(c, s, TW / 2, 205 + off, 340, 290);
      const ty = cr ? 425 + off : 250 + off;
      const T0 = C.title || '감 사 패'; let tfs = cr ? 92 : 120;
      // 월계수 끝(가운데서 ±270)이 긴 제목 글자 아래를 덮지 않게, 장식 있는 패의 긴 제목은 폭 480 안으로 줄임
      if (cr && st.design.orn === 'laurel') { c.font = F('b', tfs); const w = c.measureText(T0).width; if (w > 480) tfs = Math.max(68, Math.floor(tfs * 480 / w)); }
      t(T0, ty, F('b', tfs)); underTitle(c, s, ty + (cr ? 38 : 50));
      let top0;
      if (rec) {
        // 기록패: 이름 먼저, 기록(어종·크기 / 산·코스)은 따로 크게
        const ny = ty + (cr ? 150 : 190); t(C.name || '', ny, F('b', 66));
        const R0 = String(C.role || '').trim(); c.font = F('r', 50);
        let rl = !R0 ? [] : c.measureText(R0).width <= 780 ? [R0] : (i => i > 0 ? [R0.slice(0, i), R0.slice(i + 3)] : wrap(c, R0, 780).slice(0, 2))(R0.indexOf(' · '));
        rl.forEach((l, i) => t(l, ny + 72 + i * 58, F('r', 50)));
        top0 = ny + 72 + rl.length * 58 + (rl.length ? -4 : -40);
      } else {
        // 월계수 장식은 제목 아래로 길게 내려와 부제(직함) 줄을 덮으므로 부제·이름을 조금 내림
        const lr = cr && st.design.orn === 'laurel';
        if (C.role) t(C.role, ty + (cr ? (lr ? 130 : 112) : 155), F('r', 38));
        const ny = ty + (cr ? (lr ? 206 : 188) : 235); t(C.name || '', ny, F('b', 66)); top0 = ny + (cr ? 85 : 95);
      }
      let fs = 46, lines; const box = Math.max(220, (cr ? 1035 : 1020) - top0);
      for (; fs >= 28; fs -= 2) { c.font = F('r', fs); lines = wrap(c, C.body, 740); if (lines.length * fs * 1.7 <= box) break; }
      const lh = fs * 1.7, top = top0 + (box - lines.length * lh) / 2 + fs;
      lines.forEach((l, i) => t(l, top + i * lh, F('r', fs)));
      t(C.date || '', TH - 290, F('r', 38)); t(C.from || '', TH - 205, F('b', 50));
      if (st.serial) t(st.serial, TH - 105, '500 24px "Noto Sans KR", sans-serif');
      doneF();
    }
    function paintBack() {
      const s = PS[st.design.plate] || PS.gold, c = bCv.getContext('2d'), t = writer(c, s), off = st.design.shape === 'arch' ? 70 : 0;
      ground(c, s);
      const card = st.kind === 'golf' && ((st.content.golf || {}).card || []).some(v => typeof v === 'number');
      let top = 320 + off;
      if (card) {
        const sc = st.content.golf.card, x0 = 95, cw = (TW - 190) / 10, sum = a => a.reduce((p, v) => p + (typeof v === 'number' ? v : 0), 0);
        t('스코어카드', 160 + off, F('b', 64)); underTitle(c, s, 200 + off);
        const f = golfInfo().f, rows = f ? [36, 68, 122] : [44, 110], hT = rows[rows.length - 1], pitch = f ? 134 : 125; let base = 540;
        [[0, 'OUT'], [9, 'IN']].forEach(([st0, lab], b) => {
          const y = 240 + off + b * pitch, row = sc.slice(st0, st0 + 9), sans = '"Noto Sans KR", sans-serif';
          c.strokeStyle = s.acc; c.lineWidth = 1.5;
          for (let i = 0; i <= 10; i++) { c.beginPath(); c.moveTo(x0 + i * cw, y); c.lineTo(x0 + i * cw, y + hT); c.stroke(); }
          for (const yy of [0, ...rows]) { c.beginPath(); c.moveTo(x0, y + yy); c.lineTo(x0 + 10 * cw, y + yy); c.stroke(); }
          const hy = f ? 27 : 32, sy = f ? 109 : 92;
          for (let i = 0; i < 9; i++) {
            const x = x0 + i * cw + cw / 2; t(String(st0 + i + 1), y + hy, `500 24px ${sans}`, x);
            if (f) { t(String(f.par[st0 + i]), y + 60, `400 22px ${sans}`, x); scoreCell(c, s, t, f, st0 + i, x, y + sy, 36); }
            else { const v = row[i]; t(typeof v === 'number' ? String(v) : '', y + sy, F('b', 40), x); }
          }
          t(lab, y + hy, `700 22px ${sans}`, x0 + 9.5 * cw); if (f) t(`파 ${b ? f.parIn : f.parOut}`, y + 60, `400 20px ${sans}`, x0 + 9.5 * cw); t(String(sum(row) || ''), y + sy, F('b', f ? 36 : 40), x0 + 9.5 * cw);
        });
        if (f) {
          t(f.done ? `합계 ${f.total}타 · 파 ${f.parTotal}` : `${f.n}홀 합계 ${f.total}타`, 556 + off, F('b', 42));
          const cnt = [['홀인원', f.ace], ['알바트로스', f.albatross], ['● 이글', f.eagle], ['○ 버디', f.birdie], ['파', f.pars], ['보기', f.bogey]].filter(a => a[1].length).map(a => `${a[0]} ${a[1].length}`).join('   ');
          t(cnt, 598 + off, '500 26px "Noto Sans KR", sans-serif'); base = 582;
        } else t(`합계 ${sum(sc)}`, 540 + off, F('b', 44));
        t('함께한 마음', base + 75 + off, F('b', 40)); top = base + 110 + off;
      } else {
        // 뒷면 상단 장식: 분류 장식 → 골프 표시 → 월계관
        const bc = drawCrest(c, s, TW / 2, 190 + off, 340, 240);
        if (!bc && st.design.orn !== 'none') {
          if (st.kind === 'golf') golfMark(c, s.acc, TW / 2, 175 + off, 1.7);
          else if (st.design.orn === 'laurel') { c.fillStyle = s.acc; star(c, TW / 2, 170 + off, 26); star(c, TW / 2 - 70, 190 + off, 15); star(c, TW / 2 + 70, 190 + off, 15); }
          else wreath(c, s.acc, TW / 2, 185 + off, .62);
        }
        const by = bc ? 385 : 330; t('함께한 마음들', by + off, F('b', 74)); underTitle(c, s, by + 48 + off); top = by + 100 + off;
      }
      const list = st.messages, bottom = TH - 130, avail = bottom - top;
      if (!list.length) { const e = st.emptyBack || '아직 남겨진 한마디가 없습니다'; t(e, top + avail / 2, F('r', card ? 32 : 38)); doneB(); return; }
      let fs = 40, shown = list.length, blocks = [];
      const layout = (f, n) => { c.font = F('r', f); let h = 0; const b = list.slice(0, n).map(m => { const ls = wrap(c, m.body || '', 780); const bh = ls.length * f * 1.5 + f * 2.1; h += bh; return { ls, bh, sig: m.sig || '', w: !!m.witness }; }); return { b, h: h + (n < list.length ? f * 1.6 : 0) }; };
      for (;;) { const L = layout(fs, shown); if (L.h <= avail) { blocks = L.b; break; } if (fs > 24) { fs -= 2; continue; } shown--; if (shown < 1) { blocks = []; break; } }
      const more = list.length - shown, tot = blocks.reduce((a, b) => a + b.bh, 0) + (more ? fs * 1.6 : 0);
      let y = top + (avail - tot) / 2 + fs;
      for (const b of blocks) { b.ls.forEach(l => { t(l, y, F('r', fs)); y += fs * 1.5; }); t('— ' + b.sig + (b.w ? '  (동반자 확인)' : ''), y + fs * .1, F('b', fs * .8), TW - 150, 'right'); y += fs * 2.1; }
      if (more) t(`외 ${more}명의 마음이 더 있습니다`, y + fs * .4, F('r', fs * .8));
      doneB();
    }

    // --- golf props: putting-green base, dimpled ball on tee, waving flag pin, golfer medallion
    let flag = null, flagBase = null;
    function golferIcon(c, col, cx, cy, k) {
      // 피니시 자세 골퍼 실루엣 (200x200 기준): 왼발 축, 오른발 뒤꿈치 들고, 클럽은 등 뒤로
      c.save(); c.translate(cx, cy); c.scale(k, k); c.translate(-100, -100); c.fillStyle = col; c.strokeStyle = col; c.lineJoin = 'round'; c.lineCap = 'round';
      const P = pts => { c.beginPath(); c.moveTo(...pts[0]); for (const q of pts.slice(1)) c.lineTo(...q); c.closePath(); c.fill(); };
      c.beginPath(); c.arc(114, 30, 12.5, 0, Math.PI * 2); c.fill();                       // head
      P([[101, 23], [127, 22], [131, 26], [104, 28]]);                                       // cap brim
      P([[106, 42], [124, 44], [128, 54], [118, 106], [98, 104], [100, 60]]);               // torso (turned to target)
      P([[98, 100], [114, 104], [109, 146], [107, 184], [94, 184], [96, 146]]);             // lead leg straight
      P([[88, 184], [113, 183], [115, 191], [86, 191]]);                                    // lead foot
      P([[108, 100], [122, 104], [136, 138], [127, 146]]);                                  // trail thigh
      P([[127, 144], [137, 138], [145, 176], [137, 181]]);                                  // trail shin
      P([[136, 179], [147, 176], [151, 187], [139, 189]]);                                  // trail toe up
      P([[106, 46], [114, 50], [98, 30], [91, 27]]);                                        // lead arm to hands
      P([[122, 46], [129, 54], [102, 34], [96, 29]]);                                       // trail arm
      c.beginPath(); c.arc(95, 27, 5.5, 0, Math.PI * 2); c.fill();                          // hands
      c.lineWidth = 3.2; c.beginPath(); c.moveTo(95, 27); c.lineTo(160, 70); c.stroke();     // shaft behind back
      P([[157, 66], [170, 72], [168, 79], [155, 74]]);                                       // club head
      c.restore();
    }
    function medallionTex(s) {
      const cv = document.createElement('canvas'); cv.width = cv.height = 512; const c = cv.getContext('2d');
      const g = c.createRadialGradient(200, 180, 20, 256, 256, 280); g.addColorStop(0, '#f6e3a4'); g.addColorStop(.6, '#d2ab55'); g.addColorStop(1, '#9c7429');
      c.fillStyle = g; c.fillRect(0, 0, 512, 512);
      c.strokeStyle = 'rgba(70,48,12,.85)'; c.lineWidth = 10; c.beginPath(); c.arc(256, 256, 226, 0, Math.PI * 2); c.stroke();
      c.lineWidth = 3; c.beginPath(); c.arc(256, 256, 204, 0, Math.PI * 2); c.stroke();
      for (let i = 0; i < 36; i++) { const a = i / 36 * Math.PI * 2; c.fillStyle = 'rgba(70,48,12,.6)'; c.beginPath(); c.arc(256 + Math.cos(a) * 215, 256 + Math.sin(a) * 215, 3, 0, Math.PI * 2); c.fill(); }
      golferIcon(c, 'rgba(255,248,220,.45)', 259, 265, 1.72);
      golferIcon(c, '#3a2708', 255, 260, 1.72);
      const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
    }
    function dimpleTex() {
      const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512; const c = cv.getContext('2d');
      c.fillStyle = '#fff'; c.fillRect(0, 0, 1024, 512);
      for (let row = 0; row < 22; row++) { const y = 12 + row * 22.6, lat = (y / 512 - .5) * Math.PI, n = Math.max(6, Math.round(44 * Math.cos(lat)));
        for (let i = 0; i < n; i++) { const x = (i + (row % 2) * .5) / n * 1024, rx = 9 / Math.max(.25, Math.cos(lat)) * .9;
          const g = c.createRadialGradient(x, y, 0, x, y, 9); g.addColorStop(0, '#9a9a9a'); g.addColorStop(1, '#ffffff'); c.fillStyle = g; c.beginPath(); c.ellipse(x, y, Math.min(rx, 40), 9, 0, 0, Math.PI * 2); c.fill(); } }
      return new THREE.CanvasTexture(cv);
    }
    function greenTex() {
      const cv = document.createElement('canvas'); cv.width = cv.height = 256; const c = cv.getContext('2d');
      c.fillStyle = '#3f7a3c'; c.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 2600; i++) { c.fillStyle = i % 3 ? 'rgba(20,60,20,.25)' : 'rgba(150,200,110,.22)'; c.fillRect((i * 73) % 256, (i * 151) % 256, 1, 2 + (i % 3)); }
      for (let y = 0; y < 256; y += 32) { c.fillStyle = (y / 32) % 2 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.05)'; c.fillRect(0, y, 256, 32); }
      const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 1.1); t.colorSpace = THREE.SRGBColorSpace; return t;
    }
    function golfProps() {
      const g = new THREE.Group(), top = -H / 2 - .02;
      const turf = new THREE.Mesh(new THREE.BoxGeometry(3.62, .03, 1.22), new THREE.MeshStandardMaterial({ map: greenTex(), roughness: .95 }));
      turf.position.y = top + .015; turf.receiveShadow = true; g.add(turf);
      // ball on tee
      const tee = new THREE.Group();
      const wood = new THREE.MeshStandardMaterial({ color: 0xd9b27a, roughness: .6 });
      const peg = new THREE.Mesh(new THREE.CylinderGeometry(.018, .006, .2, 16), wood); peg.position.y = .02; tee.add(peg);
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(.05, .02, .035, 24, 1, true), wood); cup.position.y = .13; tee.add(cup);
      const dt = dimpleTex();
      const ball = new THREE.Mesh(new THREE.SphereGeometry(.13, 64, 48), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .35, clearcoat: 1, clearcoatRoughness: .2, bumpMap: dt, bumpScale: .012 }));
      ball.position.y = .27; ball.castShadow = true; tee.add(ball);
      tee.position.set(-1.38, top + .03, .36); g.add(tee);
      // flag pin with cup
      const hole = new THREE.Mesh(new THREE.CircleGeometry(.09, 32), new THREE.MeshBasicMaterial({ color: 0x0a0f0a })); hole.rotation.x = -Math.PI / 2; hole.position.set(1.36, top + .032, .32); g.add(hole);
      const rim = new THREE.Mesh(new THREE.TorusGeometry(.09, .008, 8, 40), new THREE.MeshStandardMaterial({ color: 0xe8e8e8, metalness: .6, roughness: .3 })); rim.rotation.x = Math.PI / 2; rim.position.copy(hole.position); g.add(rim);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(.014, .014, 1.25, 16), new THREE.MeshStandardMaterial({ color: 0xf2f2f2, metalness: .9, roughness: .18 }));
      pole.position.set(1.36, top + .65, .32); pole.castShadow = true; g.add(pole);
      const fg = new THREE.PlaneGeometry(.42, .26, 16, 6); fg.translate(.21, 0, 0);
      const fcv = document.createElement('canvas'); fcv.width = 256; fcv.height = 160; { const c = fcv.getContext('2d'); c.fillStyle = '#b3242d'; c.fillRect(0, 0, 256, 160); c.fillStyle = '#f6e3a4'; c.font = '800 64px "Nanum Myeongjo", serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; const G = st.content.golf || {}; c.fillText(G.type === 'holeinone' || G.type === 'eagle' ? (G.hole || '') : (G.score || ''), 128, 84); }
      const ft = new THREE.CanvasTexture(fcv); ft.colorSpace = THREE.SRGBColorSpace;
      flag = new THREE.Mesh(fg, new THREE.MeshStandardMaterial({ map: ft, side: THREE.DoubleSide, roughness: .7 })); flag.position.set(1.375, top + 1.13, .32); flag.castShadow = true; g.add(flag);
      flagBase = Float32Array.from(fg.attributes.position.array);
      // golfer medallion crest on top of plaque
      const med = new THREE.Group();
      const mt = medallionTex(); mt.center.set(.5, .5); mt.rotation = Math.PI / 2;
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(.46, .46, .07, 72), [new THREE.MeshStandardMaterial({ color: 0xc9a24f, metalness: 1, roughness: .25 }), new THREE.MeshStandardMaterial({ map: mt, metalness: .8, roughness: .3 }), new THREE.MeshStandardMaterial({ color: 0xc9a24f, metalness: 1, roughness: .3 })]);
      disc.rotation.x = Math.PI / 2; disc.castShadow = true; med.add(disc);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(.47, .03, 16, 72), new THREE.MeshStandardMaterial({ color: 0xb8913a, metalness: 1, roughness: .2 })); med.add(ring);
      med.position.set(0, H / 2 + .22, D / 2 + .09); plaque.add(med); parts.push(med);
      const chrome = new THREE.MeshStandardMaterial({ color: 0xe9e9ec, metalness: 1, roughness: .15 });
      const goldM = new THREE.MeshStandardMaterial({ color: 0xd4ad55, metalness: 1, roughness: .22 });
      const gripM = new THREE.MeshStandardMaterial({ color: 0x1b1b1d, roughness: .8 });
      const club = (driver) => {
        const g2 = new THREE.Group(), L = 1.6;
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(.011, .014, L, 16), chrome); g2.add(shaft);
        const grip = new THREE.Mesh(new THREE.CylinderGeometry(.022, .018, .3, 20), gripM); grip.position.y = -L / 2 + .15; g2.add(grip);
        const cap = new THREE.Mesh(new THREE.SphereGeometry(.022, 16, 8), gripM); cap.position.y = -L / 2; g2.add(cap);
        const hosel = new THREE.Mesh(new THREE.CylinderGeometry(.016, .011, .09, 16), goldM); hosel.position.y = L / 2 + .02; g2.add(hosel);
        let head;
        if (driver) { head = new THREE.Mesh(new THREE.SphereGeometry(.1, 32, 20), goldM); head.scale.set(1.25, .62, .9); head.position.set(.09, L / 2 + .08, 0); }
        else { head = new THREE.Mesh(new THREE.BoxGeometry(.2, .085, .028), goldM); head.position.set(.08, L / 2 + .07, 0); head.rotation.z = -.12;
          const groove = new THREE.Mesh(new THREE.BoxGeometry(.15, .004, .03), chrome); for (let k = 0; k < 4; k++) { const gg = groove.clone(); gg.position.set(.085, L / 2 + .05 + k * .014, .001); g2.add(gg); } }
        head.castShadow = true; g2.add(head); return g2;
      };
      const cl = club(true), cr = club(false);
      cl.rotation.z = .58; cr.rotation.z = -.58; cr.scale.x = -1; cl.position.z = .012; cr.position.z = -.012;
      const crest = new THREE.Group(); crest.add(cl, cr); crest.position.set(0, H / 2 + .12, D / 2 + .045); crest.traverse(o => { if (o.isMesh) o.castShadow = true; }); plaque.add(crest); parts.push(crest);
      return g;
    }

    // --- geometry
    function build() {
      parts.splice(0).forEach(m => m.parent.remove(m));
      const d = st.design, s = PS[d.plate] || PS.gold, crystal = d.body === 'crystal';
      const bodyShape = shapePath(new THREE.Shape(), d.shape, W - .08, H - .08);
      // 크리스탈은 두껍게, 모서리를 비스듬히 깎은 커팅면(한 면 베벨)으로 빛을 받게 한다
      const bg = crystal
        ? new THREE.ExtrudeGeometry(shapePath(new THREE.Shape(), d.shape, W - .3, H - .3), { depth: .22, bevelEnabled: true, bevelThickness: .09, bevelSize: .14, bevelSegments: 1, curveSegments: 24 })
        : new THREE.ExtrudeGeometry(bodyShape, { depth: D - .08, bevelEnabled: true, bevelThickness: .04, bevelSize: .04, bevelSegments: 4, curveSegments: 16 });
      bg.translate(0, 0, crystal ? -.11 : -(D - .08) / 2); if (crystal) bg.computeVertexNormals();
      const body = new THREE.Mesh(bg, mat(d.body)); body.castShadow = !crystal; body.receiveShadow = true; plaque.add(body); parts.push(body);
      if (crystal) { const e = new THREE.LineSegments(new THREE.EdgesGeometry(bg, 30), new THREE.LineBasicMaterial({ color: 0xe4f6ff, transparent: true, opacity: .32 })); plaque.add(e); parts.push(e); }
      const fz = D / 2;
      for (const side of [1, -1]) {
        const g = new THREE.Group(), tx = side > 0 ? texF : texB;
        if (crystal || d.plate === 'etch') {
          const m = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false })); m.position.z = fz + .003; m.renderOrder = 2; g.add(m);
        } else {
          const fg = new THREE.ExtrudeGeometry(shapePath(new THREE.Shape(), d.shape, PW + .08, PH + .08), { depth: .03, bevelEnabled: false, curveSegments: 16 });
          const fr = new THREE.Mesh(fg, new THREE.MeshStandardMaterial({ color: s.frame, metalness: 1, roughness: .25 })); fr.position.z = fz; fr.castShadow = true; g.add(fr);
          const face = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), new THREE.MeshStandardMaterial({ map: tx, transparent: true, alphaTest: .5, metalness: s.metal ? (d.plate === 'silver' ? .55 : .8) : .3, roughness: s.metal ? .34 : .32, envMapIntensity: s.metal ? 1.35 : .9 }));
          face.position.z = fz + .031; g.add(face);
        }
        if (side < 0) g.rotation.y = Math.PI;
        plaque.add(g); parts.push(g);
      }
      const baseMat = (d.body === 'walnut' || d.body === 'maple' || d.body === 'marble') ? mat(d.body) : mat('black');
      const bgeo = new THREE.ExtrudeGeometry(shapePath(new THREE.Shape(), 'rect', 3.62, 1.22), { depth: .28, bevelEnabled: true, bevelThickness: .03, bevelSize: .03, bevelSegments: 4, curveSegments: 12 });
      bgeo.rotateX(-Math.PI / 2); bgeo.translate(0, -H / 2 - .02 - .31, 0);
      const base = new THREE.Mesh(bgeo, baseMat); base.position.y = 0; base.castShadow = base.receiveShadow = true; root.add(base); parts.push(base);
      const slot = new THREE.Mesh(new THREE.BoxGeometry(3.2, .02, .34), new THREE.MeshStandardMaterial({ color: 0, roughness: 1 })); slot.position.y = -H / 2 - .019; root.add(slot); parts.push(slot);
      flag = null; if (st.kind === 'golf') { const gp = golfProps(); root.add(gp); parts.push(gp); slot.position.y = -H / 2 + .002; }
      const mood = MOOD[d.bg] || MOOD.forest, cool = d.body === 'crystal';
      spot.color.set(cool ? 0xf2f7ff : mood.key); spotB.color.set(mood.key); rim.color.set(cool ? 0x9cc8ff : mood.rim); rim.intensity = (cool ? .8 : mood.rimI) * Math.PI; pool.material.color.set(cool ? 0xd6ecff : mood.pool); pool.material.opacity = cool ? .26 : .2;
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
    ctl.enableDamping = true; ctl.dampingFactor = .08; ctl.enablePan = false; ctl.minDistance = 3.6; ctl.maxDistance = 14; ctl.zoomSpeed = .8; ctl.rotateSpeed = .85; ctl.target.set(0, -.2, 0); ctl.maxPolarAngle = Math.PI * .58;
    let sway = true, baseY = 0, curY = 0, phase = 'idle', tr = 0, confT = -1, onRevealed = null;
    ctl.addEventListener('start', () => { sway = false; opts.onInteract && opts.onInteract(); });
    const fit = () => { const a = el.clientWidth / Math.max(1, el.clientHeight); return a < .8 ? Math.min(15, 9.8 / a * .72) : 9.6; };
    const front = () => { const gk = st.kind === 'golf', d = fit() * (opts.zoom || 1) * (gk ? 1.28 : 1); ctl.minDistance = d * .42; ctl.maxDistance = d * 1.3; cam.position.set(0, gk ? .55 : .4, d); ctl.target.set(0, gk ? .24 : -.2, 0); ctl.update(); };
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
        spot.intensity = SPOT * (.14 + .86 * eo(cl((k - .3) / 1.3))); spotB.intensity = SPOTB * (.1 + .9 * eo(cl((k - .3) / 1.3)));
        curY = (1 - eo(cl((k - .9) / 3))) * -Math.PI * 2; root.rotation.y = curY;
        if (k > 1.6 && confT < 0) { confT = now; seed(); }
        if (k > 4) { phase = 'idle'; curY = 0; ctl.enabled = true; onRevealed && onRevealed(); }
      } else if (phase === 'idle') {
        curY += (baseY - curY) * Math.min(1, dt * 3);
        root.rotation.y = curY + (sway && !reduce && !opts.still ? Math.sin(now / 1000 * .45) * .3 : 0);
      }
      if (confT >= 0) {
        const ck = (now - confT) / 1000; conf.material.opacity = ck < 6 ? .95 : Math.max(0, .95 - (ck - 6) / 1.5);
        for (let i = 0; i < N; i++) { cPos[i * 3 + 1] -= cVel[i] * dt; cPos[i * 3] += Math.sin(now / 600 + i) * dt * .15; }
        cGeo.attributes.position.needsUpdate = true; if (ck > 7.6) confT = -1;
      }
      if (flag && !reduce) { const pa = flag.geometry.attributes.position, t = now / 1000; for (let i = 0; i < pa.count; i++) { const x = flagBase[i * 3]; pa.setZ(i, Math.sin(x * 14 - t * 4) * .035 * x / .42); } pa.needsUpdate = true; flag.geometry.computeVertexNormals(); }
      ctl.update(); R.render(scene, cam);
    })(last);

    let repaintT;
    const api = {
      set(o) { const kc = o.kind && o.kind !== st.kind; if (o.kind) st.kind = o.kind; if (o.content) st.content = { ...o.content }; if (o.design) st.design = { ...st.design, ...o.design }; if (o.messages) st.messages = o.messages; if ('serial' in o) st.serial = o.serial; if ('emptyBack' in o) st.emptyBack = o.emptyBack; st.witness = st.messages.filter(x => x.witness).length; build(); if (kc) front(); },
      setKind(k) { st.kind = k; build(); front(); },
      setContent(cn) { st.content = { ...cn }; clearTimeout(repaintT); repaintT = setTimeout(() => { paintFront(); if (st.kind === 'golf') paintBack(); }, 100); },
      setDesign(dz) { st.design = { ...st.design, ...dz }; build(); },
      setMessages(m, serial) { st.messages = m || []; st.witness = st.messages.filter(x => x.witness).length; if (serial !== undefined) st.serial = serial; paintBack(); paintFront(); },
      flip(toBack) { baseY = toBack ? Math.PI : 0; sway = true; front(); },
      front() { baseY = 0; sway = true; front(); },
      close() { phase = 'closed'; cloth.visible = true; cloth.position.y = -.05; cloth.rotation.x = 0; cloth.material.opacity = 1; spot.intensity = SPOT * .14; spotB.intensity = SPOTB * .1; root.rotation.y = curY = baseY = 0; conf.material.opacity = 0; ctl.enabled = false; },
      reveal(cb) { onRevealed = cb; front(); if (reduce) { api.showNow(); cb && cb(); return; } tr = performance.now(); phase = 'reveal'; },
      showNow() { phase = 'idle'; cloth.visible = false; spot.intensity = SPOT; spotB.intensity = SPOTB; ctl.enabled = true; },
      repaint() { paintFront(); paintBack(); },
      async snapshot(lines = [], o = {}) {
        if (document.fonts) await glyphsReady();
        // 장식 이미지가 아직 안 왔으면 잠깐 기다렸다가 다시 그림
        if (crestKind() === 'img') { const key = ORN_IMG[titleKey()]; if (!ornImg(key)) { await new Promise(r => { ornImg(key, r); setTimeout(r, 2500); }); repaintAll(); } }
        // 제목은 사진 위쪽 별도 띠에 넣고, 상패 장면은 그 아래에 둔다 (겹침 방지)
        R.render(scene, cam);
        const w = R.domElement.width, h = R.domElement.height, base = Math.min(w, h);
        const band = lines.length ? Math.round(base * (lines[1] ? .2 : .14)) : 0;
        const c = document.createElement('canvas'); c.width = w; c.height = h + band; const x = c.getContext('2d');
        const cs = BG[st.design.bg] || BG.forest, g = x.createRadialGradient(w / 2, (h + band) * .25, 0, w / 2, (h + band) * .25, Math.max(w, h + band));
        g.addColorStop(0, cs[0]); g.addColorStop(.45, cs[1]); g.addColorStop(1, cs[2]); if (!o.transparent) { x.fillStyle = g; x.fillRect(0, 0, w, h + band); }
        x.drawImage(R.domElement, 0, band); x.textAlign = 'center'; x.textBaseline = 'alphabetic';
        const fit = (txt, weight, size, fam) => { let fs = size; do { x.font = `${weight} ${Math.round(fs)}px ${fam}`; fs *= .94; } while (x.measureText(txt).width > w * .9 && fs > 10); };
        if (lines[0]) { x.fillStyle = '#efe8d6'; fit(lines[0], 700, base * .065, '"Nanum Myeongjo", serif'); x.fillText(lines[0], w / 2, band * (lines[1] ? .52 : .66)); }
        if (lines[1]) { x.fillStyle = '#c9c3b2'; fit(lines[1], 400, base * .036, '"Noto Sans KR", sans-serif'); x.fillText(lines[1], w / 2, band * .84); }
        if (lines.length) { x.fillStyle = 'rgba(243,237,224,.55)'; x.font = `500 ${Math.round(base * .026)}px "Noto Sans KR", sans-serif`; x.textAlign = 'right'; x.fillText('마음패 · maeumpae.pages.dev', w - base * .04, h + band - base * .035); }
        return c;
      }
    };
    build();
    if (document.fonts) Promise.all(['800 60px "Nanum Myeongjo"', '400 40px "Nanum Myeongjo"', '700 40px "Noto Sans KR"', '400 40px "Noto Sans KR"', '400 40px "Nanum Pen Script"'].map(f => document.fonts.load(f))).then(() => api.repaint(), () => {});
    return api;
  }
  window.Plaque3D = { create, bgCss, bgColors: k => BG[k] || BG.forest };
})();
