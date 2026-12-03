import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { toast } from 'sonner';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Button, cn, Icon } from '@/components/ui';

/**
 * Guided tours: a spotlight that dims the page, lights up one section at a time and explains it in a small card.
 *
 * - Mark a section with `data-tour="some-id"` and point a step at it with `target: 'some-id'`. A step without a
 *   target is a centred card (good for a welcome or a summary).
 * - Steps whose section isn't on screen (no permission, phone vs. tablet layout, still empty) are skipped, so one
 *   tour works for every role and screen size.
 * - Each screen's tour runs once per user, the first time they open it. Users can replay it with the help button and
 *   turn tips off or back on in settings. Preferences are kept per user on this device (works offline).
 */

export interface TourStep {
    /** `data-tour` id of the section to light up. Omit for a centred card. */
    target?: string;
    title: string;
    body: ReactNode;
    icon?: string;
}
export interface Tour { id: string; steps: TourStep[] }

interface Prefs { off: boolean; seen: string[] }
interface Active { tour: Tour; index: number; user: string }
interface TourState {
    users: Record<string, Prefs>;
    active: Active | null;
    start: (tour: Tour, user: string, force?: boolean) => void;
    go: (index: number) => void;
    /** Close the tour and remember it was seen. */
    close: () => void;
    setEnabled: (user: string, on: boolean) => void;
    /** Forget which tours were seen, so every screen explains itself again. */
    replayAll: (user: string) => void;
}

const NO_PREFS: Prefs = { off: false, seen: [] };
const prefsOf = (s: Pick<TourState, 'users'>, user: string) => s.users[user] ?? NO_PREFS;

export const useTour = create<TourState>()(
    persist(
        (set, get) => ({
            users: {},
            active: null,
            start: (tour, user, force = false) => {
                const p = prefsOf(get(), user);
                if (!force && (p.off || p.seen.includes(tour.id))) return;
                // Keep only steps whose section is on screen for this person, so "Step 3 of 6" never skips numbers.
                const steps = tour.steps.filter((s) => !s.target || findTarget(s.target));
                if (!steps.length) return;
                set({ active: { tour: { ...tour, steps }, index: 0, user } });
            },
            go: (index) => set((s) => (s.active ? { active: { ...s.active, index } } : s)),
            close: () => set((s) => {
                if (!s.active) return s;
                const { tour, user } = s.active;
                const p = prefsOf(s, user);
                return { active: null, users: { ...s.users, [user]: { ...p, seen: p.seen.includes(tour.id) ? p.seen : [...p.seen, tour.id] } } };
            }),
            // Turning tips back on also resets them: the person asked to see them, so the next screen shows its tips.
            setEnabled: (user, on) => set((s) => ({ users: { ...s.users, [user]: on ? { off: false, seen: [] } : { ...prefsOf(s, user), off: true } }, active: on ? s.active : null })),
            replayAll: (user) => set((s) => ({ users: { ...s.users, [user]: { off: false, seen: [] } } })),
        }),
        { name: 'aeroapp.tour', partialize: (s) => ({ users: s.users }) as TourState },
    ),
);

/** Whether tips are on for this user. */
export const useTipsEnabled = (user: string | undefined) => useTour((s) => (user ? !prefsOf(s, user).off : true));

/** Starts `tour` the first time this user opens the screen (if tips are on). */
export function useAutoTour(tour: Tour | null | undefined, user: string | undefined, ready = true) {
    const id = tour?.id;
    useEffect(() => {
        if (!tour || !user || !ready) return;
        // A short pause lets the screen render and settle before it is dimmed.
        const t = setTimeout(() => { if (!useTour.getState().active) useTour.getState().start(tour, user); }, 700);
        return () => clearTimeout(t);
    }, [id, user, ready]); // eslint-disable-line react-hooks/exhaustive-deps
}

/* ───────────── Overlay ───────────── */

const PAD = 8; // breathing room around the lit section
const GAP = 14; // between the section and the card
const EDGE = 12; // keep the card off the screen edges

function findTarget(id: string): HTMLElement | null {
    for (const el of document.querySelectorAll<HTMLElement>(`[data-tour~="${id}"]`)) {
        const r = el.getBoundingClientRect();
        if (r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden') return el;
    }
    return null;
}

type Box = { top: number; left: number; width: number; height: number };
const sameBox = (a: Box | null, b: Box | null) => !!a && !!b && Math.abs(a.top - b.top) < 0.5 && Math.abs(a.left - b.left) < 0.5 && Math.abs(a.width - b.width) < 0.5 && Math.abs(a.height - b.height) < 0.5;

/** Where the card goes: below, above, beside, or (if nothing fits, e.g. a tall section on a phone) docked at the bottom. */
function placeCard(hole: Box | null, card: { width: number; height: number }) {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    if (!hole) return { top: Math.max(EDGE, (vh - card.height) / 2), left: Math.max(EDGE, (vw - card.width) / 2) };
    const clampX = (x: number) => Math.min(Math.max(EDGE, x), vw - card.width - EDGE);
    const clampY = (y: number) => Math.min(Math.max(EDGE, y), vh - card.height - EDGE);
    const centerX = hole.left + hole.width / 2 - card.width / 2;
    const centerY = hole.top + hole.height / 2 - card.height / 2;
    const below = vh - (hole.top + hole.height) - GAP;
    const above = hole.top - GAP;
    const right = vw - (hole.left + hole.width) - GAP;
    const left = hole.left - GAP;
    if (below >= card.height + EDGE) return { top: hole.top + hole.height + GAP, left: clampX(centerX) };
    if (above >= card.height + EDGE) return { top: hole.top - GAP - card.height, left: clampX(centerX) };
    if (right >= card.width + EDGE) return { top: clampY(centerY), left: hole.left + hole.width + GAP };
    if (left >= card.width + EDGE) return { top: clampY(centerY), left: hole.left - GAP - card.width };
    // Nothing fits: dock on the side of the screen away from the section's middle.
    const dockBottom = hole.top + hole.height / 2 < vh / 2;
    return { top: dockBottom ? vh - card.height - EDGE : EDGE, left: clampX((vw - card.width) / 2) };
}

/** Mount once per app. Renders the active tour, if any. */
export function TourOverlay() {
    const active = useTour((s) => s.active);
    return active ? createPortal(<TourLayer key={active.tour.id} active={active} />, document.body) : null;
}

function TourLayer({ active }: { active: Active }) {
    const { tour, index, user } = active;
    const step = tour.steps[index];
    const [hole, setHole] = useState<Box | null>(null);
    const [resolved, setResolved] = useState<number | null>(null); // the step index whose target lookup finished
    const [cardSize, setCardSize] = useState({ width: 360, height: 220 });
    const dir = useRef<1 | -1>(1);
    const target = useRef<HTMLElement | null>(null);
    const cardRef = useRef<HTMLDivElement>(null);
    const nextRef = useRef<HTMLButtonElement>(null);

    const last = index === tour.steps.length - 1;
    const close = () => useTour.getState().close();
    const move = (d: 1 | -1) => {
        const to = index + d;
        if (to < 0) return;
        if (to >= tour.steps.length) return close();
        dir.current = d;
        useTour.getState().go(to);
    };

    // Find this step's section (it may still be rendering), bring it into view, or skip the step if it never shows.
    useEffect(() => {
        target.current = null;
        setResolved(null);
        if (!step.target) { setHole(null); setResolved(index); return; }
        let tries = 0;
        const t = setInterval(() => {
            const el = findTarget(step.target!);
            if (el) {
                clearInterval(t);
                target.current = el;
                const r = el.getBoundingClientRect();
                if (r.top < 72 || r.bottom > window.innerHeight - 24) el.scrollIntoView({ block: 'center', behavior: 'smooth' });
                setResolved(index);
            } else if (++tries > 15) {
                clearInterval(t);
                const to = index + dir.current;
                if (to < 0 || to >= tour.steps.length) close(); else useTour.getState().go(to);
            }
        }, 100);
        return () => clearInterval(t);
    }, [index]); // eslint-disable-line react-hooks/exhaustive-deps

    // Follow the section while the page scrolls, resizes or animates.
    useEffect(() => {
        let raf = 0;
        let prev: Box | null = null;
        const tick = () => {
            const el = target.current;
            if (el && el.isConnected) {
                const r = el.getBoundingClientRect();
                const box = { top: r.top - PAD, left: r.left - PAD, width: r.width + PAD * 2, height: r.height + PAD * 2 };
                if (!sameBox(prev, box)) { prev = box; setHole(box); }
            }
            raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(raf);
    }, []);

    useLayoutEffect(() => {
        const el = cardRef.current;
        if (el) setCardSize((s) => (s.width === el.offsetWidth && s.height === el.offsetHeight ? s : { width: el.offsetWidth, height: el.offsetHeight }));
    });

    useEffect(() => { if (resolved === index) nextRef.current?.focus({ preventScroll: true }); }, [resolved, index]);

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') { e.preventDefault(); close(); }
            else if (e.key === 'ArrowRight') { e.preventDefault(); move(1); }
            else if (e.key === 'ArrowLeft') { e.preventDefault(); move(-1); }
        };
        window.addEventListener('keydown', onKey, true);
        return () => window.removeEventListener('keydown', onKey, true);
    });

    const ready = resolved === index;
    const lit = ready && step.target ? hole : null;
    const pos = placeCard(lit, cardSize);
    const titleId = `tour-title-${tour.id}`;

    return (
        <div className="fixed inset-0 z-[1000]" role="presentation">
            {/* Blocks clicks on the page so a stray tap can't navigate away mid-tour. */}
            <div className="absolute inset-0" onClick={(e) => e.stopPropagation()} />
            {lit ? (
                <div aria-hidden className="pointer-events-none fixed rounded-2xl ring-2 ring-primary transition-all duration-300 ease-out"
                    style={{ top: lit.top, left: lit.left, width: lit.width, height: lit.height, boxShadow: '0 0 0 9999px rgba(2, 6, 23, 0.68), 0 0 0 6px rgba(59, 130, 246, 0.25)' }} />
            ) : <div aria-hidden className="pointer-events-none fixed inset-0 bg-slate-950/70 transition-opacity duration-300" />}

            <div ref={cardRef} role="dialog" aria-modal="true" aria-labelledby={titleId}
                className={cn('fixed w-[min(360px,calc(100vw-24px))] rounded-2xl border border-border bg-surface p-5 text-text shadow-2xl transition-[top,left,opacity] duration-300 ease-out', ready ? 'opacity-100' : 'opacity-0')}
                style={{ top: pos.top, left: pos.left }}>
                <div className="mb-3 flex items-center gap-3">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary-soft-fg"><Icon name={step.icon ?? (step.target ? 'bulb' : 'compass-alt')} /></span>
                    <p className="flex-1 text-xs font-semibold uppercase tracking-wide text-muted">Step {index + 1} of {tour.steps.length}</p>
                    <button type="button" onClick={close} className="rounded-lg p-1.5 text-muted hover:bg-surface-2 hover:text-text" aria-label="Skip the tour"><Icon name="cross-small" /></button>
                </div>
                <h2 id={titleId} aria-live="polite" className="text-lg font-bold leading-snug text-text">{step.title}</h2>
                <div className="mt-1.5 text-sm leading-relaxed text-text-2">{step.body}</div>

                <div className="mt-4 flex justify-center gap-1.5" aria-hidden>
                    {tour.steps.map((_, i) => <span key={i} className={cn('h-1.5 rounded-full transition-all', i === index ? 'w-5 bg-primary' : 'w-1.5 bg-border-strong')} />)}
                </div>

                <div className="mt-4 flex items-center gap-2">
                    {index === 0
                        ? <button type="button" onClick={() => { useTour.getState().setEnabled(user, false); toast('Tips are off', { description: 'Turn them back on any time in Settings.' }); }} className="text-xs font-medium text-muted underline-offset-2 hover:text-text hover:underline">Don't show tips</button>
                        : <Button variant="ghost" size="sm" icon="arrow-left" onClick={() => move(-1)}>Back</Button>}
                    <span className="flex-1" />
                    {!last ? <Button variant="ghost" size="sm" onClick={close}>Skip</Button> : null}
                    <Button ref={nextRef} size="sm" iconRight={last ? 'check' : 'arrow-right'} onClick={() => move(1)}>{last ? 'Got it' : 'Next'}</Button>
                </div>
            </div>
        </div>
    );
}
