"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";

export function MobileSiteDrawer({
  links,
  pathname,
  english,
  alternateHref,
  onClose,
}: {
  links: { href: string; label: string }[];
  pathname: string;
  english: boolean;
  alternateHref: string;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const node = dialog.current;
    if (!node) return;
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    const rootOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    node.showModal();
    const wide = window.matchMedia("(min-width: 961px)");
    const resized = () => {
      if (wide.matches) onClose();
    };
    wide.addEventListener("change", resized);
    resized();
    return () => {
      wide.removeEventListener("change", resized);
      node.close();
      document.body.style.overflow = overflow;
      document.documentElement.style.overflow = rootOverflow;
      previous?.focus({ preventScroll: true });
    };
  }, [onClose]);
  return (
    <dialog
      ref={dialog}
      className="mobile-site-drawer"
      aria-label={english ? "Mobile menu" : "Menu mobile"}
      onKeyDown={(event) => {
        if (event.key !== "Tab") return;
        const nodes = event.currentTarget.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex="0"]',
        );
        const first = nodes[0],
          last = nodes[nodes.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const box = event.currentTarget.getBoundingClientRect();
        if (
          event.clientX < box.left ||
          event.clientX > box.right ||
          event.clientY < box.top ||
          event.clientY > box.bottom
        )
          onClose();
      }}
    >
      <div className="mobile-site-drawer__heading">
        <span>Menu</span>
        <button
          type="button"
          onClick={onClose}
          autoFocus
          aria-label={english ? "Close menu" : "Fermer le menu"}
        >
          ×
        </button>
      </div>
      <nav
        className="mobile-site-navigation"
        id="mobile-site-navigation"
        aria-label={english ? "Mobile navigation" : "Navigation mobile"}
      >
        {links.map(({ href, label }) => (
          <Link
            key={href}
            href={href}
            onClick={onClose}
            aria-current={
              pathname === href ||
              (href !== "/" &&
                href !== "/en" &&
                pathname.startsWith(`${href}/`))
                ? "page"
                : undefined
            }
          >
            {label}
            <span aria-hidden="true">↗</span>
          </Link>
        ))}
        <Link href={english ? "/en/contact" : "/contact"} onClick={onClose}>
          Contact<span aria-hidden="true">↗</span>
        </Link>
        <Link
          href={alternateHref}
          lang={english ? "fr" : "en"}
          onClick={onClose}
        >
          {english ? "Français" : "English"}
          <span aria-hidden="true">↗</span>
        </Link>
      </nav>
    </dialog>
  );
}
