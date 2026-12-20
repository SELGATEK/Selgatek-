import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  AccessoryState,
  EDITIONS,
  EditionId,
  MascotAction,
  MascotExpression,
} from '../three/mascotTypes';
import {
  applyAccessories,
  applyEditionPalette,
  buildSelgatekMascot,
  MascotHandles,
  updateMascotAnimation,
} from '../three/selgatekMascot';
import { MascotAudio } from '../three/mascotAudio';

interface SelgatekMascotStudioProps {
  action: MascotAction;
  expression: MascotExpression;
  edition: EditionId;
  accessories: AccessoryState;
  soundEnabled: boolean;
  resetViewNonce: number;
  onBoopReaction: (zone: 'head' | 'body') => void;
}

const DEFAULT_CAM_POS = new THREE.Vector3(0, 1.54, 5.1);
const DEFAULT_TARGET = new THREE.Vector3(0, 1.04, 0);

// Pre-allocated raycast vectors (zero GC in loop/events)
const _ndc = new THREE.Vector2();
const _raycaster = new THREE.Raycaster();

export const SelgatekMascotStudio: React.FC<SelgatekMascotStudioProps> = ({
  action,
  expression,
  edition,
  accessories,
  soundEnabled,
  resetViewNonce,
  onBoopReaction,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [webglError, setWebglError] = useState(false);

  // Refs synced to live props without tearing down WebGL context
  const actionRef = useRef<MascotAction>(action);
  const expressionRef = useRef<MascotExpression>(expression);
  const editionRef = useRef<EditionId>(edition);
  const accessoriesRef = useRef<AccessoryState>(accessories);
  const actionTimeRef = useRef(0);
  const boopTimerRef = useRef(0);
  const spinTimerRef = useRef(0);
  const resetGoalActiveRef = useRef(false);
  const onBoopRef = useRef(onBoopReaction);
  const audioRef = useRef<MascotAudio | null>(null);
  const handlesRef = useRef<MascotHandles | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const keyLightRef = useRef<THREE.DirectionalLight | null>(null);
  const rimLightRef = useRef<THREE.DirectionalLight | null>(null);

  useEffect(() => {
    onBoopRef.current = onBoopReaction;
  }, [onBoopReaction]);

  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new MascotAudio();
    }
    audioRef.current.setEnabled(soundEnabled);
  }, [soundEnabled]);

  useEffect(() => {
    if (action !== actionRef.current) {
      actionRef.current = action;
      actionTimeRef.current = 0;
      const audio = audioRef.current;
      if (audio) {
        if (action === 'wave') audio.playWave();
        else if (action === 'dance') audio.playDanceChime();
        else if (action === 'jump') audio.playJump();
        else if (action === 'point') audio.playPlayOrb();
        else if (action === 'bow') audio.playBow();
        else if (action === 'type') audio.playTapKey();
      }
    }
  }, [action]);

  useEffect(() => {
    if (expression !== expressionRef.current) {
      expressionRef.current = expression;
      audioRef.current?.playExpression();
    }
  }, [expression]);

  useEffect(() => {
    editionRef.current = edition;
    const pal = EDITIONS[edition];
    if (handlesRef.current) {
      applyEditionPalette(handlesRef.current, pal);
    }
    if (sceneRef.current) {
      sceneRef.current.fog = new THREE.FogExp2(pal.fogHex, 0.055);
    }
    if (keyLightRef.current && rimLightRef.current) {
      if (pal.isLightStage) {
        keyLightRef.current.intensity = 1.7;
        rimLightRef.current.color.setHex(0xe0f6ff);
        rimLightRef.current.intensity = 1.15;
      } else {
        keyLightRef.current.intensity = 1.55;
        rimLightRef.current.color.setHex(pal.ledGlow);
        rimLightRef.current.intensity = 1.35;
      }
    }
  }, [edition]);

  useEffect(() => {
    accessoriesRef.current = accessories;
    if (handlesRef.current) {
      applyAccessories(handlesRef.current, accessories);
    }
  }, [accessories]);

  useEffect(() => {
    if (resetViewNonce > 0) {
      resetGoalActiveRef.current = true;
    }
  }, [resetViewNonce]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Detect software WebGL strictly from renderer string
    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas');
        const gl = probe.getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(
      isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2)
    );
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0x000000, 0);
    renderer.setSize(container.clientWidth, container.clientHeight);

    const canvas = renderer.domElement;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    container.innerHTML = '';
    container.appendChild(canvas);

    let contextLost = false;
    const onContextLost = (e: Event) => {
      e.preventDefault();
      contextLost = true;
      setWebglError(true);
    };
    const onContextRestored = () => {
      contextLost = false;
      setWebglError(false);
    };
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    const initialPalette = EDITIONS[editionRef.current];
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(initialPalette.fogHex, 0.055);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(
      34,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.1,
      40
    );
    camera.position.copy(DEFAULT_CAM_POS);

    // Zero-dependency studio IBL reflections
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmrem.dispose();

    // Balanced 3-Point Warm/Cool Studio Rig
    const hemiLight = new THREE.HemisphereLight(0xeef4ff, 0x26212e, 0.85);
    hemiLight.position.set(0, 10, 0);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff5e8, 1.55);
    keyLight.position.set(4.2, 6.8, 5.8);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 1024;
    keyLight.shadow.mapSize.height = 1024;
    const d = 3.2;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 18;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);
    keyLightRef.current = keyLight;

    const rimLight = new THREE.DirectionalLight(initialPalette.ledGlow, 1.25);
    rimLight.position.set(-4.5, 4.0, -4.5);
    scene.add(rimLight);
    rimLightRef.current = rimLight;

    const fillLight = new THREE.DirectionalLight(0xdceeff, 0.48);
    fillLight.position.set(-4.0, 2.0, 4.0);
    scene.add(fillLight);

    // Soft warm studio bounce aimed right into the helmet opening so the face never looks shadowed
    const faceFillLight = new THREE.DirectionalLight(0xfff1e8, 0.78);
    faceFillLight.position.set(0.3, 1.35, 5.2);
    scene.add(faceFillLight);

    // Subtle wide studio ground receiver plane
    const groundMat = new THREE.ShadowMaterial({ opacity: 0.25 });
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.08;
    ground.receiveShadow = true;
    scene.add(ground);

    // Build KOBI Mascot
    const mascot = buildSelgatekMascot(
      initialPalette,
      renderer.capabilities.getMaxAnisotropy(),
      isSoftwareGl
    );
    applyAccessories(mascot, accessoriesRef.current);
    scene.add(mascot.root);
    handlesRef.current = mascot;

    // Smooth OrbitControls (360° inspect, clamped cleanly above plinth)
    const controls = new OrbitControls(camera, canvas);
    controls.target.copy(DEFAULT_TARGET);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 2.8;
    controls.maxDistance = 8.4;
    controls.minPolarAngle = 0.45;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.update();

    const onControlStart = () => {
      resetGoalActiveRef.current = false;
    };
    controls.addEventListener('start', onControlStart);

    // Pre-warm shaders once on hardware WebGL
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Cursor tracking + click-to-boop raycasting
    const pointer = { x: 0, y: 0 };
    const smoothPointer = { x: 0, y: 0 };
    let pointerDownPos = { x: 0, y: 0 };

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e: PointerEvent) => {
      // Ignore camera drags (> 6px travel)
      const dist = Math.hypot(
        e.clientX - pointerDownPos.x,
        e.clientY - pointerDownPos.y
      );
      if (dist > 6) return;

      const rect = canvas.getBoundingClientRect();
      _ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      _raycaster.setFromCamera(_ndc, camera);
      const hits = _raycaster.intersectObjects(
        [mascot.headHitProxy, mascot.bodyHitProxy],
        false
      );
      if (hits.length > 0) {
        const zone = hits[0].object.userData.zone as 'head' | 'body';
        if (zone === 'head') {
          boopTimerRef.current = 0.85;
          audioRef.current?.playBoop();
        } else {
          spinTimerRef.current = 1.0;
          boopTimerRef.current = 0.5;
          audioRef.current?.playJump();
        }
        onBoopRef.current(zone);
      }
    };

    const onResize = () => {
      const w = Math.max(1, container.clientWidth);
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderer.setPixelRatio(
        isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2)
      );
    };

    canvas.addEventListener('pointermove', onPointerMove, { passive: true });
    canvas.addEventListener('pointerdown', onPointerDown, { passive: true });
    canvas.addEventListener('pointerup', onPointerUp);
    window.addEventListener('resize', onResize);

    // Organic blinking scheduler
    let nextBlink = 2.0;
    let blinkClock = -1;
    let doubleBlink = false;

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    const afterDraw = (cb: () => void) => {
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
    };

    const tick = () => {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;
      actionTimeRef.current += dt;

      if (boopTimerRef.current > 0) {
        boopTimerRef.current = Math.max(0, boopTimerRef.current - dt);
      }
      if (spinTimerRef.current > 0) {
        spinTimerRef.current = Math.max(0, spinTimerRef.current - dt * 1.45);
      }

      // Smooth camera reset animation (cancels cleanly on arrival or user drag)
      if (resetGoalActiveRef.current) {
        camera.position.x = THREE.MathUtils.damp(camera.position.x, DEFAULT_CAM_POS.x, 7, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, DEFAULT_CAM_POS.y, 7, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, DEFAULT_CAM_POS.z, 7, dt);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, DEFAULT_TARGET.x, 7, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, DEFAULT_TARGET.y, 7, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, DEFAULT_TARGET.z, 7, dt);
        if (
          camera.position.distanceTo(DEFAULT_CAM_POS) < 0.02 &&
          controls.target.distanceTo(DEFAULT_TARGET) < 0.02
        ) {
          resetGoalActiveRef.current = false;
        }
      }

      controls.update();

      smoothPointer.x = THREE.MathUtils.damp(smoothPointer.x, pointer.x, 9, dt);
      smoothPointer.y = THREE.MathUtils.damp(smoothPointer.y, pointer.y, 9, dt);

      // Update blinking state
      nextBlink -= dt;
      if (nextBlink <= 0 && blinkClock < 0) {
        blinkClock = 0;
        doubleBlink = Math.random() < 0.28;
        nextBlink = 2.4 + Math.random() * 2.2;
      }

      let eyeOpen = 1;
      if (blinkClock >= 0) {
        blinkClock += dt;
        const dur = 0.16;
        if (blinkClock >= dur) {
          blinkClock = -1;
          if (doubleBlink) {
            doubleBlink = false;
            blinkClock = -0.05;
          }
        } else if (blinkClock >= 0) {
          eyeOpen = Math.abs((blinkClock / dur) * 2 - 1);
        }
      }

      updateMascotAnimation(mascot, {
        action: actionRef.current,
        expression: expressionRef.current,
        elapsed,
        dt,
        actionTime: actionTimeRef.current,
        pointerX: smoothPointer.x,
        pointerY: smoothPointer.y,
        eyeOpen,
        boopTimer: boopTimerRef.current,
        spinTimer: spinTimerRef.current,
      });

      if (!contextLost) {
        renderer.render(scene, camera);
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    if (isSoftwareGl) {
      afterDraw(tick);
    } else {
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      controls.removeEventListener('start', onControlStart);
      controls.dispose();
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      window.removeEventListener('resize', onResize);

      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh || obj instanceof THREE.InstancedMesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((mat) => mat.dispose());
          } else {
            obj.material.dispose();
          }
        }
      });
      mascot.texturesToDispose.forEach((t) => t.dispose());
      envTarget.dispose();
      renderer.dispose();
      audioRef.current?.dispose();
      audioRef.current = null;
    };
  }, []);

  if (webglError) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center">
        <div className="max-w-sm rounded-2xl border border-white/15 bg-black/40 p-6">
          <div className="text-sm font-semibold mb-2">3D View Unavailable</div>
          <p className="text-xs opacity-75 leading-relaxed">
            Your browser could not initialize WebGL for the Selgatek mascot. Please enable hardware acceleration or try a modern desktop browser.
          </p>
        </div>
      </div>
    );
  }

  return <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />;
};
