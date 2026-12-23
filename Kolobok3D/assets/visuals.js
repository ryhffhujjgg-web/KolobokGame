/* Kolobok visual upgrade: procedural materials and richer scenery.
   Kept separate from gameplay so movement, combat, health and scoring stay untouched. */
(function () {
  'use strict';

  if (!window.THREE || typeof scene === 'undefined' || typeof renderer === 'undefined') return;

  const T = window.THREE;
  const rand = (a, b) => a + Math.random() * (b - a);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // Atmospheric palette and softer, warmer lighting inspired by the 3D demo.
  scene.background = new T.Color(0xa9c8d8);
  scene.fog = new T.Fog(0xa9c8d8, 58, 178);
  sun.color.setHex(0xffe7c2);
  sun.intensity = 1.65;
  sun.position.set(-42, 68, 34);
  ambient.color.setHex(0x64758b);
  ambient.intensity = 0.72;
  hemi.color.setHex(0xa8d8f0);
  hemi.groundColor.setHex(0x405b35);
  hemi.intensity = 0.58;
  if (sun.shadow) {
    sun.shadow.bias = -0.00015;
    sun.shadow.normalBias = 0.025;
  }
  if ('toneMapping' in renderer && T.ACESFilmicToneMapping !== undefined) {
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
  }

  // Procedural shader variation similar to the demo's terrain, bark and foliage materials.
  function addSurfaceNoise(material, kind, amount) {
    if (!material || !material.onBeforeCompile) return;
    const strength = Number(amount) || 0.12;
    material.onBeforeCompile = function (shader) {
      shader.vertexShader = shader.vertexShader.replace(
        '#include <common>',
        '#include <common>\nvarying vec3 vKolobokWorldPosition;'
      );
      shader.vertexShader = shader.vertexShader.replace(
        '#include <worldpos_vertex>',
        '#include <worldpos_vertex>\nvKolobokWorldPosition = worldPosition.xyz;'
      );
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <common>',
        '#include <common>\nvarying vec3 vKolobokWorldPosition;\nfloat kolobokNoise(vec3 p){return 0.5+0.25*sin(dot(p,vec3(1.71,2.13,1.37)))+0.25*sin(dot(p*1.73+vec3(2.1,0.7,3.4),vec3(2.31,1.17,2.73)));}'
      );
      let effect = '';
      if (kind === 'terrain') {
        effect = 'float kBroad=kolobokNoise(vKolobokWorldPosition*0.22); float kFine=kolobokNoise(vKolobokWorldPosition*2.7); float kFleck=step(0.84,kolobokNoise(vKolobokWorldPosition*7.0)); diffuseColor.rgb *= 0.82 + kBroad*' + (strength * 0.9).toFixed(3) + ' + kFine*0.08; diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(0.72,0.88,0.58),kFleck*0.18);';
      } else if (kind === 'foliage') {
        effect = 'float kLeaf=kolobokNoise(vKolobokWorldPosition*3.2); float kSpeck=step(0.76,kolobokNoise(vKolobokWorldPosition*9.0)); diffuseColor.rgb *= 0.76 + kLeaf*' + (strength * 1.7).toFixed(3) + '; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(0.82,0.88,0.43),kSpeck*0.13);';
      } else if (kind === 'bark') {
        effect = 'float kGrain=kolobokNoise(vec3(vKolobokWorldPosition.x*3.8,vKolobokWorldPosition.y*10.0,vKolobokWorldPosition.z*3.8)); diffuseColor.rgb *= 0.78 + kGrain*' + (strength * 1.6).toFixed(3) + ';';
      } else if (kind === 'rock') {
        effect = 'float kStone=kolobokNoise(vKolobokWorldPosition*4.5); float kCrack=pow(1.0-abs(sin(vKolobokWorldPosition.x*5.4+vKolobokWorldPosition.z*4.7+kStone)),12.0); diffuseColor.rgb *= 0.72 + kStone*0.38; diffuseColor.rgb *= 1.0-kCrack*0.16;';
      } else if (kind === 'crust') {
        effect = 'float kCrust=kolobokNoise(vKolobokWorldPosition*8.0); diffuseColor.rgb *= 0.91+kCrust*' + (strength * 0.8).toFixed(3) + ';';
      }
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <color_fragment>',
        '#include <color_fragment>\n' + effect
      );
    };
    material.customProgramCacheKey = function () { return 'kolobok_' + kind + '_visual_v1'; };
    material.needsUpdate = true;
  }

  ground.material.color.setHex(0x91a94f);
  ground.material.roughness = 1;
  addSurfaceNoise(ground.material, 'terrain', 0.22);
  addSurfaceNoise(kolobok.material, 'crust', 0.18);

  const treeGroups = [];
  const rockMeshes = [];
  scene.traverse(function (object) {
    if (object.isGroup && object.children.length >= 2 &&
        object.children[0].isMesh && object.children[1].isMesh) {
      const first = object.children[0];
      const second = object.children[1];
      if (first.geometry && first.geometry.type === 'CylinderGeometry' &&
          second.geometry && second.geometry.type === 'SphereGeometry') {
        treeGroups.push(object);
        first.material.color.setHex(0x68401f);
        addSurfaceNoise(first.material, 'bark', 0.16);
        second.material.color.setHex(0x3f8b36);
        addSurfaceNoise(second.material, 'foliage', 0.22);
      }
    }
    if (object.isMesh && object.geometry && object.geometry.type === 'DodecahedronGeometry') {
      object.material.color.setHex(0x777e78);
      addSurfaceNoise(object.material, 'rock', 0.2);
      rockMeshes.push(object);
    }
  });

  // One instanced foliage batch adds layered crowns without hundreds of draw calls.
  if (T.InstancedMesh && treeGroups.length) {
    const leafGeometry = new T.IcosahedronGeometry(0.92, 1);
    const leafMaterial = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.88 });
    addSurfaceNoise(leafMaterial, 'foliage', 0.2);
    const leavesPerTree = 3;
    const foliage = new T.InstancedMesh(leafGeometry, leafMaterial, treeGroups.length * leavesPerTree);
    const dummy = new T.Object3D();
    const leafColor = new T.Color();
    let index = 0;
    treeGroups.forEach(function (tree) {
      const crown = tree.children[1];
      const scale = crown.geometry && crown.geometry.parameters
        ? (crown.geometry.parameters.radius || 1.5) / 1.5 : 1;
      const spots = [
        [-0.62, 3.72, 0.05, 0.88],
        [0.58, 3.82, 0.08, 0.92],
        [0.02, 4.42, -0.38, 0.82]
      ];
      spots.forEach(function (p) {
        dummy.position.set(
          tree.position.x + p[0] * scale,
          tree.position.y + p[1] * scale,
          tree.position.z + p[2] * scale
        );
        dummy.scale.setScalar(scale * p[3]);
        dummy.rotation.set(rand(-0.15, 0.15), rand(0, Math.PI * 2), rand(-0.12, 0.12));
        dummy.updateMatrix();
        foliage.setMatrixAt(index, dummy.matrix);
        leafColor.setHSL(rand(0.27, 0.34), rand(0.42, 0.62), rand(0.25, 0.36));
        if (foliage.setColorAt) foliage.setColorAt(index, leafColor);
        index++;
      });
    });
    foliage.instanceMatrix.needsUpdate = true;
    if (foliage.instanceColor) foliage.instanceColor.needsUpdate = true;
    foliage.castShadow = true;
    foliage.receiveShadow = true;
    scene.add(foliage);
  }

  // A low-cost distant mountain ring gives the world a stronger horizon silhouette.
  const mountainMaterial = new T.MeshStandardMaterial({ color: 0x607d68, roughness: 1, flatShading: true });
  for (let i = 0; i < 10; i++) {
    const angle = i / 10 * Math.PI * 2;
    const radius = rand(83, 98);
    const height = rand(17, 29);
    const mountain = new T.Mesh(new T.ConeGeometry(rand(11, 18), height, 7, 2), mountainMaterial);
    mountain.position.set(Math.cos(angle) * radius, terrainHeight(Math.cos(angle) * radius, Math.sin(angle) * radius) + height * 0.42, Math.sin(angle) * radius);
    mountain.rotation.y = rand(0, Math.PI);
    mountain.castShadow = true;
    mountain.receiveShadow = true;
    scene.add(mountain);
  }

  // Small grass and flower batches enrich the ground while keeping draw calls bounded.
  if (T.InstancedMesh) {
    const bladeCount = 360;
    const bladeGeometry = new T.ConeGeometry(0.055, 0.48, 4, 1);
    const bladeMaterial = new T.MeshStandardMaterial({ color: 0x638d3e, roughness: 1, flatShading: true });
    const blades = new T.InstancedMesh(bladeGeometry, bladeMaterial, bladeCount);
    const flowerGeometry = new T.SphereGeometry(0.085, 7, 6);
    const flowerMaterial = new T.MeshStandardMaterial({ color: 0xf2d88a, roughness: 0.8 });
    const flowers = new T.InstancedMesh(flowerGeometry, flowerMaterial, 115);
    const dummy = new T.Object3D();
    const c = new T.Color();
    for (let i = 0; i < bladeCount; i++) {
      let x = rand(-86, 86), z = rand(-86, 86);
      if (Math.abs(x) < 9 && Math.abs(z) < 9) x += 13;
      const h = terrainHeight(x, z);
      dummy.position.set(x, h + 0.22, z);
      dummy.rotation.set(rand(-0.08, 0.08), rand(0, Math.PI * 2), rand(-0.18, 0.18));
      dummy.scale.set(rand(0.75, 1.3), rand(0.75, 1.5), rand(0.75, 1.3));
      dummy.updateMatrix();
      blades.setMatrixAt(i, dummy.matrix);
      c.setHSL(rand(0.22, 0.34), rand(0.35, 0.62), rand(0.25, 0.4));
      if (blades.setColorAt) blades.setColorAt(i, c);
    }
    for (let i = 0; i < 115; i++) {
      let x = rand(-82, 82), z = rand(-82, 82);
      if (Math.abs(x) < 12 && Math.abs(z) < 12) x += 16;
      const h = terrainHeight(x, z);
      dummy.position.set(x, h + 0.42, z);
      dummy.rotation.set(0, rand(0, Math.PI * 2), 0);
      dummy.scale.setScalar(rand(0.7, 1.2));
      dummy.updateMatrix();
      flowers.setMatrixAt(i, dummy.matrix);
      c.setHSL(rand(0.04, 0.16), rand(0.55, 0.8), rand(0.55, 0.75));
      if (flowers.setColorAt) flowers.setColorAt(i, c);
    }
    blades.instanceMatrix.needsUpdate = true;
    flowers.instanceMatrix.needsUpdate = true;
    if (blades.instanceColor) blades.instanceColor.needsUpdate = true;
    if (flowers.instanceColor) flowers.instanceColor.needsUpdate = true;
    blades.castShadow = false;
    flowers.castShadow = false;
    scene.add(blades, flowers);
  }

  // Soft cloud clusters drift above the forest, echoing the demo sky.
  const cloudMaterial = new T.MeshStandardMaterial({ color: 0xf2f5ee, roughness: 1, transparent: true, opacity: 0.86 });
  const clouds = [];
  for (let i = 0; i < 9; i++) {
    const cloud = new T.Group();
    const count = 3 + (i % 3);
    for (let j = 0; j < count; j++) {
      const puff = new T.Mesh(new T.SphereGeometry(rand(2.8, 4.8), 10, 8), cloudMaterial);
      puff.position.set((j - (count - 1) / 2) * 3.5, rand(-0.7, 0.8), rand(-1.1, 1.1));
      puff.scale.y = 0.48;
      cloud.add(puff);
    }
    cloud.position.set(rand(-92, 92), rand(24, 37), rand(-92, 92));
    cloud.userData.speed = rand(0.35, 0.85);
    clouds.push(cloud);
    scene.add(cloud);
  }

  // Water receives a richer color and subtle concentric surface ripples.
  water.material.color.setHex(0x258fc5);
  water.material.opacity = 0.62;
  water.material.roughness = 0.18;
  const ripples = [];
  const rippleMaterial = new T.MeshBasicMaterial({ color: 0xb9e8ef, transparent: true, opacity: 0.28, side: T.DoubleSide });
  for (let i = 0; i < 7; i++) {
    const ring = new T.Mesh(new T.TorusGeometry(rand(1.1, 3.2), 0.035, 5, 40), rippleMaterial.clone());
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(50 + rand(-30, 30), 0.34 + i * 0.002, -40 + rand(-30, 30));
    ring.userData.phase = rand(0, Math.PI * 2);
    ripples.push(ring);
    scene.add(ring);
  }

  // Add small facial details to existing actors without changing their hitboxes or AI.
  const cheekMaterial = new T.MeshStandardMaterial({ color: 0xe88b52, roughness: 0.7 });
  const cheekGeometry = new T.SphereGeometry(0.13, 10, 8);
  const leftCheek = new T.Mesh(cheekGeometry, cheekMaterial);
  const rightCheek = new T.Mesh(cheekGeometry, cheekMaterial);
  leftCheek.position.set(-0.62, -0.12, 0.98);
  rightCheek.position.set(0.62, -0.12, 0.98);
  kolobok.add(leftCheek, rightCheek);

  const enemyEyeGeometry = new T.SphereGeometry(0.105, 8, 8);
  const enemyEyeMaterial = new T.MeshStandardMaterial({ color: 0xffd9a8, roughness: 0.4 });
  enemies.forEach(function (enemy) {
    const eyeL = new T.Mesh(enemyEyeGeometry, enemyEyeMaterial);
    const eyeR = new T.Mesh(enemyEyeGeometry, enemyEyeMaterial);
    eyeL.position.set(-0.24, 0.18, 0.66);
    eyeR.position.set(0.24, 0.18, 0.66);
    enemy.add(eyeL, eyeR);
  });

  // Wind and cloud motion are visual-only and run independently of gameplay state.
  const animatedCrowns = treeGroups.map(function (tree, i) {
    return { mesh: tree.children[1], phase: i * 0.37, baseX: tree.children[1].rotation.x, baseZ: tree.children[1].rotation.z };
  });
  const start = (window.performance && performance.now) ? performance.now() : Date.now();
  function animateVisuals(now) {
    const t = ((now || Date.now()) - start) * 0.001;
    animatedCrowns.forEach(function (item) {
      item.mesh.rotation.x = item.baseX + Math.sin(t * 0.72 + item.phase) * 0.018;
      item.mesh.rotation.z = item.baseZ + Math.cos(t * 0.58 + item.phase) * 0.014;
    });
    clouds.forEach(function (cloud) {
      cloud.position.x += cloud.userData.speed * 0.006;
      if (cloud.position.x > 112) cloud.position.x = -112;
    });
    ripples.forEach(function (ring) {
      const pulse = (t * 0.22 + ring.userData.phase) % 1;
      ring.scale.setScalar(0.55 + pulse * 1.25);
      ring.material.opacity = 0.22 * (1 - pulse);
    });
    requestAnimationFrame(animateVisuals);
  }
  requestAnimationFrame(animateVisuals);

  window.KolobokVisualUpgrade = {
    ready: true,
    treeCount: treeGroups.length,
    rockCount: rockMeshes.length,
    cloudCount: clouds.length
  };
})();