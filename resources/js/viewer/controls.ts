import { Euler, Quaternion, Vector3 } from 'three';

/**
 * Mutable view state kept outside React so gestures never trigger renders.
 *
 * Turntable model: yaw spins the tool about its own up axis, pitch tilts it toward/away from the viewer (clamped so it
 * never flips upside down and reverses the drag direction), roll is the two-finger twist. A sloppy diagonal swipe on a
 * phone therefore turns the tool predictably instead of tumbling it.
 */
export interface ViewState {
  yaw: number; pitch: number; roll: number;
  /** Fling speed in rad/s, decays after the finger lifts. */
  vYaw: number; vPitch: number;
  zoom: number; pan: Vector3; lastTouch: number; autoRotate: boolean; dragging: boolean;
}

const START = { yaw: -0.7, pitch: 0.35 };
const PITCH_MAX = Math.PI / 2;
const euler = new Euler(0, 0, 0, 'ZXY');

export const createViewState = (autoRotate: boolean): ViewState => ({
  ...START, roll: 0, vYaw: 0, vPitch: 0, zoom: 1, pan: new Vector3(), lastTouch: 0, autoRotate, dragging: false,
});
export const resetView = (v: ViewState) => {
  Object.assign(v, START, { roll: 0, vYaw: 0, vPitch: 0, zoom: 1 });
  v.pan.set(0, 0, 0);
};

/** Orientation for the model group: roll ∘ pitch ∘ yaw. */
export const quaternionOf = (v: ViewState, out: Quaternion) => out.setFromEuler(euler.set(v.pitch, v.yaw, v.roll, 'ZXY'));

const clampPitch = (p: number) => Math.max(-PITCH_MAX, Math.min(PITCH_MAX, p));

/** Rotate by an angle (radians) already scaled from the drag distance. */
export function rotateBy(v: ViewState, dYaw: number, dPitch: number) {
  v.yaw += dYaw;
  v.pitch = clampPitch(v.pitch + dPitch);
}
export const rollBy = (v: ViewState, rad: number) => { v.roll += rad; };
export const zoomBy = (v: ViewState, scale: number) => { v.zoom = Math.min(4, Math.max(0.5, v.zoom * scale)); };
export const panBy = (v: ViewState, dx: number, dy: number, k = 0.004) => {
  v.pan.x = Math.max(-1.5, Math.min(1.5, v.pan.x + dx * k));
  v.pan.y = Math.max(-1.5, Math.min(1.5, v.pan.y - dy * k));
};

/** Per-frame motion: fling momentum after release, then the idle auto-spin. */
export function step(v: ViewState, dt: number) {
  if (v.dragging) return;
  if (Math.abs(v.vYaw) > 0.01 || Math.abs(v.vPitch) > 0.01) {
    rotateBy(v, v.vYaw * dt, v.vPitch * dt);
    const decay = Math.exp(-4 * dt);
    v.vYaw *= decay; v.vPitch *= decay;
    v.lastTouch = Date.now();
    return;
  }
  v.vYaw = v.vPitch = 0;
  if (v.autoRotate && Date.now() - v.lastTouch > 2500) v.yaw += dt * 0.6;
}
