import * as THREE from "three";
import { type Disposer, glowSprite } from "./sceneKit";

/**
 * Efectos de señal. Todos son funciones puras de (fase, nivel): no guardan
 * estado propio, así que pausar, retroceder o saltar de etapa no deja
 * animaciones a medias. Son representaciones conceptuales, no mediciones.
 */

const _a = new THREE.Vector3();
const _b = new THREE.Vector3();

/** Curva cuadrática con el punto medio elevado. */
export function arcPoint(
  from: THREE.Vector3,
  to: THREE.Vector3,
  lift: number,
  u: number,
  out: THREE.Vector3,
) {
  const k = 1 - u;
  const cx = (from.x + to.x) / 2;
  const cy = (from.y + to.y) / 2 + lift;
  const cz = (from.z + to.z) / 2;
  return out.set(
    k * k * from.x + 2 * k * u * cx + u * u * to.x,
    k * k * from.y + 2 * k * u * cy + u * u * to.y,
    k * k * from.z + 2 * k * u * cz + u * u * to.z,
  );
}

/** Frentes de onda (anillos) que viajan de un punto a otro. */
export class WaveTrain {
  readonly group = new THREE.Group();
  private rings: THREE.Mesh[] = [];
  private material: THREE.MeshBasicMaterial[] = [];

  constructor(
    disposer: Disposer,
    private options: {
      color: number;
      count: number;
      startSize: number;
      endSize: number;
      thickness: number;
    },
  ) {
    const geometry = disposer.track(
      new THREE.RingGeometry(1 - options.thickness, 1, 56),
    );
    for (let i = 0; i < options.count; i++) {
      const material = disposer.track(
        new THREE.MeshBasicMaterial({
          color: options.color,
          transparent: true,
          opacity: 0,
          side: THREE.DoubleSide,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }),
      );
      const ring = new THREE.Mesh(geometry, material);
      ring.renderOrder = 12;
      this.rings.push(ring);
      this.material.push(material);
      this.group.add(ring);
    }
  }

  render(
    from: THREE.Vector3,
    to: THREE.Vector3,
    lift: number,
    phase: number,
    level: number,
  ) {
    this.group.visible = level > 0.01;
    if (!this.group.visible) return;
    const { count, startSize, endSize } = this.options;
    for (let i = 0; i < count; i++) {
      const u = (((phase + i / count) % 1) + 1) % 1;
      const ring = this.rings[i];
      arcPoint(from, to, lift, u, ring.position);
      arcPoint(from, to, lift, Math.min(1, u + 0.02), _a);
      ring.lookAt(_a);
      ring.scale.setScalar(startSize + (endSize - startSize) * u);
      this.material[i].opacity = level * Math.sin(Math.PI * u) ** 0.7 * 0.8;
    }
  }
}

/** Corriente de partículas pequeñas y rápidas sobre el mismo tipo de arco. */
export class ParticleStream {
  readonly points: THREE.Points;
  private positions: Float32Array;
  private seeds: Float32Array;
  private material: THREE.PointsMaterial;

  constructor(
    disposer: Disposer,
    texture: THREE.Texture,
    private count: number,
    color: number,
    size: number,
  ) {
    this.positions = new Float32Array(count * 3);
    this.seeds = new Float32Array(count * 3);
    for (let i = 0; i < count * 3; i++) this.seeds[i] = Math.random() - 0.5;
    const geometry = disposer.track(new THREE.BufferGeometry());
    geometry.setAttribute(
      "position",
      new THREE.BufferAttribute(this.positions, 3),
    );
    this.material = disposer.track(
      new THREE.PointsMaterial({
        map: texture,
        color,
        size,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        sizeAttenuation: true,
      }),
    );
    this.points = new THREE.Points(geometry, this.material);
    this.points.frustumCulled = false;
    this.points.renderOrder = 13;
  }

  render(
    from: THREE.Vector3,
    to: THREE.Vector3,
    lift: number,
    phase: number,
    level: number,
    spread = 0.07,
  ) {
    this.points.visible = level > 0.01;
    if (!this.points.visible) return;
    for (let i = 0; i < this.count; i++) {
      const u = (((phase + i / this.count) % 1) + 1) % 1;
      arcPoint(from, to, lift, u, _b);
      const fade = Math.sin(Math.PI * u);
      this.positions[i * 3] = _b.x + this.seeds[i * 3] * spread * fade;
      this.positions[i * 3 + 1] = _b.y + this.seeds[i * 3 + 1] * spread * fade;
      this.positions[i * 3 + 2] = _b.z + this.seeds[i * 3 + 2] * spread * fade;
    }
    this.points.geometry.attributes.position.needsUpdate = true;
    this.material.opacity = level * 0.9;
  }
}

/** Anillos sobre el piso que crecen desde un centro (zona de proximidad). */
export class GroundPulse {
  readonly group = new THREE.Group();
  private rings: { mesh: THREE.Mesh; material: THREE.MeshBasicMaterial }[] =
    [];
  private zone: THREE.LineLoop;
  private zoneMaterial: THREE.LineDashedMaterial;

  constructor(
    disposer: Disposer,
    color: number,
    private radius: number,
    count = 3,
  ) {
    const geometry = disposer.track(new THREE.RingGeometry(0.965, 1, 72));
    for (let i = 0; i < count; i++) {
      const material = disposer.track(
        new THREE.MeshBasicMaterial({
          color,
          transparent: true,
          opacity: 0,
          side: THREE.DoubleSide,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        }),
      );
      const mesh = new THREE.Mesh(geometry, material);
      mesh.rotation.x = -Math.PI / 2;
      this.rings.push({ mesh, material });
      this.group.add(mesh);
    }
    const points: THREE.Vector3[] = [];
    for (let i = 0; i < 96; i++) {
      const a = (i / 96) * Math.PI * 2;
      points.push(
        new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius),
      );
    }
    const zoneGeometry = disposer.track(
      new THREE.BufferGeometry().setFromPoints(points),
    );
    this.zoneMaterial = disposer.track(
      new THREE.LineDashedMaterial({
        color,
        dashSize: 0.14,
        gapSize: 0.1,
        transparent: true,
        opacity: 0,
        depthWrite: false,
      }),
    );
    this.zone = new THREE.LineLoop(zoneGeometry, this.zoneMaterial);
    this.zone.computeLineDistances();
    this.group.add(this.zone);
  }

  render(phase: number, level: number, zoneLevel: number) {
    this.group.visible = level > 0.01 || zoneLevel > 0.01;
    if (!this.group.visible) return;
    const count = this.rings.length;
    for (let i = 0; i < count; i++) {
      const u = (((phase + i / count) % 1) + 1) % 1;
      const ring = this.rings[i];
      ring.mesh.scale.setScalar(0.2 + u * this.radius);
      ring.material.opacity = level * (1 - u) * 0.55;
    }
    this.zoneMaterial.opacity = zoneLevel * 0.7;
  }
}

/** Reserva de destellos para los pulsos que recorren el cableado. */
export class PulsePool {
  readonly group = new THREE.Group();
  private sprites: THREE.Sprite[] = [];
  private used = 0;

  constructor(disposer: Disposer, texture: THREE.Texture, size = 10) {
    for (let i = 0; i < size; i++) {
      const sprite = glowSprite(disposer, texture, 0xffffff, 0.3);
      sprite.renderOrder = 24;
      this.sprites.push(sprite);
      this.group.add(sprite);
    }
  }

  begin() {
    this.used = 0;
  }

  add(position: THREE.Vector3, color: number, scale = 0.32, opacity = 1) {
    const sprite = this.sprites[this.used];
    if (!sprite) return;
    this.used += 1;
    sprite.visible = true;
    sprite.position.copy(position);
    sprite.scale.setScalar(scale);
    sprite.material.color.setHex(color);
    sprite.material.opacity = opacity;
  }

  end() {
    for (let i = this.used; i < this.sprites.length; i++) {
      this.sprites[i].visible = false;
    }
  }
}
