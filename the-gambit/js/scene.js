(function () {
  if (typeof THREE === 'undefined') return;

  const isMobile = window.innerWidth < 900;
  const canvas = document.getElementById('chess-canvas');
  if (!canvas) return;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: !isMobile,
    alpha: true,
    powerPreference: 'high-performance',
  });

  renderer.setPixelRatio(isMobile ? 1 : Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.shadowMap.enabled = !isMobile;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;

  const scene = new THREE.Scene();
  scene.background = null;
  scene.fog = new THREE.FogExp2(0x0a0805, 0.045);

  const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 14, 18);
  camera.lookAt(0, 0, 0);

  const camTarget = { x: 0, y: 14, z: 18 };
  const camLookAt = new THREE.Vector3(0, 0, 0);
  const camLookAtTarget = new THREE.Vector3(0, 0, 0);

  function makeWoodTexture(lightSquare) {
    const size = 128;
    const cv = document.createElement('canvas');
    cv.width = size;
    cv.height = size;
    const ctx = cv.getContext('2d');
    const base = lightSquare ? '#c8a87a' : '#4a2f18';
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, size, size);
    const grainCount = 14;
    for (let i = 0; i < grainCount; i++) {
      const x = Math.random() * size;
      const grad = ctx.createLinearGradient(x, 0, x + 4, size);
      const alpha = lightSquare ? 0.08 : 0.12;
      grad.addColorStop(0, `rgba(0,0,0,0)`);
      grad.addColorStop(0.5, `rgba(0,0,0,${alpha})`);
      grad.addColorStop(1, `rgba(0,0,0,0)`);
      ctx.fillStyle = grad;
      ctx.fillRect(x, 0, 3 + Math.random() * 4, size);
    }
    const tex = new THREE.CanvasTexture(cv);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  const lightTex = makeWoodTexture(true);
  const darkTex = makeWoodTexture(false);

  const lightMat = new THREE.MeshStandardMaterial({
    map: lightTex,
    roughness: 0.72,
    metalness: 0.04,
  });

  const darkMat = new THREE.MeshStandardMaterial({
    map: darkTex,
    roughness: 0.8,
    metalness: 0.02,
  });

  const frameMat = new THREE.MeshStandardMaterial({
    color: 0x2a1a0c,
    roughness: 0.6,
    metalness: 0.05,
  });

  const pieceLightMat = new THREE.MeshStandardMaterial({
    color: 0xf0e4c8,
    roughness: 0.35,
    metalness: 0.08,
  });

  const pieceDarkMat = new THREE.MeshStandardMaterial({
    color: 0x1a120a,
    roughness: 0.45,
    metalness: 0.06,
  });

  const boardGroup = new THREE.Group();
  scene.add(boardGroup);

  const squareSize = 1;
  const boardOffset = -3.5;

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const isLight = (row + col) % 2 === 0;
      const geo = new THREE.BoxGeometry(squareSize, 0.12, squareSize);
      const mesh = new THREE.Mesh(geo, isLight ? lightMat : darkMat);
      mesh.position.set(col + boardOffset + 0.5, 0, row + boardOffset + 0.5);
      mesh.receiveShadow = !isMobile;
      boardGroup.add(mesh);
    }
  }

  const frameGeo = new THREE.BoxGeometry(10, 0.18, 10);
  const frameMesh = new THREE.Mesh(frameGeo, frameMat);
  frameMesh.position.set(0, -0.04, 0);
  frameMesh.receiveShadow = !isMobile;
  boardGroup.add(frameMesh);

  function makePawn(mat) {
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.1, 16), mat);
    base.position.y = 0.05;
    base.castShadow = !isMobile;
    g.add(base);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 0.42, 16), mat);
    body.position.y = 0.31;
    body.castShadow = !isMobile;
    g.add(body);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 0.14, 16), mat);
    neck.position.y = 0.59;
    neck.castShadow = !isMobile;
    g.add(neck);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 12), mat);
    head.position.y = 0.8;
    head.castShadow = !isMobile;
    g.add(head);
    return g;
  }

  function makeRook(mat) {
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.34, 0.1, 16), mat);
    base.position.y = 0.05;
    base.castShadow = !isMobile;
    g.add(base);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.65, 16), mat);
    body.position.y = 0.38;
    body.castShadow = !isMobile;
    g.add(body);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.24, 0.18, 16), mat);
    top.position.y = 0.8;
    top.castShadow = !isMobile;
    g.add(top);
    const merlon = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.18, 0.12), mat);
    const merlonPositions = [[0.18, 0.97, 0.18], [-0.18, 0.97, 0.18], [0.18, 0.97, -0.18], [-0.18, 0.97, -0.18]];
    merlonPositions.forEach(([x, y, z]) => {
      const m = merlon.clone();
      m.position.set(x, y, z);
      m.castShadow = !isMobile;
      g.add(m);
    });
    return g;
  }

  function makeKnight(mat) {
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.34, 0.1, 16), mat);
    base.position.y = 0.05;
    base.castShadow = !isMobile;
    g.add(base);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.26, 0.5, 16), mat);
    body.position.y = 0.35;
    body.castShadow = !isMobile;
    g.add(body);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.28, 12), mat);
    neck.position.set(0.05, 0.72, 0);
    neck.rotation.z = -0.22;
    neck.castShadow = !isMobile;
    g.add(neck);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.3, 0.32), mat);
    head.position.set(0.1, 0.96, 0);
    head.castShadow = !isMobile;
    g.add(head);
    const snout = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.22), mat);
    snout.position.set(0.22, 0.88, 0);
    snout.castShadow = !isMobile;
    g.add(snout);
    return g;
  }

  function makeBishop(mat) {
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.1, 16), mat);
    base.position.y = 0.05;
    base.castShadow = !isMobile;
    g.add(base);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 0.62, 16), mat);
    body.position.y = 0.41;
    body.castShadow = !isMobile;
    g.add(body);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 0.12, 16), mat);
    neck.position.y = 0.79;
    neck.castShadow = !isMobile;
    g.add(neck);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 10), mat);
    head.position.y = 0.97;
    head.castShadow = !isMobile;
    g.add(head);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.15, 8), mat);
    tip.position.y = 1.18;
    tip.castShadow = !isMobile;
    g.add(tip);
    return g;
  }

  function makeQueen(mat) {
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.1, 16), mat);
    base.position.y = 0.05;
    base.castShadow = !isMobile;
    g.add(base);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.28, 0.7, 16), mat);
    body.position.y = 0.45;
    body.castShadow = !isMobile;
    g.add(body);
    const waist = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.1, 16), mat);
    waist.position.y = 0.86;
    waist.castShadow = !isMobile;
    g.add(waist);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.13, 0.2, 16), mat);
    crown.position.y = 1.01;
    crown.castShadow = !isMobile;
    g.add(crown);
    for (let i = 0; i < 5; i++) {
      const angle = (i / 5) * Math.PI * 2;
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), mat);
      p.position.set(Math.cos(angle) * 0.2, 1.15, Math.sin(angle) * 0.2);
      p.castShadow = !isMobile;
      g.add(p);
    }
    return g;
  }

  function makeKing(mat) {
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.37, 0.1, 16), mat);
    base.position.y = 0.05;
    base.castShadow = !isMobile;
    g.add(base);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 0.72, 16), mat);
    body.position.y = 0.46;
    body.castShadow = !isMobile;
    g.add(body);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.17, 0.12, 16), mat);
    neck.position.y = 0.88;
    neck.castShadow = !isMobile;
    g.add(neck);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.14, 0.18, 16), mat);
    crown.position.y = 1.03;
    crown.castShadow = !isMobile;
    g.add(crown);
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.28, 0.06), mat);
    crossV.position.y = 1.27;
    crossV.castShadow = !isMobile;
    g.add(crossV);
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.06, 0.06), mat);
    crossH.position.y = 1.33;
    crossH.castShadow = !isMobile;
    g.add(crossH);
    return g;
  }

  const pieceFactories = [makeRook, makeKnight, makeBishop, makeQueen, makeKing, makeBishop, makeKnight, makeRook];

  const piecesData = [
    { row: 7, cols: [0,1,2,3,4,5,6,7], factory: (i) => pieceFactories[i], mat: pieceDarkMat },
    { row: 0, cols: [0,1,2,3,4,5,6,7], factory: (i) => pieceFactories[i], mat: pieceLightMat },
  ];

  piecesData.forEach(({ row, cols, factory, mat }) => {
    cols.forEach((col, i) => {
      const piece = factory(i)(mat);
      piece.position.set(
        col + boardOffset + 0.5,
        0.06,
        row + boardOffset + 0.5
      );
      boardGroup.add(piece);
    });
  });

  for (let col = 0; col < 8; col++) {
    const darkPawn = makePawn(pieceDarkMat);
    darkPawn.position.set(col + boardOffset + 0.5, 0.06, 6 + boardOffset + 0.5);
    boardGroup.add(darkPawn);

    const lightPawn = makePawn(pieceLightMat);
    lightPawn.position.set(col + boardOffset + 0.5, 0.06, 1 + boardOffset + 0.5);
    boardGroup.add(lightPawn);
  }

  const keyLight = new THREE.DirectionalLight(0xfff3d0, 2.2);
  keyLight.position.set(8, 16, 8);
  keyLight.castShadow = !isMobile;
  if (!isMobile) {
    keyLight.shadow.mapSize.width = 2048;
    keyLight.shadow.mapSize.height = 2048;
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 60;
    keyLight.shadow.camera.left = -12;
    keyLight.shadow.camera.right = 12;
    keyLight.shadow.camera.top = 12;
    keyLight.shadow.camera.bottom = -12;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.radius = 3;
  }
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(0x8ab0d4, 0.4);
  fillLight.position.set(-10, 8, -6);
  scene.add(fillLight);

  const rimLight = new THREE.DirectionalLight(0xc9a961, 0.65);
  rimLight.position.set(2, 6, -10);
  scene.add(rimLight);

  const ambient = new THREE.AmbientLight(0x1a1008, 1.8);
  scene.add(ambient);

  const groundGeo = new THREE.PlaneGeometry(60, 60);
  const groundMat = new THREE.MeshStandardMaterial({
    color: 0x0a0805,
    roughness: 1,
    metalness: 0,
  });
  const ground = new THREE.Mesh(groundGeo, groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.15;
  ground.receiveShadow = !isMobile;
  scene.add(ground);

  let scrollProgress = 0;
  let animFrame = 0;
  let running = true;

  window.addEventListener('scroll', () => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    scrollProgress = maxScroll > 0 ? Math.min(window.scrollY / maxScroll, 1) : 0;
  });

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  const clock = new THREE.Clock();

  function animate() {
    if (!running) return;
    animFrame = requestAnimationFrame(animate);
    const elapsed = clock.getElapsedTime();

    boardGroup.rotation.y = Math.sin(elapsed * 0.08) * 0.04;

    const startY = 14, endY = 6;
    const startZ = 18, endZ = 8;
    const startLookY = 0, endLookY = 2;

    const targetY = startY + (endY - startY) * scrollProgress;
    const targetZ = startZ + (endZ - startZ) * scrollProgress;
    const targetLookY = startLookY + (endLookY - startLookY) * scrollProgress;

    camTarget.y = lerp(camTarget.y, targetY, 0.04);
    camTarget.z = lerp(camTarget.z, targetZ, 0.04);

    camera.position.x = Math.sin(elapsed * 0.06) * 1.5;
    camera.position.y = camTarget.y;
    camera.position.z = camTarget.z;

    camLookAtTarget.set(0, targetLookY, 0);
    camLookAt.lerp(camLookAtTarget, 0.04);
    camera.lookAt(camLookAt);

    renderer.render(scene, camera);
  }

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  try {
    animate();
  } catch (e) {
    running = false;
  }
})();
