export function startRoom({ ITEMS, stage, viewButtons, showInfo, hideInfo, setPressed }) {
  var VIEWS = {
    overview: { pos: [0, 3.8, 9.5], tgt: [0, 1.2, -1], caption: "" },
    counter:  { pos: [0, 2.3, 0.9], tgt: [0, 1.3, -3.2], caption: "Counter and shelves", zone: "counter" },
    seating:  { pos: [0, 3.4, 6.8], tgt: [0, 0.6, 1.2], caption: "Seating: explore tables and chairs", zone: "seating" },
    window:   { pos: [-2.2, 2.4, -1.9], tgt: [-7, 2.5, -0.8], caption: "Window: the best seats for morning light", zone: "window" }
  };

  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var THREE = window.THREE;

  if (!THREE || !THREE.OrbitControls) {
    throw new Error("WebGL unavailable");
  }

  var renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true });
  } catch (err) {
    throw new Error("WebGL unavailable");
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  stage.insertBefore(renderer.domElement, stage.firstChild);

  var scene = new THREE.Scene();
  scene.background = new THREE.Color("#E9D6B8");
  scene.fog = new THREE.Fog("#E9D6B8", 16, 30);

  var camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set.apply(camera.position, VIEWS.overview.pos);

  var controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.enablePan = false;
  controls.minDistance = 3;
  controls.maxDistance = 14;
  controls.maxPolarAngle = Math.PI * 0.47;
  controls.target.set.apply(controls.target, VIEWS.overview.tgt);
  controls.update();

  /* Lights: warm sky fill, low sun through the left window, lamps over tables */
  scene.add(new THREE.HemisphereLight("#fff4e0", "#7a5638", 0.85));
  var sun = new THREE.DirectionalLight("#ffd7a0", 1.5);
  sun.position.set(-9, 8, 1);
  sun.target.position.set(0, 0, 0);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = -12; sun.shadow.camera.right = 12;
  sun.shadow.camera.top = 12;   sun.shadow.camera.bottom = -12;
  sun.shadow.camera.far = 40;
  sun.shadow.bias = -0.0004;
  sun.shadow.radius = 4;
  scene.add(sun);
  scene.add(sun.target);

  var counterSpot = new THREE.SpotLight("#ffe2b0", 1.2, 14, 0.5, 0.6, 1.2);
  counterSpot.position.set(0, 5.6, -0.5);
  counterSpot.target.position.set(0, 1.2, -3);
  counterSpot.castShadow = false;
  scene.add(counterSpot);
  scene.add(counterSpot.target);

  /* Helpers */
  function mat(color, rough, metal, extra) {
    var o = { color: color, roughness: rough == null ? 0.85 : rough, metalness: metal || 0 };
    if (extra) for (var k in extra) o[k] = extra[k];
    return new THREE.MeshStandardMaterial(o);
  }
  function add(mesh, parent, x, y, z) {
    mesh.position.set(x || 0, y || 0, z || 0);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    (parent || scene).add(mesh);
    return mesh;
  }
  function box(w, h, d, color, parent, x, y, z, rough, metal) {
    return add(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color, rough, metal)), parent, x, y, z);
  }
  function cyl(rt, rb, h, color, parent, x, y, z, seg, rough, metal) {
    return add(new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg || 32), mat(color, rough, metal)), parent, x, y, z);
  }
  function canvasTexture(w, h, draw) {
    var c = document.createElement("canvas");
    c.width = w; c.height = h;
    draw(c.getContext("2d"), w, h);
    var t = new THREE.CanvasTexture(c);
    t.encoding = THREE.sRGBEncoding;
    return t;
  }

  /* ---------- Room shell ---------- */
  var floorTex = canvasTexture(512, 512, function (g, w, h) {
    g.fillStyle = "#A87D5C"; g.fillRect(0, 0, w, h);
    for (var i = 0; i < 8; i++) {
      g.fillStyle = i % 2 ? "rgba(90,58,38,0.12)" : "rgba(255,230,190,0.06)";
      g.fillRect(0, i * 64, w, 64);
      g.fillStyle = "rgba(60,36,24,0.25)"; g.fillRect(0, i * 64, w, 2);
    }
  });
  floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping;
  floorTex.repeat.set(5, 5);
  var floor = new THREE.Mesh(new THREE.PlaneGeometry(26, 26), mat("#ffffff", 0.6, 0, { map: floorTex }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  var wallColor = "#EBD5B2";
  var backWall = new THREE.Mesh(new THREE.PlaneGeometry(26, 7), mat(wallColor, 0.95));
  backWall.position.set(0, 3.5, -5);
  backWall.receiveShadow = true;
  scene.add(backWall);

  var sideWall = new THREE.Mesh(new THREE.PlaneGeometry(26, 7), mat("#DDC39C", 0.95));
  sideWall.rotation.y = Math.PI / 2;
  sideWall.position.set(-7, 3.5, 0);
  sideWall.receiveShadow = true;
  scene.add(sideWall);

  var ceiling = new THREE.Mesh(new THREE.PlaneGeometry(26, 26), mat("#F5E8D2", 1));
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = 6.2;
  scene.add(ceiling);
  for (var bx = -6; bx <= 6; bx += 3) {
    box(0.28, 0.42, 26, "#6B4A32", null, bx, 5.95, 0, 0.7);
  }

  /* Wainscoting: lower panels on both walls */
  box(26, 1.1, 0.06, "#C9A779", null, 0, 0.55, -4.96, 0.7);
  var wain = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.1, 26), mat("#C9A779", 0.7));
  wain.position.set(-6.96, 0.55, 0);
  scene.add(wain);
  box(26, 0.1, 0.1, "#8C6A4F", null, 0, 1.12, -4.94, 0.6);

  /* Window on the left (side) wall, with a soft light panel */
  var windowZ = -0.8;
  var glass = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.6),
    new THREE.MeshStandardMaterial({ color: "#D6EEF5", emissive: "#CDE9F2", emissiveIntensity: 0.6, roughness: 0.15 }));
  glass.rotation.y = Math.PI / 2;
  glass.position.set(-6.94, 2.6, windowZ);
  scene.add(glass);
  var frameMat = "#6B4A32";
  box(0.14, 2.8, 0.14, frameMat, null, -6.9, 2.6, windowZ - 1.35, 0.6);
  box(0.14, 2.8, 0.14, frameMat, null, -6.9, 2.6, windowZ + 1.35, 0.6);
  box(0.14, 0.14, 2.8, frameMat, null, -6.9, 4.0, windowZ, 0.6);
  box(0.14, 0.14, 2.8, frameMat, null, -6.9, 1.25, windowZ, 0.6);
  box(0.1, 2.6, 0.1, frameMat, null, -6.9, 2.6, windowZ, 0.6);
  box(0.25, 0.1, 3.0, "#E4CFAE", null, -6.8, 1.22, windowZ, 0.6);

  /* Framed art on the side wall */
  function frame(x, y, z, w, h, colors) {
    box(w + 0.16, h + 0.16, 0.06, "#4A2E1C", null, x, y, z, 0.5);
    var tex = canvasTexture(256, 256, function (g, cw, ch) {
      g.fillStyle = colors[0]; g.fillRect(0, 0, cw, ch);
      g.fillStyle = colors[1]; g.beginPath(); g.arc(cw * 0.6, ch * 0.45, cw * 0.22, 0, Math.PI * 2); g.fill();
      g.fillStyle = colors[2]; g.fillRect(0, ch * 0.7, cw, ch * 0.3);
    });
    var p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat("#ffffff", 0.9, 0, { map: tex }));
    p.rotation.y = Math.PI / 2;
    p.position.set(x + 0.04, y, z);
    scene.add(p);
  }
  frame(-6.94, 3.1, 3.2, 1.1, 1.4, ["#E9B872", "#C96F3B", "#6F8567"]);
  frame(-6.94, 3.0, 4.6, 0.9, 1.2, ["#8FA57E", "#F4E9D5", "#D9952B"]);

  /* Chalkboard menu on back wall, right side */
  var chalk = canvasTexture(512, 320, function (g, w, h) {
    g.fillStyle = "#2F3B33"; g.fillRect(0, 0, w, h);
    g.strokeStyle = "rgba(255,255,255,0.08)"; g.lineWidth = 4; g.strokeRect(14, 14, w - 28, h - 28);
    g.fillStyle = "#F4EBDC";
    g.textAlign = "center";
    g.font = "bold 46px Georgia, serif";
    g.fillText("Today's menu", w / 2, 78);
    g.font = "30px Georgia, serif";
    ITEMS.filter(it => it.group && it.kind !== "table").slice(0, 3).forEach((it, i) => {
      g.fillText(it.name + "  " + it.price, w / 2, 150 + i * 50, w - 50);
    });
  });
  var boardFrame = box(2.6, 1.8, 0.1, "#6B4A32", null, 4.3, 2.7, -4.92, 0.6);
  var board = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.6), mat("#ffffff", 0.9, 0, { map: chalk }));
  board.position.set(4.3, 2.7, -4.86);
  scene.add(board);

  /* ---------- Counter, shelves and drinks ---------- */
  var counterGroup = new THREE.Group();
  scene.add(counterGroup);

  var tileTex = canvasTexture(256, 256, function (g, w, h) {
    g.fillStyle = "#EFE3CC"; g.fillRect(0, 0, w, h);
    g.strokeStyle = "rgba(111,133,103,0.55)"; g.lineWidth = 6;
    g.strokeRect(3, 3, w - 6, h - 6);
    g.beginPath(); g.moveTo(0, h); g.lineTo(w, 0); g.stroke();
  });
  tileTex.wrapS = tileTex.wrapT = THREE.RepeatWrapping;
  tileTex.repeat.set(6, 1.4);
  var backsplash = new THREE.Mesh(new THREE.BoxGeometry(6.2, 1.1, 0.05), mat("#ffffff", 0.4, 0, { map: tileTex }));
  backsplash.position.set(0, 1.9, -4.7);
  backsplash.receiveShadow = true;
  counterGroup.add(backsplash);

  box(6.2, 1.1, 1.2, "#5A3A26", counterGroup, 0, 0.55, -3.3, 0.6);
  box(6.5, 0.1, 1.5, "#D8C3A5", counterGroup, 0, 1.15, -3.3, 0.35);
  box(6.2, 0.1, 0.5, "#6B4A32", counterGroup, 0, 2.6, -4.6, 0.6);
  box(6.2, 0.1, 0.5, "#6B4A32", counterGroup, 0, 3.4, -4.6, 0.6);
  var jarMeshes = [];
  var jarColors = ["#E0A030", "#8FA57E", "#C96F3B", "#F0D9A8", "#B5623A", "#E0A030"];
  for (var j = 0; j < 6; j++) {
    jarMeshes[j] = cyl(0.18, 0.18, 0.42, jarColors[j], counterGroup, -2.4 + j * 0.95, 2.86, -4.6, 24, 0.25);
  }
  for (var s = 0; s < 4; s++) {
    cyl(0.12, 0.14, 0.5, "#EFE3CC", counterGroup, -2.2 + s * 0.5, 3.65, -4.6, 20, 0.5);
  }

  box(0.9, 0.9, 0.7, "#9AA0A6", counterGroup, -2.6, 1.7, -3.3, 0.3, 0.7);
  box(0.6, 0.1, 0.4, "#5C6166", counterGroup, -2.6, 1.16, -3.0, 0.5, 0.6);

  var coldGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.6, 32),
    new THREE.MeshStandardMaterial({ color: "#8B5A3C", roughness: 0.15, transparent: true, opacity: 0.85 }));
  add(coldGlass, counterGroup, 2.2, 1.45, -3.0);
  var coldTop = cyl(0.26, 0.26, 0.05, "#F4E9D5", counterGroup, 2.2, 1.8, -3.0, 32, 0.9);

  var cups = [];
  [-1.2, -0.1, 1.0].forEach(function (x) {
    var c = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 0.26, 32), mat("#B9733F", 0.9));
    add(c, counterGroup, x, 1.31, -2.9);
    cups.push(c);
  });
  var masalaCup = cyl(0.2, 0.2, 0.3, "#E7D3AE", counterGroup, -2.0, 1.33, -2.9, 32, 0.6);
  var teapot = cyl(0.42, 0.5, 0.6, "#B06A3A", counterGroup, -2.6, 1.45, -2.2, 32, 0.6);

  /* ---------- Interactive items ---------- */
  var pickable = [];
  function tag(mesh, id) {
    if (itemById(id)) {
      mesh.userData.item = id;
      pickable.push(mesh);
    }
    return mesh;
  }
  cups.forEach(function (c) { tag(c, "kulhad"); });
  tag(masalaCup, "masala");
  tag(coldGlass, "cold");
  tag(coldTop, "cold");
  tag(teapot, "filter");
  tag(jarMeshes[0], "jar-tea");
  tag(jarMeshes[2], "jar-cardamom");
  tag(jarMeshes[4], "jar-honey");

  /* ---------- Tables, chairs, lamps, rugs ---------- */
  var rugTex = canvasTexture(512, 512, function (g, w, h) {
    g.fillStyle = "#F1E4CC"; g.fillRect(0, 0, w, h);
    var colors = ["#6F8567", "#D9952B", "#B5623A", "#3B2418"];
    for (var r = 0; r < 6; r++) {
      g.strokeStyle = colors[r % colors.length];
      g.lineWidth = 14;
      g.beginPath(); g.arc(w / 2, h / 2, 60 + r * 38, 0, Math.PI * 2); g.stroke();
    }
    g.fillStyle = "#D9952B";
    for (var k = 0; k < 12; k++) {
      var a = (k / 12) * Math.PI * 2;
      g.beginPath();
      g.arc(w / 2 + Math.cos(a) * 250, h / 2 + Math.sin(a) * 250, 9, 0, Math.PI * 2);
      g.fill();
    }
  });
  var rug = new THREE.Mesh(new THREE.CircleGeometry(4.2, 64), mat("#ffffff", 1, 0, { map: rugTex }));
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(0.2, 0.01, 0.8);
  rug.receiveShadow = true;
  scene.add(rug);

  var TABLES = [
    { id: "table1", x: -3.0, z: 1.0,  chairs: [-90, 180, 0] },
    { id: "table2", x: 0.5,  z: 1.5,  chairs: [-90, 0, 90, 180] },
    { id: "table3", x: 3.2,  z: 0.5,  chairs: [-90, 0, 90] }
  ];
  var CHAIR_R = 1.55;
  var lampMat = new THREE.MeshStandardMaterial({ color: "#FFE2A8", emissive: "#FFB860", emissiveIntensity: 1.1 });
  var lamps = [];

  TABLES.forEach(function (t, idx) {
    var tg = new THREE.Group();
    scene.add(tg);
    cyl(0.5, 0.55, 0.06, "#5A3A26", tg, t.x, 0.03, t.z, 32, 0.7);
    cyl(0.08, 0.08, 0.9, "#5A3A26", tg, t.x, 0.48, t.z, 16, 0.6);
    tag(cyl(1.1, 1.1, 0.08, "#7A5236", tg, t.x, 0.92, t.z, 48, 0.5), t.id);

    /* Chairs: evenly spaced around the table, every seat turned to face its centre */
    t.chairs.forEach(function (deg) {
      var a = deg * Math.PI / 180;
      var cx = Math.cos(a), cz = Math.sin(a);
      var cg = new THREE.Group();
      cg.position.set(t.x + cx * CHAIR_R, 0, t.z + cz * CHAIR_R);
      cg.rotation.y = Math.atan2(-cx, -cz); // local +z points at the table
      scene.add(cg);
      tag(box(0.62, 0.08, 0.62, "#6F8567", cg, 0, 0.5, 0, 0.8), t.id);
      box(0.07, 0.5, 0.07, "#5A3A26", cg, 0.26, 0.25, 0.26, 0.6);
      box(0.07, 0.5, 0.07, "#5A3A26", cg, -0.26, 0.25, 0.26, 0.6);
      box(0.07, 0.5, 0.07, "#5A3A26", cg, 0.26, 0.25, -0.26, 0.6);
      box(0.07, 0.5, 0.07, "#5A3A26", cg, -0.26, 0.25, -0.26, 0.6);
      box(0.62, 0.58, 0.07, "#6F8567", cg, 0, 0.84, -0.29, 0.8);
    });

    /* Plates and food */
    if (idx === 0) {
      tag(cyl(0.28, 0.28, 0.03, "#F6EEDF", scene, t.x, 0.98, t.z, 32, 0.4), "sandwich");
      tag(box(0.45, 0.14, 0.32, "#E0A030", scene, t.x, 1.06, t.z, 0.6), "sandwich");
    }
    if (idx === 1) {
      tag(cyl(0.28, 0.28, 0.03, "#F6EEDF", scene, t.x, 0.98, t.z, 32, 0.4), "brownie");
      tag(box(0.46, 0.16, 0.36, "#4A2A1A", scene, t.x, 1.07, t.z, 0.6), "brownie");
      tag(cyl(0.26, 0.26, 0.02, "#E8D9BF", scene, t.x + 0.6, 0.97, t.z - 0.2, 32, 0.5), "momos");
      for (var m = 0; m < 4; m++) {
        var dumpling = new THREE.Mesh(new THREE.SphereGeometry(0.08, 16, 12), mat("#F3EBDD", 0.6));
        add(dumpling, scene, t.x + 0.45 + (m % 2) * 0.18, 1.04, t.z - 0.3 + Math.floor(m / 2) * 0.18);
        tag(dumpling, "momos");
      }
    }

    /* Pendant lamp */
    var lampGroup = new THREE.Group();
    lampGroup.position.set(t.x, 4.3, t.z);
    scene.add(lampGroup);
    cyl(0.01, 0.01, 1.9, "#2A1B12", lampGroup, 0, 1.05, 0, 6, 0.9);
    cyl(0.12, 0.42, 0.4, "#C47A3A", lampGroup, 0, 0, 0, 32, 0.6);
    var bulb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 16, 12), lampMat);
    bulb.position.set(0, -0.2, 0);
    lampGroup.add(bulb);
    var light = new THREE.PointLight("#FFB860", 1.0, 7);
    light.position.set(0, -0.3, 0);
    lampGroup.add(light);
    lamps.push(lampGroup);
  });

  /* ---------- Plants ---------- */
  function plant(x, z, s) {
    var pot = new THREE.Mesh(new THREE.CylinderGeometry(0.42 * s, 0.34 * s, 0.7 * s, 24), mat("#B5623A", 0.8));
    add(pot, scene, x, 0.35 * s, z);
    for (var i = 0; i < 4; i++) {
      var leaf = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42 * s, 1), mat(i % 2 ? "#5E7A4E" : "#6F8567", 0.9));
      add(leaf, scene, x + Math.cos(i * 1.6) * 0.25 * s, (1.1 + i * 0.12) * s, z + Math.sin(i * 1.6) * 0.25 * s);
    }
  }
  plant(5.2, -3.8, 1.1);
  plant(-5.6, 0.2, 0.9);
  plant(5.6, 2.8, 0.8);

  /* ---------- Chai steam ---------- */
  var puffs = [];
  [-1.2, -0.1, 1.0].forEach(function (x) {
    for (var k = 0; k < 3; k++) {
      var p = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8),
        new THREE.MeshBasicMaterial({ color: "#FFFFFF", transparent: true, opacity: 0.35, depthWrite: false }));
      scene.add(p);
      puffs.push({ m: p, x: x, z: -2.9, t: k / 3, base: 1.5 });
    }
  });

  /* ---------- Floating dust in window light ---------- */
  var motesGeo = new THREE.BufferGeometry();
  var motePos = new Float32Array(150 * 3);
  for (var q = 0; q < 150; q++) {
    motePos[q * 3]     = -6 + Math.random() * 6;
    motePos[q * 3 + 1] = 0.8 + Math.random() * 4.5;
    motePos[q * 3 + 2] = -4 + Math.random() * 8;
  }
  motesGeo.setAttribute("position", new THREE.BufferAttribute(motePos, 3));
  var motes = new THREE.Points(motesGeo, new THREE.PointsMaterial({
    color: "#FFF1CC", size: 0.04, transparent: true, opacity: 0.6, depthWrite: false
  }));
  scene.add(motes);

  /* ---------- Interaction ---------- */
  var raycaster = new THREE.Raycaster();
  var pointer = new THREE.Vector2();
  var hovered = null;
  var goal = null;
  var downAt = null;

  function setPointer(e) {
    var r = renderer.domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    pointer.y = -((e.clientY - r.top) / r.height) * 2 + 1;
  }
  function pickAt() {
    raycaster.setFromCamera(pointer, camera);
    var hits = raycaster.intersectObjects(pickable, false);
    return hits.length ? hits[0].object : null;
  }
  function itemById(id) {
    for (var i = 0; i < ITEMS.length; i++) if (ITEMS[i].id === id) return ITEMS[i];
    return null;
  }
  function setHover(mesh) {
    if (hovered === mesh) return;
    if (hovered && hovered.material.emissive) hovered.material.emissive.setHex(0x000000);
    hovered = mesh;
    if (hovered && hovered.material.emissive) {
      hovered.material.emissive.setHex(0x3a2210);
      renderer.domElement.style.cursor = "pointer";
    } else {
      renderer.domElement.style.cursor = "";
    }
  }

  renderer.domElement.addEventListener("pointermove", function (e) {
    setPointer(e);
    setHover(pickAt());
  });
  renderer.domElement.addEventListener("pointerleave", function () { setHover(null); });
  renderer.domElement.addEventListener("pointerdown", function (e) { downAt = { x: e.clientX, y: e.clientY }; });
  renderer.domElement.addEventListener("pointerup", function (e) {
    if (!downAt) return;
    var moved = Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y);
    downAt = null;
    if (moved > 6) return;
    setPointer(e);
    var mesh = pickAt();
    if (mesh && mesh.userData.item) focusItem(mesh.userData.item);
  });

  var captionEl = document.getElementById("caption");
  function applyZone(zone) {
    pickable.forEach(function (m) {
      var it = itemById(m.userData.item);
      var on = !!(zone && it && it.zones && it.zones.indexOf(zone) > -1);
      if (m.material.emissive && m !== hovered) m.material.emissive.setHex(on ? 0x2a1a08 : 0x000000);
    });
  }
  function showCaption(text) {
    captionEl.textContent = text || "";
    captionEl.classList.toggle("show", !!text);
  }

  function flyTo(view) {
    if (reduceMotion) {
      camera.position.fromArray(view.pos);
      controls.target.fromArray(view.tgt);
      return;
    }
    goal = { pos: new THREE.Vector3().fromArray(view.pos), tgt: new THREE.Vector3().fromArray(view.tgt) };
  }
  function focusItem(id) {
    var it = itemById(id);
    if (!it) return;
    if (it.view) flyTo(it.view);
    showInfo(it);
    setPressed(null);
  }
  viewButtons.forEach(function (b) {
    b.addEventListener("click", function () {
      var name = b.dataset.view;
      flyTo(VIEWS[name]);
      setPressed(name);
      hideInfo();
      applyZone(VIEWS[name].zone || null);
      showCaption(VIEWS[name].caption);
    });
  });

  /* ---------- Resize and loop ---------- */
  function resize() {
    var w = stage.clientWidth, h = stage.clientHeight;
    renderer.setSize(w, h, false);
    renderer.domElement.style.width = w + "px";
    renderer.domElement.style.height = h + "px";
    camera.aspect = w / h;
    camera.fov = w / h < 0.8 ? 55 : 42;
    camera.updateProjectionMatrix();
  }
  window.addEventListener("resize", resize);
  resize();

  var clock = new THREE.Clock();
  function animate() {
    var dt = Math.min(clock.getDelta(), 0.05);
    var t = clock.elapsedTime;

    if (goal) {
      camera.position.lerp(goal.pos, 0.07);
      controls.target.lerp(goal.tgt, 0.07);
      if (camera.position.distanceTo(goal.pos) < 0.02 && controls.target.distanceTo(goal.tgt) < 0.02) goal = null;
    }
    controls.update();

    if (!reduceMotion) {
      puffs.forEach(function (p) {
        p.t += dt * 0.35;
        if (p.t > 1) p.t = 0;
        p.m.position.set(p.x + Math.sin(p.t * 6 + p.x) * 0.05, p.base + p.t * 0.9, p.z);
        p.m.material.opacity = 0.35 * (1 - p.t);
        p.m.scale.setScalar(0.7 + p.t * 0.9);
      });
      lamps.forEach(function (l, i) { l.rotation.z = Math.sin(t * 0.8 + i) * 0.015; });
      cups.forEach(function (c, i) { c.rotation.y = Math.sin(t * 0.5 + i) * 0.02; });
      motes.rotation.y = t * 0.02;
    }

    renderer.render(scene, camera);
    animationFrame = requestAnimationFrame(animate);
  }
  let animationFrame = 0;
  let visible = true;
  function syncAnimation() {
    cancelAnimationFrame(animationFrame);
    if (visible && !document.hidden) animate();
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncAnimation();
  }).observe(stage);
  document.addEventListener("visibilitychange", syncAnimation);
  syncAnimation();
}
