import { useEffect, useRef, useState, type ReactNode } from "react";
import { gsap } from "gsap";
import { skyAt, skyStyle, prefersReducedMotion, type Sky } from "@/lib/sky";
import type { ArchScene } from "@/components/arch-scene";

/** The flat arch drawn in SVG: what shows before the 3D scene loads, and instead of it without WebGL. */
function FlatArch({ sky }: { sky: Sky }) {
  return (
    <svg viewBox="0 0 200 220" className="h-full w-auto" aria-hidden>
      <defs>
        <pattern id="jali" width="14" height="12" patternUnits="userSpaceOnUse">
          <path d="M7 1.5l1.6 3.2 3.4.5-2.5 2.4.6 3.4L7 9.4 3.9 11l.6-3.4L2 5.2l3.4-.5z" fill={sky.ground} opacity="0.55" />
        </pattern>
      </defs>
      <path d="M38 216V96a62 62 0 0 1 124 0v120z" fill={sky.stone} />
      <path d="M58 216V98a42 42 0 0 1 84 0v118z" fill={sky.stone} />
      <path d="M58 216V98a42 42 0 0 1 84 0v118z" fill="url(#jali)" />
      <rect x="28" y="208" width="144" height="12" fill={sky.stone} />
    </svg>
  );
}

/**
 * Full-bleed opening field for the Radar. The ground and sky colours follow the
 * salah period of the viewer's local hour; the 3D jali arch loads on top when
 * WebGL is there. Children (title, summary, action) sit in the sky.
 */
export function RadarHero({ children }: { children: ReactNode }) {
  const [sky, setSky] = useState<Sky>(() => skyAt(new Date()));
  const [live, setLive] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<ArchScene | null>(null);

  // Re-check the hour every minute so the sky turns while the page is open.
  useEffect(() => {
    const t = setInterval(() => {
      const next = skyAt(new Date());
      setSky((cur) => (cur.phase === next.phase ? cur : next));
    }, 60_000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    sceneRef.current?.setSky(sky);
  }, [sky]);

  useEffect(() => {
    let cancelled = false;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const probe = document.createElement("canvas");
    if (!(probe.getContext("webgl2") || probe.getContext("webgl"))) return;
    import("@/components/arch-scene")
      .then(({ mountArchScene }) => {
        if (cancelled) return;
        const reduced = prefersReducedMotion();
        sceneRef.current = mountArchScene(canvas, skyAt(new Date()), {
          reducedMotion: reduced,
          onReady: () => {
            setLive(true);
            if (!reduced) gsap.fromTo(canvas, { opacity: 0 }, { opacity: 1, duration: 1.2, ease: "power2.out" });
          },
        });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, []);

  return (
    <section
      className="relative -mt-4 mb-5 ml-[calc(50%-50vw)] w-screen overflow-hidden"
      style={{ ...skyStyle(sky), colorScheme: sky.dark ? "dark" : "light" }}
      data-sky={sky.phase}
      data-testid="radar-hero"
    >
      <div className="absolute inset-x-0 bottom-0 h-[22%] sm:h-[30%]" style={{ background: sky.ground }} />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 top-[50%] flex justify-center sm:left-[38%] sm:top-[6%]">
        {!live && (
          <div className="flex h-full items-end pb-[6%] sm:pb-[11%]">
            <div className="h-[82%]">
              <FlatArch sky={sky} />
            </div>
          </div>
        )}
      </div>
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-x-0 bottom-0 top-[46%] h-[54%] w-full sm:left-[30%] sm:top-0 sm:h-full sm:w-[70%]" aria-hidden />
      <div className="relative mx-auto flex h-[580px] max-w-[1080px] flex-col px-4 pt-7 sm:h-[460px] sm:justify-center sm:pt-0">
        <div className="max-w-[440px]">{children}</div>
      </div>
      <p className="absolute bottom-3 right-4 text-[12px]" style={{ color: sky.muted }} aria-live="polite">
        {sky.name} light
      </p>
    </section>
  );
}

/** A whole number that counts up once when it first shows, then follows changes. */
export function CountUp({ value, className }: { value: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion()) {
      el.textContent = String(value);
      shown.current = value;
      return;
    }
    const o = { v: shown.current };
    el.textContent = String(shown.current);
    const tw = gsap.to(o, {
      v: value,
      duration: shown.current === 0 ? 1.4 : 0.5,
      ease: "power2.out",
      onUpdate: () => {
        el.textContent = String(Math.round(o.v));
      },
      onComplete: () => {
        shown.current = value;
      },
    });
    return () => {
      shown.current = Math.round(o.v);
      tw.kill();
    };
  }, [value]);
  return (
    <span ref={ref} className={className}>
      {value}
    </span>
  );
}
