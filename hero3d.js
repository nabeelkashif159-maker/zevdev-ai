/* ZEVDEV hero 3D monolith (Three.js r128) */
(function(){
  "use strict";
  var canvas = document.getElementById('hero-canvas');
  if(!canvas || typeof THREE === 'undefined') return;

  var stage = canvas.parentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var scene = new THREE.Scene();
  var camera = new THREE.PerspectiveCamera(38, stage.clientWidth / stage.clientHeight, 0.1, 100);
  camera.position.set(0, 0.15, 6.4);

  var renderer;
  try{
    renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true });
  }catch(err){ return; }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(stage.clientWidth, stage.clientHeight);
  if(THREE.sRGBEncoding) renderer.outputEncoding = THREE.sRGBEncoding;

  /* product-shot lighting rig */
  scene.add(new THREE.AmbientLight(0xffffff, 0.5));
  var key = new THREE.DirectionalLight(0xffffff, 1.15);
  key.position.set(4, 5, 6);
  scene.add(key);
  var fill = new THREE.DirectionalLight(0xffffff, 0.35);
  fill.position.set(-5, -1.5, 3);
  scene.add(fill);
  var rim = new THREE.PointLight(0xffffff, 1.0, 22);
  rim.position.set(-3.4, 3.2, -4);
  scene.add(rim);
  var rim2 = new THREE.PointLight(0xffffff, 0.5, 22);
  rim2.position.set(3.5, -2, -3);
  scene.add(rim2);

  /* Z monolith, same silhouette as the wordmark, extruded */
  var pts = [
    [-1,-1],[1,-1],[1,-0.5],[-0.214,0.5],
    [1,0.5],[1,1],[-1,1],[-1,0.5],
    [0.214,-0.5],[-1,-0.5]
  ];
  var shape = new THREE.Shape();
  pts.forEach(function(p, i){ i === 0 ? shape.moveTo(p[0], p[1]) : shape.lineTo(p[0], p[1]); });
  shape.closePath();

  var geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.55,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.045,
    bevelSegments: 5,
    curveSegments: 1
  });
  geo.center();

  var mat = new THREE.MeshPhysicalMaterial({
    color: 0x0d0d0f,
    metalness: 0.86,
    roughness: 0.26,
    clearcoat: 0.55,
    clearcoatRoughness: 0.22,
    reflectivity: 0.5
  });

  var mesh = new THREE.Mesh(geo, mat);
  var baseRotX = -0.32, baseRotY = 0.5;
  mesh.rotation.x = baseRotX;
  mesh.rotation.y = baseRotY;
  scene.add(mesh);

  function scaleForWidth(w){
    if(w < 640) return 0.85;
    if(w < 1080) return 1.05;
    return 1.25;
  }
  mesh.scale.setScalar(scaleForWidth(stage.clientWidth));

  /* thin outline twin, slightly larger, for a faceted "glass edge" read */
  var edgeGeo = new THREE.EdgesGeometry(geo, 30);
  var edgeMat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.16 });
  var edges = new THREE.LineSegments(edgeGeo, edgeMat);
  mesh.add(edges);

  function resize(){
    var w = stage.clientWidth, h = stage.clientHeight;
    if(!w || !h) return;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    mesh.scale.setScalar(scaleForWidth(w));
  }
  window.addEventListener('resize', resize);

  var mx = 0, my = 0;
  window.addEventListener('mousemove', function(e){
    mx = (e.clientX / window.innerWidth) - 0.5;
    my = (e.clientY / window.innerHeight) - 0.5;
  });

  var scrollFactor = 0;
  window.addEventListener('scroll', function(){
    scrollFactor = Math.min(window.scrollY / (window.innerHeight * 0.9), 1);
  }, { passive: true });

  var clock = new THREE.Clock();

  function render(){
    var t = clock.getElapsedTime();
    mesh.rotation.y = baseRotY + t * 0.16 + mx * 0.5;
    mesh.rotation.x = baseRotX + my * 0.22;
    mesh.rotation.z = scrollFactor * 0.14;
    mesh.position.y = 0.3 - scrollFactor * 0.7;
    mesh.position.z = -scrollFactor * 0.6;
    renderer.render(scene, camera);
    if(!reduceMotion) requestAnimationFrame(render);
  }

  resize();
  render();
  if(reduceMotion){
    /* keep a static, correctly-sized frame in sync with layout without animating */
    window.addEventListener('resize', function(){ resize(); renderer.render(scene, camera); });
  }
})();
