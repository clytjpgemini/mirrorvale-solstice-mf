// Three.js r170 renderer, PCFSoftShadowMap sun shadows, sky dome, lighting presets,
// calibrated ACESFilmic exposure (zero blown-out highlights), and vista camera controller.

import * as THREE from '../vendor/three.module.min.js';
import { createSkyMaterial } from './shaders.js';

export function createRenderer(canvas) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: true,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.96;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0xcfe0ec, 0.00145);

  const camera = new THREE.PerspectiveCamera(52, window.innerWidth / window.innerHeight, 0.4, 1400);

  // Atmospheric Rayleigh/Mie sky dome.
  const skyMat = createSkyMaterial();
  const skyMesh = new THREE.Mesh(new THREE.SphereGeometry(780, 32, 20), skyMat);
  scene.add(skyMesh);

  // Directional Sun Light with tight high-res PCFSoftShadowMap frustum over central valley.
  const sunLight = new THREE.DirectionalLight(0xffe4b8, 2.35);
  sunLight.position.set(-140, 110, 145);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(1024, 1024);
  sunLight.shadow.camera.near = 60;
  sunLight.shadow.camera.far = 360;
  sunLight.shadow.camera.left = -125;
  sunLight.shadow.camera.right = 125;
  sunLight.shadow.camera.top = 120;
  sunLight.shadow.camera.bottom = -120;
  sunLight.shadow.bias = -0.0008;
  sunLight.shadow.normalBias = 0.22;
  scene.add(sunLight);

  const hemiLight = new THREE.HemisphereLight(0x99caf5, 0x866848, 1.0);
  scene.add(hemiLight);

  // Subtle cool-sky rim light so shadowed masonry & canyon faces retain crisp depth.
  const rimLight = new THREE.DirectionalLight(0x7aa6d8, 0.42);
  rimLight.position.set(120, 60, -140);
  scene.add(rimLight);

  let fixedMode = false;
  let camYaw = 2.6;
  let camPitch = 0.24;
  let camDist = 14.5;

  function applyPreset(preset, sunsetAmt = 0) {
    const dir = new THREE.Vector3(...preset.sunDir).normalize();
    sunLight.position.copy(dir).multiplyScalar(220);
    sunLight.color.setHex(preset.sunColor);
    sunLight.intensity = preset.sunIntensity;
    hemiLight.color.setHex(preset.hemiSky);
    hemiLight.groundColor.setHex(preset.hemiGround);
    hemiLight.intensity = preset.hemiIntensity;
    scene.fog.color.setHex(preset.fogColor);
    scene.fog.density = preset.fogDensity;
    renderer.toneMappingExposure = preset.exposure;
    skyMat.uniforms.uSunDir.value.copy(dir);
    skyMat.uniforms.uTopColor.value.setRGB(...preset.skyTop);
    skyMat.uniforms.uHorizonColor.value.setRGB(...preset.skyHorizon);
    skyMat.uniforms.uGlowColor.value.setRGB(...preset.skyGlow);
    skyMat.uniforms.uSunsetAmt.value = sunsetAmt;
  }

  function setFixedCamera(pos, target, fov = 52) {
    fixedMode = true;
    camera.fov = fov;
    camera.updateProjectionMatrix();
    camera.position.set(pos[0], pos[1], pos[2]);
    camera.lookAt(target[0], target[1], target[2]);
    camYaw = Math.atan2(pos[0] - target[0], pos[2] - target[2]);
  }

  function updateFollowCamera(targetPos, yawBias, isRover, spyglass, dt) {
    if (fixedMode) return;
    const targetFov = spyglass ? 22 : isRover ? 56 : 52;
    camera.fov += (targetFov - camera.fov) * Math.min(1, dt * 8);
    camera.updateProjectionMatrix();

    const dist = spyglass ? 2.2 : isRover ? Math.max(9.5, camDist * 0.95) : camDist;
    const heightOffset = spyglass ? 2.2 : isRover ? 4.2 : 3.2;
    const cx = targetPos.x + Math.sin(camYaw) * Math.cos(camPitch) * dist;
    const cy = targetPos.y + heightOffset + Math.sin(camPitch) * dist * 0.65;
    const cz = targetPos.z + Math.cos(camYaw) * Math.cos(camPitch) * dist;

    camera.position.lerp(new THREE.Vector3(cx, Math.max(targetPos.y + 1.8, cy), cz), Math.min(1, dt * 10));
    const lookX = targetPos.x - Math.sin(camYaw) * (spyglass ? 38 : 6);
    const lookZ = targetPos.z - Math.cos(camYaw) * (spyglass ? 38 : 6);
    camera.lookAt(lookX, targetPos.y + (spyglass ? 2.2 : 2.1), lookZ);
    skyMesh.position.copy(camera.position);
  }

  function onResize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / Math.max(1, h);
    camera.updateProjectionMatrix();
  }
  window.addEventListener('resize', onResize);

  return {
    renderer,
    scene,
    camera,
    sunLight,
    skyMat,
    applyPreset,
    setFixedCamera,
    releaseFixedCamera() { fixedMode = false; },
    orbit(dx, dy) {
      fixedMode = false;
      camYaw -= dx * 0.0052;
      camPitch = Math.max(-0.08, Math.min(1.05, camPitch + dy * 0.0042));
    },
    zoom(delta) {
      fixedMode = false;
      camDist = Math.max(6.5, Math.min(34, camDist + delta * 0.015));
    },
    getYaw: () => camYaw,
    setYaw: (y) => { camYaw = y; },
    updateFollowCamera,
    render(time) {
      skyMat.uniforms.uTime.value = time;
      skyMesh.position.copy(camera.position);
      renderer.render(scene, camera);
    },
  };
}
