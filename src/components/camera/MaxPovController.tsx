"use client";

import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import gsap from "gsap";
import * as THREE from "three";
import { getWastelandHeight } from "@/components/abyss/AbyssWasteland";
import {
  EXIT_CLOUD_POS,
  EXIT_CLOUD_TRIGGER_RADIUS,
  useAbyssStore,
} from "@/store/abyssStore";

const START_POS = { x: 0, z: 14 };
const MAX_AUDIO_DIST = Math.hypot(
  EXIT_CLOUD_POS.x - START_POS.x,
  EXIT_CLOUD_POS.z - START_POS.z
);

/**
 * Full 3D first-person Max's POV controller:
 * - Plays the cinematic story sequence on entry (with SKIP button anytime).
 * - Hands full 360° look + full 6-direction movement to the user:
 *     W / ArrowUp    -> Move forward
 *     S / ArrowDown  -> Move backward
 *     A / ArrowLeft  -> Strafe left
 *     D / ArrowRight -> Strafe right
 *     E / Space      -> Move UP (float/ascend toward floating islands & clouds!)
 *     Q / Shift      -> Move DOWN (descend toward wasteland floor)
 *     Drag Mouse/Touch -> Look 360° in any direction
 * - Calculates REAL 3D Euclidean distance to the White Cloud Exit Portal:
 *     • Drives music volume louder the closer you get!
 *     • Physically triggers escape when you enter / touch those white clouds!
 */
export function MaxPovController() {
  const { camera, gl } = useThree();
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  const yawRef = useRef(0);
  const pitchRef = useRef(0.14);
  const posRef = useRef(new THREE.Vector3(START_POS.x, 2.2, START_POS.z));
  const isDraggingRef = useRef(false);
  const lastPointerRef = useRef({ x: 0, y: 0 });
  const keysRef = useRef<Record<string, boolean>>({});
  const bobPhaseRef = useRef(0);
  const forwardVec = useRef(new THREE.Vector3());
  const rightVec = useRef(new THREE.Vector3());
  const moveVec = useRef(new THREE.Vector3());

  const isWorldReady = useAbyssStore((s) => s.isWorldReady);
  const isStoryAuto = useAbyssStore((s) => s.isStoryAuto);
  const isRunning = useAbyssStore((s) => s.isRunning);
  const lookTargetRequest = useAbyssStore((s) => s.lookTargetRequest);
  const lookNonce = useAbyssStore((s) => s.lookNonce);
  const replayNonce = useAbyssStore((s) => s.replayNonce);
  const skipNonce = useAbyssStore((s) => s.skipNonce);
  const escaped = useAbyssStore((s) => s.escaped);

  const setChapter = useAbyssStore((s) => s.setChapter);
  const setStoryAuto = useAbyssStore((s) => s.setStoryAuto);
  const setRunProgress = useAbyssStore((s) => s.setRunProgress);
  const setPlayerPos = useAbyssStore((s) => s.setPlayerPos);
  const setRunning = useAbyssStore((s) => s.setRunning);
  const setEscaped = useAbyssStore((s) => s.setEscaped);

  const applyEuler = () => {
    camera.rotation.order = "YXZ";
    camera.rotation.y = yawRef.current;
    camera.rotation.x = pitchRef.current;
    camera.rotation.z = 0;
  };

  // Expose lightweight touch/click movement API for on-screen D-pad controls
  useEffect(() => {
    const onVirtualKey = (e: Event) => {
      const { code, down } = (e as CustomEvent<{ code: string; down: boolean }>).detail;
      keysRef.current[code] = down;
    };
    window.addEventListener("abyss-virtual-key", onVirtualKey);
    return () => window.removeEventListener("abyss-virtual-key", onVirtualKey);
  }, []);

  // Story intro sequence — waits STRICTLY until `isWorldReady` so story never plays behind the loading screen!
  useEffect(() => {
    tlRef.current?.kill();

    const baseY = getWastelandHeight(0, START_POS.z) + 1.85;
    posRef.current.set(0, baseY - 0.35, START_POS.z);
    yawRef.current = 0;
    pitchRef.current = -0.16;
    camera.position.copy(posRef.current);
    applyEuler();

    if (!isWorldReady) return;

    setChapter("waking");
    setStoryAuto(true);
    setRunning(false);
    setRunProgress(0);
    setEscaped(false);

    const view = { yaw: 0, pitch: -0.16, y: baseY - 0.35, z: START_POS.z };
    const tl = gsap.timeline({
      onUpdate: () => {
        yawRef.current = view.yaw;
        pitchRef.current = view.pitch;
        posRef.current.set(0, view.y, view.z);
        camera.position.copy(posRef.current);
        applyEuler();
      },
      onComplete: () => {
        setChapter("running");
        setStoryAuto(false);
      },
    });

    tl.to(view, { y: baseY, pitch: 0.08, duration: 2.6, ease: "power2.out" }, 0.2);

    tl.call(() => setChapter("looking_up"), [], 2.8);
    tl.to(view, { pitch: 0.45, yaw: 0.14, duration: 2.4, ease: "power2.inOut" }, 2.8);

    tl.call(() => setChapter("vecna"), [], 5.6);
    tl.to(view, { pitch: 0.24, yaw: 0, z: 11.4, duration: 2.2, ease: "power2.inOut" }, 5.6);

    tl.call(() => setChapter("music"), [], 9.8);
    tl.to(view, { yaw: Math.PI, pitch: 0.14, duration: 3.2, ease: "power2.inOut" }, 9.8);

    tlRef.current = tl;
    return () => {
      tl.kill();
      gsap.killTweensOf(view);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isWorldReady, replayNonce]);

  // Skip to interactive explore mode facing Vecna
  useEffect(() => {
    if (skipNonce === 0) return;
    tlRef.current?.kill();
    const targetY = getWastelandHeight(0, START_POS.z) + 2.0;
    const proxy = {
      yaw: yawRef.current,
      pitch: pitchRef.current,
      y: posRef.current.y,
      z: posRef.current.z,
    };
    gsap.to(proxy, {
      yaw: 0,
      pitch: 0.22,
      y: targetY,
      z: START_POS.z,
      duration: 0.75,
      ease: "power3.out",
      onUpdate: () => {
        yawRef.current = proxy.yaw;
        pitchRef.current = proxy.pitch;
        posRef.current.set(0, proxy.y, proxy.z);
        camera.position.copy(posRef.current);
        applyEuler();
      },
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [skipNonce]);

  // Quick snap gaze: VECNA vs WHITE EXIT CLOUDS
  useEffect(() => {
    if (lookNonce === 0 || !lookTargetRequest) return;
    tlRef.current?.kill();
    const targetPos =
      lookTargetRequest === "vecna"
        ? new THREE.Vector3(0, 8.2, -8)
        : new THREE.Vector3(EXIT_CLOUD_POS.x, EXIT_CLOUD_POS.y, EXIT_CLOUD_POS.z);

    const dir = targetPos.clone().sub(posRef.current).normalize();
    const desiredYaw = Math.atan2(-dir.x, -dir.z);
    const desiredPitch = Math.asin(THREE.MathUtils.clamp(dir.y, -0.85, 0.85));

    const proxy = { yaw: yawRef.current, pitch: pitchRef.current };
    gsap.to(proxy, {
      yaw: desiredYaw,
      pitch: desiredPitch,
      duration: 0.9,
      ease: "power2.inOut",
      onUpdate: () => {
        yawRef.current = proxy.yaw;
        pitchRef.current = proxy.pitch;
        applyEuler();
      },
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lookNonce, lookTargetRequest]);

  // Mouse/touch drag look + full keyboard listeners
  useEffect(() => {
    const dom = gl.domElement;
    const onDown = (e: PointerEvent) => {
      if (isStoryAuto) return;
      isDraggingRef.current = true;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };
    };
    const onMove = (e: PointerEvent) => {
      if (!isDraggingRef.current || isStoryAuto) return;
      const dx = e.clientX - lastPointerRef.current.x;
      const dy = e.clientY - lastPointerRef.current.y;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };
      yawRef.current -= dx * 0.0044;
      pitchRef.current = THREE.MathUtils.clamp(pitchRef.current - dy * 0.0038, -0.95, 1.05);
      applyEuler();
    };
    const onUp = () => {
      isDraggingRef.current = false;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      keysRef.current[e.code] = true;
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
        e.preventDefault();
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.code] = false;
    };

    dom.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      dom.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gl.domElement, isStoryAuto]);

  // Cleanup any active camera tweens on unmount when leaving screen
  useEffect(() => {
    return () => {
      tlRef.current?.kill();
    };
  }, []);

  // Frame update: free 6-direction movement + auto-run toward white cloud exit + real 3D cloud-touch detection
  useFrame((_, rawDelta) => {
    if (!isWorldReady || isStoryAuto || escaped) return;
    const dt = Math.min(rawDelta, 0.05);
    const k = keysRef.current;

    const speed = 10.5;
    const vSpeed = 7.2;

    // Horizontal forward/right relative to current look yaw
    forwardVec.current.set(-Math.sin(yawRef.current), 0, -Math.cos(yawRef.current));
    rightVec.current.set(Math.cos(yawRef.current), 0, -Math.sin(yawRef.current));
    moveVec.current.set(0, 0, 0);

    if (k["KeyW"] || k["ArrowUp"]) moveVec.current.add(forwardVec.current);
    if (k["KeyS"] || k["ArrowDown"]) moveVec.current.sub(forwardVec.current);
    if (k["KeyD"] || k["ArrowRight"]) moveVec.current.add(rightVec.current);
    if (k["KeyA"] || k["ArrowLeft"]) moveVec.current.sub(rightVec.current);

    let moving = false;
    if (moveVec.current.lengthSq() > 0) {
      moveVec.current.normalize().multiplyScalar(speed * dt);
      posRef.current.add(moveVec.current);
      moving = true;
    }

    // Auto-run smoothly guides straight toward the White Cloud Exit Portal!
    if (isRunning && !moving) {
      const toCloud = new THREE.Vector3(
        EXIT_CLOUD_POS.x - posRef.current.x,
        0,
        EXIT_CLOUD_POS.z - posRef.current.z
      );
      if (toCloud.lengthSq() > 0.01) {
        toCloud.normalize().multiplyScalar(speed * 0.85 * dt);
        posRef.current.add(toCloud);
        moving = true;
      }
    }

    // Vertical UP / DOWN flight movement (E / Space / Shift / Q)
    if (k["KeyE"] || k["Space"] || k["VirtualUp"]) {
      posRef.current.y += vSpeed * dt;
      moving = true;
    }
    if (k["KeyQ"] || k["ShiftLeft"] || k["ShiftRight"] || k["VirtualDown"]) {
      posRef.current.y -= vSpeed * dt;
      moving = true;
    }

    // Clamp world bounds cleanly (cannot fall underground!)
    posRef.current.x = THREE.MathUtils.clamp(posRef.current.x, -72, 72);
    posRef.current.z = THREE.MathUtils.clamp(posRef.current.z, -24, 92);
    const groundY = getWastelandHeight(posRef.current.x, posRef.current.z);
    posRef.current.y = THREE.MathUtils.clamp(posRef.current.y, groundY + 1.55, 34);

    if (moving) bobPhaseRef.current += dt * 10.5;
    const isNearGround = posRef.current.y < groundY + 3.2;
    const bob = moving && isNearGround ? Math.sin(bobPhaseRef.current) * 0.12 : 0;

    camera.position.set(posRef.current.x, posRef.current.y + bob, posRef.current.z);
    applyEuler();

    // Real 3D distance to the White Cloud Exit Portal drives BOTH music loudness & cloud-touch exit!
    const distToExit = Math.hypot(
      posRef.current.x - EXIT_CLOUD_POS.x,
      posRef.current.y - EXIT_CLOUD_POS.y,
      posRef.current.z - EXIT_CLOUD_POS.z
    );
    const progress = THREE.MathUtils.clamp(1 - (distToExit - 6) / MAX_AUDIO_DIST, 0, 1);
    setRunProgress(progress);
    setPlayerPos([posRef.current.x, posRef.current.y, posRef.current.z]);

    // Trigger exit the moment the user physically enters / touches the white clouds!
    if (distToExit <= EXIT_CLOUD_TRIGGER_RADIUS) {
      setRunning(false);
      setEscaped(true);
    }
  });

  return null;
}
