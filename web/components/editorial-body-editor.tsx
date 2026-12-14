"use client";
import { useEffect, useRef, useState } from "react";
import { Icon } from "./ui/icon";
import { MarkdownContent } from "./markdown-content";
const commands = [
  { label: "Gras", text: "B", before: "**", after: "**" },
  { label: "Italique", text: "I", before: "*", after: "*" },
  { label: "Titre de section", text: "H2", before: "\n\n## ", after: "\n\n" },
  { label: "Sous-titre", text: "H3", before: "\n\n### ", after: "\n\n" },
  { label: "Citation", text: "❞", before: "\n\n> ", after: "\n\n" },
  { label: "Lien", text: "↗", before: "[", after: "](https://example.com)" },
  { label: "Liste", text: "☷", before: "\n\n- ", after: "\n\n" },
];
export function EditorialBodyEditor({
  defaultValue = "",
  name = "body",
  maxLength = 50000,
  required = true,
  onChangeValue,
}: {
  defaultValue?: string;
  name?: string;
  maxLength?: number;
  required?: boolean;
  onChangeValue?: (value: string) => void;
}) {
  const [value, setValue] = useState(defaultValue),
    [preview, setPreview] = useState(false),
    [uploading, setUploading] = useState(false),
    [error, setError] = useState("");
  useEffect(() => {
    onChangeValue?.(value);
  }, [value]);
  const area = useRef<HTMLTextAreaElement>(null),
    file = useRef<HTMLInputElement>(null);
  function insert(before: string, after = "", placeholder = "Votre texte") {
    const input = area.current;
    if (!input) return;
    const start = input.selectionStart,
      end = input.selectionEnd,
      selected = value.slice(start, end) || placeholder;
    const next =
      value.slice(0, start) + before + selected + after + value.slice(end);
    if (next.length > maxLength) {
      setError("La limite de caractères serait dépassée.");
      return;
    }
    setValue(next);
    setError("");
    requestAnimationFrame(() => {
      input.focus();
      input.setSelectionRange(
        start + before.length,
        start + before.length + selected.length,
      );
    });
  }
  async function upload(image: File | undefined) {
    if (!image) return;
    if (
      !/^image\/(jpeg|png|webp|avif)$/.test(image.type) ||
      image.size > 10 * 1024 * 1024
    ) {
      setError("Importez une image JPEG, PNG, WebP ou AVIF de moins de 10 Mo.");
      return;
    }
    setUploading(true);
    setError("");
    try {
      const form = new FormData();
      form.append("file", image);
      form.append("altFr", image.name.replace(/\.[^.]+$/, ""));
      const response = await fetch("/api/admin/media", {
        method: "POST",
        credentials: "include",
        body: form,
      });
      const result = (await response.json()) as {
        key?: string;
        error?: string;
      };
      if (!response.ok || !result.key)
        throw new Error(result.error || "L’image n’a pas pu être importée.");
      const url = `/api/media/${result.key.split("/").map(encodeURIComponent).join("/")}`;
      const snippet = `\n\n![Description de l’image](${url})\n\n`;
      setValue((current) => current + snippet);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Import impossible.");
    } finally {
      setUploading(false);
      if (file.current) file.current.value = "";
    }
  }
  return (
    <div className="editorial-body-field">
      <label htmlFor={`editor-${name}`}>Contenu de l’article</label>
      <div className="editorial-body-editor">
        <div
          className="editorial-toolbar"
          role="toolbar"
          aria-label="Mise en forme du contenu"
        >
          {commands.map((command) => (
            <button
              type="button"
              key={command.label}
              aria-label={command.label}
              title={command.label}
              onClick={() => insert(command.before, command.after)}
            >
              {command.text}
            </button>
          ))}
          <button
            type="button"
            aria-label="Insérer une image par URL"
            title="Insérer une image par URL"
            onClick={() =>
              insert(
                "\n\n![",
                "](https://exemple.com/image.jpg)\n\n",
                "Description de l’image",
              )
            }
          >
            <Icon name="image" width="18" height="18" />
          </button>
          <button
            type="button"
            className="editorial-preview-button"
            aria-pressed={preview}
            onClick={() => setPreview(!preview)}
          >
            {preview ? "Masquer l’aperçu" : "Aperçu"}
          </button>
        </div>
        <textarea
          ref={area}
          id={`editor-${name}`}
          name={name}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          rows={15}
          maxLength={maxLength}
          minLength={required ? 10 : undefined}
          required={required}
          aria-describedby={`editor-help-${name}`}
          placeholder="Écrivez votre histoire…"
        />
        {preview && (
          <section
            className="editorial-body-preview"
            aria-label="Aperçu de l’article"
          >
            <span>APERÇU DU RENDU PUBLIC</span>
            {value.trim() ? (
              <MarkdownContent text={value} />
            ) : (
              <p>Votre contenu apparaîtra ici.</p>
            )}
          </section>
        )}
      </div>
      <div className="editorial-editor-meta" id={`editor-help-${name}`}>
        <span>
          Markdown sécurisé · {value.trim().split(/\s+/).filter(Boolean).length}{" "}
          mots
        </span>
        <span>
          {value.length.toLocaleString("fr-FR")} /{" "}
          {maxLength.toLocaleString("fr-FR")}
        </span>
      </div>
      <div
        className="editorial-dropzone"
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault();
          if (!uploading) void upload(event.dataTransfer.files[0]);
        }}
      >
        <Icon name="upload" width="27" height="27" />
        <p>Glissez-déposez une image dans le contenu</p>
        <button
          type="button"
          disabled={uploading}
          onClick={() => file.current?.click()}
        >
          {uploading ? "Import en cours…" : "ou parcourir vos fichiers"}
        </button>
        <input
          hidden
          ref={file}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          aria-label="Importer une image dans l’article"
          onChange={(event) => void upload(event.target.files?.[0])}
        />
        <small>10 Mo max. · nécessite le stockage média configuré</small>
      </div>
      {error && (
        <p className="contact-notice contact-notice--error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
