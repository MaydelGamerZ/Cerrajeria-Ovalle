"use client";

import { Minus, Plus, RotateCcw } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type * as THREE_NS from "three";
import { HOTSPOTS, type HotspotId, MODELS, type ModelEntry } from "./models";

type Props = {
  modelId?: keyof typeof MODELS;
  active: HotspotId | null;
  onPress: (id: HotspotId) => void;
};

function webglAvailable() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGL2RenderingContext && canvas.getContext("webgl2"),
    );
  } catch {
    return false;
  }
}

/**
 * Lazy Three.js viewer. The scene is only created when the section gets
 * close to the viewport, renders only while visible, caps the pixel ratio
 * and frees every GPU resource on unmount. Without WebGL it shows a static
 * photo with the same accessible buttons.
 */
export default function KeyViewer({
  modelId = "smartKey",
  active,
  onPress,
}: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef<{
    press: (id: HotspotId, fromTab?: boolean) => void;
    zoom: (dir: 1 | -1) => void;
    reset: () => void;
  } | null>(null);
  const onPressRef = useRef(onPress);
  onPressRef.current = onPress;
  const fromCanvas = useRef(false);
  const [mode, setMode] = useState<"pending" | "3d" | "static">("pending");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    if (!webglAvailable()) {
      setMode("static");
      return;
    }
    let started = false;
    let cleanup: (() => void) | undefined;
    const io = new IntersectionObserver(
      (entries) => {
        if (started || !entries.some((e) => e.isIntersecting)) return;
        started = true;
        io.disconnect();
        setMode("3d");
        const idle =
          window.requestIdleCallback ??
          ((fn: () => void) => window.setTimeout(fn, 200));
        idle(() => {
          if (!hostRef.current) return;
          init(host, MODELS[modelId], {
            onPress: (id) => {
              fromCanvas.current = true;
              onPressRef.current(id);
              window.setTimeout(() => {
                fromCanvas.current = false;
              }, 60);
            },
            onReady: () => setLoaded(true),
            onFail: () => setMode("static"),
          }).then((result) => {
            if (!result) return;
            cleanup = result.dispose;
            apiRef.current = result.api;
          });
        });
      },
      { rootMargin: "120px 0px" },
    );
    io.observe(host);
    return () => {
      io.disconnect();
      cleanup?.();
      apiRef.current = null;
    };
  }, [modelId]);

  useEffect(() => {
    if (fromCanvas.current) {
      fromCanvas.current = false;
      return;
    }
    if (active) apiRef.current?.press(active, true);
  }, [active]);

  return (
    <div className="kv" data-mode={mode} data-loaded={loaded}>
      <div ref={hostRef} className="kv-stage">
        {mode !== "3d" || !loaded ? (
          <div className="kv-poster" aria-hidden={mode === "3d"}>
            <Image
              src="/images/business/llave-navaja-3d.webp"
              alt="Llave tipo navaja con botones de cerrar, cajuela, abrir y alarma"
              width={300}
              height={390}
              sizes="(max-width: 900px) 60vw, 28vw"
            />
            {mode === "3d" && <span className="kv-spinner" />}
          </div>
        ) : null}
      </div>
      {mode === "3d" && loaded && (
        <div className="kv-tools" aria-label="Controles del modelo 3D">
          <button
            type="button"
            onClick={() => apiRef.current?.zoom(1)}
            aria-label="Acercar el modelo"
          >
            <Plus size={16} />
          </button>
          <button
            type="button"
            onClick={() => apiRef.current?.zoom(-1)}
            aria-label="Alejar el modelo"
          >
            <Minus size={16} />
          </button>
          <button
            type="button"
            onClick={() => apiRef.current?.reset()}
            aria-label="Restablecer la vista"
          >
            <RotateCcw size={16} />
          </button>
        </div>
      )}
      <p className="kv-hint">
        {mode === "3d"
          ? "Arrastra para girar la llave · toca sus botones"
          : "Toca un botón para conocer el servicio"}
      </p>
    </div>
  );
}

async function init(
  host: HTMLDivElement,
  model: ModelEntry,
  cb: {
    onPress: (id: HotspotId) => void;
    onReady: () => void;
    onFail: () => void;
  },
) {
  try {
    const THREE = await import("three");
    const { RoomEnvironment } = await import(
      "three/examples/jsm/environments/RoomEnvironment.js"
    );
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const coarse = window.matchMedia("(pointer: coarse)").matches;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "low-power",
    });
    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio, coarse ? 1.5 : 1.75),
    );
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.className = "kv-canvas";
    renderer.domElement.setAttribute("aria-hidden", "true");
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTexture = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTexture;

    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 50);
    const baseDistance = 7;
    let distance = baseDistance;
    camera.position.set(0, 0.1, distance);

    // Lights: soft key, turquoise rim, warm fill.
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.1);
    keyLight.position.set(2.5, 4, 5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.radius = 6;
    scene.add(keyLight);
    const rim = new THREE.PointLight(0x06bd92, 18, 12);
    rim.position.set(-3, 1.5, -2);
    scene.add(rim);
    const fill = new THREE.PointLight(0xb8b35d, 5, 10);
    fill.position.set(3, -2, 2);
    scene.add(fill);
    scene.add(new THREE.AmbientLight(0xffffff, 0.25));

    // Soft contact shadow (cheap): radial gradient sprite under the key.
    const shadowCanvas = document.createElement("canvas");
    shadowCanvas.width = shadowCanvas.height = 128;
    const sctx = shadowCanvas.getContext("2d");
    if (sctx) {
      const g = sctx.createRadialGradient(64, 64, 4, 64, 64, 64);
      g.addColorStop(0, "rgba(16,49,90,0.45)");
      g.addColorStop(1, "rgba(16,49,90,0)");
      sctx.fillStyle = g;
      sctx.fillRect(0, 0, 128, 128);
    }
    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
    });
    const shadowGeo = new THREE.PlaneGeometry(2.6, 1);
    const shadow = new THREE.Mesh(shadowGeo, shadowMat);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = -1.75;
    scene.add(shadow);

    const pivot = new THREE.Group();
    scene.add(pivot);

    let buttons = new Map<HotspotId, THREE_NS.Object3D>();
    let ledMaterial: THREE_NS.MeshStandardMaterial | null = null;
    let setBlade: (open: number) => void = () => {};
    let disposeModel: () => void = () => {};

    if (model.kind === "procedural") {
      const { buildProceduralKey } = await import("./proceduralKey");
      const key = buildProceduralKey(THREE);
      // Tilt like the reference photo: ring bottom-left, blade up-right.
      key.group.rotation.z = -0.42;
      pivot.add(key.group);
      buttons = key.buttons;
      ledMaterial = key.ledMaterial;
      setBlade = key.setBlade;
      disposeModel = key.dispose;
    } else {
      const { GLTFLoader } = await import(
        "three/examples/jsm/loaders/GLTFLoader.js"
      );
      const gltf = await new GLTFLoader().loadAsync(model.url);
      const root = gltf.scene;
      const box = new THREE.Box3().setFromObject(root);
      const size = box.getSize(new THREE.Vector3());
      const center = box.getCenter(new THREE.Vector3());
      root.position.sub(center);
      const fit = (2.4 / Math.max(size.x, size.y, size.z)) * (model.scale ?? 1);
      root.scale.setScalar(fit);
      root.traverse((obj) => {
        const mesh = obj as THREE_NS.Mesh;
        if (mesh.isMesh) {
          mesh.castShadow = true;
          const name = mesh.name.toLowerCase();
          for (const h of HOTSPOTS) {
            if (name.includes(h.id)) {
              mesh.userData = { id: h.id, baseZ: mesh.position.z, axis: "z" };
              buttons.set(h.id, mesh);
            }
          }
        }
      });
      pivot.add(root);
      disposeModel = () =>
        root.traverse((obj) => {
          const mesh = obj as THREE_NS.Mesh;
          if (mesh.isMesh) {
            mesh.geometry.dispose();
            const mats = Array.isArray(mesh.material)
              ? mesh.material
              : [mesh.material];
            for (const m of mats) m.dispose();
          }
        });
    }

    // Interaction state
    let targetY = -0.5;
    let targetX = 0.08;
    let rotY = reduce ? targetY : -2.2;
    let rotX = 0;
    let dragging = false;
    let moved = 0;
    let lastX = 0;
    let lastY = 0;
    let idle = 0;
    let visible = true;
    let frame = 0;
    let disposed = false;
    const pressAnim = new Map<HotspotId, number>();
    let ledGlow = 0;
    let bladeTarget = 0;
    let bladeOpen = 0;
    let bladeVel = 0;

    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();

    const resize = () => {
      const { clientWidth: w, clientHeight: h } = host;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      // Keep the key fully visible on narrow screens.
      camera.fov = w / h < 0.8 ? 40 : 32;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(host);
    resize();

    const pick = (clientX: number, clientY: number): HotspotId | null => {
      const rect = renderer.domElement.getBoundingClientRect();
      ndc.set(
        ((clientX - rect.left) / rect.width) * 2 - 1,
        -((clientY - rect.top) / rect.height) * 2 + 1,
      );
      raycaster.setFromCamera(ndc, camera);
      const hit = raycaster.intersectObjects([...buttons.values()], true)[0];
      let obj: THREE_NS.Object3D | null = hit?.object ?? null;
      while (obj && !obj.userData.id) obj = obj.parent;
      return (obj?.userData.id as HotspotId | undefined) ?? null;
    };

    const press = (id: HotspotId, fromTab = false) => {
      pressAnim.set(id, performance.now());
      ledGlow = 1;
      if (id === "blade") {
        bladeTarget = fromTab ? 1 : bladeTarget > 0.5 ? 0 : 1;
      }
      // Turn the key so the pressed control is visible: the red button
      // lives on the side, everything else on the front.
      targetY = id === "panic" ? -0.95 : -0.22;
      targetX = 0.05;
      idle = 0;
    };

    const canvas = renderer.domElement;
    canvas.style.touchAction = "pan-y";
    const onDown = (e: PointerEvent) => {
      dragging = true;
      moved = 0;
      lastX = e.clientX;
      lastY = e.clientY;
      canvas.setPointerCapture(e.pointerId);
    };
    const onMove = (e: PointerEvent) => {
      if (dragging) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        moved += Math.abs(dx) + Math.abs(dy);
        lastX = e.clientX;
        lastY = e.clientY;
        targetY += dx * 0.012;
        if (e.pointerType === "mouse") {
          targetX = THREE.MathUtils.clamp(targetX + dy * 0.008, -0.7, 0.7);
        }
        idle = 0;
      } else if (e.pointerType === "mouse") {
        canvas.style.cursor = pick(e.clientX, e.clientY) ? "pointer" : "grab";
      }
    };
    const onUp = (e: PointerEvent) => {
      if (dragging && moved < 8) {
        const id = pick(e.clientX, e.clientY);
        if (id) {
          press(id);
          cb.onPress(id);
        }
      }
      dragging = false;
    };
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", () => {
      dragging = false;
    });

    const visObserver = new IntersectionObserver((entries) => {
      visible = entries.some((e) => e.isIntersecting);
      if (visible && !frame) frame = requestAnimationFrame(tick);
    });
    visObserver.observe(host);

    let last = performance.now();
    const tick = (now: number) => {
      frame = 0;
      if (disposed || !visible) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      idle += dt;

      // Scroll-reactive tilt: the key turns slightly while the section moves.
      const rect = host.getBoundingClientRect();
      const progress = THREE.MathUtils.clamp(
        1 - (rect.top + rect.height / 2) / window.innerHeight,
        -0.5,
        1.5,
      );
      if (!reduce && !dragging && idle > 4) targetY += dt * 0.35;
      const scrollTwist = reduce ? 0 : (progress - 0.5) * 0.5;

      rotY += (targetY + scrollTwist - rotY) * Math.min(1, dt * 5);
      rotX += (targetX - rotX) * Math.min(1, dt * 5);
      pivot.rotation.set(rotX, rotY, reduce ? 0 : Math.sin(now / 1800) * 0.03);

      distance += (baseDistanceTarget - distance) * Math.min(1, dt * 6);
      camera.position.z = distance;

      for (const [id, start] of pressAnim) {
        const t = (now - start) / 380;
        const button = buttons.get(id);
        if (!button) continue;
        const depth = t < 1 ? Math.sin(t * Math.PI) * 0.035 : 0;
        if (button.userData.axis === "x") {
          button.position.x = (button.userData.baseX as number) - depth;
        } else {
          button.position.z = (button.userData.baseZ as number) - depth;
        }
        if (t >= 1) pressAnim.delete(id);
      }
      // Spring for the flip-out blade (slight overshoot, like the real one).
      if (reduce) {
        bladeOpen = bladeTarget;
      } else {
        bladeVel += (bladeTarget - bladeOpen) * dt * 160;
        bladeVel *= Math.exp(-dt * 13);
        bladeOpen += bladeVel * dt;
      }
      setBlade(THREE.MathUtils.clamp(bladeOpen, 0, 1.06));
      // Keep the whole key framed when the blade is out.
      pivot.position.x = -0.12 * bladeOpen;
      pivot.position.y =
        (reduce ? 0 : Math.sin(now / 1400) * 0.05) - 0.42 * bladeOpen;
      if (ledMaterial) {
        ledGlow = Math.max(0, ledGlow - dt * 0.9);
        ledMaterial.emissiveIntensity = ledGlow * 4;
      }
      rim.intensity = 18 + ledGlow * 30;

      renderer.render(scene, camera);
      frame = requestAnimationFrame(tick);
    };
    let baseDistanceTarget = baseDistance;

    renderer.compile(scene, camera);
    frame = requestAnimationFrame(tick);
    cb.onReady();

    return {
      api: {
        press,
        zoom: (dir: 1 | -1) => {
          baseDistanceTarget = THREE.MathUtils.clamp(
            baseDistanceTarget - dir * 0.9,
            3.6,
            8.5,
          );
          idle = 0;
        },
        reset: () => {
          baseDistanceTarget = baseDistance;
          targetY = -0.5;
          targetX = 0.08;
          idle = 0;
        },
      },
      dispose: () => {
        disposed = true;
        cancelAnimationFrame(frame);
        ro.disconnect();
        visObserver.disconnect();
        disposeModel();
        shadowGeo.dispose();
        shadowMat.dispose();
        shadowTex.dispose();
        envTexture.dispose();
        pmrem.dispose();
        renderer.dispose();
        renderer.forceContextLoss();
        canvas.remove();
      },
    };
  } catch (error) {
    console.warn("3D viewer unavailable", error);
    cb.onFail();
    return null;
  }
}
