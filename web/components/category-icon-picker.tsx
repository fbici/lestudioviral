"use client";
import { useState } from "react";
import { Icon, type IconName } from "./ui/icon";
const options: { name: IconName; label: string }[] = [
  { name: "history", label: "Horloge" },
  { name: "phone", label: "Téléphone" },
  { name: "layers", label: "Collection" },
  { name: "folder", label: "Dossier" },
  { name: "camera", label: "Photo" },
  { name: "cpu", label: "Technologie" },
  { name: "grid", label: "Tableau" },
  { name: "book", label: "Livre" },
  { name: "file", label: "Document" },
  { name: "shield", label: "Sécurité" },
  { name: "network", label: "Réseau" },
  { name: "code", label: "Code" },
  { name: "users", label: "Équipe" },
  { name: "image", label: "Image" },
];
export function CategoryIconPicker({
  defaultValue = "folder",
}: {
  defaultValue?: string;
}) {
  const [selected, setSelected] = useState(defaultValue || "folder"),
    [query, setQuery] = useState("");
  return (
    <fieldset className="category-icon-picker">
      <legend>Icône de catégorie</legend>
      <label className="admin-search">
        <Icon name="search" width="16" height="16" />
        <span className="sr-only">Rechercher une icône</span>
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Rechercher une icône…"
        />
      </label>
      <div>
        {options
          .filter((option) =>
            `${option.label} ${option.name}`
              .toLocaleLowerCase("fr")
              .includes(query.toLocaleLowerCase("fr")),
          )
          .map((option) => (
            <button
              key={option.name}
              type="button"
              aria-label={option.label}
              title={option.label}
              aria-pressed={selected === option.name}
              onClick={() => setSelected(option.name)}
            >
              <Icon name={option.name} width="27" height="27" />
            </button>
          ))}
      </div>
      <label>
        Code de l’icône
        <input
          name="icon"
          maxLength={40}
          value={selected}
          onChange={(event) => setSelected(event.target.value)}
        />
      </label>
    </fieldset>
  );
}
