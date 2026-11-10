import * as THREE from "three";
import { damp } from "./sceneKit";

/**
 * Cámara con encuadres por esfera: cada plano se define por un centro, un
 * radio y una dirección, y la distancia se calcula con el campo de visión
 * más estrecho. Así ningún modelo queda recortado, sea cual sea la
 * proporción del lienzo (horizontal, cuadrado o teléfono en vertical).
 */
export type Shot = {
  center: THREE.Vector3;
  radius: number;
  direction: THREE.Vector3;
};

const _dir = new THREE.Vector3();
const _goal = new THREE.Vector3();
const _up = new THREE.Vector3(0, 1, 0);

export class SceneCamera {
  readonly camera = new THREE.PerspectiveCamera(32, 1, 0.1, 80);
  /** Giro adicional alrededor del objetivo (arrastre del usuario). */
  orbit = 0;
  /** Multiplicador de distancia (acercar / alejar). */
  dolly = 1;
  private target = new THREE.Vector3();
  private shownOrbit = 0;
  private shownDolly = 1;
  private started = false;

  setAspect(aspect: number) {
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
  }

  private goalFor(shot: Shot, out: THREE.Vector3) {
    const vfov = THREE.MathUtils.degToRad(this.camera.fov);
    const hfov = 2 * Math.atan(Math.tan(vfov / 2) * this.camera.aspect);
    const distance =
      (shot.radius / Math.sin(Math.min(vfov, hfov) / 2)) * this.shownDolly;
    _dir.copy(shot.direction).normalize().applyAxisAngle(_up, this.shownOrbit);
    return out.copy(shot.center).addScaledVector(_dir, distance);
  }

  update(shot: Shot, dt: number, snap: boolean) {
    this.shownOrbit = damp(this.shownOrbit, this.orbit, 8, dt);
    this.shownDolly = damp(this.shownDolly, this.dolly, 8, dt);
    this.goalFor(shot, _goal);
    if (snap || !this.started) {
      this.started = true;
      this.camera.position.copy(_goal);
      this.target.copy(shot.center);
    } else {
      const k = 1 - Math.exp(-2.7 * dt);
      this.camera.position.lerp(_goal, k);
      this.target.lerp(shot.center, k);
    }
    this.camera.lookAt(this.target);
  }
}
