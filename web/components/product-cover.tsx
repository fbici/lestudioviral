"use client";
import { useState } from "react";
import { Icon } from "./ui/icon";
export function ProductCover({
  src,
  candidates = [],
  alt,
  fallback,
}: {
  src?: string | null;
  candidates?: string[];
  alt: string;
  fallback: string;
}) {
  const [failed, setFailed] = useState<string[]>([]);
  const next = [
    ...new Set(
      [src, ...candidates].filter((value): value is string => !!value),
    ),
  ].find((value) => !failed.includes(value));
  return next ? (
    <img
      src={next}
      alt={alt}
      loading="lazy"
      onError={() => setFailed((old) => [...old, next])}
    />
  ) : (
    <div className="product-tile__no-cover">
      <Icon name="book" width="54" height="54" />
      <span>{fallback}</span>
    </div>
  );
}
