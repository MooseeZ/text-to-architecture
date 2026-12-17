// 01 / 模型分层、构件中文名和相机预设
const categories = {
  "RoofCap": "核心筒与水箱间顶盖",
  "Garden": "屋顶花园",
  "A3Frame": "西厅 A3 钢肋与幕墙",
  "A3Roof": "西厅 A3 屋面",
  "Number": "车位编号",
  "Access": "无障碍标线",
  "Traffic": "车行导向",
  "Marking": "停车带及定位线",
  "Entry": "东南口 · 圆弧主入口",
  "Shop": "首层店招与橱窗",
  "Facade": "东区弧形外墙",
  "Slot": "跨层玻璃幕墙",
  "Portal": "入口门框",
  "Hub": "西厅玻璃幕墙",
  "Ribs": "西厅收边",
  "SkyHall": "西厅采光顶",
  "Link": "连桥玻璃围护",
  "LinkRoof": "连桥屋面",
  "Ribbon": "连续飘带",
  "FootBand": "换乘楼梯下缘",
  "Brand": "双清汇字标",
  "Display": "立面展板",
  "Slab": "楼板及洞口",
  "Wall": "内墙",
  "Column": "柱网",
  "Core": "交通核与井道",
  "FireStair": "楼梯间",
  "Lift": "电梯门",
  "Front": "石材围护",
  "Glazing": "幕墙玻璃",
  "Frame": "幕墙龙骨",
  "Cornice": "檐口与收边",
  "Door": "出入口",
  "Canopy": "东侧雨棚",
  "Atrium": "中庭围栏",
  "Escalator": "扶梯",
  "West": "西侧固定梯段",
  "Landing": "换乘平台",
  "Sidewall": "西侧随梯侧墙",
  "Seat": "梯侧承托带",
  "Bridge": "13号线连桥",
  "Support": "连桥支柱",
  "Market": "集市平台",
  "Winter": "西侧玻璃厅",
  "Railing": "栏板与扶手",
  "Roof": "屋面",
  "Skylight": "中庭采光顶",
  "Parapet": "女儿墙",
  "Garage": "车道与坡道",
  "Parking": "停车位",
  "Review": "待核 · 东侧疏散梯门前车位",
  "Passage": "15号线接驳通道",
  "Ground": "场地铺装",
  "Planting": "绿化池",
  "Tree": "乔木",
  "Street": "街道",
  "Station": "13号线站台",
  "Track": "高架轨道",
  "Entrance": "车库坡道边缘",
  "Deck": "休憩设施",
  "Plaza": "广场铺地",
  "Beam": "梁与托架",
  "Context": "沿街体量示意"
};
'use strict';
const $ = id => document.getElementById(id);
const listen = (el, ev, fn, options) => el.addEventListener(ev, fn, options);
const click = (id, fn) => listen($(id), 'click', fn);
const modes = Array.from(document.querySelectorAll('button[data-mode]'));
const levels = Array.from(document.querySelectorAll('button[data-level]'));
const short = ['B2', 'B1', '1F', '2F', '3F', '4F', 'RF', '场地', '地铁'];
const floorCodes = ['B2', 'B1', 'F1', 'F2', 'F3', 'F4', 'RF', 'Site', 'Metro'];
const names = ['地库与 15 号线接口', '地下大厅', '城市门厅', '集市平台', '换乘连桥', '四层商业区', '屋顶花园与采光顶'];
const grades = ['−8.50', '−5.00', '±0.00', '+6.00', '+11.40', '+16.80', '+20.00'];
const info = {
  garden: ['屋顶花园', '顶层 +20.000 m'],
  roof: ['屋顶花园', '屋面与采光顶'],
  ribs: ['三层望南 · 钢肋', '西厅主梁与钢柱'],
  'hall-ae': ['西厅 · 三层', 'A3 等截面直梁'],
  'west-01ae': ['西厅梯组', '半层折返'],
  'park-01ae': ['B2 · 停车库', '−8.500 m · 三维 62 位 · 新平面 61 位'],
  'ramp-01ae': ['旋转坡道', 'C 轴落平'],
  south: ['南广场', '西侧玻璃厅　·　南入口　·　东南主入口'],
  hero: ['东南鸟瞰', 'A3 等截面直梁　·　R3 贴边飘带'],
  full: ['总图', '主楼及连桥'],
  'west-01s': ['西厅梯组', '楼梯与扶梯'],
  'west-01ad': ['西厅梯组', '半层折返'],
  'park-01ad': ['B2 · 停车库', '−8.500 m · 三维 62 位 · 新平面 61 位'],
  'ramp-01ad': ['旋转坡道', 'C 轴落平'],
  'core-01s': ['核心筒', '4–5 / E–F'],
  west: ['西侧换乘', '从首层经二层平台，到达三层 +11.40 m 连桥'],
  cut: ['中庭剖切', '拖动滑块，从南往北查看楼板、扶梯和中庭'],
  exp: ['楼层分解', '地上四层　·　地下两层　·　屋盖']
};
const active = (el, b) => el.setAttribute('aria-pressed', String(b));
const once = (el, handler) => el.onclick = handler;
function caption(mode, level = -1) {
  const label = level < 0 ? info[mode] : [short[level] + '　' + names[level], '相对标高 ' + grades[level] + ' m' + (level === 0 ? '　·　三维 62 位 · 新平面 61 位' : '')];
  $('viewname').textContent = label[0];
  $('message').textContent = label[1];
  for (const b of modes) active(b, b.dataset.mode === mode && level < 0);
  for (const b of levels) active(b, +b.dataset.level === level);
}
click('help', () => $('info').showModal());
document.querySelector('.close').onclick = () => $('info').close();
listen($('info'), 'click', e => {
  if (e.target === $('info')) {
    const r = e.target.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) e.target.close();
  }
});
// The sheet frame is created once, from the bundled offline drawing set.

// 02 / 图纸子页面与三维窗口通过 postMessage 切换图号、定位和视图
const sheetDesk = (() => {
  const pane = $('deskPane'),
    bar = $('sheetBar'),
    frame = $('sheetFrame'),
    page = $('page');
  const valid = id => /^(P0[1-9]|S0[1-5]|T0[12])$/.test(id);
  let loaded = false,
    initialized = false,
    lastContext = '',
    current = 'P03',
    model = null;
  const desk = {
    open: false,
    split: false,
    attach(api) {
      model = api;
    },
    pick,
    hide,
    layout
  };
  function send(id) {
    if (loaded) frame.contentWindow.postMessage({
      app: 'sqh-v1',
      name: 'show',
      id,
      split: desk.split
    }, '*');
  }
  function pick(id, fromFrame = false) {
    if (!valid(id)) return;
    const changed = id !== current;
    current = id;
    if (!fromFrame) send(id);
    if (desk.split && changed) model?.match(id);
    status();
  }
  function status() {
    $('sheetStatus').textContent = current + (desk.split ? '  ·  模型随图纸联动' : '  ·  平面与剖面');
  }
  function layout(split) {
    if (!desk.open) return;
    const next = !!(split && model && !page.classList.contains('nogl') && !small.matches);
    const was = desk.split;
    desk.split = next;
    page.inert = !next;
    document.body.classList.toggle('reviewOnly', !next);
    document.body.classList.toggle('comparing', next);
    active($('compareSheets'), next);
    active($('fullSheets'), !next);
    if (was !== next) {
      model?.layout(next, current);
      send(current);
    }
    status();
  }
  function show() {
    if (desk.open) return;
    const context = model?.context() || 'fallback';
    if (context !== lastContext) current = model?.suggest() || 'P03';
    lastContext = context;
    model?.suspend();
    desk.open = true;
    pane.hidden = bar.hidden = false;
    $('openSheets').setAttribute('aria-expanded', 'true');
    $('compareSheets').hidden = !model || page.classList.contains('nogl');
    layout(false);
    if (!initialized) {
      initialized = true;
      const html = JSON.parse($('sheetPayload').textContent);
      frame.srcdoc = html.replace('@@OPEN_AT@@', current);
    } else send(current);
    $('closeSheets').focus({
      preventScroll: true
    });
  }
  function hide() {
    if (!desk.open) return;
    const paired = desk.split;
    desk.open = desk.split = false;
    page.inert = false;
    document.body.classList.remove('reviewOnly', 'comparing');
    pane.hidden = bar.hidden = true;
    $('openSheets').setAttribute('aria-expanded', 'false');
    model?.resume(paired);
    (page.classList.contains('walking') ? $('screen') : $('openSheets')).focus({
      preventScroll: true
    });
  }
  listen(window, 'message', e => {
    const msg = e.data;
    if (e.source !== frame.contentWindow || msg?.app !== 'sqh-v1') return;
    if (msg.name === 'ready') {
      loaded = true;
      send(current);
    }
    if (!desk.open) return;
    if (msg.name === 'sheet') pick(msg.id, true);
    if (msg.name === 'roofArea' && desk.split && msg.id === current) model?.roofArea(msg.key);
    if (msg.name === 'focus' && desk.split && msg.id === current) model?.locate(msg.x, msg.y);
    if (msg.name === 'return') hide();
  });
  listen(window, 'keydown', e => {
    if (!desk.open || e.key !== 'Escape') return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (!e.repeat) hide();
  }, true);
  const small = matchMedia('(max-height:470px) and (max-width:509px)');
  small.addEventListener('change', () => {
    if (small.matches && desk.split) layout(false);
  });
  click('openSheets', show);
  click('closeSheets', hide);
  click('fullSheets', () => layout(false));
  click('compareSheets', () => layout(true));
  return desk;
})();
function fallback() {
  if (sheetDesk.split) sheetDesk.layout(false);
  $('compareSheets').hidden = true;
  $('page').classList.add('nogl');
  $('screen').hidden = true;
  $('noGL').hidden = false;
  $('loading').hidden = true;
  if (!sheetDesk.open) $('openSheets').click();
}


// 03 / 只读取本项目 GLB 里的连续三角网格、法向与索引
function library(bytes) {
  const buf = bytes.buffer,
    dv = new DataView(buf);
  const jsonSize = dv.getUint32(12, true);
  const file = JSON.parse(new TextDecoder().decode(bytes.subarray(20, 20 + jsonSize)));
  if (dv.getUint32(0, true) !== 0x46546C67 || dv.getUint32(8, true) !== bytes.length) throw Error('GLB');
  const offset = 28 + jsonSize;
  function read(id) {
    const acc = file.accessors[id],
      view = file.bufferViews[acc.bufferView];
    const Type = {
      5121: Uint8Array,
      5123: Uint16Array,
      5125: Uint32Array,
      5126: Float32Array
    }[acc.componentType];
    return new Type(buf, offset + (view.byteOffset || 0) + (acc.byteOffset || 0), acc.count * (acc.type === 'VEC3' ? 3 : 1));
  }
  return {
    file,
    read
  };
}

// 04 / 根据构件分组创建场景、材质与绘制批次
function interactive(bytes) {
  const T = THREE;
  const canvas = $('screen'),
    stage = $('stage');
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    preserveDrawingBuffer: true,
    powerPreference: 'high-performance'
  });
  renderer.setClearColor(0xf1f2ee, 1);
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const scene = new T.Scene();
  const parallel = new T.OrthographicCamera(-90, 90, 60, -60, 1, 3800);
  const perspective = new T.PerspectiveCamera(48, 1, .1, 9500);
  let camera = parallel;
  const hemi = new T.HemisphereLight(0xf8fcff, 0xe1d7c7, 1.92);
  const key = new T.DirectionalLight(0xfff5df, 2.0);
  const fill = new T.DirectionalLight(0xe2f2fe, .48);
  fill.position.set(-.2, .5, -.88);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.normalBias = .045;
  key.shadow.bias = -.00022;
  const shadowCam = key.shadow.camera;
  shadowCam.near = 8;
  shadowCam.far = 500;
  scene.add(hemi, key, key.target, fill);
  const gr = new T.Group();
  scene.add(gr);
  const vec = (x, y, z) => new T.Vector3(x, z, -y);
  const {
    file,
    read
  } = library(bytes);
  $('data').textContent = '';
  const pieces = [];
  const upperTrim = new Set(["F1_Entry_Trim_059", "F1_Entry_Trim_060", "F1_Entry_Trim_061", "F1_Entry_Trim_062", "F1_Entry_Trim_063", "F1_Entry_Trim_064", "F1_Entry_Trim_065", "F1_Entry_Trim_066", "F1_Entry_Trim_067", "F1_Entry_Trim_068", "F1_Entry_Trim_076", "F1_Entry_Trim_077"]);
  const buckets = new Map();
  const skinSet = new Set(['Front', 'Glazing', 'Winter', 'Frame', 'Cornice', 'Door', 'Canopy', 'Shop', 'Slot', 'Portal', 'Ribs', 'Hub', 'Link', 'LinkRoof']);
  const spanSet = new Set(['Support', 'Bridge', 'Beam']);
  // Identify each real opening by its lower pane. Keep jambs, headers,
  // transoms and fixed storefronts separate from leaves in the draw batches.
  const doorSources = new Set(),
    autoDoors = [];
  for (const [floor, id, panes, x0, n0, x1, n1, stack = 0] of [[1, 1, 3, 42.42, 8.29, 46.35, 8.29], [1, 18, 2, 75.7, 39.1, 75.7, 41.21], [1, 32, 3, 16.7, 21.5, 16.7, 24.98], [1, 49, 3, 16.78, 42.36, 16.78, 46.2], [1, 89, 3, 4.99, 4.34, 7.93, 1.43], [1, 107, 3, -.1, 20.92, -.1, 24.27], [1, 124, 1, 25.1, 50.62, 25.1, 52.28], [1, 136, 3, 54.47, 58.89, 58.54, 58.89], [2, 1, 4, 16.7, 19.04, 16.7, 23.58], [1, 64, 2, 13.92, -.11, 16.5, -.11, -1], [1, 68, 2, 17.1, -.11, 20.94, -.11, 1]]) {
    const key = 'F' + floor + '_Door_' + (stack ? 'WestHall_' : '');
    const name = i => key + String(id + i).padStart(3, '0');
    doorSources.add(name(0));
    if (stack) doorSources.add(name(2));else {
      for (let i = 1; i < panes; i++) doorSources.add(name(2 * i));
      for (let i = 1; i <= panes; i++) doorSources.add(name(2 * i + 1));
    }
    const width = Math.hypot(x1 - x0, n1 - n0);
    autoDoors.push({
      id: name(0),
      stack,
      panes,
      width,
      x: (x0 + x1) * .5,
      y: floor === 1 ? 0 : 6,
      z: -(n0 + n1) * .5,
      ux: (x1 - x0) / width,
      uz: (n0 - n1) / width,
      open: 0,
      hold: 0,
      leaves: []
    });
  }

  // Each component remains addressable by the same name as in the 3DM and Sculta files.
  const wideView = () => state.mode === "full" && state.level < 0;
  for (const fi of file.scenes[file.scene || 0].nodes) {
    const floor = file.nodes[fi],
      f = floorCodes.indexOf(floor.name);
    for (const ci of floor.children) {
      const category = file.nodes[ci],
        cat = category.name;
      for (const i of category.children) {
        const n = file.nodes[i],
          pr = file.meshes[n.mesh].primitives[0];
        const nearTree = cat === 'Tree' && /_(00[3-9]|010|02[1-6]|05[5-9]|060|12[1-6]|189|190)$/.test(n.name);
        const arcSide = n.name.startsWith('F1_Entry_Left_') ? -1 : n.name.startsWith('F1_Entry_Right_') ? 1 : 0;
        const doorSource = !!arcSide || doorSources.has(n.name);
        const key = f + '/' + cat + '/' + pr.material + (cat === 'Garage' ? '/' + n.name : cat === 'Escalator' && f === 1 ? '/' + (Number(n.name.slice(-3)) < 41 ? 'west' : 'east') : '') + (cat === 'Entry' ? '/' + n.name.split('_')[2] + (upperTrim.has(n.name) ? '/upper' : '') : '') + (nearTree ? '/front' : arcSide ? '/arc/' + arcSide : doorSource ? '/leaf' : '');
        if (!buckets.has(key)) buckets.set(key, {
          f,
          cat,
          doorSource,
          arcSide,
          nearTree,
          overhead: key.endsWith('/upper'),
          mid: pr.material,
          items: [],
          vertices: 0,
          indices: 0
        });
        const b = buckets.get(key);
        let ps = read(pr.attributes.POSITION),
          ns = read(pr.attributes.NORMAL),
          ind = read(pr.indices);
        if (n.scale || n.translation || n.rotation) {
          const mat = new T.Matrix4().compose(new T.Vector3().fromArray(n.translation || [0, 0, 0]), new T.Quaternion().fromArray(n.rotation || [0, 0, 0, 1]), new T.Vector3().fromArray(n.scale || [1, 1, 1]));
          ps = new T.BufferAttribute(ps.slice(), 3).applyMatrix4(mat).array;
          ns = new T.BufferAttribute(ns.slice(), 3).applyNormalMatrix(new T.Matrix3().getNormalMatrix(mat)).array;
        }
        const piece = {
          f,
          cat,
          name: n.name,
          ps,
          ns,
          ind,
          b,
          first: b.indices,
          last: b.indices + ind.length
        };
        b.items.push(piece);
        b.vertices += ps.length / 3;
        b.indices += ind.length;
        pieces.push(piece);
      }
    }
  }
  const groups = Array.from(buckets.values());
  const mat = (color, extra) => new T.MeshStandardMaterial({
    color,
    roughness: .89,
    ...extra
  });
  const palette = {
    "ivory": 16513005,
    "light": 15460575,
    "stone": 12432806,
    "roof": 14276300,
    "bronze": 9462333,
    "gilt": 12489053,
    "iron": 3163210,
    "spandrel": 6390154,
    "glass": 5146525,
    "crown": 7446443,
    "warm": 16764041,
    "dark": 2571328,
    "base": 15066078,
    "hall": 6790829,
    "veil": 6526368,
    "glint": 9680572,
    "bone": 15194045,
    "flute": 11768688,
    "cream": 15787734,
    "seam": 11972769,
    "sash": 14327905,
    "underside": 9461817,
    "edge": 16768941,
    "ember": 10968633,
    "moss": 6520684,
    "souffle": 16774105,
    "ink": 1588803,
    "copper": 11826750,
    "soot": 7100485,
    "earth": 12478543,
    "cloud": 4086118,
    "sandgold": 13612691
  };
  function xuMat(name) {
    const glass = ['glass', 'hall', 'crown', 'veil', 'glint'].includes(name),
      h = name === 'hall';
    const m = mat(palette[name], {
      transparent: glass,
      opacity: h ? .48 : name === 'glass' ? .61 : name === 'crown' ? .66 : glass ? .37 : 1,
      depthWrite: !glass,
      side: glass ? T.FrontSide : T.DoubleSide
    });
    if (name === 'warm' || name === 'souffle') {
      m.emissive.set(0xffac57);
      m.emissiveIntensity = .48;
    }
    if (name === 'sash' || name === 'edge') {
      m.metalness = .1;
      m.roughness = .36;
    }
    if (glass) {
      m.customProgramCacheKey = () => name;
      m.onBeforeCompile = s => {
        s.vertexShader = 'varying vec3 localP;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nlocalP=position;');
        s.fragmentShader = 'varying vec3 localP;\n' + s.fragmentShader.replace('#include <color_fragment>', `
    float height=localP.y;
    float t = localP.x*.73+localP.z*.55;
    float f = .5+.5*cos(t*.53);
    float pane = .5+.5*sin(floor(t/1.95)*157.41);
    float sheen=.64+.12*f+.13*pane+.16*sin(localP.x*.6+localP.z*.41);
    float bank=smoothstep(5.,18.9,height);
    float zone=4.5+5.*(.5+.5*sin(floor(t*.33)*45.23));
    float skyline= smoothstep(zone-.05,zone+.05,height);
    float a=1.-max(dot(normalize(vViewPosition),normalize(vNormal)),0.);
    diffuseColor.rgb*=max(.2,sheen)*(.33+.49*bank+.24*skyline+.48*a);
    diffuseColor.rgb+=vec3(.15,.19,.23)*pow(bank,4.)*(.4+f*.6);
    diffuseColor.a+=.09*a+.11*bank;
    `);
      };
    }
    return m;
  }
  const signage = new T.Group();
  scene.add(signage);
  {
    const item = (g, m, x, y, z) => {
      const o = new T.Mesh(g, m);
      o.position.copy(vec(x, y, z));
      signage.add(o);
      return o;
    };
    function artboard(w, h, draw, opaque = false) {
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const k = c.getContext("2d");
      draw(k, w, h);
      const map = new T.CanvasTexture(c);
      map.colorSpace = T.SRGBColorSpace;
      map.anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);
      return new T.MeshBasicMaterial({
        map,
        transparent: !opaque,
        side: T.FrontSide,
        alphaTest: .06,
        toneMapped: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -3
      });
    }
    function detail(name, geom, mt, x, y, z) {
      const obj = item(geom, mt, x, y, z, false);
      obj.name = name;
      obj.renderOrder = 5;
      obj.receiveShadow = false;
      return obj;
    }
    function panelMaterial(m, x, y, z, w, h, angle = 0, name = 'Sign') {
      const o = detail(name, new T.PlaneGeometry(w, h), m, x, y, z);
      o.rotation.y = angle;
      return o;
    }
    // 1F arrival at the west escalator. This sign is for the walkthrough only.
    {
      const plate = artboard(1824, 320, (c, w, h) => {
        c.fillStyle = '#173e3e';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#cf9f68';
        c.fillRect(0, h - 10, w, 10);
        c.fillStyle = '#62807a';
        for (const x of [750, 1074]) c.fillRect(x, 60, 3, 192);
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        const word = (x, y, str, n, bold, color) => {
          c.font = (bold ? '600 ' : '400 ') + n + 'px "Microsoft YaHei",sans-serif';
          c.fillStyle = color;
          c.fillText(str, x, y);
        };
        const white = '#fff8e8',
          amber = '#edc18b';
        word(912, 132, '1F', 127, true, amber);
        word(912, 237, '西  厅', 46, false, white);
        word(464, 127, '首层商业区', 88, true, white);
        word(464, 222, 'SHOPS', 44, false, amber);
        word(1360, 127, '扶梯至二层', 88, true, white);
        word(1360, 222, 'ESCALATOR TO 2F', 44, false, amber);
        for (const s of [-1, 1]) {
          c.save();
          c.translate(s < 0 ? 149 : w - 149, 155);
          c.scale(s, 1);
          c.lineWidth = 16;
          c.lineCap = 'round';
          c.lineJoin = 'round';
          c.strokeStyle = white;
          c.beginPath();
          c.moveTo(-76, 0);
          c.lineTo(66, 0);
          c.moveTo(2, -63);
          c.lineTo(66, 0);
          c.lineTo(2, 63);
          c.stroke();
          c.restore();
        }
      }, true);
      const panel = panelMaterial(plate, 11.292, 23.230, 2.45, 2.28, .4, Math.PI, 'WestLanding');
      const back = detail('WestLandingBack', new T.BoxGeometry(2.29, .41, .026), mat(0x614e36), 11.292, 23.215, 2.45);
      signage.userData.westLanding = [panel, back];
    }
    function poster(typ) {
      return artboard(720, 1080, (c, w, h) => {
        const [base, pale, ink, spot, label, subtitle] = [['#293f41', '#f7e9cd', '#e48a56', '#97b3a0', '春  庭', 'IN THE GARDEN'], ['#bd654c', '#f6dfb9', '#602e2c', '#efab6b', '秋  集', 'AUTUMN MARKET'], ['#354c61', '#f5e7d4', '#102e39', '#93baca', '光  影', 'ART ON THE MOVE'], ['#dbbd8a', '#183f45', '#537264', '#f3e7c0', '城  迹', 'URBAN TRACES']][typ];
        c.fillStyle = base;
        c.fillRect(0, 0, w, h);
        c.save();
        c.beginPath();
        c.rect(18, 18, w - 36, h - 36);
        c.clip();
        function disk(x, y, r, s) {
          c.fillStyle = s;
          c.beginPath();
          c.arc(x, y, r, 0, 6.284);
          c.fill();
        }
        disk(typ === 0 ? 440 : typ === 1 ? 397 : 343, 573, typ === 0 ? 162 : 186, spot);
        if (typ === 0 || typ === 2) {
          for (let i = 0; i < 7; i++) {
            c.save();
            c.translate(217, 1090);
            c.rotate(i * .39 - 1.43);
            c.beginPath();
            c.moveTo(0, 0);
            c.bezierCurveTo(-130, -131, -80, -346, 0, -560 + i * 25);
            c.bezierCurveTo(117, -350, 100, -90, 0, 0);
            c.fillStyle = [pale, ink, spot][i % 3];
            c.fill();
            c.restore();
          }
        } else {
          for (let i = 0; i < 6; i++) {
            c.fillStyle = [ink, pale, spot, ink, base, pale][i];
            c.beginPath();
            c.moveTo(-1, 720 + i * 59);
            c.bezierCurveTo(225, 531 + i * 90, 334, 939 + i * 47, 721, 526 + i * 90);
            c.lineTo(721, h);
            c.lineTo(-1, h);
            c.fill();
          }
        }
        c.restore();
        c.textAlign = 'center';
        c.fillStyle = pale;
        c.font = '600 136px "Microsoft YaHei",sans-serif';
        c.fillText(label, 360, 212);
        c.font = '500 33px Georgia';
        c.fillText(subtitle, 360, 285);
        c.strokeStyle = pale;
        c.lineWidth = 3;
        c.strokeRect(17, 17, 686, 1046);
      }, true);
    }
    function print(x, y, z, w, h, ang, typ) {
      const fx = Math.sin(ang),
        fy = -Math.cos(ang);
      panelMaterial(poster(typ), x, y, z, w, h, ang);
    }
    print(38.76, 5.49, 14.59, 5.12, 7.7, .035, 0);
    print(78.63, 20.81, 14.18, 4.08, 6.12, Math.PI / 2, 1);
    print(78.6, 25.34, 14.18, 4.08, 6.12, Math.PI / 2, 2);
    print(34.8, 61.36, 14.7, 5, 7.5, Math.PI, 3);
    function plateWord(s, bold = false, c = '#fff0d9') {
      return artboard(1344, 232, (k, w, h) => {
        k.fillStyle = c;
        k.font = (bold ? 'bold ' : '500 ') + '144px "Segoe UI","Microsoft YaHei",sans-serif';
        k.textBaseline = 'middle';
        k.textAlign = 'center';
        k.fillText(s, w / 2, h / 2, w * .96);
      });
    }
    for (let [x, s] of [[37.32, 'C A F É'], [55.68, 'G A L L E R Y'], [63.35, 'S T U D I O']]) {
      const y = x > 60 ? 7.59 : x > 41 ? 7.80 : -.58;
      panelMaterial(plateWord(s), x, y, 4.48, 4.7, .61, 0);
    }
    for (let [y, s] of [[20.81, 'M A R K E T'], [30.39, '花   房'], [46.25, 'B O O K S']]) {
      panelMaterial(plateWord(s), y > 26 && y < 34 ? 76.41 : 76.22, y, 4.49, 5, .6, Math.PI / 2);
    }
    panelMaterial(plateWord('南 门     ·     SOUTH'), 46.95, 6.518, 4.18, 3.43, .28);
    {
      const r = 10.014,
        panel = new T.PlaneGeometry(3.80, .42, 36, 1),
        v = panel.attributes.position;
      for (let i = 0; i < v.count; i++) {
        const a = Math.PI / 4 + v.getX(i) / r;
        v.setXYZ(i, r * Math.sin(a), v.getY(i), r * Math.cos(a));
      }
      panel.computeVertexNormals();
      detail('Sign', panel, plateWord('东南口   ·   ENTRANCE', true, '#fff4df'), 67.2, 16.8, 4.16);
    }
    panelMaterial(plateWord('13', true, '#fffaf0'), -12.44, 60.94, 13.91, 1.25, 1.14, .027);
    panelMaterial(plateWord('地 铁 换 乘', true, '#fffaf0'), -8.55, 60.99, 13.91, 6.29, 1.02, .027);
    detail('Sign', new T.BoxGeometry(8.31, 1.36, .27), mat(0x275154), -9.24, 61.28, 13.95).rotation.y = .027;
    detail('Sign', new T.BoxGeometry(1.51, 1.22, .1), mat(0xc79435), -12.44, 61.048, 13.94).rotation.y = .027;
    panelMaterial(plateWord('西 厅   W E S T  H A L L', true, '#fff7e9'), 17.43, -.863, 4.18, 4.56, .28);
  }
  const materials = file.materials.map(m => {
    if (m.name.startsWith("xu_")) {
      const material = xuMat(m.name.slice(3));
      material.name = m.name;
      return material;
    }
    const params = m.pbrMetallicRoughness;
    const [r, g, b, a] = params.baseColorFactor;
    const glass = a < .999;
    const col = new T.Color().setRGB(r, g, b);
    if (glass) col.lerp(new T.Color(0x7fa6b4), .28);
    const material = new T.MeshStandardMaterial({
      color: col,
      roughness: glass ? .41 : .86,
      metalness: glass ? .02 : Math.min(.11, params.metallicFactor || 0),
      transparent: glass,
      opacity: glass ? Math.min(.77, a * 1.12) : 1,
      depthWrite: !glass,
      side: glass ? T.FrontSide : T.DoubleSide
    });
    material.name = m.name;
    return material;
  });
  for (const b of groups) {
    const one = b.items.length === 1 ? b.items[0] : null;
    const pos = one ? one.ps : new Float32Array(3 * b.vertices),
      nor = one ? one.ns : new Float32Array(3 * b.vertices),
      index = one ? one.ind : new Uint32Array(b.indices);
    let k = 0,
      j = 0;
    if (!one) for (const p of b.items) {
      pos.set(p.ps, 3 * k);
      nor.set(p.ns, 3 * k);
      for (const v of p.ind) index[j++] = v + k;
      k += p.ps.length / 3;
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.BufferAttribute(pos, 3));
    geo.setAttribute('normal', new T.BufferAttribute(nor, 3));
    geo.setIndex(new T.BufferAttribute(index, 1));
    geo.computeBoundingBox();
    geo.computeBoundingSphere();
    let m = materials[b.mid];
    if (b.cat === 'Hub' && m.transparent) {
      m = mat(0x86b3ba, {
        side: T.DoubleSide,
        transparent: true,
        opacity: .25,
        depthWrite: false,
        roughness: .35
      });
      m.name = 'xu_hall';
    }
    if (b.cat === 'A3Roof' || b.cat === 'A3Frame') {
      const base = file.materials[b.mid],
        p = base.pbrMetallicRoughness;
      const [r, g, bl, a] = p.baseColorFactor;
      m = mat(new T.Color().setRGB(r, g, bl), {
        side: T.DoubleSide,
        transparent: a < 1,
        opacity: a,
        depthWrite: a === 1,
        roughness: p.roughnessFactor
      });
      m.name = base.name;
    }
    if (b.f === 2 && b.cat === 'Door' && m.transparent) {
      m = m.clone();
      m.color.set(0xf6b776);
      m.opacity = .43;
      m.emissive.set(0xffb452);
      m.emissiveIntensity = .68;
    }
    const obj = new T.Mesh(geo, m);
    b.mesh = obj;
    obj.name = short[b.f] + ' / ' + categories[b.cat];
    obj.userData.bucket = b;
    obj.castShadow = !m.transparent && !['Plaza', 'Parking', 'Traffic', 'Access', 'Number', 'Marking'].includes(b.cat);
    obj.receiveShadow = !m.transparent;
    if (m.transparent) obj.renderOrder = b.cat === 'Winter' ? 4 : b.cat === 'Glazing' || b.cat === 'A3Roof' ? 3 : 2;
    gr.add(obj);
    if (['Slab', 'Column', 'Wall', 'FireStair', 'Roof', 'Front', 'Landing', 'Seat', 'Sidewall', 'Garage', 'Passage', 'Parapet', 'West', 'Canopy', 'Bridge', 'Glazing', 'Skylight', 'Market', 'RoofCap'].includes(b.cat) && !m.transparent) {
      const g = new T.EdgesGeometry(geo, 28);
      const edge = new T.LineSegments(g, new T.LineBasicMaterial({
        color: 0x2f4243,
        transparent: true,
        opacity: .17,
        depthWrite: false
      }));
      edge.renderOrder = 1;
      obj.add(edge);
      b.edge = edge;
    }
  }
  // Site figures are a scale reference for the exterior views.
  const visitors = new T.Group();
  scene.add(visitors);
  {
    const costumes = [0x395861, 0x47534d, 0x956449, 0x596c72, 0x945a43, 0x30464a].map(c => mat(c));
    const skin = mat(0x947560),
      shoes = mat(0x3e4949),
      head = new T.SphereGeometry(.131, 10, 8),
      coat = new T.CylinderGeometry(.166, .155, .691, 8),
      leg = new T.CylinderGeometry(.078, .048, .8, 7);
    const pts = [[8.3, -5], [9.33, -5.45], [15.43, -2.46], [17.86, -6.75], [19.35, -7.21], [23.48, -2.71], [26, -9.44], [28.56, -10.34], [31.15, -3.23], [32.11, -3.16], [37.33, -1.65], [41.57, -5], [42.47, -5.22], [44.22, -2.79], [45.45, 5.17], [43.97, 4.74], [47.15, -9.12], [47.89, -9.75], [54.6, -13.8], [56.1, -13.05], [55.15, -6.76], [52.67, 4.12], [56.9, 2.68], [57.72, 2.48], [61.32, 5.71], [63.77, -11.88], [71, 5.67], [73.67, 6.23], [74.38, 6.67], [76.35, 11.2], [78.65, 17.57], [78.31, 19.19], [80.77, 23.32], [82.87, 19.23], [83.6, 17.85], [84.33, 32.32], [85.32, 32.6], [-1.87, 11.78], [-2.33, 15.42], [-1.98, 22.9], [-2.53, 23.62], [-2.81, 28.5], [-2.82, 31.32], [-1.56, 32.16], [-1.73, 37.73], [-2.48, 38.57]];
    pts.forEach(([x, y], i) => {
      const p = new T.Group();
      visitors.add(p);
      p.position.copy(vec(x, y, .015));
      p.rotation.y = i * 1.74;
      p.scale.setScalar(.94 + i * 13 % 14 * .009);
      function part(g, m, x, y) {
        const obj = new T.Mesh(g, m);
        obj.position.set(x, y, 0);
        obj.castShadow = true;
        p.add(obj);
        return obj;
      }
      part(head, skin, 0, 1.585);
      part(coat, costumes[i % 6], 0, 1.11).scale.x = 1.14;
      for (const k of [-1, 1]) {
        let l = part(leg, shoes, k * .087, .409);
        l.rotation.x = k * (i % 3) * .106;
      }
    });
  }
  const ribbonClosures = [];
  const ribbonCapData = JSON.parse($("ribbonCaps").textContent);
  for (const [i, alt] of [6, 11.4, 16.8, 20].entries()) {
    const positions = [];
    for (const tri of ribbonCapData[String(alt)] || ribbonCapData[alt.toFixed(1)]) for (const [x, y] of tri) positions.push(x, alt, -y);
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
    g.computeVertexNormals();
    for (const f of [i + 2, i + 3]) {
      const o = new T.Mesh(g, xuMat('sash'));
      o.visible = false;
      o.receiveShadow = true;
      scene.add(o);
      ribbonClosures.push({
        f,
        o
      });
    }
  }
  const caps = new T.Mesh(new T.BufferGeometry(), new T.MeshBasicMaterial({
    color: 0x814a33,
    side: T.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1
  }));
  caps.frustumCulled = false;
  caps.visible = false;
  scene.add(caps);
  const plane = new T.Plane(new T.Vector3(0, 0, -1), -32);
  const state = {
    detail: '',
    nearTrees: true,
    mode: 'hero',
    level: -1,
    site: true,
    skin: true,
    roof: true,
    slice: 32.2,
    spread: 11,
    perspective: false
  };
  const focus = new T.Vector3();
  const right = new T.Vector3(),
    up = new T.Vector3(),
    eye = new T.Vector3();
  const look = {
    yaw: 0,
    pitch: .7,
    width: 150,
    fov: null
  };
  let w = 1,
    h = 1,
    needs = 0,
    marked = null;
  const radians = Math.PI / 180;
  const range = (a, lo, hi) => Math.min(hi, Math.max(lo, a));

  // 05 / 相机方位、透视视角和画幅
  function vectors() {
    const t = look.yaw,
      p = look.pitch;
    eye.set(Math.sin(t) * Math.cos(p), Math.sin(p), Math.cos(t) * Math.cos(p));
    right.set(Math.cos(t), 0, -Math.sin(t));
    up.crossVectors(eye, right);
  }
  // Automatic presets retain their original framing. Moving the slider changes
  // the lens at the current eye point; later dolly moves keep that lens locked.
  const lens = $('fov'),
    lensPanel = $('fovPanel'),
    lensReadout = $('fovValue');
  const halfTan = degrees => Math.tan(degrees * radians * .5);
  function verticalAngle() {
    if (look.fov !== null) return look.fov;
    const height = look.width * h / w;
    const distance = state.mode === 'south' ? Math.max(65, look.width) : Math.max(65, Math.max(look.width, height) / (2 * halfTan(48)));
    return range(2 * Math.atan(height / (2 * distance)) / radians, +lens.min, +lens.max);
  }
  function showAngle(angle) {
    const v = Math.round(angle),
      label = v + '°';
    if (lens.getAttribute('aria-valuetext') === label && +lens.value === v) return;
    lens.value = String(v);
    lensReadout.value = label;
    lens.setAttribute('aria-valuetext', label);
    lens.style.setProperty('--pos', 100 * (v - lens.min) / (lens.max - lens.min) + '%');
  }
  listen(lens, 'input', () => {
    if (camera !== perspective || walking) return;
    const target = lens.valueAsNumber;
    look.width *= halfTan(target) / halfTan(verticalAngle());
    look.fov = target;
    showAngle(target);
    paint();
  });
  function projection() {
    camera = walking ? human : state.perspective ? perspective : parallel;
    const button = $('perspective');
    active(button, camera === perspective);
    button.title = camera === perspective ? '切换到平行投影' : '切换到透视投影';
    $('scale').hidden = camera === perspective;
    lensPanel.hidden = camera !== perspective;
    if (!lensPanel.hidden) showAngle(verticalAngle());
    paint();
  }
  function viewOffset() {
    if (sheetDesk.split) return {
      x: 0,
      y: 0
    };
    const mobile = w <= 720;
    const v0 = mobile ? 60 : 8;
    const pad = mobile ? 115 : h < 570 ? 44 : 64;
    const x = mobile ? 0 : w <= 850 ? 4 : 25;
    const y = (v0 + (state.level === 0 || ['exp', 'cut'].includes(state.mode) ? mobile ? 40 : 46 : 0) - pad) * .5;
    return {
      x,
      y
    };
  }
  // Walk on the assembled GLB in Three's Y-up coordinates. Presets are in
  // Sculta metres, followed by clockwise bearing from grid north and elevation.
  const human = new T.PerspectiveCamera(70, 1, .035, 1170);
  const floorStarts = [[47.55, 18.5, -8.50, 6, -8], [47, 19, -5, 8], [45, 21, 0, 19, 7], [37.8, 36, 6, 80, 2], [54.6, 47, 11.4, 198], [37.8, 29.4, 16.8, 77, -5], [57, 51.9, 20, -126, -6]];
  const stops = {
    ribs: [17.32, 28.35, 11.40, -94.20, 6.47],
    hall: [17.274, 47.419, 11.40, -134.352, -12.387],
    lobby: floorStarts[2],
    se: [78.1, 5.9, 0, -38, 9],
    entry: [44.38, 2, 0, 0, 9],
    stairs: [2.6, 22, 0, 0, 15],
    bridge: [3.5, 66, 11.4, 270, -3]
  };
  const eyeHeight = 1.62,
    radius = .25;
  const person = {
    lift: 0,
    x: 0,
    z: 0,
    y: 0,
    eyeY: 0,
    yaw: 0,
    pitch: 0,
    floor: -1
  };
  let walking = false,
    priorView,
    priorSelection,
    previousTime = 0,
    msgTimer;
  // Build one moving run for each tread solid. The original meshes remain
  // available for component picking, section caps and bounding-box queries.
  const runs = [],
    beltMatrix = new T.Matrix4(),
    stepBox = new T.BoxGeometry(1, 1, 1);
  const treadTile = document.createElement('canvas');
  treadTile.width = 512;
  treadTile.height = 320;
  const ink = treadTile.getContext('2d');
  ink.fillStyle = '#6c7980';
  ink.fillRect(0, 0, 512, 160);
  ink.fillStyle = '#a1adb1';
  for (let i = 0; i < 512; i += 6) ink.fillRect(i, 0, 3, 160);
  ink.fillStyle = '#35454d';
  ink.fillRect(0, 145, 512, 15);
  ink.fillStyle = '#f4b84a';
  ink.fillRect(0, 145, 512, 10);
  ink.fillRect(0, 0, 6, 150);
  ink.fillRect(506, 0, 6, 150);
  const shade = ink.createLinearGradient(0, 160, 0, 320);
  shade.addColorStop(0, '#829096');
  shade.addColorStop(1, '#36454b');
  ink.fillStyle = shade;
  ink.fillRect(0, 160, 512, 160);
  ink.fillStyle = '#27384175';
  for (let i = 0; i < 512; i += 6) ink.fillRect(i, 160, 2, 160);
  ink.fillStyle = '#eeb64e';
  ink.fillRect(0, 160, 512, 9);
  const grooves = new T.CanvasTexture(treadTile);
  grooves.colorSpace = T.SRGBColorSpace;
  grooves.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  // The upper half of the tile covers the treads, the lower half covers the risers.
  for (let i = 0; i < stepBox.attributes.normal.count; i++) {
    const v = stepBox.attributes.uv;
    v.setY(i, v.getY(i) * .49 + (stepBox.attributes.normal.getY(i) > .9 ? .505 : .005));
  }
  const railBox = new T.BoxGeometry(.102, .012, .115);
  const railAccent = new T.MeshStandardMaterial({
    color: 0xd6b47a,
    roughness: .52
  });
  let beltTime = 0,
    lastBeltFrame = 0,
    beltTimer = 0,
    carried = null;
  let running = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  for (const b of groups) {
    if (b.cat !== 'Escalator' || b.mesh.material.name !== 'tread') continue;
    b.mesh.material = b.mesh.material.clone();
    b.mesh.material.visible = false;
    for (const p of b.items) {
      const bounds = new T.Box3().setFromArray(p.ps),
        {
          min,
          max
        } = bounds;
      const stations = new Set();
      for (let k = 2; k < p.ps.length; k += 3) stations.add(Math.round(p.ps[k] * 10000));
      const count = stations.size - 1,
        len = max.z - min.z,
        step = len / count;
      // Find the low end of this particular stringer. Grid north is -Z.
      let bottom = 1;
      for (let k = 4; k < p.ps.length; k += 3) if (p.ps[k] < p.ps[bottom]) bottom = k;
      const axis = p.ps[bottom + 1] > (min.z + max.z) * .5 ? 1 : -1;
      const origin = axis > 0 ? max.z : min.z;
      const half = p.f <= 1 && min.x < 16;
      const low = half && p.f === 1 ? -2.5 : floorStarts[p.f][2],
        high = half && p.f === 0 ? -2.5 : floorStarts[p.f + 1][2],
        slope = (high - low) / len;
      const dir = Number(p.name.slice(-3)) % 40 === 2 ? 1 : -1;
      const speed = dir * .55 / Math.hypot(1, slope);
      const steps = new T.InstancedMesh(stepBox, new T.MeshStandardMaterial({
        map: grooves,
        roughness: .64,
        metalness: .18
      }), count + 1);
      const marks = new T.InstancedMesh(railBox, railAccent, 2 * (Math.ceil(count / 4) + 1));
      for (const mesh of [steps, marks]) {
        mesh.frustumCulled = false;
        mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
        mesh.receiveShadow = true;
        b.mesh.add(mesh);
      }
      const run = {
        p,
        x: (min.x + max.x) / 2,
        width: max.x - min.x,
        z: origin,
        axis,
        low,
        high,
        len,
        step,
        count,
        slope,
        dir,
        speed,
        steps,
        marks,
        phase: 0
      };
      p.run = run;
      runs.push(run);
    }
  }

  // 06 / 自动扶梯逐帧运动与站立高度
  function drawRun(r) {
    const {
      x,
      z,
      axis,
      low,
      step,
      slope,
      len,
      speed,
      steps,
      marks
    } = r;
    const phase = step * ((speed * beltTime / step % 1 + 1) % 1);
    r.phase = phase;
    const height = slope * step + .021;
    let n = 0;
    for (let i = -1; i < r.count; i++) {
      const a = Math.max(0, phase + i * step),
        b = Math.min(len, phase + (i + 1) * step);
      if (b - a < .00005) continue;
      // Clip the first and last tread at the combs, keeping every top level.
      beltMatrix.makeScale(axis * r.width, height, axis * (b - a));
      beltMatrix.setPosition(x, low + b * slope - height / 2, z - axis * (a + b) / 2);
      steps.setMatrixAt(n++, beltMatrix);
    }
    steps.count = n;
    steps.instanceMatrix.needsUpdate = true;
    // Handrail bands travel at the same speed as the treads.
    n = 0;
    const pitch = 4 * step;
    for (let s = pitch * ((speed * beltTime / pitch % 1 + 1) % 1); s < len; s += pitch) {
      beltMatrix.makeRotationX(axis * Math.atan(slope));
      for (const side of [-.7, .7]) {
        beltMatrix.setPosition(x + side, low + s * slope + .985 + .045 * Math.hypot(1, slope), z - axis * s);
        marks.setMatrixAt(n++, beltMatrix);
      }
    }
    marks.count = n;
    marks.instanceMatrix.needsUpdate = true;
  }
  function runDistance(r, z) {
    return (r.z - z) * r.axis;
  }
  function runHeight(r, z) {
    return r.low + range(runDistance(r, z), 0, r.len) * r.slope;
  }
  function underfoot() {
    return runs.find(r => Math.abs(person.x - r.x) < r.width / 2 && runDistance(r, person.z) >= -.44 && runDistance(r, person.z) <= r.len + .44 && Math.abs(person.y - runHeight(r, person.z)) < .24);
  }
  function setRide(r) {
    if (r === carried) return;
    if (r && !carried) walkMessage(r.dir > 0 ? '上行中 · 松开方向键即可乘梯' : '下行中 · 松开方向键即可乘梯');
    if (!r && carried) walkMessage('已离开扶梯');
    carried = r;
  }
  function beltFrame() {
    const now = performance.now(),
      elapsed = lastBeltFrame ? range((now - lastBeltFrame) / 1000, 0, .12) : 0;
    lastBeltFrame = now;
    clearTimeout(beltTimer);
    const move = running && (walking || look.width < 450) && !$('screen').hidden && !document.hidden && !$('info').open;
    if (move) beltTime += elapsed;
    let seen = false;
    for (const r of runs) {
      if (!r.p.b.mesh.visible) continue;
      drawRun(r);
      seen = true;
    }
    if (walking && move) {
      const ride = underfoot();
      setRide(ride || null);
      if (ride && elapsed) walkMove(0, -ride.axis * ride.speed * elapsed);
    }
    if (move && seen) beltTimer = setTimeout(paint, walking ? 16 : 40);
  }
  function setRunning(on) {
    running = on;
    lastBeltFrame = 0;
    for (const id of ['beltSwitch', 'beltPause']) active($(id), on);
    $('beltPause').textContent = on ? '暂停' : '启动';
    if (!on) {
      if (carried) walkMessage('扶梯已暂停');
      carried = null;
    }
    paint();
  }
  // On each storey the atrium pair is east of the separate west hall.
  const atriumRuns = new Set();
  for (const r of runs) {
    if (r.p.f >= 1 && !runs.some(q => q.p.f === r.p.f && q.dir === r.dir && q.x > r.x)) atriumRuns.add(r);
  }
  function runStart(r, offset) {
    const up = r.dir > 0,
      lookAcross = offset < .44 && atriumRuns.has(r);
    const bearing = (r.axis * r.dir > 0 ? 0 : 180) + (lookAcross ? up ? -24 : 38 : 0);
    return [r.x, -r.z + r.axis * (up ? -offset : r.len + offset), up ? r.low : r.high, bearing, up ? 6 : -19];
  }
  function standByAtrium() {
    const current = floorAt(person.y),
      f = current >= 1 && current <= 5 ? current : 2;
    const dir = f === 5 ? -1 : 1;
    const r = runs.find(q => atriumRuns.has(q) && q.p.f === (dir > 0 ? f : f - 1) && q.dir === dir);
    if (r) goTo(runStart(r, 2.48));
  }
  function atTurn() {
    return person.x < 16.5 && person.z <= -29.04 && person.z >= -33.61 && Math.abs(person.y + 2.5) < .45;
  }
  function rideFromFloor(dir) {
    const f = atTurn() ? -2.5 : floorStarts[floorAt(person.y)][2];
    let nearest = null,
      distance = Infinity;
    for (const r of runs) {
      if ((dir > 0 ? r.low : r.high) !== f || r.dir !== dir) continue;
      const start = runStart(r, .33);
      const d = Math.hypot(person.x - start[0], person.z + start[1]);
      if (d < distance) {
        nearest = start;
        distance = d;
      }
    }
    if (nearest && goTo(nearest)) setRunning(true);
  }
  click('beltUp', () => rideFromFloor(1));
  click('beltDown', () => rideFromFloor(-1));
  for (const id of ['beltPause', 'beltSwitch']) click(id, () => setRunning(!running));
  listen($('info'), 'close', () => {
    lastBeltFrame = 0;
    paint();
  });
  listen(document, 'visibilitychange', () => {
    lastBeltFrame = 0;
    paint();
  });
  setRunning(running);
  const keys = new Set(),
    stick = $('stick'),
    nub = stick.querySelector('i'),
    axis = {
      x: 0,
      y: 0,
      id: null
    };
  // The support height stays on a walkable, contiguous floor. Integrate the
  // airborne offset in metres and sweep the 1.77 m collision body overhead.
  const speedControl = $('walkSpeed'),
    jumpButton = $('jump');
  let verticalSpeed = 0;

  // 07 / 漫游输入与室内导航
  function land() {
    person.lift = 0;
    verticalSpeed = 0;
    jumpButton.classList.remove('air');
  }
  function takeOff() {
    if (!walking || verticalSpeed || person.lift || $('info').open) return;
    verticalSpeed = 3.12;
    jumpButton.classList.add('air');
    paint();
  }
  function stepJump(dt) {
    if (!verticalSpeed && !person.lift) return;
    const steps = Math.max(1, Math.ceil(dt * 90)),
      h = dt / steps;
    for (let i = 0; i < steps; i++) {
      const before = person.lift;
      const next = before + verticalSpeed * h - 4.905 * h * h;
      verticalSpeed -= 9.81 * h;
      if (next <= 0) {
        land();
        break;
      }
      if (!clearBody(person.x, person.z, person.y + next)) {
        if (next < before || before === 0) {
          land();
          break;
        }
        verticalSpeed = 0;
        continue;
      }
      person.lift = next;
    }
  }
  click('jump', () => {
    takeOff();
    canvas.focus({
      preventScroll: true
    });
  });
  listen(speedControl, 'change', () => {
    canvas.focus({
      preventScroll: true
    });
    paint();
  });
  function changeSpeed(value) {
    speedControl.value = value;
    walkMessage('漫游速度 · ' + value + '×');
    paint();
  }

  // Native lock supplies unbounded relative motion. A restricted host can
  // instead use local deltas inside the viewport, with a turn zone at each edge.
  let following = false,
    windowFollow = false,
    lockPending = null,
    unlockGuardUntil = 0;
  const locked = () => document.pointerLockElement === canvas;
  const lookEngaged = () => following || !!lockPending || locked();
  const windowHint = '移到画面中间开始，向左右移可持续转身，回中停止';
  const hoverLook = {
    last: null,
    edge: 0,
    since: 0,
    returning: 0,
    align: false
  };
  function clearHover() {
    hoverLook.last = null;
    hoverLook.edge = hoverLook.returning = 0;
    hoverLook.align = false;
  }
  function moveInWindow(e) {
    if (e.target !== canvas || e.sourceCapabilities?.firesTouchEvents) {
      if (hoverLook.last) clearHover();
      return;
    }
    const box = canvas.getBoundingClientRect();
    const x = e.clientX - box.left,
      y = e.clientY - box.top;
    if (x < 0 || x >= box.width || y < 0 || y >= box.height) {
      clearHover();
      return;
    }
    const t = performance.now(),
      last = hoverLook.last;
    hoverLook.last = {
      x,
      y,
      t
    };
    // Never rotate by the distance from the toolbar or outside the window.
    let dx = last ? x - last.x : 0,
      dy = last ? y - last.y : 0;
    const cx = x - box.width / 2,
      cy = y - box.height / 2;
    if (hoverLook.align) {
      // Moving from the toolbar to the center is positioning, not a look gesture.
      const inward = !last || Math.hypot(cx, cy) <= Math.hypot(cx - dx, cy - dy) + .5;
      if (inward && (!last || t - last.t < 160)) {
        if (Math.abs(cx) <= 4 && Math.abs(cy) < box.height * .1) hoverLook.align = false;
        return;
      }
      hoverLook.align = false;
    }
    // Sustained yaw starts well inside the window, even in a narrow split pane.
    const limit = Math.min(190, box.width * .18);
    const side = cx < -limit ? -1 : cx > limit ? 1 : 0;
    const oldEdge = hoverLook.edge;
    if (oldEdge && dx * oldEdge < 0 && t - hoverLook.since > 140) hoverLook.returning = oldEdge;
    // After panning at an edge, let the user re-center the mouse without
    // undoing the turn. Pausing or deliberately reversing restores fine input.
    if (hoverLook.returning && last) {
      const dir = hoverLook.returning;
      if (t - last.t > 120 || dx * dir > 0) hoverLook.returning = 0;else {
        dx = 0;
        if ((x - box.width * .5) * dir <= 2) hoverLook.returning = 0;
      }
    }
    const edge = side && !hoverLook.returning && (dx * side > 0 || dx === 0 && oldEdge === side) ? side : 0;
    if (edge !== oldEdge) {
      hoverLook.edge = edge;
      hoverLook.since = t;
      if (edge) paint();
    }
    lookAround(dx, dy);
  }
  function stepWindowView(dt) {
    if (!windowFollow || !hoverLook.edge || document.hidden || $('info').open) return;
    const ramp = range((performance.now() - hoverLook.since - 140) / 180, 0, 1);
    person.yaw += hoverLook.edge * 1.75 * ramp * dt;
  }
  function showLookState() {
    const button = $('follow');
    if (!windowFollow && $('walkMsg').textContent === windowHint) $('walkMsg').hidden = true;
    $('page').classList.toggle('following', following);
    $('page').classList.toggle('windowFollow', windowFollow);
    active(button, following);
    button.setAttribute('aria-busy', String(!!lockPending));
    button.querySelector('span').textContent = windowFollow ? '窗口跟随 · Esc 退出' : following ? '已锁定 · Esc 退出' : lockPending ? '正在开启' : '鼠标跟随';
    button.title = windowFollow ? '当前窗口没有授予鼠标锁定。向左右移可持续转身，回到中间停转。按 Esc 退出' : following ? '按 Esc 或 M 解除鼠标锁定' : '单击画面或按 M 开启鼠标跟随';
    $('escAction').textContent = following ? '退出跟随' : lockPending ? '取消锁定' : '退出漫游';
  }
  function clearRequest() {
    clearTimeout(lockPending?.timer);
    lockPending = null;
  }
  function releaseMouse() {
    clearRequest();
    clearHover();
    following = windowFollow = false;
    stopMotion();
    showLookState();
    if (locked()) document.exitPointerLock();
  }
  function beginLook(request) {
    if (!request || request !== lockPending) return;
    if (!walking || document.hidden || $('info').open) {
      releaseMouse();
      return;
    }
    clearRequest();
    clearHover();
    following = true;
    windowFollow = !locked();
    hoverLook.align = windowFollow && request.fromToolbar;
    showLookState();
    if (windowFollow) walkMessage(windowHint);
  }
  function toggleLook(fromToolbar = false) {
    if (!walking || $('info').open) return;
    if (lookEngaged()) {
      releaseMouse();
      return;
    }
    unlockGuardUntil = 0;
    pointers.clear();
    canvas.focus({
      preventScroll: true
    });
    const request = lockPending = {
      fromToolbar
    };
    showLookState();
    if (typeof canvas.requestPointerLock !== 'function') {
      beginLook(request);
      return;
    }
    // Some embedded viewers never dispatch either pointer-lock event.
    request.timer = setTimeout(() => beginLook(request), 1200);
    try {
      const result = canvas.requestPointerLock();
      if (result?.then) result.then(() => {
        if (locked()) beginLook(request);
      }, () => beginLook(request));
    } catch {
      beginLook(request);
    }
  }
  function lookAround(dx, dy) {
    if (!Number.isFinite(dx) || !Number.isFinite(dy) || !dx && !dy) return;
    const speed = 2 * Math.tan(human.fov * radians / 2) / Math.max(h, 370);
    person.yaw += dx * speed;
    person.pitch = range(person.pitch - dy * speed, -1.48, 1.48);
    paint();
  }
  listen(document, 'pointerlockchange', () => {
    if (locked()) {
      // A grant may arrive after Esc, tab suspension or leaving walk mode.
      if (!walking || document.hidden || $('info').open || !lockPending && !following) {
        document.exitPointerLock();
        return;
      }
      if (lockPending) beginLook(lockPending);else if (windowFollow) {
        clearHover();
        windowFollow = false;
        showLookState();
      }
    } else if (following && !windowFollow) {
      // Browsers may unlock first, then deliver the very same Escape keydown.
      unlockGuardUntil = performance.now() + 300;
      releaseMouse();
    }
  });
  listen(document, 'pointerlockerror', () => beginLook(lockPending));
  listen(window, 'keydown', e => {
    if (!walking || e.key !== 'Escape' || $('info').open) return;
    if (!lookEngaged() && performance.now() >= unlockGuardUntil) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (lookEngaged()) releaseMouse();
  }, true);
  listen(window, 'keyup', e => {
    if (e.key === 'Escape') unlockGuardUntil = 0;
  }, true);
  listen(document, 'mousemove', e => {
    if (!walking || !following || document.hidden || $('info').open) return;
    if (locked()) lookAround(e.movementX, e.movementY);else if (windowFollow) moveInWindow(e);
  });
  listen(canvas, 'mouseleave', clearHover);
  listen(window, 'resize', clearHover);
  click('follow', () => toggleLook(true));
  listen(window, 'blur', () => {
    if (lookEngaged()) releaseMouse();
  });
  listen(document, 'visibilitychange', () => {
    if (document.hidden && lookEngaged()) releaseMouse();
  });
  click('help', () => {
    if (lookEngaged()) releaseMouse();
  });

  // Walk-only sliding panels on parallel tracks. The full source geometry is
  // restored on exit so sectioning, object selection and floor plans are intact.
  const doorScene = new T.Group();
  doorScene.visible = false;
  scene.add(doorScene);
  {
    const cube = new T.BoxGeometry(),
      edge = mat(0x36494a),
      trim = mat(0x936b47);
    const pane = mat(0xc7a976, {
      roughness: .32,
      transparent: true,
      opacity: .31,
      depthWrite: false,
      side: T.FrontSide
    });
    const stripe = mat(0xfff4d9, {
      transparent: true,
      opacity: .67,
      depthWrite: false,
      side: T.FrontSide
    });
    function box(parent, m, x, y, z, w, h, t) {
      const obj = new T.Mesh(cube, m);
      obj.position.set(x, y, z);
      obj.scale.set(w, h, t);
      if (m === pane || m === stripe) obj.renderOrder = m === pane ? 5 : 6;
      parent.add(obj);
    }
    for (const d of autoDoors) {
      const frame = new T.Group();
      frame.position.set(d.x, d.y, d.z);
      frame.rotation.y = -Math.atan2(d.uz, d.ux);
      doorScene.add(frame);
      const H = d.stack ? 3.24 : 2.85,
        half = d.width * .5;
      // The West Hall's jambs and center mullion were one original mesh.
      if (d.stack) {
        for (const sign of [-1, 1]) box(frame, edge, half * sign, 2.84, 0, .095, 5.68, .16);
        box(frame, edge, 0, 4.5, 0, .095, 2.32, .16);
      }
      const clear = half - (d.stack ? .055 : .085);
      const n = d.stack ? 2 : Math.max(1, Math.ceil(d.width / 3.2));
      const size = (d.stack ? clear * 2 : clear) / n;
      for (const sign of d.stack ? [d.stack] : [-1, 1]) for (let i = 0; i < n; i++) {
        const leaf = new T.Group(),
          home = sign * ((i + .5) * size - (d.stack ? clear : 0));
        // Stack to the far side of the pocket, away from the central West Hall pier.
        const end = sign * (clear + size * .5 + .035);
        leaf.position.set(home, 0, -(.126 + .085 * i));
        frame.add(leaf);
        d.leaves.push({
          leaf,
          home,
          end
        });
        box(leaf, pane, 0, H / 2, 0, size - .04, H - .10, .032);
        for (const a of [-1, 1]) {
          box(leaf, edge, a * (size - .037) / 2, H / 2, 0, .036, H - .024, .064);
          box(leaf, edge, 0, a === 1 ? H - .047 : .073, 0, size, .083, .062);
          box(leaf, stripe, 0, 1.16, a * .018, size - .067, .04, .003);
          if (i === 0) box(leaf, trim, -sign * (size / 2 - .085), 1.22, a * .032, .037, .62, .026);
        }
      }
    }
  }
  // Southeast entry. Share each GLB mesh with a walk-only pivot instead of
  // replacing the curved panels, stiles and rails with planar stand-ins.
  const arcEntry = {
    id: 'F1_Entry',
    cx: 67.2,
    cz: -16.8,
    r: 8.23,
    y: 0,
    travel: 20.15 * radians,
    open: 0,
    hold: 0,
    leaves: []
  };
  for (const side of [-1, 1]) {
    const pivot = new T.Group();
    pivot.position.set(arcEntry.cx, 0, arcEntry.cz);
    for (const b of groups) {
      if (b.arcSide !== side) continue;
      const source = b.mesh;
      const mesh = new T.Mesh(source.geometry, source.material);
      mesh.position.copy(pivot.position).negate();
      mesh.renderOrder = source.material.transparent ? 5 : source.renderOrder;
      mesh.castShadow = source.castShadow;
      mesh.receiveShadow = source.receiveShadow;
      pivot.add(mesh);
    }
    if (pivot.children.length) {
      doorScene.add(pivot);
      arcEntry.leaves.push({
        pivot,
        side
      });
    }
  }
  if (arcEntry.leaves.length === 2) {
    const q = Math.SQRT1_2;
    Object.assign(arcEntry, {
      x: arcEntry.cx + arcEntry.r * q,
      z: arcEntry.cz + arcEntry.r * q,
      ux: q,
      uz: -q,
      width: 2 * 19.90 * radians * arcEntry.r
    });
    autoDoors.push(arcEntry);
  }

  // 08 / 滑门及弧形入口的开启检测
  function signedGap(d, x, z) {
    if (d === arcEntry) return Math.hypot(x - d.cx, z - d.cz) - d.r;
    return (z - d.z) * d.ux - (x - d.x) * d.uz;
  }
  function doorPose(d, value) {
    if (value === d.open) return;
    d.open = value;
    const t = value * value * (3 - 2 * value);
    if (d === arcEntry) {
      for (const {
        pivot,
        side
      } of d.leaves) pivot.rotation.y = side * d.travel * t;
      return;
    }
    for (const {
      leaf,
      home,
      end
    } of d.leaves) leaf.position.x = home + (end - home) * t;
  }
  function resetDoors() {
    for (const d of autoDoors) {
      d.hold = 0;
      doorPose(d, 0);
    }
  }
  function nearOpening(d, x, z, margin) {
    if (d === arcEntry) {
      const angle = Math.atan2(x - d.cx, z - d.cz) - Math.PI / 4;
      return Math.abs(angle) * d.r < d.width * .5 + margin;
    }
    return Math.abs((x - d.x) * d.ux + (z - d.z) * d.uz) < d.width * .5 + margin;
  }
  // This runs at the same <=7 cm spatial increments as the wall tests,
  // including when a single fast frame carries the walker across the portal.
  function crossDoor(x, z, y) {
    for (const d of autoDoors) {
      if (Math.abs(y - d.y) > 1 || Math.abs(x - d.x) > 4 || Math.abs(z - d.z) > 4) continue;
      const dist = Math.abs(signedGap(d, x, z));
      if (dist > .62 || !nearOpening(d, x, z, .12)) continue;
      d.hold = .84;
      doorPose(d, 1);
    }
  }
  function updateDoors(dt, vx = 0, vz = 0) {
    let active = false;
    for (const d of autoDoors) {
      const rel = signedGap(d, person.x, person.z);
      const normalSpeed = d === arcEntry ? (vx * (person.x - d.cx) + vz * (person.z - d.cz)) / Math.max(.001, rel + d.r) : vz * d.ux - vx * d.uz;
      const dist = Math.abs(rel),
        approach = -Math.sign(rel) * normalSpeed;
      const ahead = approach > 0 ? Math.min(.47, dist / approach) : 0;
      const near = Math.abs(person.y - d.y) < 1 && (dist < (d.open > 0 ? 2.88 : 2.45) && nearOpening(d, person.x, person.z, .46) || approach > 2.5 && dist < .8 + approach * .47 && nearOpening(d, person.x + vx * ahead, person.z + vz * ahead, .38));
      d.hold = near ? .84 : Math.max(0, d.hold - dt);
      const opening = near || d.hold > 0;
      const safe = near ? range((1.33 - dist) / .71, 0, 1) : 0;
      doorPose(d, opening ? Math.max(safe, Math.min(1, d.open + dt / .43)) : Math.max(0, d.open - dt / .64));
      if (!near && d.hold > 0 || (opening ? d.open < 1 : !!d.open)) active = true;
    }
    return active;
  }
  const cells = new Map(),
    planFaces = [];
  const grid = v => Math.floor(v / 2.5);
  const cellId = (i, j) => i * 65536 + j;
  const floorTypes = new Set(['Slab', 'Landing', 'West', 'Escalator', 'FireStair', 'Ground', 'Street', 'Bridge', 'Roof', 'Garage', 'Entrance', 'Market', 'Passage', 'Station']);
  const wallTypes = new Set(['Front', 'Glazing', 'Column', 'Wall', 'Winter', 'Lift', 'Atrium', 'Railing', 'Parapet']);

  // 09 / 楼板、梯段和墙体的局部空间索引
  function indexBuilding() {
    if (cells.size) return;
    const normal = new T.Vector3();
    for (const p of pieces) {
      if (p.run || p.b.doorSource) continue;
      let walkCat = p.cat;
      if (p.name.startsWith('F1_Entry_')) {
        if (p.name.startsWith('F1_Entry_Floor_')) walkCat = 'Slab';else if (p.name.startsWith('F1_Entry_Fixed_') || p.name.startsWith('F1_Entry_Jamb_')) walkCat = 'Glazing';else continue;
      }
      // Door leaves are passable in this static model. Keep the posts and jambs.
      if (p.cat === 'Door' && p.b.mesh.material.transparent || ['Parking', 'Number', 'Access', 'Traffic', 'Marking', 'Review', 'Plaza', 'Track'].includes(p.cat)) continue;
      if (p.cat === 'Tree' && p.b.mesh.material.name !== 'bark') continue;
      const verts = [];
      for (let k = 0; k < p.ps.length; k += 3) verts.push(new T.Vector3().fromArray(p.ps, k));
      for (let k = 0; k < p.ind.length; k += 3) {
        const a = verts[p.ind[k]],
          b = verts[p.ind[k + 1]],
          c = verts[p.ind[k + 2]];
        const tri = new T.Triangle(a, b, c);
        tri.getNormal(normal);
        const face = {
          tri,
          cat: walkCat,
          ground: floorTypes.has(walkCat) && normal.y > .7,
          bottom: Math.min(a.y, b.y, c.y),
          top: Math.max(a.y, b.y, c.y),
          left: Math.min(a.x, b.x, c.x) - radius,
          right: Math.max(a.x, b.x, c.x) + radius,
          front: Math.min(a.z, b.z, c.z) - radius,
          back: Math.max(a.z, b.z, c.z) + radius
        };
        if (face.ground || wallTypes.has(walkCat)) planFaces.push(face);
        for (let i = grid(face.left); i <= grid(face.right); i++) for (let j = grid(face.front); j <= grid(face.back); j++) {
          const id = cellId(i, j);
          if (!cells.has(id)) cells.set(id, []);
          cells.get(id).push(face);
        }
      }
    }
  }
  const footRay = new T.Ray(new T.Vector3(), new T.Vector3(0, -1, 0)),
    contact = new T.Vector3(),
    probe = new T.Vector3();
  function surface(x, z, y) {
    const faces = cells.get(cellId(grid(x), grid(z)));
    if (!faces) return null;
    footRay.origin.set(x, y + .245, z);
    let best = null;
    for (const f of faces) {
      if (!f.ground || f.top < y - .26 || f.bottom > y + .245 || x < f.left || x > f.right || z < f.front || z > f.back) continue;
      const {
        a,
        b,
        c
      } = f.tri;
      if (footRay.intersectTriangle(a, b, c, false, contact) && contact.y >= y - .26 && (best === null || contact.y > best)) best = contact.y;
    }
    // Use the height of the actual travelling step instead of the static stair.
    for (const r of runs) {
      const s = runDistance(r, z);
      if (Math.abs(x - r.x) > r.width / 2 || s < 0 || s > r.len) continue;
      const edge = Math.min(r.len, (Math.floor((s - r.phase) / r.step) + 1) * r.step + r.phase);
      const top = r.low + edge * r.slope;
      if (top >= y - .26 && top <= y + .245 && (best === null || top > best)) best = top;
    }
    return best;
  }
  // Four overlapping spheres cover the torso and head up to 1.77 m.
  // The ankle clearance lets the walker step up regular stair treads.
  function clearBody(x, z, y) {
    for (const f of cells.get(cellId(grid(x), grid(z))) || []) {
      if (f.top < y + .27 || f.bottom > y + 1.77 || x < f.left || x > f.right || z < f.front || z > f.back) continue;
      for (let i = 0; i < 4; i++) {
        probe.set(x, y + .52 + i / 3, z);
        if (f.tri.closestPointToPoint(probe, contact).distanceToSquared(probe) < radius * radius) return false;
      }
    }
    return true;
  }
  function tryStep(dx, dz) {
    const x = person.x + dx,
      z = person.z + dz;
    let y = surface(x, z, person.y);
    // Bridge narrow seams (up to 10 cm) between separate slabs and landings.
    if (y === null) {
      const k = .1 / Math.hypot(dx, dz);
      y = surface(x + dx * k, z + dz * k, person.y);
    }
    if (y === null || !clearBody(x, z, y)) return false;
    if (person.lift > 0) {
      const feet = person.y + person.lift;
      if (feet > y && !clearBody(x, z, feet)) return false;
      if (feet <= y) land();else person.lift = feet - y;
    }
    crossDoor(x, z, y);
    Object.assign(person, {
      x,
      z,
      y
    });
    return true;
  }
  function walkMove(dx, dz) {
    const n = Math.ceil(Math.hypot(dx, dz) / .07);
    for (let i = 0; i < n; i++) {
      if (tryStep(dx / n, dz / n)) continue;
      if (dx && dz && !tryStep(dx / n, 0)) tryStep(0, dz / n);
    }
  }
  function floorAt(y) {
    let f = 0;
    for (let i = 1; i < floorStarts.length; i++) if (Math.abs(y - floorStarts[i][2]) < Math.abs(y - floorStarts[f][2])) f = i;
    return f;
  }
  function walkMessage(text) {
    clearTimeout(msgTimer);
    $('walkMsg').textContent = text;
    $('walkMsg').hidden = false;
    msgTimer = setTimeout(() => $('walkMsg').hidden = true, 2100);
  }
  // Teleporting bypasses wall collisions. From inside a solid the first
  // surface overhead faces up, whereas a room ceiling faces down.
  // A slab can overlap the upper end of a column. On map teleports
  // test that column separately so the slab cannot hide its top face.
  function insideSolid(x, z, y, columnOnly = false) {
    const ray = new T.Ray(new T.Vector3(x, y + eyeHeight, z), new T.Vector3(0, 1, 0));
    let nearest = Infinity,
      inside = false;
    for (const f of cells.get(cellId(grid(x), grid(z))) || []) {
      if (columnOnly && f.cat !== 'Column' || f.top < ray.origin.y || f.bottom > nearest) continue;
      const {
        a,
        b,
        c
      } = f.tri;
      if (ray.intersectTriangle(a, b, c, false, contact) && contact.y < nearest) {
        nearest = contact.y;
        inside = f.tri.getNormal(probe).y > 0;
      }
    }
    return inside || !columnOnly && insideSolid(x, z, y, true);
  }
  function goTo([x, north, height, bearing, tilt = 0]) {
    const z = -north,
      y = surface(x, z, height);
    if (y === null || !clearBody(x, z, y) || insideSolid(x, z, y)) {
      walkMessage('这里无法站立，请选择空地');
      return false;
    }
    stopMotion();
    land();
    resetDoors();
    carried = null;
    Object.assign(person, {
      x,
      z,
      y,
      eyeY: y,
      yaw: bearing * radians,
      pitch: tilt * radians
    });
    $('walkMsg').hidden = true;
    canvas.focus({
      preventScroll: true
    });
    paint();
    return true;
  }
  function describeWalk() {
    const f = person.floor;
    $('viewname').textContent = atTurn() ? '西厅 · −2.500 折返平台' : short[f] + ' · ' + names[f];
    $('message').textContent = w <= 720 ? '摇杆移动 · 拖动环顾' : '第一人称　·　眼高 ' + eyeHeight.toFixed(2) + ' m';
    for (const el of levels) active(el, +el.dataset.level === f);
    $('beltUp').disabled = !runs.some(r => r.low === (atTurn() ? -2.5 : floorStarts[f][2]));
    $('beltDown').disabled = !runs.some(r => r.high === (atTurn() ? -2.5 : floorStarts[f][2]));
    $('levels').setAttribute('aria-label', '漫游楼层');
  }
  function enterWalk() {
    indexBuilding();
    priorView = {
      ...state
    };
    priorSelection = marked && pieces.find(p => p.name === $('code').textContent);
    walking = true;
    person.floor = -1;
    $('page').classList.add('walking');
    active($('walk'), true);
    $('walk').querySelector('span').textContent = '退出漫游';
    $('walk').title = '退出漫游 (Esc)';
    Object.assign(state, {
      mode: 'hero',
      level: -1,
      site: true,
      skin: true,
      roof: true
    });
    update();
    const f = priorView.level < 0 ? 2 : priorView.level;
    const entry = priorView.detail && localWalk(f, priorView.detail);
    if (!(entry && goTo(entry)) && !goTo(floorStarts[f]) && !goTo(stops.lobby)) exitWalk();
  }
  function exitWalk() {
    releaseMouse();
    land();
    resetDoors();
    stopMotion();
    walking = false;
    carried = null;
    $('walkMsg').hidden = true;
    $('page').classList.remove('walking');
    active($('walk'), false);
    $('walk').querySelector('span').textContent = '漫游';
    $('walk').title = '进入第一人称漫游';
    $('levels').setAttribute('aria-label', '单独显示楼层');
    Object.assign(state, priorView);
    update();
    if (priorSelection) select(priorSelection);
  }
  click('walk', () => walking ? exitWalk() : enterWalk());
  for (const b of document.querySelectorAll('[data-stop]')) listen(b, 'click', b.dataset.stop === 'atrium' ? standByAtrium : () => goTo(stops[b.dataset.stop]));
  function walkView() {
    human.aspect = w / h;
    const ribBlend = 1 - range(Math.hypot(person.x - stops.ribs[0], person.z + stops.ribs[1], person.y - 11.43) / 5, 0, 1);
    human.fov = range(2 * Math.atan((.99 + .35 * ribBlend) / human.aspect) / radians, 60 + 9 * ribBlend, 83);
    human.position.set(person.x, person.eyeY + person.lift + eyeHeight, person.z);
    human.rotation.set(person.pitch, -person.yaw, 0, 'YXZ');
    human.updateProjectionMatrix();
    human.updateMatrixWorld(true);
    const f = floorAt(person.y);
    if (f !== person.floor || person.turn !== atTurn()) {
      person.turn = atTurn();
      person.floor = f;
      describeWalk();
    }
    showMap();
  }
  function walkFrame() {
    const now = performance.now(),
      dt = previousTime ? range((now - previousTime) / 1000, 0, .1) : 1 / 60;
    previousTime = now;
    const down = code => Number(keys.has(code));
    const forward = down('KeyW') + down('ArrowUp') - down('KeyS') - down('ArrowDown') - axis.y;
    const side = down('KeyD') - down('KeyA') + axis.x,
      turn = down('ArrowRight') - down('ArrowLeft');
    stepWindowView(dt);
    person.yaw += turn * dt * 1.65;
    const ox = person.x,
      oz = person.z;
    if (forward || side) {
      const sin = Math.sin(person.yaw),
        cos = Math.cos(person.yaw);
      const step = dt * Number(speedControl.value) * (down('ShiftLeft') || down('ShiftRight') ? 3.4 : 1.55) / Math.max(1, Math.hypot(forward, side));
      walkMove((forward * sin + side * cos) * step, (-forward * cos + side * sin) * step);
    }
    if (updateDoors(dt, (person.x - ox) / (dt || 1), (person.z - oz) / (dt || 1))) paint();
    stepJump(dt);
    if (person.lift) person.eyeY = person.y;else person.eyeY += (person.y - person.eyeY) * (1 - Math.exp(-15 * dt));
    if (hoverLook.edge || verticalSpeed || person.lift || forward || side || turn || Math.abs(person.eyeY - person.y) > .001) paint();else {
      person.eyeY = person.y;
      previousTime = 0;
    }
  }
  function walkKey(e) {
    if (e.key === 'Escape') {
      e.preventDefault();
      if (!e.repeat) exitWalk();
      return;
    }
    if (e.code === 'KeyM') {
      e.preventDefault();
      if (!e.repeat) toggleLook();
      return;
    }
    if (e.code === 'Space') {
      e.preventDefault();
      if (!e.repeat) takeOff();
      return;
    }
    if (/^(Digit|Numpad)[0125]$/.test(e.code)) {
      e.preventDefault();
      if (!e.repeat) changeSpeed(e.code.endsWith('0') ? '10' : e.code.at(-1));
      return;
    }
    if (!['KeyW', 'KeyS', 'KeyA', 'KeyD', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'ShiftLeft', 'ShiftRight'].includes(e.code)) return;
    e.preventDefault();
    keys.add(e.code);
    paint();
  }
  function centerStick() {
    axis.x = axis.y = 0;
    axis.id = null;
    nub.style.transform = '';
  }
  function stopMotion() {
    keys.clear();
    pointers.clear();
    centerStick();
    clearHover();
    previousTime = 0;
  }
  function steer(e) {
    if (e.pointerId !== axis.id) return;
    const b = stick.getBoundingClientRect(),
      limit = b.width * .3;
    const dx = e.clientX - b.left - b.width / 2,
      dy = e.clientY - b.top - b.height / 2;
    const len = Math.max(limit, Math.hypot(dx, dy));
    axis.x = dx / len;
    axis.y = dy / len;
    nub.style.transform = 'translate(' + axis.x * limit + 'px,' + axis.y * limit + 'px)';
    paint();
  }
  listen(stick, 'pointerdown', e => {
    if (axis.id !== null) return;
    e.preventDefault();
    stick.setPointerCapture(e.pointerId);
    axis.id = e.pointerId;
    steer(e);
  });
  listen(stick, 'pointermove', steer);
  for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) listen(stick, ev, e => {
    if (e.pointerId === axis.id) centerStick();
  });
  listen(window, 'keyup', e => keys.delete(e.code));
  listen(window, 'blur', stopMotion);
  listen(document, 'visibilitychange', stopMotion);
  click('help', stopMotion);
  // Static floor plan backed by the same faces used for walking. Only the
  // position and bearing marker change between frames on the same floor.
  const map = $('walkMap'),
    ctx = map.getContext('2d'),
    base = document.createElement('canvas');
  base.width = map.width;
  base.height = map.height;
  const plan = base.getContext('2d'),
    mapScale = 6;
  let mapX = 0,
    mapZ = 0,
    mapFloor = -1;

  // 10 / 根据可行走表面绘制室内小地图
  function rebuildMap() {
    mapFloor = person.floor;
    mapX = (person.x >= -3 && person.x <= 83 ? 40 : person.x) - 50;
    mapZ = (person.z >= -62 && person.z <= -2 ? -34 : person.z) - 38;
    const height = floorStarts[mapFloor][2];
    plan.fillStyle = '#d9e6df';
    plan.fillRect(0, 0, base.width, base.height);
    plan.save();
    plan.scale(mapScale, mapScale);
    plan.translate(-mapX, -mapZ);
    plan.lineJoin = 'round';
    for (const solid of [false, true]) {
      plan.beginPath();
      for (const {
        tri,
        ground,
        top,
        bottom,
        cat
      } of planFaces) {
        if (solid) {
          if (!wallTypes.has(cat) || bottom > height + 1 || top < height + .8) continue;
        } else if (!ground || Math.abs(top - height) > .24 || bottom < height - .3) continue;
        const {
          a,
          b,
          c
        } = tri;
        plan.moveTo(a.x, a.z);
        plan.lineTo(b.x, b.z);
        plan.lineTo(c.x, c.z);
        plan.closePath();
      }
      plan.fillStyle = plan.strokeStyle = solid ? '#52716a' : '#fffff9';
      plan.lineWidth = solid ? .46 : .07;
      plan.fill();
      plan.stroke();
    }
    plan.restore();
    plan.fillStyle = '#33594f';
    plan.font = 'bold 34px Segoe UI';
    plan.fillText('N ↑', 18, 44);
  }
  function showMap() {
    if (mapFloor !== person.floor || person.x - mapX < 5 || person.x - mapX > 95 || person.z - mapZ < 10 || person.z - mapZ > 70) rebuildMap();
    ctx.drawImage(base, 0, 0);
    ctx.save();
    ctx.translate((person.x - mapX) * mapScale, (person.z - mapZ) * mapScale);
    ctx.rotate(person.yaw);
    const half = Math.atan(human.aspect * Math.tan(human.fov * radians / 2));
    ctx.fillStyle = '#ec813b42';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 90, -Math.PI / 2 - half, -Math.PI / 2 + half);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, -28);
    ctx.lineTo(19, 20);
    ctx.lineTo(0, 13);
    ctx.lineTo(-19, 20);
    ctx.closePath();
    ctx.lineJoin = 'round';
    ctx.lineWidth = 8;
    ctx.strokeStyle = '#fff';
    ctx.stroke();
    ctx.fillStyle = '#dd6425';
    ctx.fill();
    ctx.restore();
  }
  listen(map, 'click', e => {
    const r = map.getBoundingClientRect();
    const x = mapX + (e.clientX - r.left) / r.width * map.width / mapScale;
    const z = mapZ + (e.clientY - r.top) / r.height * map.height / mapScale;
    goTo([x, -z, floorStarts[person.floor][2], person.yaw / radians]);
  });


  // 11 / 取景、显隐、楼层分解与剖切
  function cameraSetup() {
    if (walking) {
      walkView();
      return;
    }
    vectors();
    const d = look.width / w,
      {
        x,
        y
      } = viewOffset();
    let distance = 420;
    if (camera === perspective) {
      camera.fov = verticalAngle();
      showAngle(camera.fov);
      distance = h * d / (2 * halfTan(camera.fov));
      camera.near = Math.max(.04, distance * .018);
      camera.far = Math.max(3500, distance + 1800);
      camera.setViewOffset(w, h, -x, -y, w, h);
    } else {
      camera.left = (-w / 2 - x) * d;
      camera.right = (w / 2 - x) * d;
      camera.top = (h / 2 + y) * d;
      camera.bottom = (-h / 2 + y) * d;
      camera.updateProjectionMatrix();
    }
    camera.position.copy(focus).addScaledVector(eye, distance);
    camera.up.copy(up);
    camera.lookAt(focus);
    camera.updateMatrixWorld(true);
    const scal = [.1, .2, .5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000].filter(x => x <= 105 * d).pop() || .1;
    $('scale').style.width = Math.round(scal / d) + 'px';
    $('scalen').textContent = scal + ' m';
    // Model north corresponds to the +Y direction of the original Rhino file.
    const north = vec(Math.sin(.04513197), Math.cos(.04513197), 0);
    const a = Math.atan2(north.dot(right), north.dot(up));
    $('needle').setAttribute('transform', 'rotate(' + a / radians + ')');
    $('north').setAttribute('x', (Math.sin(a) * 21).toFixed(2));
    $('north').setAttribute('y', (-Math.cos(a) * 21 + 3).toFixed(2));
  }
  function draw() {
    needs = 0;
    if (sheetDesk.open && !sheetDesk.split) return;
    beltFrame();
    if (walking) walkFrame();
    cameraSetup();
    renderer.render(scene, camera);
  }
  function paint() {
    if (!needs) needs = requestAnimationFrame(draw);
  }
  function extent(xspan, yspan) {
    if (sheetDesk.split) return Math.max(xspan * 1.04, yspan * w / Math.max(h - 100, h * .56));
    const mobile = w <= 720;
    const u = mobile ? .93 : 1 - (w <= 850 ? 144 : 228) / w;
    const v = (h - (mobile ? 184 : h < 570 ? 65 : 91) - (state.level === 0 || ['exp', 'cut'].includes(state.mode) ? 44 : 0)) / h;
    return Math.max(xspan / Math.max(.45, u), yspan * w / h / Math.max(.33, v));
  }
  function includeInFit(b, top) {
    if (!b.mesh.visible) return false;
    if (state.mode === 'full') return true;
    if (['Ribbon', 'FootBand', 'Link', 'LinkRoof'].includes(b.cat)) return false;
    if (state.level === 4 && b.cat === 'Bridge') return false;
    if (state.level >= 0) return !spanSet.has(b.cat);
    if (b.f > 6 || spanSet.has(b.cat)) return false;
    if (state.mode === 'cut' && b.cat === 'Garage' && b.f === 1) return false;
    if (state.mode === 'hero' && state.site && b.f < 2) return false;
    return true;
  }
  function fit(top = false) {
    if (state.detail && !walking && !pairedSheet) {
      focusDetail(top);
      return;
    }
    vectors();
    let a = Infinity,
      b = -Infinity,
      c = Infinity,
      d = -Infinity;
    const p = new T.Vector3();
    for (const g of groups) {
      if (!includeInFit(g, top)) continue;
      const ps = g.mesh.geometry.attributes.position.array;
      for (let k = 0; k < ps.length; k += 3) {
        p.set(ps[k], ps[k + 1] + g.mesh.position.y, ps[k + 2]);
        if (state.mode === 'cut') p.z = Math.min(-state.slice, p.z);
        const x = right.dot(p),
          y = up.dot(p);
        a = Math.min(a, x);
        b = Math.max(b, x);
        c = Math.min(c, y);
        d = Math.max(d, y);
      }
    }
    focus.copy(vec(state.mode === 'full' ? 7 : 38, 31, state.level >= 0 ? [-7, -2, 3, 9, 14, 18, 20][state.level] : 6));
    focus.addScaledVector(right, (a + b) / 2 - focus.dot(right));
    focus.addScaledVector(up, (c + d) / 2 - focus.dot(up));
    look.width = extent((b - a) * 1.075, (d - c) * 1.09);
    if (state.mode === 'south' && !top) {
      focus.copy(vec(40.9, 19, 9.24));
      look.width = extent(97, 43);
    }
    if (state.mode === 'west' && !top) {
      focus.copy(vec(21, 31, 10.2));
      look.width = extent(109, 55);
    }
    if (state.mode === 'exp') look.width *= 1.018;
    if (!Number.isFinite(look.width)) {
      focus.copy(vec(38, 30, 6));
      look.width = extent(119, 74);
    }
  }
  function orientation(top = false, iso = false) {
    if (wideView()) {
      look.yaw = top || !iso && state.mode === 'full' ? 0 : iso ? .54 : -1.580;
      look.pitch = top || !iso && state.mode === 'full' ? Math.PI / 2 : iso ? .875 : .824;
      if (top && !iso) {
        state.perspective = false;
        projection();
      }
      fit(top);
      paint();
      return;
    }
    if (pairedSheet) {
      if (!top && !iso) {
        focusSheet();
        return;
      }
      look.pitch = top ? Math.PI / 2 : .84;
      look.yaw = top ? 0 : pairedCut?.x != null ? 1.88 : .57;
      const box = pairedCut?.size || [97, 90];
      look.width = pairedSheet === 'P09' ? extent(207, 128) : extent(box[0] * 1.13, Math.max(58, box[1]));
      paint();
      return;
    }
    let dir = state.level >= 0 ? [.12, -.32, 1.2] : {
      south: [.394, -.942, .165],
      hero: [.84, -1, .54],
      west: [-.976, -.219, .25],
      full: [.23, -1.05, 1.35],
      cut: [.29, -1.64, .59],
      exp: [.66, -1.4, .86]
    }[state.mode];
    if (iso) dir = [.85, -1.23, 1.05];
    if (top) dir = [0, 0, 1];
    look.yaw = top ? 0 : Math.atan2(dir[0], -dir[1]);
    look.pitch = Math.atan2(dir[2], Math.hypot(dir[0], dir[1]));
    fit(top);
    paint();
  }
  function shadow() {
    key.shadow.normalBias = .045;
    key.shadow.bias = -.00022;
    shadowCam.far = 500;
    const full = state.mode === 'full' || state.mode === 'exp';
    const main = vec(full ? 9 : 37., 31, 5);
    key.target.position.copy(main);
    key.position.copy(main).add(vec(64, -104, 148));
    const r = full ? 158 : 86;
    Object.assign(shadowCam, {
      left: -r,
      right: r,
      top: r,
      bottom: -r
    });
    shadowCam.updateProjectionMatrix();
    renderer.shadowMap.needsUpdate = true;
  }
  function visible(b) {
    const s = state,
      g = b.cat;
    if (pairedSheet === 'P07' && g === 'RoofCap') return false;
    if (pairedSheet === 'P07' && g === 'FireStair' && b.f === 5) return true;
    if (g === 'Ribbon') {
      if (pairedSheet === 'P07' || pairedSheet === 'P08' || pairedSheet === 'P09' || s.level === 6) return true;
      if (!s.skin) return false;
      if (s.level >= 0) return b.f === s.level;
      return s.roof || b.f !== 6;
    }
    if (g === 'A3Roof') return s.level === 6 || s.level < 0 && s.skin && s.roof && pairedSheet !== 'S05';
    if (g === 'A3Frame') return s.skin && pairedSheet !== 'S05' && (s.level < 0 || s.level === b.f);
    if (g === 'Entry') {
      const part = b.items[0].name.split('_')[2];
      if ((s.level === 2 || s.mode === 'exp') && ['Transom', 'Roof', 'Soffit', 'Ceiling', 'Frieze', 'Light', 'Edge'].includes(part)) return false;
      if ((s.level === 2 || s.mode === 'exp') && part === 'Trim' && b.overhead) return false;
      if (!s.skin && !['Floor', 'Mat', 'Sill'].includes(part)) return false;
    }
    if (pairedSheet === 'P09' && b.f >= 7) return g === 'Station' || g === 'Track';
    if (pairedSheet === 'S05') return ['Station', 'Track', 'Bridge', 'Beam', 'Support', 'Link', 'LinkRoof', 'Ribbon', 'FootBand', 'Garage'].includes(g);
    if (s.level === 2 && g === 'Garage' && b.f === 1 && Number(b.items[0].name.slice(-3)) < 130) return true;
    if ((s.level === 1 || s.level === 0) && g === 'Garage' && b.f === 0) return true;
    if (s.level === 0 && g === 'Garage' && b.f === 1) return false;
    if (s.level === 2 && b.f === 1 && g === 'Railing') return true;
    if ((pairedSheet === 'T01' || state.detail === 'west') && s.level === 1 && b.f === 1 && g === 'Escalator' && b.items[0].name.startsWith('B1_Escalator_0') && Number(b.items[0].name.slice(-3)) > 40) return false;
    if ((pairedSheet === 'P07' || pairedSheet === 'P08') && (g === 'LinkRoof' || g === 'Ribbon')) return true;
    if (walking && b.doorSource) return false;
    if (b.f >= 7) return s.site && (!b.nearTree || s.nearTrees || walking);
    if (['Facade', 'Slot', 'Ribbon', 'FootBand', 'Brand', 'Display'].includes(g)) return s.level < 0 && s.skin && s.mode !== 'exp' && (s.roof || g !== 'Ribbon');
    if (g === 'LinkRoof' && (!s.roof || s.level >= 0)) return false;
    if (g === 'SkyHall' && !s.skin && s.level < 0) return false;
    if (s.mode === 'exp' && ['Link', 'LinkRoof'].includes(g)) return false;
    if (s.level >= 0 && s.level !== b.f) {
      if (s.level !== b.f + 1 || s.level >= 6) return false;
      if (g === 'FireStair' || g === 'Escalator') return true;
      if (s.level <= 4 && ['West', 'Landing', 'Seat'].includes(g)) return true;
      if (s.level === 2 && g === 'Entrance') return true;
      if (s.level === 1 && g === 'Garage' && ['basalt', 'stripe'].includes(b.mesh.material.name)) return true;
      return false;
    }
    if (s.level < 0 && b.f === 6 && !s.roof) return false;
    if (b.f < 6 && skinSet.has(g) && !s.skin) return false;
    if (b.f === 6 && g === 'Winter' && s.level < 0 && !s.skin) return false;
    if (s.level === 4 && ['Beam', 'Bridge'].includes(g)) return true;
    if (spanSet.has(g) && !s.site && (s.mode === 'exp' || s.level >= 0)) return false;
    // Detach the schematic ceiling above the two south exits when isolating B2.
    if (s.level === 0 && g === 'Passage' && ['concrete', 'ceiling'].includes(b.mesh.material.name)) return false;
    return true;
  }
  function update() {
    clearSelection();
    doorScene.visible = walking;
    visitors.visible = !walking && state.site && state.skin && state.level < 0 && !wideView();
    for (const o of signage.userData.westLanding) o.visible = walking;
    signage.visible = state.skin && state.level < 0 && !['cut', 'exp'].includes(state.mode);
    for (const b of groups) {
      b.mesh.visible = visible(b);
      b.mesh.position.y = state.mode === 'exp' ? (b.f - 3) * state.spread : 0;
      if (b.edge) b.edge.material.opacity = state.level >= 0 ? .29 : state.mode === 'exp' ? .24 : .19;
    }
    for (const {
      f,
      o
    } of ribbonClosures) {
      const e = state.mode === 'exp';
      o.visible = state.skin && (state.level === f && f !== 6 && pairedSheet !== 'P09' || e && state.spread > 0);
      o.position.y = e ? (f - 3) * state.spread : 0;
    }
    caption(state.mode, state.level);
    updateDetails();
    const cut = state.mode === 'cut',
      exp = state.mode === 'exp';
    $('sliderbox').hidden = !cut && !exp;
    $('notice').hidden = true;
    if (cut || exp) {
      $('paramlabel').textContent = cut ? '剖切位置' : '层间增加';
      const val = cut ? state.slice : state.spread;
      Object.assign($('param'), {
        min: cut ? 1 : 1,
        max: cut ? 56 : 20,
        step: cut ? .2 : .5,
        value: val
      });
      $('paramvalue').textContent = Number(val).toFixed(1) + ' m';
    }
    $('site').disabled = state.level >= 0 || cut || exp;
    $('skin').disabled = state.level === 6 || state.level === 1 || state.level === 0;
    $('roof').disabled = state.level >= 0;
    projection();
    $('nearTrees').disabled = $('site').disabled || !state.site || wideView();
    for (const k of ['site', 'nearTrees', 'skin', 'roof']) {
      active($(k), state[k] && !$(k).disabled);
      $(k).hidden = $(k).disabled;
    }
    $('beltSwitch').hidden = wideView() || !runs.some(r => r.p.b.mesh.visible);
    $('layers').hidden = state.level === 6 || Array.from($('layers').children).every(b => b.hidden);
    const crossX = pairedCut?.x != null;
    plane.normal.set(crossX ? -1 : 0, 0, crossX ? 0 : -1);
    plane.constant = crossX ? pairedCut.x : -state.slice;
    renderer.clippingPlanes = cut ? [plane] : [];
    if (pairedCut) {
      renderer.clippingPlanes.push(crossX ? new T.Plane(new T.Vector3(1, 0, 0), pairedCut.depth - pairedCut.x) : new T.Plane(new T.Vector3(0, 0, 1), pairedCut.y + pairedCut.depth));
    } else if (pairedSheet === 'P05' || pairedSheet === 'P06' || pairedSheet === 'P07' || pairedSheet === 'P08') {
      renderer.clippingPlanes.push(new T.Plane(new T.Vector3(1, 0, 0), 7));
    } else if (pairedSheet === 'P09') {
      renderer.clippingPlanes.push(new T.Plane(new T.Vector3(0, 0, 1), 82), new T.Plane(new T.Vector3(0, 0, -1), 4));
    } else if (!state.site && state.level < 0 && !exp) renderer.clippingPlanes.push(new T.Plane(new T.Vector3(1, 0, 0), 10));
    caps.visible = cut;
    if (cut) capSection();
    shadow();
    paint();
  }
  function setView(mode, level = -1) {
    look.fov = null;
    if (mode === 'south' && state.mode !== 'south') {
      state.beforeSouth = state.perspective;
      state.perspective = true;
    }
    if (state.mode === 'south' && mode !== 'south' && state.beforeSouth !== undefined) {
      state.perspective = state.beforeSouth;
      delete state.beforeSouth;
    }
    if (mode === "full") state.perspective = false;else if (wideView() && mode !== 'south') state.perspective = false;
    if (mode === 'south' && wideView()) state.beforeSouth = false;
    Object.assign(state, {
      detail: '',
      mode,
      level,
      nearTrees: !['south', 'west'].includes(mode),
      site: level < 0 && !['cut', 'exp'].includes(mode),
      roof: level === 6 || level < 0,
      skin: true,
      slice: 32.2,
      spread: 11
    });
    if (mode === 'exp') state.skin = false;
    update();
    orientation();
  }
  function resize(reset = true) {
    const old = w,
      oldH = h;
    w = Math.max(1, stage.clientWidth);
    h = Math.max(1, stage.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2, 2490 / w));
    renderer.setSize(w, h, false);
    if (walking) describeWalk();else if (reset && old > 1) {
      if (look.fov !== null && state.perspective) look.width *= w * oldH / (old * h);else fit(look.pitch === Math.PI / 2);
    }
    paint();
  }


  // 12 / 按构件求交、拼接剖切边界并填充
  function capSection() {
    const crossX = pairedCut?.x != null,
      axis = crossX ? 0 : 2,
      horiz = crossX ? 2 : 0;
    const dest = [],
      z = (crossX ? pairedCut.x : -state.slice) - .000083;
    // Intersect the plane with each closed component separately. Stitch the
    // resulting segments so that slab openings stay open when the plane moves.
    for (const p of pieces) {
      const obj = p.b.mesh;
      if (!obj.visible || obj.material.transparent) continue;
      const box = obj.geometry.boundingBox;
      if (box.min.getComponent(axis) >= z || box.max.getComponent(axis) <= z) continue;
      const pts = [],
        edge = [],
        links = new Map(),
        ps = p.ps,
        idx = p.ind;
      const cache = new Map();
      function id(x, y) {
        const k = Math.round(x * 1000000) + ',' + Math.round(y * 1000000);
        if (!cache.has(k)) {
          cache.set(k, pts.length);
          pts.push(new T.Vector2(x, y));
        }
        return cache.get(k);
      }
      for (let k = 0; k < idx.length; k += 3) {
        let v = -1,
          j = -1;
        for (let r = 0; r < 3; r++) {
          const a = idx[k + r] * 3,
            b = idx[k + (r + 1) % 3] * 3;
          const l = ps[a + axis],
            m = ps[b + axis];
          if (l < z === m < z) continue;
          const s = (z - l) / (m - l);
          const n = id(ps[a + horiz] + s * (ps[b + horiz] - ps[a + horiz]), ps[a + 1] + s * (ps[b + 1] - ps[a + 1]));
          if (v < 0) v = n;else j = n;
        }
        if (v < 0 || j < 0 || j === v) continue;
        for (const n of [v, j]) {
          if (!links.has(n)) links.set(n, []);
          links.get(n).push(edge.length);
        }
        edge.push([v, j]);
      }
      const done = new Set();
      for (let i = 0; i < edge.length; i++) {
        if (done.has(i)) continue;
        const start = edge[i][0];
        let v = start,
          k = i;
        const loop = [];
        do {
          loop.push(pts[v]);
          done.add(k);
          v = edge[k][0] === v ? edge[k][1] : edge[k][0];
          k = links.get(v).find(q => !done.has(q));
        } while (v !== start && k !== undefined);
        if (v !== start || loop.length < 3) continue;
        for (const f of T.ShapeUtils.triangulateShape(loop, [])) {
          for (const j of f) if (crossX) dest.push(z, loop[j].y, loop[j].x);else dest.push(loop[j].x, loop[j].y, z);
        }
      }
    }
    caps.geometry.dispose();
    caps.geometry = new T.BufferGeometry();
    caps.geometry.setAttribute('position', new T.Float32BufferAttribute(dest, 3));
  }

  // 13 / 构件拾取、手势和视图切换
  function clearSelection() {
    $('picked').hidden = true;
    if (!marked) return;
    if (marked.run) {
      marked.run.steps.material.color.set(0xffffff);
      marked = null;
      return;
    }
    scene.remove(marked);
    marked.material.dispose();
    marked.geometry.dispose();
    marked = null;
  }
  function select(p) {
    clearSelection();
    if (!p) {
      paint();
      return;
    }
    if (p.run) {
      marked = p;
      p.run.steps.material.color.set(0xff9940);
    } else {
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.BufferAttribute(p.ps.slice(), 3));
      g.setIndex(new T.BufferAttribute(p.ind.slice(), 1));
      marked = new T.Mesh(g, new T.MeshBasicMaterial({
        color: 0xf07a32,
        transparent: true,
        opacity: .72,
        side: T.DoubleSide,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1.6,
        polygonOffsetUnits: -2
      }));
      marked.position.copy(p.b.mesh.position);
      marked.renderOrder = 6;
      scene.add(marked);
    }
    $('pickedname').textContent = short[p.f] + ' · ' + categories[p.cat];
    $('code').textContent = p.name;
    $('picked').hidden = false;
    paint();
  }
  function point(clientX, clientY) {
    const r = canvas.getBoundingClientRect();
    return new T.Vector2((clientX - r.left) / w * 2 - 1, -(clientY - r.top) / h * 2 + 1);
  }
  function pick(e) {
    const ray = new T.Raycaster();
    cameraSetup();
    scene.updateMatrixWorld(true);
    ray.setFromCamera(point(e.clientX, e.clientY), camera);
    const hits = ray.intersectObjects(gr.children.filter(o => o.visible), false);
    const hit = hits.find(k => renderer.clippingPlanes.every(p => p.distanceToPoint(k.point) >= 0));
    if (!hit) return select(null);
    const b = hit.object.userData.bucket;
    select(b.items.find(x => x.first <= 3 * hit.faceIndex && x.last > 3 * hit.faceIndex));
  }
  function pan(dx, dy) {
    const d = look.width / w;
    focus.addScaledVector(right, -dx * d).addScaledVector(up, dy * d);
    paint();
  }
  function zoom(factor, x = null, y = null) {
    const start = look.width;
    look.width = range(look.width * factor, 3, Math.max(4600, w / h * (look.fov === null ? 3400 : 15000)));
    if (x !== null && y !== null) {
      const q = point(x, y);
      const offset = viewOffset(),
        delta = (start - look.width) / w;
      focus.addScaledVector(right, (q.x * w / 2 - offset.x) * delta);
      focus.addScaledVector(up, (q.y * h / 2 + offset.y) * delta);
    }
    paint();
  }
  const pointers = new Map();
  let walkClick = false;
  listen(canvas, 'contextmenu', e => e.preventDefault());
  listen(canvas, 'pointerdown', e => {
    if (e.button > 2 || walking && lookEngaged() && e.pointerType === 'mouse') return;
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, {
      x: e.clientX,
      y: e.clientY,
      total: 0,
      pan: e.button !== 0 || e.shiftKey
    });
    if (pointers.size > 1) for (const p of pointers.values()) p.total = 100;
  });
  listen(canvas, 'pointermove', e => {
    if (walking && lookEngaged() && e.pointerType === 'mouse') return;
    const p = pointers.get(e.pointerId);
    if (!p) return;
    const dx = e.clientX - p.x,
      dy = e.clientY - p.y;
    p.total += Math.abs(dx) + Math.abs(dy);
    if (walking) {
      if (pointers.size === 1) {
        lookAround(dx, dy);
      }
    } else if (pointers.size === 1) {
      if (p.pan || e.shiftKey) pan(dx, dy);else {
        look.yaw -= dx * .0075;
        look.pitch = range(look.pitch + dy * .0075, -1.54, Math.PI / 2);
        paint();
      }
    } else if (pointers.size === 2) {
      const q = Array.from(pointers.values()).find(a => a !== p);
      const d0 = Math.hypot(p.x - q.x, p.y - q.y),
        d1 = Math.hypot(e.clientX - q.x, e.clientY - q.y);
      if (d1 > 6 && d0 > 6) zoom(d0 / d1, (e.clientX + q.x) * .5, (e.clientY + q.y) * .5);
      pan(dx * .5, dy * .5);
    }
    p.x = e.clientX;
    p.y = e.clientY;
  });
  listen(canvas, 'pointerup', e => {
    const p = pointers.get(e.pointerId);
    walkClick = walking && e.pointerType === 'mouse' && e.button === 0 && p && p.total < 5 && !p.pan && pointers.size === 1;
    if (!walking && p && p.total < 5 && !p.pan && pointers.size === 1) pick(e);
    pointers.delete(e.pointerId);
  });
  listen(canvas, 'pointercancel', e => pointers.delete(e.pointerId));
  listen(canvas, 'lostpointercapture', e => pointers.delete(e.pointerId));
  listen(canvas, 'wheel', e => {
    e.preventDefault();
    if (walking) return;
    zoom(Math.exp(range(e.deltaY * (e.deltaMode === 1 ? .039 : .00125), -.58, .58)), e.clientX, e.clientY);
  }, {
    passive: false
  });
  listen(canvas, 'click', e => {
    if (walkClick && walking && !lookEngaged() && e.detail === 1) toggleLook();
    walkClick = false;
  });
  listen(canvas, 'dblclick', () => {
    if (sheetDesk.split) focusSheet();else if (!walking) setView(state.mode, state.level);
  });
  for (const btn of modes) once(btn, () => setView(btn.dataset.mode));
  for (const btn of levels) once(btn, () => {
    const f = Number(btn.dataset.level);
    if (sheetDesk.split) {
      if (f >= 0) sheetDesk.pick(sheetForFloor(f));
      return;
    }
    if (walking) {
      const entry = priorView.detail && localWalk(f, priorView.detail);
      if (!entry || !goTo(entry)) goTo(floorStarts[f]);
    } else if (f >= 0 && f < 6 && state.detail) showDetail(state.detail, f, true);else setView(f < 0 ? 'hero' : 'level', f);
  });
  for (const id of ['site', 'nearTrees', 'skin', 'roof']) click(id, () => {
    state[id] = !state[id];
    update();
    if (wideView() && ['site'].includes(id) || state.mode === 'hero' && id === 'site') fit(look.pitch === Math.PI / 2);
  });
  click('perspective', () => {
    state.perspective = !state.perspective;
    projection();
  });
  click('top', () => orientation(true));
  click('iso', () => {
    state.perspective = false;
    projection();
    orientation(false, true);
  });
  click('reset', () => {
    look.fov = null;
    if (sheetDesk.split) focusSheet();else setView(state.mode, state.level);
  });
  click('plus', () => zoom(.78));
  click('minus', () => zoom(1 / .78));
  click('deselect', () => select(null));
  click('review', () => {
    state.detail = '';
    update();
    orientation(true);
    focus.copy(vec(46.5, 11.4, -8.5));
    look.width = extent(25, 18);
    paint();
  });
  listen($('param'), 'input', e => {
    const v = Number(e.target.value);
    if (state.mode === 'cut') state.slice = v;else state.spread = v;
    update();
    if (state.mode === 'exp') fit();
  });
  click('save', () => {
    const s = renderer.getPixelRatio();
    renderer.setPixelRatio(Math.min(3072 / w, 3072 / h, 4));
    draw();
    const a = document.createElement('a');
    a.download = '双清汇 SHUANGQINGHUI-' + $('viewname').textContent.trim() + '.png';
    a.href = canvas.toDataURL('image/png');
    a.click();
    renderer.setPixelRatio(s);
    paint();
  });
  listen(window, 'keydown', e => {
    if (sheetDesk.open || $('info').open || e.target.tagName === 'INPUT' || e.ctrlKey || e.altKey || e.metaKey) return;
    if (walking) {
      if (e.target === speedControl) {
        if (!['KeyW', 'KeyA', 'KeyS', 'KeyD', 'KeyM', 'Escape'].includes(e.code)) return;
        canvas.focus({
          preventScroll: true
        });
      }
      walkKey(e);
      return;
    }
    if (e.key === 'Escape') select(null);
    if (e.key === 'Home') setView(state.mode, state.level);
    if (e.key === '+' || e.key === '=') zoom(.8);
    if (e.key === '-') zoom(1.25);
  });
  listen(window, 'resize', () => {
    if (sheetDesk.open && !sheetDesk.split) return;
    resize(!sheetDesk.split);
    if (sheetDesk.split) focusSheet();
  });
  listen(canvas, 'webglcontextlost', e => {
    e.preventDefault();
    if (walking) exitWalk();
    fallback();
  });
  // A comparison uses the same scene, with a temporary view of the drawing's floor or cut.
  const cuts = {
    S01: {
      x: 2.60,
      depth: 6.5,
      center: [2.60, 35.4, 5.1],
      size: [86, 40],
      title: 'A–A  西厅大阶梯'
    },
    S02: {
      y: 32.20,
      depth: 10,
      center: [39, 32.20, 5.5],
      size: [97, 42],
      title: 'B–B  中庭横剖'
    },
    S03: {
      x: 60.75,
      depth: 9.4,
      center: [60.75, 19.5, 5.7],
      size: [102, 43],
      title: 'C–C  中庭东侧连续扶梯'
    },
    S04: {
      x: 44.38,
      depth: 8.5,
      center: [44.38, 18, 5.1],
      size: [99, 41],
      title: 'D–D  南入口'
    },
    S05: {
      y: 66.60,
      depth: 7,
      center: [-43, 66.60, 6],
      size: [136, 35],
      title: 'E–E  换乘长廊'
    }
  };
  let savedView = null,
    pairedSheet = '',
    pairedCut = null,
    changedView = false;
  const sheetForFloor = f => f === 6 && pairedSheet === 'P08' ? 'P08' : 'P0' + (f + 1);
  // Plan XY is in grid metres. Section horizontal values run north or east;
  // the vertical ordinate is the height from the common ground datum.

  // 14 / 从平面和剖面坐标定位三维模型
  function locateOnModel(x, y) {
    if (!Number.isFinite(x) || !Number.isFinite(y) || !pairedSheet || !sheetDesk.split) return;
    if (pairedCut) {
      if (pairedCut.x != null) focus.copy(vec(pairedCut.x, x, y));else focus.copy(vec(x, pairedCut.y, y));
      look.yaw = pairedCut.x != null ? Math.PI / 2 : 0;
      look.pitch = .055;
      look.width = extent(24, 13);
    } else {
      focus.copy(vec(x, y, [-8.5, -5, 0, 6, 11.4, 16.8, 20][state.level]));
      look.yaw = 0;
      look.pitch = 1.36;
      look.width = extent(25, 21);
    }
    select(null);
    paint();
  }
  function focusSheet() {
    if (pairedSheet === 'T01' || pairedSheet === 'T02') {
      const west = pairedSheet === 'T01';
      look.yaw = west ? .46 : .06;
      look.pitch = west ? 1.22 : 1.38;
      focus.copy(vec(...(west ? [8.5, 24, -4] : [17, 33, -4])));
      look.width = west ? extent(29, 31) : extent(46, 74);
    } else if (pairedCut) {
      look.yaw = pairedCut.x != null ? Math.PI / 2 : 0;
      look.pitch = .095;
      focus.copy(vec(...pairedCut.center));
      look.width = extent(...pairedCut.size);
    } else if (pairedSheet === 'P09') {
      look.yaw = 0;
      look.pitch = 1.22;
      focus.copy(vec(-12, 37, 10));
      look.width = extent(205, 106);
    } else {
      look.yaw = .045;
      look.pitch = 1.22;
      const box = [[38, 28, -7, 85, 74], [42, 39, -2, 98, 91], [42, 39, 3, 98, 91], [39, 31, 9, 90, 86], [38, 32, 14, 95, 90], [38, 29, 18, 92, 80], [38, 32, 20, 95, 90]][state.level];
      focus.copy(vec(...box.slice(0, 3)));
      look.width = extent(box[3], box[4]);
    }
    paint();
  }
  function matchSheet(id) {
    if (!sheetDesk.split) return;
    look.fov = null;
    pairedSheet = id;
    pairedCut = cuts[id] || null;
    changedView = true;
    if (walking) {
      walking = false;
      $('page').classList.remove('walking');
    }
    const f = id[0] === 'T' ? 1 : pairedCut ? -1 : id === 'P09' ? 4 : id === 'P08' ? 6 : Number(id.slice(1)) - 1;
    Object.assign(state, {
      detail: '',
      mode: pairedCut ? 'cut' : 'level',
      level: f,
      perspective: false,
      nearTrees: false,
      site: false,
      skin: true,
      roof: !!pairedCut || f === 6,
      slice: pairedCut?.y ?? 32.2
    });
    update();
    focusSheet();
    if (pairedCut) {
      $('viewname').textContent = pairedCut.title;
      $('message').textContent = pairedCut.x != null ? '向西看  ·  X = ' + pairedCut.x.toFixed(2) + ' m' : '向北看  ·  Y = ' + pairedCut.y.toFixed(2) + ' m';
    } else if (id === 'P07' || id === 'P08') {
      $('viewname').textContent = id === 'P07' ? 'RF　屋顶花园与功能间' : 'RF　屋顶平面';
      $('message').textContent = id === 'P07' ? '顶层 +20.000 m　·　东北核心筒开盖' : '核心筒 +22.800 m　·　南侧机房 +21.000 m';
    } else if (id === 'P09') {
      $('viewname').textContent = '3F　换乘长廊全景';
      $('message').textContent = '13 号线站台  ·  +11.40 m';
    }
    if (id[0] === 'T') {
      $('viewname').textContent = id === 'T01' ? '西厅半层折返' : '北坡与旋转坡道';
      $('message').textContent = '展开图 · 对照局部模型';
    }
    $('page').dataset.paired = id;
  }
  sheetDesk.attach({
    context() {
      return walking ? 'walk-' + person.floor : state.mode + '-' + state.level;
    },
    suggest() {
      if (walking) return sheetForFloor(range(person.floor, 0, 6));
      if (state.level >= 0) return sheetForFloor(state.level);
      return {
        cut: 'S02',
        full: 'P09',
        west: 'S01'
      }[state.mode] || 'P03';
    },
    suspend() {
      if (walking) releaseMouse();
      stopMotion();
      savedView = {
        state: {
          ...state
        },
        focus: focus.clone(),
        look: {
          ...look
        },
        walking,
        selection: marked && pieces.find(p => p.name === $('code').textContent),
        w,
        h
      };
      changedView = false;
      clearTimeout(beltTimer);
    },
    match: matchSheet,
    locate: locateOnModel,
    roofArea(key) {
      if (!['P07', 'P08'].includes(pairedSheet)) return;
      if (key === 0) {
        focusSheet();
        return;
      }
      const b = {
        525: [65.86, 50.35, 21, 27, 24],
        311: [43.4, 13.2, 20.5, 22, 19],
        213: [50.4, 33.6, 20, 62, 61]
      }[key];
      if (!Array.isArray(b)) return;
      focus.copy(vec(...b.slice(0, 3)));
      look.yaw = .045;
      look.pitch = key === 525 ? 1.38 : 1.25;
      look.width = extent(b[3], b[4]);
      select(null);
      paint();
    },
    layout(show, id) {
      if (show) {
        resize(false);
        if (pairedSheet === id) paint();else matchSheet(id);
      } else {
        clearTimeout(beltTimer);
        stopMotion();
      }
    },
    resume() {
      if (!savedView) return;
      const v = savedView;
      savedView = null;
      pairedSheet = '';
      pairedCut = null;
      delete $('page').dataset.paired;
      lastBeltFrame = 0;
      stopMotion();
      if (changedView) {
        walking = v.walking;
        $('page').classList.toggle('walking', walking);
        Object.assign(state, v.state);
        Object.assign(look, v.look);
        focus.copy(v.focus);
        update();
        if (v.selection) select(v.selection);
      }
      if (changedView || w !== stage.clientWidth || h !== stage.clientHeight) resize(false);
      if (walking) describeWalk();
      paint();
    }
  });

  // Two local views follow a shared XY coordinate through all affected levels.

  // 15 / 专项视图、楼层联动和深链接
  function localWalk(f, id) {
    if (id === 'core') return [26.97, 30.84, floorStarts[f][2], 0, 3];
    if (id === 'park' || id === 'ramp') return f === 0 ? id === 'park' ? floorStarts[0] : [30.84, 17.88, -8.50, 60, -9] : floorStarts[f];
    if (f === 0) return [5.55, 12.65, -8.50, 0, 14];
    if (f === 1) return [13.93, 31.81, -2.50, -85, -9];
    if (f === 2) return [11.51, 22.56, 0, -11, -12];
    if (f === 3) return [4.12, 39.35, 6, 175, -10];
    if (f === 4) return [4.10, 57.4, 11.4, 174, -10];
    return floorStarts[f];
  }
  function updateDetails() {
    const id = state.detail;
    $('nodes01s').hidden = !!pairedSheet || walking || state.level === 6 || ['cut', 'exp'].includes(state.mode);
    active($('park01s'), id === 'park');
    active($('ramp01s'), id === 'ramp');
    active($('core01s'), id === 'core');
    active($('west01s'), id === 'west');
    if (!id || walking || pairedSheet) return;
    if (id === 'park' || id === 'ramp') {
      $('viewname').textContent = id === 'park' ? 'B2 · 停车库' : 'B2 · 南侧旋转坡道';
      $('message').textContent = id === 'park' ? '−8.500 m　·　三维 62 位 · 新平面 61 位' : 'C 轴落平　·　东侧入库，西侧上坡';
      return;
    }
    $('viewname').textContent = short[state.level] + ' · ' + (id === 'core' ? '核心筒' : '西厅梯组');
    $('message').textContent = id === 'core' ? '4–5 / E–F　·　切换楼层核对' : '西厅楼梯与扶梯　·　切换楼层核对';
  }
  function focusDetail(top = false, keep = false) {
    const f = state.level,
      core = state.detail === 'core';
    if (state.detail === 'park' || state.detail === 'ramp') {
      const car = state.detail === 'park';
      focus.copy(vec(...(car ? [38, 29.4, -7] : [23.2, 16.9, -7])));
      Object.assign(look, {
        yaw: top ? 0 : car ? .075 : -.27,
        pitch: top ? Math.PI / 2 : car ? 1.32 : 1.07,
        width: car ? extent(88, 71) : extent(48, 39)
      });
      paint();
      return;
    }
    const angle = core ? .32 : 0,
      angleV = core ? 1.25 : 1.30;
    if (!keep) Object.assign(look, {
      yaw: top ? 0 : angle,
      pitch: top ? Math.PI / 2 : angleV
    });
    focus.copy(vec(...(core ? [29.4, 37.8, floorStarts[f][2] + 1.35] : [8.42, f < 3 ? 25.8 : 32.92, floorStarts[f][2] + .5])));
    look.width = core ? extent(20.5, 17.85) : extent(28, 28);
    paint();
  }
  function showDetail(id, f, same = false) {
    if (sheetDesk.open) return;
    if (walking) exitWalk();
    if ((id === 'park' || id === 'ramp') && f !== 0) return setView('level', f);
    if (id === 'west' && f === 5) {
      if (same) return setView('level', f);
      f = 1;
    }
    const top = same && look.pitch === Math.PI / 2;
    const keep = same && Math.abs(look.pitch - Math.PI / 2) > .0001;
    const previous = {
        ...look
      },
      pivot = focus.clone(),
      start = state.level;
    if (!same) look.fov = null;
    Object.assign(state, {
      detail: id,
      mode: 'level',
      level: f,
      site: false,
      skin: true,
      roof: false,
      nearTrees: false,
      perspective: same && state.perspective
    });
    update();
    if (same) {
      Object.assign(look, previous);
      focus.copy(pivot);
      focus.y += floorStarts[f][2] - floorStarts[start][2];
      paint();
    } else focusDetail(top, keep);
  }
  for (const id of ['core', 'west', 'park', 'ramp']) click(id + '01s', () => {
    if (id === state.detail) setView('level', state.level);else showDetail(id, id === 'park' || id === 'ramp' ? 0 : state.level < 0 ? id === 'core' ? 2 : 1 : state.level);
  });
  function viewRibs() {
    if (sheetDesk.open) return false;
    if (!walking) enterWalk();
    if (walking && goTo(stops.ribs)) return true;
    return false;
  }
  click('ribView', viewRibs);
  function localLink() {
    if (location.hash === '#garden' && !sheetDesk.open) {
      if (walking) exitWalk();
      setView('hero');
      state.perspective = false;
      update();
      look.yaw = .47;
      look.pitch = .86;
      focus.copy(vec(39, 32, 14));
      look.width = extent(110, 92);
      $('viewname').textContent = '屋顶花园';
      $('message').textContent = '花园 +20.000 m　·　东北核心筒 +22.800 m　·　南侧机房 +21.000 m';
      paint();
      return true;
    }
    if (location.hash === '#roof' && !sheetDesk.open) {
      if (walking) exitWalk();
      setView('level', 6);
      look.yaw = .48;
      look.pitch = .9;
      focus.copy(vec(42, 32, 20));
      look.width = extent(112, 94);
      paint();
      return true;
    }
    if (['#full'].includes(location.hash) && !sheetDesk.open) {
      if (walking) exitWalk();
      setView(location.hash.slice(1));
      return true;
    }
    if (location.hash === '#ribs') return viewRibs();
    if (location.hash === '#hall-ae' && !sheetDesk.open) {
      if (!walking) enterWalk();
      if (walking && goTo(stops.hall)) return true;
      return false;
    }
    const match = /^#(core|west|ramp|park)-(?:01s|01ad|01ae)(?:-(b2|b1|1f|2f|3f|4f))?$/i.exec(location.hash);
    if (!match || sheetDesk.open) return false;
    const id = match[1].toLowerCase();
    showDetail(id, match[2] ? short.indexOf(match[2].toUpperCase()) : id === 'core' ? 2 : id === 'west' ? 1 : 0);
    return true;
  }
  listen(window, 'hashchange', localLink);
  resize(false);
  if (!['#full'].includes(location.hash)) {
    setView('hero');
    draw();
  }
  $('loading').hidden = true;
  if (localLink()) {} else if (location.hash === '#atrium-01b') {
    enterWalk();
    if (walking) {
      goTo([40.3, 38, 0, 108, 3]);
      walkMessage('中庭 · 首层回廊与东侧扶梯');
    }
  } else if (location.hash === '#east-01b') {
    state.nearTrees = false;
    state.perspective = false;
    update();
    focus.copy(vec(73, 43, 7));
    Object.assign(look, {
      yaw: 1.38,
      pitch: .89,
      width: Math.max(89, extent(75, 45))
    });
    $('viewname').textContent = '东侧广场';
    $('message').textContent = '首层连续地面 · 原外卖平台和两处下行梯已取消';
    paint();
  } else if (location.hash === '#west-b1') {
    enterWalk();
    if (walking) {
      goTo([12.38, 23.81, 0, -17, -15]);
      walkMessage('西厅 · 北行下半层，向西换梯至 B2');
    }
  } else if (location.hash === '#walk') {
    enterWalk();
    if (walking) walkMessage('单击画面，开始鼠标跟随');
  }
}

// The model is stored as a gzip stream in the offline viewer.

// 16 / 从离线 HTML 解压并启动
async function loadModel() {
  const packed = atob($("data").textContent.trim());
  const bytes = new Uint8Array(packed.length);
  for (let i = 0; i < packed.length; i++) bytes[i] = packed.charCodeAt(i);
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("gzip"));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}
try {
  interactive(await loadModel());
} catch (err) {
  console.error(err);
  fallback();
}
function openLinkedPlan() {
  const m = /^#(P0[1-9])(-3d)?$/i.exec(location.hash);
  if (!m) return;
  if (!sheetDesk.open) document.getElementById('openSheets').click();
  sheetDesk.pick(m[1].toUpperCase());
  if (m[2] && !sheetDesk.split && !document.getElementById('compareSheets').hidden) document.getElementById('compareSheets').click();
}
openLinkedPlan();
addEventListener('hashchange', openLinkedPlan);
