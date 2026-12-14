"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
const privateRoot = "/bureau-prive-lsv-7c2a91e4f683b6d0";
const cardSelector =
  ".lux-capability,.lux-project-card,.home-discovery-card,.managed-cards article,.lux-expertise-card,.creator-shop-card,.journal-card,.public-article-cover,.case-related-card,.lux-values article";
export function PublicMotion() {
  const path = usePathname(),
    [showTop, setShowTop] = useState(false);
  const progress = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (path.startsWith(privateRoot)) return;
    const root = document.querySelector<HTMLElement>("#site-content main");
    if (
      !root ||
      !("IntersectionObserver" in window) ||
      !Element.prototype.animate
    )
      return;
    const preference = matchMedia("(prefers-reduced-motion: reduce)"),
      fine = matchMedia("(hover: hover) and (pointer: fine)");
    let disabled = preference.matches,
      scanFrame = 0,
      pointerFrame = 0,
      scrollFrame = 0,
      current: HTMLElement | null = null,
      stopped = false;
    const animations = new Set<Animation>(),
      seen = new WeakSet<Element>(),
      cards = new Set<HTMLElement>();
    function cancel() {
      for (const animation of animations) animation.cancel();
      animations.clear();
    }
    function resetCard() {
      if (current) {
        current.style.removeProperty("--tilt-x");
        current.style.removeProperty("--tilt-y");
        current = null;
      }
    }
    function updatePreference() {
      disabled = preference.matches;
      if (disabled) {
        cancel();
        resetCard();
      }
    }
    const observer = new IntersectionObserver(
      (entries) => {
        let index = 0;
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          observer.unobserve(entry.target);
          if (disabled || stopped) continue;
          const element = entry.target as HTMLElement;
          if (element.getBoundingClientRect().height > innerHeight * 1.6)
            continue;
          const card = element.classList.contains("lsv-hover-card");
          const animation = element.animate(
            [
              {
                opacity: 0,
                transform: `translate3d(0,${card ? 28 : 20}px,0)`,
                filter: "blur(3px)",
              },
              {
                opacity: 1,
                transform: "translate3d(0,0,0)",
                filter: "blur(0px)",
              },
            ],
            {
              duration: card ? 680 : 760,
              delay: Math.min(index++ * 55, 220),
              easing: "cubic-bezier(.16,1,.3,1)",
            },
          );
          animations.add(animation);
          animation.finished
            .catch(() => {})
            .finally(() => animations.delete(animation));
        }
      },
      { threshold: 0.09, rootMargin: "0px 0px -20px 0px" },
    );
    function scan() {
      scanFrame = 0;
      if (stopped) return;
      root!.querySelectorAll<HTMLElement>(cardSelector).forEach((el) => {
        el.classList.add("lsv-hover-card");
        cards.add(el);
      });
      root!
        .querySelectorAll<HTMLElement>(
          `${cardSelector},:scope > section,:scope > header,.managed-section,.home-discoveries>section,.lux-home__intro,.lux-home__projects,.lux-home__closing,.public-article-header,.public-article-body h2`,
        )
        .forEach((el) => {
          if (!seen.has(el)) {
            seen.add(el);
            observer.observe(el);
          }
        });
    }
    const mutation = new MutationObserver(() => {
      if (!scanFrame) scanFrame = requestAnimationFrame(scan);
    });
    mutation.observe(root, { childList: true, subtree: true });
    scan();
    function pointer(event: PointerEvent) {
      if (disabled || !fine.matches || event.pointerType !== "mouse") return;
      const target = event.target as Element;
      const card = target.closest<HTMLElement>(".lsv-hover-card");
      if (!card) {
        resetCard();
        return;
      }
      if (current !== card) {
        resetCard();
        current = card;
      }
      const x = event.clientX,
        y = event.clientY;
      cancelAnimationFrame(pointerFrame);
      pointerFrame = requestAnimationFrame(() => {
        if (!current || disabled) return;
        const bounds = current.getBoundingClientRect();
        const px = Math.max(0, Math.min(1, (x - bounds.left) / bounds.width)),
          py = Math.max(0, Math.min(1, (y - bounds.top) / bounds.height));
        current.style.setProperty("--spot-x", `${px * 100}%`);
        current.style.setProperty("--spot-y", `${py * 100}%`);
        current.style.setProperty("--tilt-x", `${(0.5 - py) * 4}deg`);
        current.style.setProperty("--tilt-y", `${(px - 0.5) * 5}deg`);
      });
    }
    function leave(event: PointerEvent) {
      if (
        current &&
        (!event.relatedTarget || !current.contains(event.relatedTarget as Node))
      )
        resetCard();
    }
    function scroll() {
      if (scrollFrame) return;
      scrollFrame = requestAnimationFrame(() => {
        scrollFrame = 0;
        const range = document.documentElement.scrollHeight - innerHeight;
        const ratio = range > 0 ? Math.max(0, Math.min(1, scrollY / range)) : 0;
        progress.current?.style.setProperty("transform", `scaleX(${ratio})`);
        setShowTop(scrollY > 650);
      });
    }
    root.addEventListener("pointermove", pointer, { passive: true });
    root.addEventListener("pointerout", leave, { passive: true });
    window.addEventListener("scroll", scroll, { passive: true });
    window.addEventListener("resize", scroll);
    preference.addEventListener("change", updatePreference);
    scroll();
    return () => {
      stopped = true;
      observer.disconnect();
      mutation.disconnect();
      cancel();
      resetCard();
      for (const el of cards) {
        el.classList.remove("lsv-hover-card");
        el.style.removeProperty("--spot-x");
        el.style.removeProperty("--spot-y");
      }
      cancelAnimationFrame(scanFrame);
      cancelAnimationFrame(pointerFrame);
      cancelAnimationFrame(scrollFrame);
      root.removeEventListener("pointermove", pointer);
      root.removeEventListener("pointerout", leave);
      window.removeEventListener("scroll", scroll);
      window.removeEventListener("resize", scroll);
      preference.removeEventListener("change", updatePreference);
    };
  }, [path]);
  if (path.startsWith(privateRoot)) return null;
  return (
    <>
      <div className="lsv-scroll-progress" aria-hidden="true">
        <div ref={progress} />
      </div>
      <button
        type="button"
        className={`lsv-back-top${showTop ? " is-visible" : ""}`}
        aria-label="Revenir en haut de la page"
        tabIndex={showTop ? 0 : -1}
        onClick={() =>
          window.scrollTo({
            top: 0,
            behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
              ? "auto"
              : "smooth",
          })
        }
      >
        <span aria-hidden="true">↑</span>
      </button>
    </>
  );
}
