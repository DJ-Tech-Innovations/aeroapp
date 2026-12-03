import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Suspense, useEffect, useMemo, useRef } from 'react';
import { Quaternion, type Group } from 'three';
import type { Tool } from '@/shared';
import { createViewState, panBy, quaternionOf, resetView, rollBy, rotateBy, step, zoomBy, type ViewState } from './controls';
import { ToolModel } from './ToolModel';

export interface ToolViewerProps {
  tool: Tool;
  animation?: string | null;
  playing?: boolean;
  autoRotate?: boolean;
  showHotspots?: boolean;
  selectedHotspotId?: string | null;
  /** Only these hotspots are drawn (identify-the-part questions show just the target). */
  hotspotFilter?: string[];
  onHotspotPress?: (id: string) => void;
  /** Increment to reset orientation / zoom / pan. */
  resetKey?: number;
  className?: string;
  /** Lower detail for older phones (learner setting). */
  reduce3D?: boolean;
}

const CAM_Z = 2.35;

function Rig({ view, children }: { view: ViewState; children: React.ReactNode }) {
  const group = useRef<Group>(null);
  const q = useMemo(() => new Quaternion(), []);
  const { camera } = useThree();
  useFrame((_, dt) => {
    step(view, Math.min(dt, 0.05));
    const g = group.current;
    if (!g) return;
    g.quaternion.copy(quaternionOf(view, q));
    g.position.copy(view.pan);
    camera.position.z = CAM_Z / view.zoom;
  });
  return <group ref={group}>{children}</group>;
}

/** Movement (px) before a press counts as a drag rather than a tap; fingers wobble more than a mouse. */
const SLOP = { mouse: 3, touch: 8 } as const;
/** A swipe this much more horizontal than vertical (or vice versa) turns on one axis only. */
const AXIS_LOCK = 1.8;

interface Gesture { moved: boolean; pinched: boolean; lock: 'x' | 'y' | null; k: number; lastT: number; lastTap: { t: number; x: number; y: number } }

/**
 * GL view + pointer gestures. One finger/mouse drag turns the tool (turntable style, with momentum); two fingers pinch-zoom, twist to roll
 * and drag to pan; mouse wheel zooms; double-click/tap resets; a tap on an orange dot opens that hotspot.
 */
export default function ToolViewer({ tool, animation = null, playing = false, autoRotate = false, showHotspots = false, selectedHotspotId = null, hotspotFilter, onHotspotPress, resetKey = 0, className, reduce3D = false }: ToolViewerProps) {

  const view = useRef<ViewState>(createViewState(autoRotate)).current;
  const el = useRef<HTMLDivElement>(null);
  const ptrs = useRef(new Map<number, { x: number; y: number; sx: number; sy: number; touch: boolean }>());
  const two = useRef({ dist: 0, angle: 0, cx: 0, cy: 0 });
  const g = useRef<Gesture>({ moved: false, pinched: false, lock: null, k: 0.01, lastT: 0, lastTap: { t: 0, x: 0, y: 0 } }).current;

  useEffect(() => { view.autoRotate = autoRotate; }, [autoRotate, view]);
  useEffect(() => { if (resetKey > 0) resetView(view); }, [resetKey, view]);

  // wheel zoom needs a non-passive listener to stop the page from scrolling
  useEffect(() => {
    const node = el.current;
    if (!node) return;
    const onWheel = (e: WheelEvent) => { e.preventDefault(); view.lastTouch = Date.now(); zoomBy(view, Math.exp(-e.deltaY * 0.0015)); };
    node.addEventListener('wheel', onWheel, { passive: false });
    return () => node.removeEventListener('wheel', onWheel);
  }, [view]);

  const measure = () => {
    const [a, b] = [...ptrs.current.values()];
    return { dist: Math.hypot(b.x - a.x, b.y - a.y), angle: Math.atan2(b.y - a.y, b.x - a.x), cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2 };
  };
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    ptrs.current.set(e.pointerId, { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, touch: e.pointerType !== 'mouse' });
    view.vYaw = view.vPitch = 0; // catching the model stops a fling
    view.lastTouch = Date.now();
    if (ptrs.current.size === 1) {
      g.moved = false; g.pinched = false; g.lock = null; g.lastT = performance.now();
      // the same swipe turns the model about as far on a small phone as on a big tablet
      const w = el.current?.clientWidth ?? 400;
      g.k = Math.min(0.014, Math.max(0.008, 4.5 / w));
    } else if (ptrs.current.size === 2) {
      g.pinched = true; g.moved = true; view.dragging = true;
      two.current = measure();
    }
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const p = ptrs.current.get(e.pointerId);
    if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    view.lastTouch = Date.now();
    if (ptrs.current.size === 1) {
      if (g.pinched) { p.x = e.clientX; p.y = e.clientY; return; } // finger left over from a pinch: don't spin
      if (!g.moved) {
        const tx = e.clientX - p.sx, ty = e.clientY - p.sy;
        if (Math.hypot(tx, ty) < SLOP[p.touch ? 'touch' : 'mouse']) return; // let taps through to the hotspot raycaster
        g.moved = true; view.dragging = true;
        if (p.touch) g.lock = Math.abs(tx) > AXIS_LOCK * Math.abs(ty) ? 'x' : Math.abs(ty) > AXIS_LOCK * Math.abs(tx) ? 'y' : null;
        try { el.current?.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ }
      }
      const dYaw = g.lock === 'y' ? 0 : dx * g.k, dPitch = g.lock === 'x' ? 0 : dy * g.k;
      rotateBy(view, dYaw, dPitch);
      // fling speed, smoothed over the last few moves
      const now = performance.now(), dt = Math.max(1, now - g.lastT) / 1000;
      const cap = (v: number) => Math.max(-12, Math.min(12, v));
      view.vYaw = cap(0.6 * (dYaw / dt) + 0.4 * view.vYaw);
      view.vPitch = cap(0.6 * (dPitch / dt) + 0.4 * view.vPitch);
      g.lastT = now;
      p.x = e.clientX; p.y = e.clientY;
    } else if (ptrs.current.size === 2) {
      p.x = e.clientX; p.y = e.clientY;
      const m = measure(), prev = two.current;
      if (prev.dist > 0) zoomBy(view, m.dist / prev.dist);
      let da = m.angle - prev.angle;
      if (da > Math.PI) da -= 2 * Math.PI; else if (da < -Math.PI) da += 2 * Math.PI;
      rollBy(view, da);
      panBy(view, m.cx - prev.cx, m.cy - prev.cy);
      two.current = m;
    }
  };
  const end = (e: React.PointerEvent) => {
    const p = ptrs.current.get(e.pointerId);
    if (!p) return;
    ptrs.current.delete(e.pointerId);
    if (ptrs.current.size === 2) two.current = measure();
    else if (ptrs.current.size < 2) two.current.dist = 0;
    if (ptrs.current.size > 0) return;
    view.dragging = false;
    // no fling after a pinch, a cancel, or when the finger paused before lifting
    if (g.pinched || e.type !== 'pointerup' || performance.now() - g.lastT > 80) view.vYaw = view.vPitch = 0;
    // double-tap resets (touch browsers don't reliably send dblclick)
    if (p.touch && !g.moved && e.type === 'pointerup') {
      const now = performance.now(), last = g.lastTap;
      if (now - last.t < 320 && Math.hypot(e.clientX - last.x, e.clientY - last.y) < 30) { resetView(view); g.lastTap = { t: 0, x: 0, y: 0 }; }
      else g.lastTap = { t: now, x: e.clientX, y: e.clientY };
    }
  };

  const hotspots = useMemo(() => (hotspotFilter ? tool.model3d.hotspots.filter((h) => hotspotFilter.includes(h.id)) : tool.model3d.hotspots), [tool, hotspotFilter]);

  return (
    <div
      ref={el}
      className={className ?? 'h-full w-full'}
      style={{ touchAction: 'none', cursor: 'grab', userSelect: 'none', WebkitUserSelect: 'none', WebkitTouchCallout: 'none' }}
      onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={end} onPointerCancel={end}
      onPointerLeave={(e) => { if (e.pointerType === 'mouse') end(e); }}
      onLostPointerCapture={(e) => { if (e.target === e.currentTarget) end(e); }}
      onDoubleClick={() => { view.lastTouch = Date.now(); resetView(view); }}
      onContextMenu={(e) => e.preventDefault()}
      role="img"
      aria-label={`3D model of ${tool.name}. Drag to rotate, pinch or scroll to zoom, double-tap to reset.`}
    >
      <Canvas camera={{ position: [0, 0, CAM_Z], fov: 42 }} dpr={reduce3D ? 1 : [1, 2]} gl={{ antialias: !reduce3D, powerPreference: 'high-performance' }}>
        <ambientLight intensity={0.9} />
        <directionalLight position={[3, 4, 5]} intensity={2.2} />
        <directionalLight position={[-4, -2, -3]} intensity={0.8} color="#7FA8FF" />
        <Suspense fallback={null}>
          <Rig view={view}>
            <ToolModel file={tool.model3d.file} fallback={tool.model3d.fallback} brand={tool.brand} animation={animation} playing={playing} lowQuality={reduce3D}
              hotspots={hotspots} showHotspots={showHotspots} selectedHotspotId={selectedHotspotId} onHotspot={onHotspotPress} />
          </Rig>
        </Suspense>
      </Canvas>
    </div>
  );
}
