import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { createAstroDevRig } from '../three/astroDevRig';
import { CHAPTERS } from '../data/selgatekChapters';

export interface ScrollMotionState {
  chapterFloat: number; // 0..7 continuous interpolated scroll index
  problemOrder: number; // 0..1 within Chapter 2
  chartProgress: number; // 0..1 within Chapter 5
  isLightTheme: boolean;
  waveTriggerNonce: number;
}

interface AstroDevCanvasProps {
  motionRef: React.MutableRefObject<ScrollMotionState>;
  onCharacterClick: () => void;
}

export default function AstroDevCanvas({
  motionRef,
  onCharacterClick,
}: AstroDevCanvasProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const onClickRef = useRef(onCharacterClick);
  onClickRef.current = onCharacterClick;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    // Detect software WebGL strictly from renderer string for rendering cost only
    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas');
        const gl = probe.getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param) || '');
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return false;
      }
    })();

    const width = window.innerWidth || 1440;
    const height = window.innerHeight || 810;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 40);
    camera.position.set(0, 0.25, 6.2);
    camera.lookAt(0, 0.15, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
    );
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.pointerEvents = 'none';

    container.appendChild(renderer.domElement);

    // Procedural studio environment map (RoomEnvironment) for crisp visor/metal reflections
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmrem.dispose();

    // Balanced 3-point warm/cool studio lighting rig (1 shadow caster)
    const hemi = new THREE.HemisphereLight(0xd9f2ff, 0x0b152a, 1.35);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff6ea, 2.35);
    keyLight.position.set(4.5, 6.2, 5.5);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 20;
      keyLight.shadow.camera.left = -4;
      keyLight.shadow.camera.right = 4;
      keyLight.shadow.camera.top = 4;
      keyLight.shadow.camera.bottom = -4;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x00d2ff, 2.05);
    rimLight.position.set(-4.5, 2.8, -3.5);
    scene.add(rimLight);

    // Subtle rose-magenta side rim so the dark charcoal rabbit ears & cheeks separate crisply
    const roseRim = new THREE.DirectionalLight(0xf472b6, 1.35);
    roseRim.position.set(4.2, 1.8, -2.5);
    scene.add(roseRim);

    // Build Astro-DEV composite procedural rig
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const astro = createAstroDevRig(isSoftwareGl, maxAniso);
    scene.add(astro.root);

    // Pre-allocated raycasting helpers for click-to-interact pulse on Astro-DEV
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const cursor = { x: 0, y: 0, smoothX: 0, smoothY: 0 };

    let lastWaveNonce = motionRef.current.waveTriggerNonce;
    let waveBurst = 0;

    const onPointerMove = (e: PointerEvent) => {
      cursor.x = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      cursor.y = -((e.clientY / Math.max(1, window.innerHeight)) * 2 - 1);
    };

    const onClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('button, a, input, textarea, select, [role="dialog"]')) {
        return;
      }
      ndc.x = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      ndc.y = -((e.clientY / Math.max(1, window.innerHeight)) * 2 - 1);
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObject(astro.bodyGroup, true);
      if (hits.length > 0) {
        waveBurst = 1.0;
        onClickRef.current();
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('click', onClick);

    const onResize = () => {
      const w = window.innerWidth || 1440;
      const h = window.innerHeight || 810;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Animation loop (with software WebGL afterDraw pacing per threejs skill)
    const clock = new THREE.Clock();
    let frameId = 0;
    let timeoutId = 0;
    let disposed = false;

    const _targetPos = new THREE.Vector3();
    let smoothedX = 0;
    let smoothedY = -0.58;
    let smoothedZ = 0.15;
    let smoothedRotY = 0;
    let smoothedScale = 1.08;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        timeoutId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          timeoutId = window.setTimeout(poll, 6);
        } else {
          if (sync) gl.deleteSync(sync);
          timeoutId = window.setTimeout(cb, 80);
        }
      };
      timeoutId = window.setTimeout(poll, 6);
    };

    const tick = () => {
      if (disposed) return;

      const delta = Math.min(0.05, clock.getDelta());
      const elapsed = reducedMotion ? 0 : clock.getElapsedTime();
      const isMobile = window.innerWidth < 768;

      const state = motionRef.current;

      if (state.waveTriggerNonce !== lastWaveNonce) {
        lastWaveNonce = state.waveTriggerNonce;
        waveBurst = 1.0;
      }
      waveBurst = Math.max(0, waveBurst - delta * 0.72);

      // Smoothly interpolate chapter targets based on continuous scroll index
      const f = THREE.MathUtils.clamp(state.chapterFloat, 0, CHAPTERS.length - 1);
      const i0 = Math.floor(f);
      const i1 = Math.min(CHAPTERS.length - 1, i0 + 1);
      const t = f - i0;
      const easeT = t * t * (3 - 2 * t);

      const c0 = CHAPTERS[i0];
      const c1 = CHAPTERS[i1];
      const activeChapter = CHAPTERS[Math.round(f)];

      const pos0 = isMobile ? c0.mobilePos : c0.desktopPos;
      const pos1 = isMobile ? c1.mobilePos : c1.desktopPos;
      const s0 = isMobile ? c0.mobileScale : c0.desktopScale;
      const s1 = isMobile ? c1.mobileScale : c1.desktopScale;

      _targetPos.set(
        THREE.MathUtils.lerp(pos0[0], pos1[0], easeT),
        THREE.MathUtils.lerp(pos0[1], pos1[1], easeT),
        THREE.MathUtils.lerp(pos0[2], pos1[2], easeT)
      );

      const targetRotY = THREE.MathUtils.lerp(c0.desktopRotY, c1.desktopRotY, easeT);
      const targetScale = THREE.MathUtils.lerp(s0, s1, easeT);

      const lambda = reducedMotion ? 40 : 5.2;
      smoothedX = THREE.MathUtils.damp(smoothedX, _targetPos.x, lambda, delta);
      smoothedY = THREE.MathUtils.damp(smoothedY, _targetPos.y, lambda, delta);
      smoothedZ = THREE.MathUtils.damp(smoothedZ, _targetPos.z, lambda, delta);
      smoothedRotY = THREE.MathUtils.damp(smoothedRotY, targetRotY, lambda, delta);
      smoothedScale = THREE.MathUtils.damp(smoothedScale, targetScale, lambda, delta);

      astro.root.position.set(smoothedX, smoothedY, smoothedZ);
      astro.root.rotation.y = smoothedRotY;
      astro.root.scale.setScalar(smoothedScale);

      // Subtle lighting mood shift for light (arctic) vs dark (midnight) chapters
      const targetHemi = state.isLightTheme ? 1.65 : 1.3;
      const targetRim = state.isLightTheme ? 1.1 : 1.95;
      hemi.intensity = THREE.MathUtils.damp(hemi.intensity, targetHemi, 4, delta);
      rimLight.intensity = THREE.MathUtils.damp(rimLight.intensity, targetRim, 4, delta);

      cursor.smoothX = THREE.MathUtils.damp(cursor.smoothX, cursor.x, 6, delta);
      cursor.smoothY = THREE.MathUtils.damp(cursor.smoothY, cursor.y, 6, delta);

      astro.update({
        elapsed,
        delta,
        pose: activeChapter.pose,
        problemOrder: state.problemOrder,
        chartProgress: state.chartProgress,
        cursorX: cursor.smoothX,
        cursorY: cursor.smoothY,
        waveBurst,
        isMobile,
      });

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(timeoutId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('click', onClick);
      window.removeEventListener('resize', onResize);
      astro.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [motionRef]);

  return (
    <div
      ref={mountRef}
      className="fixed inset-0 z-20 pointer-events-none"
      aria-hidden="true"
    />
  );
}
