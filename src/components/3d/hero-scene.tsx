"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type { ZenithMotion, ZenithTheme } from "@/components/providers/zenith-provider";

const THEME_PALETTES: Record<
  ZenithTheme,
  {
    bg: number;
    fog: number;
    horizon: number;
    accent: number;
    rim: number;
    star: number;
  }
> = {
  ivory: {
    bg: 0xf5f1e9,
    fog: 0xf5f1e9,
    horizon: 0x1b365d,
    accent: 0x8c6218,
    rim: 0x8da4c0,
    star: 0x4a4845,
  },
  slate: {
    bg: 0xe4edf7,
    fog: 0xe4edf7,
    horizon: 0x102033,
    accent: 0x1b4d89,
    rim: 0x6f9fd4,
    star: 0x355880,
  },
  midnight: {
    bg: 0x0a0f1c,
    fog: 0x0a0f1c,
    horizon: 0x131b2e,
    accent: 0xe5c158,
    rim: 0x5c84bf,
    star: 0xf8f7f4,
  },
  emerald: {
    bg: 0x071310,
    fog: 0x071310,
    horizon: 0x102922,
    accent: 0xd4ad63,
    rim: 0x4b947f,
    star: 0xd0e6dd,
  },
  volt: {
    bg: 0x0b0c10,
    fog: 0x0b0c10,
    horizon: 0x181b26,
    accent: 0xf5c418,
    rim: 0xff90e8,
    star: 0xf8f7f4,
  },
  embers: {
    bg: 0x121110,
    fog: 0x121110,
    horizon: 0x1f1815,
    accent: 0xc5794b,
    rim: 0x5d3827,
    star: 0xede3da,
  },
};

const _dummy = new THREE.Object3D();

export default function HeroScene({
  theme,
  motion,
}: {
  theme: ZenithTheme;
  motion: ZenithMotion;
}) {
  const mountRef = useRef<HTMLDivElement>(null);
  const themeRef = useRef<ZenithTheme>(theme);
  const motionRef = useRef<ZenithMotion>(motion);

  const sceneRefs = useRef<{
    scene: THREE.Scene;
    horizonMat: THREE.MeshStandardMaterial;
    accentMat: THREE.MeshStandardMaterial;
    starMat: THREE.MeshBasicMaterial;
    rimLight: THREE.DirectionalLight;
    requestRender: () => void;
    ensureLoop: () => void;
  } | null>(null);

  useEffect(() => {
    themeRef.current = theme;
    const refs = sceneRefs.current;
    if (!refs) return;
    const p = THEME_PALETTES[theme];
    refs.scene.background = new THREE.Color(p.bg);
    refs.scene.fog = new THREE.FogExp2(p.fog, 0.042);
    refs.horizonMat.color.setHex(p.horizon);
    refs.accentMat.color.setHex(p.accent);
    refs.starMat.color.setHex(p.star);
    refs.rimLight.color.setHex(p.rim);
    refs.requestRender();
  }, [theme]);

  useEffect(() => {
    motionRef.current = motion;
    if (motion === "reduced") {
      sceneRefs.current?.requestRender();
    } else {
      sceneRefs.current?.ensureLoop();
    }
  }, [motion]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement("canvas");
        const gl = probe.getContext("webgl2");
        if (!gl) return true;
        const ext = gl.getExtension("WEBGL_debug_renderer_info");
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension("WEBGL_lose_context")?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: "high-performance",
      });
    } catch {
      return;
    }

    const palette = THEME_PALETTES[themeRef.current];
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    renderer.shadowMap.enabled = false;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setSize(width, height);
    renderer.domElement.style.display = "block";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(palette.bg);
    scene.fog = new THREE.FogExp2(palette.fog, 0.042);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 0.65, 8.2);
    camera.lookAt(0, -0.1, 0);

    const hemiLight = new THREE.HemisphereLight(0xd8e8f8, 0x3a4b5c, 1.1);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffe6ba, 2.2);
    keyLight.position.set(4.5, 4.2, 5.0);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(palette.rim, 1.25);
    rimLight.position.set(-5.0, 2.0, -3.5);
    scene.add(rimLight);

    // Composite 7-part Celestial Astrolabe & Planetary Horizon
    const astrolabeGroup = new THREE.Group();
    const isMobile = width < 768;
    astrolabeGroup.position.set(isMobile ? 1.15 : 2.35, isMobile ? -0.45 : 0.15, isMobile ? -2.2 : -1.2);
    astrolabeGroup.scale.setScalar(isMobile ? 0.64 : 1);
    scene.add(astrolabeGroup);

    const accentMat = new THREE.MeshStandardMaterial({
      color: palette.accent,
      metalness: 0.85,
      roughness: 0.22,
    });
    const slateMat = new THREE.MeshStandardMaterial({
      color: 0x344b5d,
      metalness: 0.45,
      roughness: 0.48,
    });
    const horizonMat = new THREE.MeshStandardMaterial({
      color: palette.horizon,
      metalness: 0.15,
      roughness: 0.85,
    });

    // 1. Outer meridian ring
    const outerRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.55, 0.032, 16, 64),
      accentMat
    );
    outerRing.rotation.x = Math.PI * 0.18;
    astrolabeGroup.add(outerRing);

    // 2. Ecliptic gimbal ring
    const midRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.22, 0.025, 16, 56),
      slateMat
    );
    midRing.rotation.set(Math.PI * 0.35, Math.PI * 0.22, 0);
    astrolabeGroup.add(midRing);

    // 3. Inner azimuth ring
    const innerRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.88, 0.02, 16, 48),
      accentMat
    );
    innerRing.rotation.set(-Math.PI * 0.24, Math.PI * 0.4, 0);
    astrolabeGroup.add(innerRing);

    // 4. Summit prism core (faceted octahedron)
    const corePrism = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.36, 0),
      accentMat
    );
    astrolabeGroup.add(corePrism);

    // 5. Equatorial axis bar
    const axisBar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.014, 0.014, 3.3, 12),
      slateMat
    );
    axisBar.rotation.z = Math.PI * 0.12;
    astrolabeGroup.add(axisBar);

    // 6. Horizon planetary arc beneath (kept lower so hero copy remains legible)
    const horizonSphere = new THREE.Mesh(
      new THREE.SphereGeometry(10.5, 48, 32),
      horizonMat
    );
    horizonSphere.position.set(0.35, -11.95, -1.8);
    scene.add(horizonSphere);

    // 7. Instanced subtle starfield
    const starCount = 140;
    const starGeo = new THREE.OctahedronGeometry(0.03, 0);
    const starMat = new THREE.MeshBasicMaterial({
      color: palette.star,
      transparent: true,
      opacity: 0.45,
    });
    const starField = new THREE.InstancedMesh(starGeo, starMat, starCount);
    for (let i = 0; i < starCount; i++) {
      const theta = ((i * 137.5) % 360) * (Math.PI / 180);
      const radius = 5.5 + (i % 7) * 1.1;
      const y = ((i % 15) - 5) * 0.55;
      _dummy.position.set(
        Math.cos(theta) * radius,
        y,
        -4 - (i % 6) * 1.8
      );
      const scale = 0.6 + (i % 4) * 0.28;
      _dummy.scale.setScalar(scale);
      _dummy.updateMatrix();
      starField.setMatrixAt(i, _dummy.matrix);
    }
    starField.instanceMatrix.needsUpdate = true;
    starField.computeBoundingSphere();
    scene.add(starField);

    let disposed = false;
    let frameId = 0;
    let pointerX = 0;
    let pointerY = 0;
    const startTime = performance.now();

    const onPointerMove = (e: PointerEvent) => {
      pointerX = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 0.35;
      pointerY = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 0.22;
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function drawFrame(elapsedSec: number) {
      const speed = motionRef.current === "subtle" ? 0.35 : 1;
      if (motionRef.current !== "reduced") {
        outerRing.rotation.y = elapsedSec * 0.14 * speed;
        midRing.rotation.z = elapsedSec * 0.21 * speed;
        innerRing.rotation.x = elapsedSec * 0.26 * speed;
        corePrism.rotation.y = -elapsedSec * 0.32 * speed;
        corePrism.position.y = Math.sin(elapsedSec * 0.9 * speed) * 0.08;
        starField.rotation.y = elapsedSec * 0.015 * speed;
      }
      camera.position.x = THREE.MathUtils.lerp(camera.position.x, pointerX, 0.04);
      camera.position.y = THREE.MathUtils.lerp(
        camera.position.y,
        0.65 - pointerY,
        0.04
      );
      camera.lookAt(0, -0.1, 0);
      renderer.render(scene, camera);
    }

    let renderBusy = false;
    let renderDirty = false;
    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        drawFrame((performance.now() - startTime) / 1000);
        const done = () => {
          renderBusy = false;
          if (renderDirty) requestRender();
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    }

    let loopRunning = false;
    function tick() {
      if (disposed) return;
      if (motionRef.current === "reduced") {
        loopRunning = false;
        drawFrame((performance.now() - startTime) / 1000);
        return;
      }
      loopRunning = true;
      drawFrame((performance.now() - startTime) / 1000);
      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    function ensureLoop() {
      if (disposed || loopRunning || motionRef.current === "reduced") return;
      loopRunning = true;
      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    sceneRefs.current = {
      scene,
      horizonMat,
      accentMat,
      starMat,
      rimLight,
      requestRender,
      ensureLoop,
    };

    const onResize = () => {
      if (disposed || !container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      const mobile = w < 768;
      astrolabeGroup.position.set(mobile ? 1.15 : 2.35, mobile ? -0.45 : 0.15, mobile ? -2.2 : -1.2);
      astrolabeGroup.scale.setScalar(mobile ? 0.64 : 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    window.addEventListener("resize", onResize);

    if (motionRef.current === "reduced") {
      requestRender();
    } else if (isSoftwareGl) {
      // Draw initial crisp frame immediately, then pace gently on software WebGL
      drawFrame(0);
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      sceneRefs.current = null;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("resize", onResize);
      outerRing.geometry.dispose();
      midRing.geometry.dispose();
      innerRing.geometry.dispose();
      corePrism.geometry.dispose();
      axisBar.geometry.dispose();
      horizonSphere.geometry.dispose();
      starGeo.dispose();
      accentMat.dispose();
      slateMat.dispose();
      horizonMat.dispose();
      starMat.dispose();
      envTexture.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      data-testid="hero-3d-canvas"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
}
