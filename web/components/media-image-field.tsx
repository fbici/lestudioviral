"use client";
import { useRef, useState } from "react";
import { Icon } from "./ui/icon";
import { contentUrl } from "../features/site-content/schema";
type Asset = { id: string; url: string; fileName: string; mimeType: string };
export function MediaImageField({
  label,
  allowUrl = true,
  value,
  onChange,
  onBusy,
}: {
  label: string;
  allowUrl?: boolean;
  value: string;
  onChange: (url: string, id?: string) => void;
  onBusy?: (busy: boolean) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [assets, setAssets] = useState<Asset[] | null>(null);
  async function upload(file?: File) {
    if (!file) return;
    setError("");
    if (
      !/^image\/(png|jpeg|webp|avif)$/.test(file.type) ||
      file.size > 10 * 1024 * 1024
    ) {
      setError("Image JPEG, PNG, WebP ou AVIF, 10 Mo maximum.");
      return;
    }
    setBusy(true);
    onBusy?.(true);
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("altFr", label);
      const r = await fetch("/api/admin/media", {
        method: "POST",
        credentials: "include",
        body: form,
      });
      const d = (await r.json()) as {
        id?: string;
        key?: string;
        error?: string;
      };
      if (!r.ok || !d.id || !d.key)
        throw new Error(d.error || "Import impossible.");
      onChange(
        `/api/media/${d.key.split("/").map(encodeURIComponent).join("/")}`,
        d.id,
      );
      setAssets(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Import impossible.");
    } finally {
      setBusy(false);
      onBusy?.(false);
      if (input.current) input.current.value = "";
    }
  }
  async function library() {
    setError("");
    if (assets) {
      setAssets(null);
      return;
    }
    setBusy(true);
    onBusy?.(true);
    try {
      const r = await fetch("/api/admin/media", {
        cache: "no-store",
        credentials: "include",
      });
      const d = (await r.json()) as { items?: Asset[]; error?: string };
      if (!r.ok) throw new Error(d.error || "Médiathèque indisponible.");
      setAssets((d.items ?? []).filter((a) => a.mimeType.startsWith("image/")));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Chargement impossible.");
    } finally {
      setBusy(false);
      onBusy?.(false);
    }
  }
  return (
    <fieldset className="media-image-field">
      <legend>{label}</legend>
      <div className="media-image-field__preview">
        {contentUrl(value, true) ? (
          <img src={value} alt={`Aperçu : ${label}`} />
        ) : (
          <Icon name="image" width="35" height="35" />
        )}
      </div>
      <div className="cms-button-row">
        <button
          className="contact-submit"
          type="button"
          disabled={busy}
          onClick={() => input.current?.click()}
        >
          {busy ? "Chargement…" : "Importer une image"}
        </button>
        <button
          className="admin-secondary"
          type="button"
          disabled={busy}
          onClick={() => void library()}
        >
          Médiathèque
        </button>
        {value && (
          <button
            className="admin-secondary"
            type="button"
            disabled={busy}
            onClick={() => onChange("", "")}
          >
            Retirer
          </button>
        )}
      </div>
      <input
        ref={input}
        type="file"
        hidden
        accept="image/png,image/jpeg,image/webp,image/avif"
        aria-label={`Importer : ${label}`}
        onChange={(e) => void upload(e.target.files?.[0])}
      />
      {allowUrl && (
        <details className="cms-url-alternative">
          <summary>Utiliser une URL (facultatif)</summary>
          <input
            value={value}
            maxLength={1500}
            aria-label={`URL : ${label}`}
            onChange={(e) => onChange(e.target.value, "")}
          />
        </details>
      )}
      {assets && (
        <div className="cms-media-choices">
          {assets.length ? (
            assets.map((a) => (
              <button
                key={a.id}
                type="button"
                onClick={() => {
                  onChange(a.url, a.id);
                  setAssets(null);
                }}
              >
                <img src={a.url} alt="" />
                <span>{a.fileName}</span>
              </button>
            ))
          ) : (
            <p>Aucune image. Importez votre premier visuel.</p>
          )}
        </div>
      )}
      {error && (
        <p role="alert" className="contact-notice contact-notice--error">
          {error}
        </p>
      )}
    </fieldset>
  );
}
