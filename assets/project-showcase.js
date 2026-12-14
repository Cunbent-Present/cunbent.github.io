(() => {
  'use strict';

  const stage = document.getElementById('hero-stage');
  const canvas = document.getElementById('hero-canvas');
  const still = stage.querySelector('.hero-still');
  const figure = stage.closest('figure');
  const controls = figure.querySelector('.project-select');
  const caseLink = figure.querySelector('.hero-case-link');
  const choices = [...controls.querySelectorAll('button')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const compact = matchMedia('(max-width: 800px), (pointer: coarse)');
  const textureBase = new URL('.', document.currentScript.src);
  const projects = {
    tochka: { label: '«Точка»', poster: 'showcase-tochka.webp' },
    mira: { label: 'MIRA', poster: 'showcase-mira.webp' }
  };

  let project = 'tochka';
  let scene;
  let loading = false;
  let visible = false;
  controls.hidden = false;

  choices.forEach((button) => {
    button.addEventListener('click', () => {
      const next = button.dataset.projectChoice;
      if (next === project) return;
      project = next;
      stage.dataset.project = next;
      still.src = new URL(projects[next].poster, textureBase);
      caseLink.href = '#case-' + next;
      caseLink.textContent = 'К кейсу ' + projects[next].label + ' ↓';
      choices.forEach((choice) => {
        choice.setAttribute('aria-pressed', String(choice === button));
      });
      scene?.select(next);
    });
  });

  const alternatePoster = new Image();
  alternatePoster.src = new URL(projects.mira.poster, textureBase);

  function update() {
    if (scene) {
      scene.setActive(visible && !document.hidden && !reduced.matches);
      if (reduced.matches) stage.removeAttribute('data-rendered');
      return;
    }
    if (!visible || document.hidden || reduced.matches || loading) return;
    loading = true;
    const script = document.createElement('script');
    script.src = new URL('three-r128.min.js', textureBase);
    script.onload = () => {
      try {
        scene = createScene(window.THREE);
        scene.select(project);
        update();
      } catch (error) {
        stage.removeAttribute('data-rendered');
        console.warn('3D-витрина использует статичное изображение.', error);
      }
    };
    script.onerror = () => script.remove();
    document.head.append(script);
  }

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  }, { threshold: .01 }).observe(stage);
  reduced.addEventListener('change', update);
  document.addEventListener('visibilitychange', update);

  function rounded(ctx, x, y, width, height, radius, fill, border) {
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, radius);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (border) {
      ctx.strokeStyle = border;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  function text(ctx, value, x, y, size, color, weight = 500, family = 'system-ui') {
    ctx.fillStyle = color;
    ctx.font = weight + ' ' + size + 'px ' + family;
    ctx.fillText(value, x, y);
  }

  function gradient(ctx, x, y, x2, y2, colors) {
    const fill = ctx.createLinearGradient(x, y, x2, y2);
    colors.forEach((color, index) => fill.addColorStop(index / (colors.length - 1), color));
    return fill;
  }

  function pin(ctx, x, y, size, color, label) {
    ctx.save();
    ctx.translate(x, y);
    ctx.shadowColor = '#1130563b';
    ctx.shadowBlur = size * .33;
    ctx.shadowOffsetY = size * .25;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, size * 1.17);
    ctx.bezierCurveTo(-size * .45, size * .65, -size, size * .22, -size, -size * .25);
    ctx.arc(0, -size * .25, size, Math.PI, 0);
    ctx.bezierCurveTo(size, size * .22, size * .45, size * .65, 0, size * 1.17);
    ctx.fill();
    ctx.shadowColor = 'transparent';
    if (label) {
      ctx.textAlign = 'center';
      text(ctx, label, 0, size * .14, size * .94, '#fff', 750);
    } else {
      ctx.beginPath();
      ctx.arc(0, -size * .25, size * .34, 0, Math.PI * 2);
      ctx.fillStyle = '#fff';
      ctx.fill();
    }
    ctx.restore();
  }

  function map(ctx, x, y, width, height, phone) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, width, height);
    ctx.clip();
    ctx.translate(x, y);
    ctx.scale(width / 800, height / 630);
    ctx.fillStyle = '#ecefe8';
    ctx.fillRect(0, 0, 800, 630);
    const areas = [
      [[60, 30], [149, 26], [235, 128], [155, 172], [25, 138]],
      [[330, 197], [415, 184], [486, 256], [406, 316], [326, 274]],
      [[599, 415], [701, 408], [799, 471], [783, 583], [619, 554]],
      [[55, 440], [168, 414], [227, 519], [124, 601], [35, 544]],
      [[490, 22], [622, 21], [616, 93], [536, 129], [465, 76]]
    ];
    for (const area of areas) {
      ctx.beginPath();
      area.forEach(([px, py], i) => i ? ctx.lineTo(px, py) : ctx.moveTo(px, py));
      ctx.closePath();
      ctx.fillStyle = '#d7e7cd';
      ctx.fill();
    }
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let road = -3; road < 12; road++) {
      ctx.beginPath();
      ctx.moveTo(road * 95, -10);
      ctx.bezierCurveTo(road * 87 - 37, 169, road * 92 + 82, 371, road * 95 + 227, 647);
      ctx.strokeStyle = '#fdfdfa';
      ctx.lineWidth = road % 3 ? 7 : 15;
      ctx.stroke();
    }
    for (let road = -2; road < 10; road++) {
      ctx.beginPath();
      ctx.moveTo(-15, road * 80 + 110);
      ctx.bezierCurveTo(252, road * 72 + 138, 375, road * 79 - 72, 822, road * 83 - 5);
      ctx.strokeStyle = '#fdfdfa';
      ctx.lineWidth = road % 3 ? 6 : 13;
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(741, -32);
    ctx.bezierCurveTo(701, 60, 771, 112, 622, 190);
    ctx.bezierCurveTo(495, 248, 581, 393, 445, 458);
    ctx.bezierCurveTo(368, 491, 399, 579, 276, 656);
    ctx.lineWidth = 71;
    ctx.strokeStyle = '#c9e6ed';
    ctx.stroke();
    ctx.lineWidth = 58;
    ctx.strokeStyle = '#b3deeb';
    ctx.stroke();
    rounded(ctx, 112, 478, 75, 33, 4, '#f7fcf6');
    text(ctx, 'Парк', 124, 501, 18, '#537458');
    text(ctx, 'Казань', 302, 351, 31, '#38586a', 700);
    const pins = [[244, 206, ''], [359, 234, '7'], [461, 116, ''], [510, 375, ''], [313, 424, ''], [666, 331, '4'], [571, 487, ''], [182, 315, '']];
    pins.forEach(([px, py, label], i) => pin(ctx, px, py, phone ? 21 : 19, i === 1 ? '#ca492f' : '#2467be', label));
    ctx.restore();
  }

  function listCard(ctx, x, y, width, title, details, tone, selected = false) {
    rounded(ctx, x, y, width, 75, 13, selected ? '#edf5ff' : '#fff', selected ? '#a1c2ed' : '#dce6ee');
    rounded(ctx, x + 13, y + 16, 38, 38, 11, tone);
    ctx.beginPath();
    ctx.arc(x + 32, y + 35, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#fff';
    ctx.fill();
    text(ctx, title, x + 62, y + 31, 17, '#233f62', 720);
    text(ctx, details, x + 62, y + 53, 13, '#536d87');
  }

  function tochkaScreen(ctx, width, height, phone) {
    const navy = '#18395e';
    ctx.fillStyle = '#f7fbff';
    ctx.fillRect(0, 0, width, height);
    if (phone) {
      ctx.save();
      ctx.translate(0, 21);
      rounded(ctx, 24, 36, 30, 30, 9, '#296dc5');
      rounded(ctx, 35, 47, 8, 8, 3, '#ffd564');
      text(ctx, 'Точка', 65, 59, 24, navy, 800);
      rounded(ctx, 24, 85, width - 48, 48, 12, '#fff', '#c9ddec');
      text(ctx, 'Казань · кофейни', 42, 116, 17, navy, 600);
      map(ctx, 0, 153, width, 245, true);
      rounded(ctx, 12, 372, width - 24, 348, 21, '#f7fbff', '#d8e7f3');
      rounded(ctx, width / 2 - 20, 383, 40, 4, 2, '#a9bed2');
      text(ctx, 'Организации', 29, 426, 25, navy, 800);
      listCard(ctx, 24, 448, width - 48, 'Утро', 'Кофейня · Казань', '#ca7651', true);
      listCard(ctx, 24, 537, width - 48, 'Смена', 'Кофейня · Казань', '#609acc');
      rounded(ctx, 24, 628, width - 48, 49, 12, '#204e88');
      text(ctx, 'Открыть карточку', 87, 659, 17, '#fff', 700);
      ctx.restore();
      return;
    }
    map(ctx, 0, 112, width, height - 112, false);
    ctx.fillStyle = '#fafdff';
    ctx.fillRect(0, 0, width, 112);
    rounded(ctx, 24, 59, 29, 29, 8, '#276eca');
    rounded(ctx, 35, 70, 7, 7, 3, '#ffd564');
    text(ctx, 'Точка', 64, 81, 25, navy, 800);
    rounded(ctx, 196, 58, 370, 35, 9, '#eaf2fb', '#d8e5f1');
    text(ctx, 'Поиск по организациям', 211, 81, 14, '#5a7390', 600);
    text(ctx, 'Карта', width - 165, 81, 16, '#244c7e', 700);
    text(ctx, 'Блокнот', width - 94, 81, 16, '#536d87', 600);
    rounded(ctx, 24, 132, 283, 405, 18, '#f8fbff', '#cddde9');
    text(ctx, 'Казань', 42, 174, 32, navy, 800);
    rounded(ctx, 42, 190, 103, 26, 7, '#ddecfc');
    text(ctx, 'Кофейни', 56, 208, 13, '#244e81', 700);
    listCard(ctx, 38, 231, 255, 'Утро', 'Кофейня · Казань', '#ca7651', true);
    listCard(ctx, 38, 315, 255, 'Смена', 'Кофейня · Казань', '#609acc');
    listCard(ctx, 38, 399, 255, 'Соседи', 'Кофейня · Казань', '#9d885a');
    rounded(ctx, width - 61, height - 130, 38, 75, 10, '#fff', '#d1e4ea');
    text(ctx, '+', width - 50, height - 102, 23, navy, 650);
    text(ctx, '−', width - 50, height - 68, 23, navy, 650);
  }

  function miraArt(ctx, x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.rotate(-.24);
    const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 180);
    glow.addColorStop(0, '#9f48676d');
    glow.addColorStop(1, '#a0496800');
    ctx.fillStyle = glow;
    ctx.fillRect(-185, -185, 370, 370);
    for (let piece = 0; piece < 8; piece++) {
      ctx.save();
      ctx.rotate(piece * Math.PI / 4);
      ctx.translate(61, 0);
      ctx.rotate(.43);
      const silk = gradient(ctx, -89, -50, 115, 100, ['#ffd9c3', '#fdf0dd', '#dd9ca5', '#a4577e', '#d7839c']);
      ctx.beginPath();
      ctx.moveTo(-75, -10);
      ctx.bezierCurveTo(-36, -95, 70, -119, 117, -51);
      ctx.bezierCurveTo(169, 31, 61, 81, -17, 43);
      ctx.bezierCurveTo(-46, 31, -65, 15, -75, -10);
      ctx.shadowColor = '#79405e42';
      ctx.shadowBlur = 19;
      ctx.shadowOffsetY = 8;
      ctx.fillStyle = silk;
      ctx.fill();
      ctx.strokeStyle = '#fff0dfb0';
      ctx.lineWidth = 1.35;
      ctx.stroke();
      ctx.restore();
    }
    const pearl = ctx.createRadialGradient(-10, -17, 1, 0, 0, 40);
    pearl.addColorStop(0, '#fff8e9');
    pearl.addColorStop(.5, '#f5d4c1');
    pearl.addColorStop(.83, '#b66a86');
    pearl.addColorStop(1, '#a65e83');
    ctx.beginPath();
    ctx.arc(0, 0, 39, 0, Math.PI * 2);
    ctx.fillStyle = pearl;
    ctx.fill();
    ctx.restore();
  }

  function miraScreen(ctx, width, height, phone) {
    ctx.fillStyle = gradient(ctx, 0, 0, width, height, ['#fdf1e7', '#f2d5d7', '#d7a8c7']);
    ctx.fillRect(0, 0, width, height);
    const wine = '#55283f';
    const serif = 'Georgia, serif';
    if (phone) {
      text(ctx, 'MIRA', 24, 98, 34, wine, 500, serif);
      text(ctx, 'СТУДИЯ КРАСОТЫ', 24, 152, 13, wine, 700);
      text(ctx, 'Красота, у которой', 24, 196, 29, wine, 500, serif);
      text(ctx, 'есть время', 24, 235, 38, wine, 500, serif);
      miraArt(ctx, 165, 425, .85);
      rounded(ctx, 23, 601, width - 46, 52, 26, wine);
      text(ctx, 'Записаться', 107, 633, 18, '#fff7f3', 600);
      return;
    }
    text(ctx, 'MIRA', 51, 100, 37, wine, 500, serif);
    text(ctx, 'Услуги', width - 263, 96, 16, wine, 650);
    text(ctx, 'О студии', width - 180, 96, 16, wine, 650);
    text(ctx, 'Запись', width - 81, 96, 16, wine, 650);
    ctx.strokeStyle = '#8a516442';
    ctx.beginPath();
    ctx.moveTo(50, 120);
    ctx.lineTo(width - 50, 120);
    ctx.stroke();
    miraArt(ctx, 733, 326, 1.02);
    text(ctx, 'СТУДИЯ КРАСОТЫ', 53, 206, 16, wine, 700);
    text(ctx, 'Красота,', 51, 285, 72, wine, 500, serif);
    text(ctx, 'у которой есть', 51, 356, 69, wine, 500, serif);
    text(ctx, 'время', 51, 426, 75, wine, 500, serif);
    rounded(ctx, 55, 461, 156, 48, 24, wine);
    text(ctx, 'Записаться', 82, 492, 17, '#fff7f3', 600);
  }

  function screenArt(ctx, width, height, id, phone) {
    const mira = id === 'mira';
    (mira ? miraScreen : tochkaScreen)(ctx, width, height, phone);
    if (phone) {
      rounded(ctx, width / 2 - 33, 13, 66, 17, 9, '#132237');
      rounded(ctx, width / 2 - 36, height - 17, 72, 4, 2, '#233549b3');
      text(ctx, '9:41', 26, 29, 12, '#162c4b', 730);
      return;
    }
    ctx.fillStyle = mira ? '#fff6f1' : '#e9f3fc';
    ctx.fillRect(0, 0, width, 43);
    ['#e88a77', '#e6bb6a', '#80b4a0'].forEach((color, i) => {
      ctx.beginPath();
      ctx.arc(23 + i * 14, 22, 4, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
    });
    rounded(ctx, width / 2 - 122, 11, 244, 22, 6, mira ? '#f7e8e4' : '#dceaf7');
    ctx.textAlign = 'center';
    text(ctx, mira ? 'tochka-klient.ru/mira' : 'tochka-klient.ru', width / 2, 26, 12, mira ? '#704156' : '#365777', 650);
    ctx.textAlign = 'start';
  }

  function createScene(T) {
    const renderer = new T.WebGLRenderer({
      canvas, alpha: true, antialias: true, powerPreference: 'low-power'
    });
    renderer.outputEncoding = T.sRGBEncoding;
    renderer.setClearColor(0x000000, 0);
    const world = new T.Scene();
    const camera = new T.PerspectiveCamera(35, 1, .1, 35);
    camera.position.z = 11;
    world.add(new T.HemisphereLight(0xf4fbff, 0x658bb6, 1.05));
    const key = new T.DirectionalLight(0xfff4e1, 1.3);
    key.position.set(-3, 5, 6);
    const rim = new T.DirectionalLight(0xcae7ff, .82);
    rim.position.set(6, 2, -3);
    world.add(key, rim);

    function makeTexture(width, height, paint) {
      const image = document.createElement('canvas');
      image.width = width;
      image.height = height;
      paint(image.getContext('2d'), width, height);
      const texture = new T.CanvasTexture(image);
      texture.encoding = T.sRGBEncoding;
      texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
      return texture;
    }

    const textures = {};
    for (const id of Object.keys(projects)) {
      textures[id] = {
        desktop: makeTexture(960, 600, (ctx, w, h) => screenArt(ctx, w, h, id, false)),
        phone: makeTexture(336, 718, (ctx, w, h) => screenArt(ctx, w, h, id, true))
      };
    }

    function shape(width, height, radius) {
      const s = new T.Shape();
      const x = -width / 2;
      const y = -height / 2;
      s.moveTo(x + radius, y);
      s.lineTo(x + width - radius, y);
      s.quadraticCurveTo(x + width, y, x + width, y + radius);
      s.lineTo(x + width, y + height - radius);
      s.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
      s.lineTo(x + radius, y + height);
      s.quadraticCurveTo(x, y + height, x, y + height - radius);
      s.lineTo(x, y + radius);
      s.quadraticCurveTo(x, y, x + radius, y);
      s.closePath();
      return s;
    }

    function device(width, height, radius, isPhone = false) {
      const object = new T.Group();
      const bodyGeometry = new T.ExtrudeGeometry(shape(width, height, radius), {
        depth: isPhone ? .12 : .10, bevelEnabled: true,
        bevelThickness: .026, bevelSize: .025, bevelSegments: 3, curveSegments: 12
      });
      const housing = new T.MeshStandardMaterial({
        color: isPhone ? 0x1d304a : 0xa8c5e0, metalness: .25, roughness: .27
      });
      const frame = new T.Mesh(bodyGeometry, housing);
      object.add(frame);
      const edge = isPhone ? .065 : .035;
      const w = width - edge * 2;
      const h = height - edge * 2;
      const screenGeometry = new T.ShapeGeometry(shape(w, h, radius - edge * .66), 14);
      const position = screenGeometry.attributes.position;
      const uv = screenGeometry.attributes.uv;
      for (let i = 0; i < uv.count; i++) {
        uv.setXY(i, position.getX(i) / w + .5, position.getY(i) / h + .5);
      }
      const display = new T.MeshBasicMaterial({ toneMapped: false });
      const screen = new T.Mesh(screenGeometry, display);
      screen.position.z = isPhone ? .15 : .13;
      object.add(screen);
      if (isPhone) {
        const button = new T.Mesh(new T.BoxGeometry(.026, .29, .061), housing);
        button.position.set(width / 2 + .026, .41, .063);
        object.add(button);
      }
      world.add(object);
      return { object, display, housing };
    }

    const front = device(4.88, 3.14, .15);
    const rear = device(3.48, 2.25, .14);
    const phone = device(1.39, 2.83, .2, true);
    let active = false;
    let selected = 'tochka';
    let shown = '';
    let transition = 1;
    let frameId = 0;
    let lastTime = 0;
    let time = 0;
    let lost = false;

    const hazeTexture = makeTexture(192, 192, (ctx, width) => {
      const glow = ctx.createRadialGradient(width / 2, width / 2, 0, width / 2, width / 2, width / 2);
      glow.addColorStop(0, '#ffffff');
      glow.addColorStop(.38, '#ffffff8c');
      glow.addColorStop(1, '#ffffff00');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, width);
    });
    const haze = [[-2.7, -1.45, -1.8, 4.8, 1.2, .8], [2.8, -1.8, -1.9, 3.7, 1.1, .71],
      [-.5, -2.3, -2, 5.8, 1.2, .47], [-2.7, 1.8, -2, 3.7, .6, .46], [2.8, 2.4, -2, 3.2, .53, .42]];
    haze.forEach(([x, y, z, w, h, opacity]) => {
      const mist = new T.Sprite(new T.SpriteMaterial({
        map: hazeTexture, transparent: true, opacity, depthWrite: false, toneMapped: false
      }));
      mist.position.set(x, y, z);
      mist.scale.set(w, h, 1);
      world.add(mist);
    });

    function orbit(angle, point) {
      const x = Math.cos(angle) * 3.35;
      const y = Math.sin(angle) * 1.38;
      return point.set(x * .965 + y * .262, y * .965 - x * .262 - .24, Math.sin(angle) * 1.35 - .24);
    }
    const orbitPoints = Array.from({ length: 129 }, (_, i) => orbit(i * Math.PI / 64, new T.Vector3()));
    const orbitCurve = new T.CatmullRomCurve3(orbitPoints.slice(0, -1), true);
    const trace = new T.Mesh(new T.TubeGeometry(orbitCurve, 112, .013, 6, true),
      new T.MeshBasicMaterial({ color: 0xffedbe, transparent: true, opacity: .91, toneMapped: false }));
    world.add(trace);

    const pearlGeometry = new T.SphereGeometry(1, 22, 16);
    const pearls = [
      [-2.9, .99, 1.05, .13, 0xffcc77], [3.1, 1.31, -.3, .19, 0xfff3eb],
      [-2.57, -1.85, 1.6, .23, 0x6da5df], [2.78, -1.9, .85, .10, 0xffc47b]
    ].map(([x, y, z, scale, color]) => {
      const mesh = new T.Mesh(pearlGeometry, new T.MeshPhongMaterial({
        color, shininess: 95, specular: 0xf7fbff
      }));
      mesh.position.set(x, y, z);
      mesh.scale.setScalar(scale);
      world.add(mesh);
      return { mesh, y };
    });

    const glintMaterial = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .84 });
    const glintShape = new T.Shape();
    glintShape.moveTo(0, .17);
    glintShape.quadraticCurveTo(.017, .019, .128, 0);
    glintShape.quadraticCurveTo(.017, -.019, 0, -.17);
    glintShape.quadraticCurveTo(-.017, -.019, -.128, 0);
    glintShape.quadraticCurveTo(-.017, .019, 0, .17);
    const glintGeometry = new T.ShapeGeometry(glintShape);
    [[-3.13, -.19], [3.41, .47], [.86, 2.36]].forEach(([x, y], i) => {
      const spark = new T.Mesh(glintGeometry, glintMaterial);
      spark.position.set(x, y, .64);
      spark.scale.setScalar(i === 0 ? .64 : .84);
      world.add(spark);
    });

    const plane = new T.Group();
    function wing(vertices, color) {
      const geometry = new T.BufferGeometry();
      geometry.setAttribute('position', new T.Float32BufferAttribute(vertices.flat(), 3));
      geometry.computeVertexNormals();
      plane.add(new T.Mesh(geometry, new T.MeshBasicMaterial({ color, side: T.DoubleSide })));
    }
    const nose = [0, 0, .49];
    const tail = [0, -.08, -.33];
    wing([nose, [-.37, .085, -.27], tail], 0xffffff);
    wing([nose, tail, [.37, .085, -.27]], 0xdceeff);
    wing([nose, tail, [0, -.17, -.24]], 0xc44127);
    world.add(plane);

    const ahead = new T.Vector3();
    const pointer = { x: 0, y: 0 };
    const tilt = { x: 0, y: 0 };
    let needsResize = true;

    function resize() {
      needsResize = false;
      const width = stage.clientWidth;
      const height = stage.clientHeight;
      if (!width || !height) return;
      renderer.setPixelRatio(Math.min(devicePixelRatio || 1, compact.matches ? 1.3 : 1.75));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.position.z = Math.max(10.25, 13.55 / camera.aspect);
      camera.updateProjectionMatrix();
    }

    function display(id) {
      shown = id;
      const other = id === 'tochka' ? 'mira' : 'tochka';
      [[front, textures[id].desktop, id], [rear, textures[other].desktop, other],
        [phone, textures[id].phone, id]].forEach(([item, texture, owner]) => {
        item.display.map = texture;
        item.display.needsUpdate = true;
        item.housing.color.set(owner === 'mira'
          ? (item === phone ? 0x664253 : 0xe5b7c6)
          : (item === phone ? 0x1d304a : 0xa8c5e0));
      });
    }

    function frame(now) {
      frameId = 0;
      if (!active || lost) return;
      if (lastTime && compact.matches && now - lastTime < 28) {
        frameId = requestAnimationFrame(frame);
        return;
      }
      const delta = lastTime ? Math.min((now - lastTime) / 1000, .06) : .016;
      lastTime = now;
      time += delta;
      if (needsResize) resize();

      if (shown !== selected) {
        transition = Math.max(0, transition - delta * 4.8);
        if (!transition) display(selected);
      } else {
        transition = Math.min(1, transition + delta * 3.8);
      }
      const offset = (1 - transition) * (1 - transition);
      const settle = 1 - Math.exp(-delta * 4);
      tilt.x += (pointer.x - tilt.x) * settle;
      tilt.y += (pointer.y - tilt.y) * settle;
      camera.position.x = tilt.x * .28;
      camera.position.y = -tilt.y * .21;
      camera.lookAt(0, 0, 0);
      const float = Math.sin(time * 1.1);
      front.object.position.set(-.48 - offset * .9, .05 + float * .09 - offset * .16, .35 - offset * 1.45);
      front.object.rotation.set(.075 + tilt.y * .06, -.22 + tilt.x * .09 - offset * .33, -.055);
      rear.object.position.set(1.31 + offset * .4, 1.07 + Math.sin(time + 1.2) * .08, -1.28 + offset * .35);
      rear.object.rotation.set(.14, .26 + tilt.x * .035 + offset * .2, .14);
      phone.object.position.set(2.12 + offset * .37, -.47 + Math.sin(time * 1.2 + 2) * .11, 1.14 - offset * .65);
      phone.object.rotation.set(-.08 + tilt.y * .055, -.28 + tilt.x * .07 + offset * .59, .15);
      pearls.forEach(({ mesh, y }, i) => { mesh.position.y = y + Math.sin(time * 1.18 + i) * .12; });
      const angle = time * .53 + 2.62;
      orbit(angle, plane.position);
      orbit(angle + .07, ahead);
      plane.lookAt(ahead);
      plane.rotateZ(Math.cos(angle) * .3);
      renderer.render(world, camera);
      if (!stage.hasAttribute('data-rendered')) stage.setAttribute('data-rendered', '');
      frameId = requestAnimationFrame(frame);
    }

    new ResizeObserver(() => { needsResize = true; }).observe(stage);
    compact.addEventListener('change', () => { needsResize = true; });
    stage.addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'mouse') return;
      const bounds = stage.getBoundingClientRect();
      pointer.x = (event.clientX - bounds.left) / bounds.width * 2 - 1;
      pointer.y = (event.clientY - bounds.top) / bounds.height * 2 - 1;
    }, { passive: true });
    stage.addEventListener('pointerleave', () => { pointer.x = 0; pointer.y = 0; });
    canvas.addEventListener('webglcontextlost', (event) => {
      event.preventDefault();
      lost = true;
      stage.removeAttribute('data-rendered');
    });
    canvas.addEventListener('webglcontextrestored', () => {
      lost = false;
      needsResize = true;
      if (active && !frameId) frameId = requestAnimationFrame(frame);
    });

    return {
      select(id) {
        selected = id;
        if (!shown || !active) {
          display(id);
          transition = 1;
        }
      },
      setActive(next) {
        active = next;
        if (next) {
          if (!lost && !frameId) frameId = requestAnimationFrame(frame);
        } else {
          cancelAnimationFrame(frameId);
          frameId = 0;
          lastTime = 0;
        }
      }
    };
  }
})();
