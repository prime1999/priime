"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import gsap from "gsap";
import {
  PiArrowLeftBold,
  PiArrowRightBold,
  PiArrowClockwiseBold,
  PiLockSimpleBold,
  PiMoonBold,
  PiPowerBold,
} from "react-icons/pi";
import { site } from "@/data/site";
import {
  enterFullscreen,
  isFullscreenSupported,
  toggleFullscreen,
} from "@/lib/fullscreen";
import { useNow } from "@/lib/hooks";
import { useOS } from "@/lib/os-store";

type View = "lock" | "signin";

/** Soft pills drifting behind the clock, like the lock screen reference. */
const PILLS = Array.from({ length: 13 }, (_, i) => ({
  left: `${8 + ((i * 37) % 84)}%`,
  top: `${38 + ((i * 53) % 42)}%`,
  w: 14 + ((i * 7) % 8),
  h: 26 + ((i * 11) % 14),
  rot: (i * 47) % 180,
}));

export default function LockScreen() {
  const { setPhase, sleep, shutdown, restart } = useOS();
  const now = useNow(1000);
  const root = useRef<HTMLDivElement>(null);
  const leaving = useRef(false);
  const swipeStart = useRef<number | null>(null);
  const [view, setView] = useState<View>("lock");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const unlock = () => {
    if (leaving.current) return;
    leaving.current = true;
    if (site.fullscreenOnSignIn) void enterFullscreen();
    setPhase("unlocking");

    gsap
      .timeline({ onComplete: () => setPhase("desktop") })
      .to(".lock-content", {
        y: -22,
        opacity: 0,
        duration: 0.35,
        ease: "power2.in",
      })
      .to(
        root.current,
        { yPercent: -100, duration: 0.8, ease: "power3.inOut" },
        "-=0.05",
      );
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!site.signIn.requirePassword) return unlock();
    if (password.trim() === String(new Date().getFullYear())) return unlock();

    setError("Incorrect password. Hint: it's the current year.");
    setPassword("");
    gsap.fromTo(
      ".signin-field",
      { x: -10 },
      { x: 0, duration: 0.5, ease: "elastic.out(1, 0.25)" },
    );
  };

  // Keys: Enter / Space continue from the lock view, F11 toggles full screen.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "F11" && isFullscreenSupported()) {
        event.preventDefault();
        void toggleFullscreen();
      } else if (
        view === "lock" &&
        (event.key === "Enter" || event.key === " ")
      ) {
        event.preventDefault();
        setView("signin");
      } else if (view === "signin" && event.key === "Escape") {
        setView("lock");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [view]);

  // Pills drift slowly. One calm loop, nothing more.
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>(".lock-pill").forEach((el, i) => {
        gsap.to(el, {
          y: gsap.utils.random(-22, 22),
          x: gsap.utils.random(-14, 14),
          rotation: `+=${gsap.utils.random(-25, 25)}`,
          duration: gsap.utils.random(5, 9),
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
          delay: i * 0.15,
        });
      });
    }, root);
    return () => ctx.revert();
  }, []);

  // Fade the view content in whenever it changes.
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        ".lock-content",
        { opacity: 0, y: 14 },
        {
          opacity: 1,
          y: 0,
          duration: 0.55,
          ease: "power3.out",
          clearProps: "all",
        },
      );
    }, root);
    return () => ctx.revert();
  }, [view]);

  const parts = now
    ? new Intl.DateTimeFormat([], { hour: "numeric", minute: "2-digit" })
        .formatToParts(now)
        .filter(
          (p) =>
            p.type !== "dayPeriod" &&
            !(p.type === "literal" && /\s/.test(p.value)),
        )
    : [];
  const time = parts.map((p) => p.value).join("");
  const date =
    now?.toLocaleDateString([], {
      weekday: "long",
      month: "long",
      day: "numeric",
    }) ?? "";

  const power =
    "grid size-[60px] place-items-center rounded-full border border-white/15 bg-white/10 outline-none backdrop-blur-xl transition-colors hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-sun";

  return (
    <div
      ref={root}
      onClick={() => view === "lock" && setView("signin")}
      onPointerDown={(e) => (swipeStart.current = e.clientY)}
      onPointerUp={(e) => {
        if (
          view === "lock" &&
          swipeStart.current !== null &&
          swipeStart.current - e.clientY > 60
        )
          setView("signin");
        swipeStart.current = null;
      }}
      className={`absolute inset-0 z-[90] overflow-hidden bg-black/50 backdrop-blur-2xl ${view === "lock" ? "cursor-pointer" : ""}`}
    >
      {/* drifting pills */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        {PILLS.map((p, i) => (
          <span
            key={i}
            className="lock-pill absolute rounded-full bg-white/[0.14]"
            style={{
              left: p.left,
              top: p.top,
              width: p.w,
              height: p.h,
              transform: `rotate(${p.rot}deg)`,
            }}
          />
        ))}
      </div>

      {view === "lock" ? (
        <div className="lock-content relative flex h-full flex-col items-center px-6 pb-9 pt-[8vh] text-center">
          <PiLockSimpleBold className="size-7 text-white/90" />
          <p className="mt-6 text-xl font-medium text-white/90 sm:text-2xl">
            {date}
          </p>
          <p className="mt-1 font-display text-[clamp(5.5rem,19vw,12rem)] font-light leading-none tracking-tight tabular-nums text-white [text-shadow:0_4px_30px_rgb(0_0_0/0.25)]">
            {time}
          </p>

          <div className="mt-auto flex flex-col items-center">
            <img
              src={site.avatar}
              alt={site.name}
              draggable={false}
              className="size-16 rounded-full object-cover ring-2 ring-white/70"
            />
            <p className="mt-5 text-lg font-medium text-white/90">
              Press Enter or Click to continue
            </p>
            {isFullscreenSupported() && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  void toggleFullscreen();
                }}
                className="mt-3 flex items-center gap-2 rounded-md px-2 py-1 text-sm text-white/60 outline-none hover:text-white/90 focus-visible:ring-2 focus-visible:ring-sun"
              >
                Press{" "}
                <kbd className="rounded-md border border-white/25 bg-white/10 px-2.5 py-0.5 text-xs">
                  F11
                </kbd>{" "}
                for Full Screen
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="lock-content relative flex h-full flex-col items-center px-6 pb-12 pt-[12vh] text-center">
          <button
            type="button"
            onClick={() => setView("lock")}
            className="absolute left-5 top-5 flex items-center gap-2 rounded-full border border-white/15 bg-white/10 py-2 pl-3 pr-5 text-sm font-medium outline-none backdrop-blur-xl hover:bg-white/20 focus-visible:ring-2 focus-visible:ring-sun"
          >
            <PiArrowLeftBold className="size-4" /> Back
          </button>

          <img
            src={site.avatar}
            alt={site.name}
            draggable={false}
            className="size-[170px] rounded-full object-cover ring-[3px] ring-white/40 ring-offset-[6px] ring-offset-white/10 sm:size-[190px]"
          />
          <h1 className="mt-8 font-nevera tracking-wide text-4xl font-semibold tracking-tight">
            {site.name}
          </h1>

          <form onSubmit={submit} className="mt-8 w-full max-w-[290px]">
            {site.signIn.requirePassword ? (
              <>
                <div className="signin-field flex h-[50px] items-center rounded-full border border-white/20 bg-white/10 pl-5 pr-1.5 backdrop-blur-xl focus-within:border-white/45">
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setError("");
                    }}
                    placeholder="Enter Password"
                    autoComplete="off"
                    autoFocus
                    aria-label="Password"
                    className="min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-white/60"
                  />
                  <button
                    type="submit"
                    aria-label="Sign in"
                    className="grid size-9 place-items-center rounded-full bg-white/25 outline-none transition-colors hover:bg-white/40 focus-visible:ring-2 focus-visible:ring-sun"
                  >
                    <PiArrowRightBold className="size-4" />
                  </button>
                </div>
                <p
                  role="status"
                  className={`mt-3 text-sm ${error ? "text-[#ffb4a3]" : "text-white/65"}`}
                >
                  {error || "Password is current year (e.g. 2026)"}
                </p>
              </>
            ) : (
              <button
                type="submit"
                autoFocus
                className="rounded-full bg-sun px-10 py-3 text-sm font-semibold text-[#1a1300] outline-none hover:brightness-110 focus-visible:ring-2 focus-visible:ring-white"
              >
                Sign in
              </button>
            )}
          </form>

          <div className="mt-auto flex gap-9 pt-10">
            {(
              [
                ["Sleep", PiMoonBold, sleep],
                ["Restart", PiArrowClockwiseBold, restart],
                ["Shut Down", PiPowerBold, shutdown],
              ] as const
            ).map(([label, Icon, action]) => (
              <button
                key={label}
                type="button"
                onClick={action}
                className="flex flex-col items-center gap-2.5 outline-none"
              >
                <span className={power}>
                  <Icon className="size-6" />
                </span>
                <span className="text-sm font-medium">{label}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
