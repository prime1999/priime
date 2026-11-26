"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { useOS } from "@/lib/os-store";

const KEY = "priime:booted";
const DOTS = [0, 1, 2, 3, 4];

/** First visit only: five dots orbit while "priime" starts up. */
export default function BootScreen() {
  const { setPhase } = useOS();
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let booted = false;
    try {
      booted = !!sessionStorage.getItem(KEY);
    } catch {
      /* ignore */
    }
    if (booted) {
      setPhase("lock");
      return;
    }

    const ctx = gsap.context(() => {
      gsap.from(".boot-name", { opacity: 0, y: 10, duration: 0.7, ease: "power3.out" });
      gsap.to(".boot-orbit", {
        rotation: 360,
        duration: 1.7,
        ease: "power2.inOut",
        stagger: 0.14,
        repeat: -1,
        repeatDelay: 0.25,
        transformOrigin: "50% 50%",
      });
      gsap.delayedCall(2.8, () => finish());
    }, root);

    function finish() {
      try {
        sessionStorage.setItem(KEY, "1");
      } catch {
        /* ignore */
      }
      gsap.to(root.current, { opacity: 0, duration: 0.5, onComplete: () => setPhase("lock") });
    }

    return () => ctx.revert();
  }, [setPhase]);

  return (
    <div
      ref={root}
      onClick={() => setPhase("lock")}
      className="absolute inset-0 z-[100] flex cursor-pointer flex-col items-center justify-center gap-10 bg-black"
      role="status"
      aria-label="Starting"
    >
      <div className="relative size-14">
        {DOTS.map((i) => (
          <span key={i} className="boot-orbit absolute inset-0">
            <span className="absolute left-1/2 top-0 size-[7px] -translate-x-1/2 rounded-full bg-sun" />
          </span>
        ))}
      </div>
      <p className="boot-name font-display text-3xl font-semibold tracking-tight text-fog/90">
        priime
      </p>
    </div>
  );
}
