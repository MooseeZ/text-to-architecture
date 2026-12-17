'use strict';


// 01 / 图纸目录与本地批注记录
const pages = [{
    "id": "P01",
    "title": "地下二层平面图",
    "kind": "plan",
    "floor": "B2",
    "z": -8.5,
    "bays": 61
  }, {
    "id": "P02",
    "title": "地下一层平面图",
    "kind": "plan",
    "floor": "B1",
    "z": -5
  }, {
    "id": "P03",
    "title": "首层平面图",
    "kind": "plan",
    "floor": "F1",
    "z": 0
  }, {
    "id": "P04",
    "title": "二层平面图",
    "kind": "plan",
    "floor": "F2",
    "z": 6
  }, {
    "id": "P05",
    "title": "三层平面图",
    "kind": "plan",
    "floor": "F3",
    "z": 11.4
  }, {
    "id": "P06",
    "title": "四层平面图",
    "kind": "plan",
    "floor": "F4",
    "z": 16.8
  }, {
    "id": "P07",
    "title": "顶层平面图",
    "kind": "plan",
    "floor": "RF",
    "z": 20
  }, {
    "id": "P08",
    "title": "屋顶平面图",
    "kind": "plan",
    "floor": "RF",
    "z": 20
  }, {
    "id": "P09",
    "title": "三层换乘连桥总平面图",
    "kind": "plan",
    "floor": "F3",
    "z": 11.4
  }, {
    "id": "S01",
    "title": "西厅大阶梯与连桥剖面图",
    "kind": "section",
    "floor": "A",
    "z": 0
  }, {
    "id": "S02",
    "title": "玻璃厅、中庭与东立面剖面图",
    "kind": "section",
    "floor": "B",
    "z": 0
  }, {
    "id": "S03",
    "title": "东侧连续扶梯剖面图",
    "kind": "section",
    "floor": "C",
    "z": 0
  }, {
    "id": "S04",
    "title": "南入口与地下接站口剖面图",
    "kind": "section",
    "floor": "D",
    "z": 0
  }, {
    "id": "S05",
    "title": "13 号线站台与换乘长廊剖面图",
    "kind": "section",
    "floor": "E",
    "z": 0
  }, {
    "id": "T01",
    "title": "西厅半层折返详图",
    "kind": "plan",
    "floor": "M",
    "z": -2.5
  }, {
    "id": "T02",
    "title": "南侧弧形坡道展开剖面",
    "kind": "plan",
    "floor": "B1",
    "z": -5.0
  }],
  el = id => document.getElementById(id),
  q = s => document.querySelector(s);
const stage = el('stage'),
  select = q('select'),
  form = q('form'),
  input = el('content'),
  ns = 'http://www.w3.org/2000/svg';
const book = {},
  nodes = {};
let page,
  svg,
  marks,
  base,
  view,
  action,
  tool = 'pan',
  at;
// Keep this edition's annotations separate from other projects.
const markKey = id => 'sqh-public-01ak-' + id;
for (const [kind, title] of [['plan', '平面图'], ['detail', '节点与展开剖面'], ['section', '剖面图']]) {
  q('nav').insertAdjacentHTML('beforeend', '<h3>' + title + '</h3>');
  let group = document.createElement('optgroup');
  group.label = title;
  select.append(group);
  for (let p of pages.filter(x => (x.id.startsWith('T0') ? 'detail' : x.kind) === kind)) {
    let button = nodes[p.id] = document.createElement('button');
    button.innerHTML = '<span>' + p.id + '</span>' + (p.kind === 'section' ? p.title.replace(/剖面图$/, '') : p.title);
    button.onclick = () => openPage(p);
    q('nav').append(button);
    group.append(new Option(p.id + '  ' + p.title, p.id));
    let saved = [];
    try {
      saved = validMarks(localStorage.getItem(markKey(p.id))) || [];
    } catch {}
    book[p.id] = {
      done: saved,
      redo: []
    };
    button.classList.toggle('marked', saved.length > 0);
  }
}
select.onchange = () => openPage(pages.find(p => p.id === select.value));
const garage = p => p && p.id === 'P01';
el('bays').textContent = 'B2  ·  ' + pages[0].bays + ' 个车位，含 2 个无障碍位';
const sheetViews = {};
let paired = false;
function showLocate() {
  el('locate').hidden = !paired || !page || page.id.startsWith('T');
  if (el('locate').hidden && tool === 'locate') mode('pan');
}

// 02 / 切换图纸，恢复批注和视图
function openPage(p, notify = true) {
  if (!p || page === p) return;
  if (page) sheetViews[page.id] = view.slice();
  const compare = garage(p);
  stage.classList.remove('drag');
  document.body.classList.toggle('garage', compare);
  for (const id of ['compare', 'parkingKey', 'trafficKey']) el(id).hidden = !compare;
  if (page && self === top && location.hash !== '#' + p.id) {
    try {
      history.replaceState(null, '', '#' + p.id);
    } catch {}
  }
  form.hidden = true;
  action = null;
  page = p;
  select.value = p.id;
  Object.entries(nodes).forEach(([id, b]) => b.classList.toggle('active', p.id === id));
  q('h1').innerHTML = '<small>' + p.id + '</small>' + p.title;
  const isRoof = p.id === 'P07' || p.id === 'P08';
  el('roofPanel').hidden = el('gardenKey').hidden = !isRoof;
  for (const b of q('#roofSwitch').querySelectorAll('button')) b.setAttribute('aria-pressed', String(b.dataset.rf === p.id));
  el('roofNote').textContent = p.id === 'P07' ? '花园 +20.000 m　·　剖切 +21.200 m' : '核心筒 +22.800 m　·　机房 +21.000 m';
  el('overKey').hidden = p.id !== 'P02';
  el('r3Key').hidden = !/^P0[3-9]$/.test(p.id);
  el('edition').hidden = !/^S0[1-5]$/.test(p.id);
  showDrawing(false);
  if (sheetViews[page.id]) {
    view = sheetViews[page.id].slice();
    paint();
  }
  mode('pan');
  showLocate();
  if (notify) inform('sheet', page.id);
}
function showDrawing(keepView) {
  const key = (page.id === 'P02' && !el('over').checked ? 'road-' : 'sheet-') + page.id;
  svg = el(key).content.firstElementChild.cloneNode(true);
  stage.replaceChildren(svg);
  marks = svg.querySelector('#markup');
  base = svg.getAttribute('viewBox').split(' ').map(Number);
  controls();
  if (keepView) paint();else if (garage(page)) focusGarage();else fit();
  refresh();
}
el('over').onchange = () => {
  if (page.id !== 'P02') return;
  action = null;
  stage.classList.remove('drag');
  showDrawing(true);
};
const layers = ['grid', 'notes', 'parking', 'traffic', 'r3', 'landscape'];
function controls() {
  svg.querySelectorAll('[data-layer]').forEach(n => {
    const hidden = n.dataset.layer.split(' ').some(k => layers.includes(k) && (!['parking', 'traffic'].includes(k) || garage(page)) && !el(k).checked);
    n.setAttribute('display', hidden ? 'none' : 'inline');
  });
}
for (const k of layers) el(k).onchange = controls;
function focusGarage() {
  view = [-25, -616, 810, 646];
  paint();
}
function zoomAccess() {
  if (!garage(page)) return;
  for (const k of ['parking', 'traffic', 'notes']) el(k).checked = true;
  controls();
  view = stage.clientWidth < 600 ? [320, -244, 266, 231] : [265, -246, 478, 230];
  paint();
}
el('accessZoom').onclick = zoomAccess;
el('focus').onclick = focusGarage;
function roofArea(v) {
  if (!['P07', 'P08'].includes(page.id)) return;
  view = v.slice();
  paint();
  if (typeof inform === 'function') inform('roofArea', page.id, {
    key: v[0]
  });
}
el('lookRoof').onclick = () => roofArea([213, -626, 590, 583]);
el('lookCore').onclick = () => roofArea([525, -615, 267, 224]);
el('lookRoom').onclick = () => roofArea([311, -214, 246, 185]);
for (const b of q('#roofSwitch').querySelectorAll('button')) {
  b.onclick = () => {
    if (page.id === b.dataset.rf) return;
    const same = view.slice();
    openPage(pages.find(p => p.id === b.dataset.rf));
    roofArea(same);
  };
}
function paint() {
  svg.setAttribute('viewBox', view.join(' '));
  el('ratio').textContent = Math.round((garage(page) ? Math.max(base[2] / stage.clientWidth, base[3] / stage.clientHeight) / Math.max(view[2] / stage.clientWidth, view[3] / stage.clientHeight) : base[2] / view[2]) * 100) + '%';
}
function fit() {
  view = base.slice();
  paint();
  if (page && ['P07', 'P08'].includes(page.id)) inform('roofArea', page.id, {
    key: 0
  });
}
addEventListener('resize', () => {
  if (view && garage(page)) paint();
});
function coord(e) {
  let p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
  return [p.x, p.y];
}
function zoom(mult, e) {
  if (action) return;
  let point = e ? coord(e) : [view[0] + view[2] / 2, view[1] + view[3] / 2];
  let w = Math.min(base[2] * 2, Math.max(base[2] / 32, view[2] / mult)),
    k = w / view[2];
  view = [point[0] + (view[0] - point[0]) * k, point[1] + (view[1] - point[1]) * k, w, view[3] * k];
  paint();
}
stage.onwheel = e => {
  e.preventDefault();
  zoom(Math.exp(-Math.sign(e.deltaY) * .17), e);
};
el('fit').onclick = fit;
el('out').onclick = () => zoom(.8);
el('plus').onclick = () => zoom(1.25);
function mode(key) {
  form.hidden = true;
  tool = stage.dataset.tool = key;
  for (let k of ['pan', 'type', 'pen', 'locate']) el(k).setAttribute('aria-pressed', k === key);
}
for (let k of ['pan', 'type', 'pen', 'locate']) el(k).onclick = () => mode(k);
function draw(a) {
  let n = document.createElementNS(ns, a.d ? 'path' : 'text');
  let attrs = a.d ? {
    d: a.d,
    stroke: '#d93137',
    'stroke-width': a.w,
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    fill: 'none'
  } : {
    x: a.x,
    y: a.y,
    'font-size': a.h,
    'font-weight': 'bold',
    stroke: 'white',
    'stroke-width': a.h * .20,
    'paint-order': 'stroke',
    'stroke-linejoin': 'round'
  };
  for (let [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  if (a.text) n.textContent = a.text;
  marks.append(n);
  return n;
}
function refresh(store = false) {
  const state = book[page.id];
  marks.replaceChildren();
  state.done.forEach(draw);
  el('undo').disabled = !state.done.length;
  el('redo').disabled = !state.redo.length;
  nodes[page.id].classList.toggle('marked', state.done.length > 0);
  if (store) try {
    localStorage.setItem(markKey(page.id), JSON.stringify(state.done));
    q('main').classList.remove('nostore');
    el('save').textContent = '已暂存在本机，请导出后分享。';
  } catch {
    q('main').classList.add('nostore');
    el('save').textContent = '无法暂存，请及时导出。';
  }
}
function add(a) {
  let s = book[page.id];
  s.done.push(a);
  s.redo = [];
  refresh(true);
}
function undo(redo) {
  let {
    done: a,
    redo: b
  } = book[page.id];
  if (redo) [a, b] = [b, a];
  if (!action && a.length) {
    b.push(a.pop());
    refresh(true);
  }
}
el('undo').onclick = () => undo(false);
el('redo').onclick = () => undo(true);
function pos(p) {
  return p.map(v => v.toFixed(2)).join(' ');
}
stage.onpointerdown = e => {
  if (action || e.button > 1) return;
  if (!form.hidden) {
    form.hidden = true;
    return;
  }
  let pt = coord(e),
    k = svg.getScreenCTM().a,
    kind = e.button === 1 ? 'pan' : tool;
  if (kind === 'locate') {
    if (!el('locate').hidden) inform('focus', page.id, {
      x: pt[0] / 10,
      y: -pt[1] / 10
    });
    return;
  }
  if (kind === 'type') {
    at = {
      x: pt[0],
      y: pt[1],
      h: 17 / k
    };
    form.hidden = false;
    form.style.left = Math.max(0, Math.min(innerWidth - form.offsetWidth - 6, e.clientX)) + 'px';
    form.style.top = Math.max(0, Math.min(innerHeight - form.offsetHeight - 6, e.clientY)) + 'px';
    input.value = '';
    input.focus();
    return;
  }
  stage.setPointerCapture(e.pointerId);
  action = {
    id: e.pointerId,
    kind,
    x: e.clientX,
    y: e.clientY,
    initial: view.slice(),
    k
  };
  if (kind === 'pan') stage.classList.add('drag');else {
    action.line = {
      d: 'M' + pos(pt) + 'l.01 0',
      w: 2.7 / k
    };
    action.node = draw(action.line);
  }
};
stage.onpointermove = e => {
  if (!action || action.id !== e.pointerId) return;
  let a = action;
  if (a.kind === 'pan') {
    view[0] = a.initial[0] - (e.clientX - a.x) / a.k;
    view[1] = a.initial[1] - (e.clientY - a.y) / a.k;
    paint();
  } else {
    a.line.d += 'L' + pos(coord(e));
    a.node.setAttribute('d', a.line.d);
  }
};
stage.onpointerup = stage.onpointercancel = stage.onlostpointercapture = e => {
  if (!action || action.id !== e.pointerId) return;
  if (action.line) add(action.line);
  action = null;
  stage.classList.remove('drag');
};
form.onsubmit = e => {
  e.preventDefault();
  if (input.value.trim()) add({
    ...at,
    text: input.value.trim()
  });
  form.hidden = true;
};
el('cancel').onclick = () => form.hidden = true;
document.onkeydown = e => {
  if (e.key === 'Escape') {
    if (e.repeat) return;
    if (!form.hidden || tool !== 'pan') mode('pan');else inform('return');
    return;
  }
  if (e.target === input) return;
  if ((e.ctrlKey || e.metaKey) && ['z', 'y'].includes(e.key.toLowerCase())) {
    e.preventDefault();
    undo(e.shiftKey || e.key.toLowerCase() === 'y');
  }
};
el('export').onclick = () => {
  const copy = svg.cloneNode(true),
    r = svg.getBBox(),
    pad = base[2] * .033;
  let w = r.width + 2 * pad,
    h = r.height + 3.4 * pad,
    x = r.x - pad,
    y = r.y - pad;
  copy.setAttribute('viewBox', [x, y, w, h].join(' '));
  copy.setAttribute('width', 2400);
  copy.setAttribute('height', Math.round(2400 * h / w));
  let bg = document.createElementNS(ns, 'rect');
  for (let [k, v] of Object.entries({
    x,
    y,
    width: w,
    height: h,
    fill: 'white'
  })) bg.setAttribute(k, v);
  copy.prepend(bg);
  let label = document.createElementNS(ns, 'text');
  label.setAttribute('x', r.x);
  label.setAttribute('y', y + h - pad * .85);
  label.setAttribute('font-size', pad * .54);
  label.setAttribute('fill', '#086a72');
  label.textContent = svg.querySelector('title').textContent;
  copy.append(label);
  const data = new XMLSerializer().serializeToString(copy);
  let url = URL.createObjectURL(new Blob([data], {
      type: 'image/svg+xml;charset=utf-8'
    })),
    a = document.createElement('a');
  a.href = url;
  a.download = '双清汇-01AK-' + page.id + '-' + page.title + (page.id === 'P02' && !el('over').checked ? '-梯下车道' : '') + '-批注.svg';
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 15000);
};


// 03 / 解析保存的图纸批注
function validMarks(raw) {
  let a;
  try {
    a = JSON.parse(raw || '[]');
  } catch {
    return null;
  }
  return Array.isArray(a) ? a.filter(v => v && typeof v === 'object' && (typeof v.text === 'string' || typeof v.d === 'string')) : null;
}
function inform(name, id, detail = {}) {
  parent.postMessage({
    app: 'sqh-v1',
    name,
    id,
    ...detail
  }, '*');
}
window.addEventListener('message', e => {
  if (e.source !== parent || e.data?.app !== 'sqh-v1' || e.data.name !== 'show') return;
  const p = pages.find(t => t.id === e.data.id);
  if (!p) return;
  paired = !!e.data.split;
  if (page !== p) openPage(p, false);else showLocate();
});
window.addEventListener('storage', e => {
  if (action || !e.key) return;
  const id = pages.find(p => markKey(p.id) === e.key)?.id;
  if (!id) return;
  if (!Object.hasOwn(book, id)) return;
  const done = validMarks(e.newValue);
  if (!done) return;
  book[id] = {
    done,
    redo: []
  };
  nodes[id].classList.toggle('marked', done.length > 0);
  if (page.id === id) refresh();
});
openPage(pages.find(p => p.id === '@@OPEN_AT@@') || pages[2], false);
inform('ready');
