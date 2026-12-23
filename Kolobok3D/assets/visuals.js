/* Demo-inspired visual layer. Gameplay code remains in index.html. */
(function () {
  'use strict';
  if (!window.THREE || typeof scene === 'undefined' || typeof renderer === 'undefined') return;
  const T = window.THREE;
  const rand = (a,b) => a + Math.random() * (b-a);

  scene.background = new T.Color(0xa9c8d8);
  scene.fog = new T.Fog(0xa9c8d8, 58, 178);
  sun.color.setHex(0xffe7c2);
  sun.intensity = 1.65;
  sun.position.set(-42,68,34);
  ambient.color.setHex(0x64758b);
  ambient.intensity = 0.72;
  hemi.color.setHex(0xa8d8f0);
  hemi.groundColor.setHex(0x405b35);
  hemi.intensity = 0.58;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  if (T.ACESFilmicToneMapping !== undefined) {
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
  }
  ground.material.color.setHex(0x91a94f);
  ground.material.roughness = 1;
  water.material.color.setHex(0x258fc5);
  water.material.opacity = 0.62;
  water.material.roughness = 0.18;

  const trees = [];
  scene.traverse(function (o) {
    if (o.isGroup && o.children.length >= 2 &&
        o.children[0].isMesh && o.children[1].isMesh &&
        o.children[0].geometry.type === 'CylinderGeometry' &&
        o.children[1].geometry.type === 'SphereGeometry') {
      trees.push(o);
      o.children[0].material.color.setHex(0x68401f);
      o.children[0].material.roughness = 0.96;
      o.children[1].material.color.setHex(0x3f8b36);
      o.children[1].material.roughness = 0.9;
    }
    if (o.isMesh && o.geometry && o.geometry.type === 'DodecahedronGeometry') {
      o.material.color.setHex(0x777e78);
      o.material.roughness = 0.98;
    }
  });

  // Layered tree crowns are instanced to keep draw calls low on phones.
  if (T.InstancedMesh && trees.length) {
    const geometry = new T.IcosahedronGeometry(0.92,1);
    const material = new T.MeshStandardMaterial({color:0xffffff,roughness:0.9,flatShading:true});
    const leaves = new T.InstancedMesh(geometry,material,trees.length*3);
    const dummy = new T.Object3D(), color = new T.Color();
    let n = 0;
    trees.forEach(function (tree) {
      const crown = tree.children[1];
      const scale = crown.geometry.parameters.radius / 1.5;
      [[-0.62,3.72,0.05,0.88],[0.58,3.82,0.08,0.92],[0.02,4.42,-0.38,0.82]].forEach(function(p) {
        dummy.position.set(tree.position.x+p[0]*scale,tree.position.y+p[1]*scale,tree.position.z+p[2]*scale);
        dummy.scale.setScalar(scale*p[3]);
        dummy.rotation.set(rand(-0.15,0.15),rand(0,Math.PI*2),rand(-0.12,0.12));
        dummy.updateMatrix();
        leaves.setMatrixAt(n,dummy.matrix);
        color.setHSL(rand(0.27,0.34),rand(0.42,0.62),rand(0.25,0.36));
        leaves.setColorAt(n,color);
        n++;
      });
    });
    leaves.instanceMatrix.needsUpdate = true;
    if (leaves.instanceColor) leaves.instanceColor.needsUpdate = true;
    leaves.castShadow = true;
    leaves.receiveShadow = true;
    scene.add(leaves);
  }

  // Distant hills shape the horizon.
  const hillMaterial = new T.MeshStandardMaterial({color:0x607d68,roughness:1,flatShading:true});
  for (let i=0;i<10;i++) {
    const a=i/10*Math.PI*2, r=rand(84,98), h=rand(17,29);
    const x=Math.cos(a)*r, z=Math.sin(a)*r;
    const hill=new T.Mesh(new T.ConeGeometry(rand(11,18),h,7,2),hillMaterial);
    hill.position.set(x,terrainHeight(x,z)+h*0.42,z);
    hill.rotation.y=rand(0,Math.PI);
    hill.castShadow=true;
    scene.add(hill);
  }

  // Grass and flowers use instancing rather than individual scene objects.
  if (T.InstancedMesh) {
    const bladeCount=360, flowerCount=115, dummy=new T.Object3D(), color=new T.Color();
    const blades=new T.InstancedMesh(new T.ConeGeometry(0.055,0.48,4,1),
      new T.MeshStandardMaterial({color:0xffffff,roughness:1,flatShading:true}),bladeCount);
    const flowers=new T.InstancedMesh(new T.SphereGeometry(0.085,7,6),
      new T.MeshStandardMaterial({color:0xffffff,roughness:0.8}),flowerCount);
    for(let i=0;i<bladeCount;i++){
      let x=rand(-86,86),z=rand(-86,86); if(Math.abs(x)<9&&Math.abs(z)<9)x+=13;
      dummy.position.set(x,terrainHeight(x,z)+0.22,z);
      dummy.rotation.set(rand(-0.08,0.08),rand(0,Math.PI*2),rand(-0.18,0.18));
      dummy.scale.set(rand(0.75,1.3),rand(0.75,1.5),rand(0.75,1.3));
      dummy.updateMatrix(); blades.setMatrixAt(i,dummy.matrix);
      color.setHSL(rand(0.22,0.34),rand(0.35,0.62),rand(0.25,0.4)); blades.setColorAt(i,color);
    }
    for(let i=0;i<flowerCount;i++){
      let x=rand(-82,82),z=rand(-82,82); if(Math.abs(x)<12&&Math.abs(z)<12)x+=16;
      dummy.position.set(x,terrainHeight(x,z)+0.42,z);
      dummy.rotation.set(0,rand(0,Math.PI*2),0); dummy.scale.setScalar(rand(0.7,1.2));
      dummy.updateMatrix(); flowers.setMatrixAt(i,dummy.matrix);
      color.setHSL(rand(0.04,0.16),rand(0.55,0.8),rand(0.55,0.75)); flowers.setColorAt(i,color);
    }
    blades.instanceMatrix.needsUpdate=true; flowers.instanceMatrix.needsUpdate=true;
    if(blades.instanceColor)blades.instanceColor.needsUpdate=true;
    if(flowers.instanceColor)flowers.instanceColor.needsUpdate=true;
    scene.add(blades,flowers);
  }

  // Soft clouds drift slowly over the forest.
  const clouds=[], cloudMat=new T.MeshStandardMaterial({color:0xf2f5ee,roughness:1,transparent:true,opacity:0.86});
  for(let i=0;i<9;i++){
    const cloud=new T.Group(), count=3+i%3;
    for(let j=0;j<count;j++){
      const puff=new T.Mesh(new T.SphereGeometry(rand(2.8,4.8),10,8),cloudMat);
      puff.position.set((j-(count-1)/2)*3.5,rand(-0.7,0.8),rand(-1.1,1.1));
      puff.scale.y=0.48; cloud.add(puff);
    }
    cloud.position.set(rand(-92,92),rand(24,37),rand(-92,92));
    cloud.userData.speed=rand(0.35,0.85); clouds.push(cloud); scene.add(cloud);
  }

  const ripples=[], rippleMat=new T.MeshBasicMaterial({color:0xb9e8ef,transparent:true,opacity:0.25,side:T.DoubleSide});
  for(let i=0;i<7;i++){
    const ring=new T.Mesh(new T.TorusGeometry(rand(1.1,3.2),0.035,5,40),rippleMat.clone());
    ring.rotation.x=-Math.PI/2;
    ring.position.set(50+rand(-30,30),0.34+i*0.002,-40+rand(-30,30));
    ring.userData.phase=rand(0,Math.PI*2); ripples.push(ring); scene.add(ring);
  }

  const cheeks=new T.MeshStandardMaterial({color:0xe88b52,roughness:0.7});
  const cheekGeo=new T.SphereGeometry(0.13,10,8);
  const left=new T.Mesh(cheekGeo,cheeks), right=new T.Mesh(cheekGeo,cheeks);
  left.position.set(-0.62,-0.12,0.98); right.position.set(0.62,-0.12,0.98);
  kolobok.add(left,right);

  const crowns=trees.map((tree,i)=>({mesh:tree.children[1],phase:i*0.37,x:tree.children[1].rotation.x,z:tree.children[1].rotation.z}));
  const start=performance.now();
  function animateVisuals(now){
    const t=(now-start)*0.001;
    crowns.forEach(function(c){
      c.mesh.rotation.x=c.x+Math.sin(t*0.72+c.phase)*0.018;
      c.mesh.rotation.z=c.z+Math.cos(t*0.58+c.phase)*0.014;
    });
    clouds.forEach(function(c){c.position.x+=c.userData.speed*0.006;if(c.position.x>112)c.position.x=-112;});
    ripples.forEach(function(r){
      const p=(t*0.22+r.userData.phase)%1;
      r.scale.setScalar(0.55+p*1.25); r.material.opacity=0.22*(1-p);
    });
    requestAnimationFrame(animateVisuals);
  }
  requestAnimationFrame(animateVisuals);
  window.KolobokVisualUpgrade={ready:true,treeCount:trees.length,cloudCount:clouds.length};
})();