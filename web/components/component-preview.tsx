"use client";

import { useState } from "react";
import { Button, StatusBadge, TextAreaField, TextField } from "./ui";

export function ComponentPreview() {
  const [announcement, setAnnouncement] = useState("");

  return (
    <section className="component-preview" aria-labelledby="components-title">
      <div className="component-preview__heading">
        <div>
          <p className="eyebrow">SPRINT 02 / APERÇU</p>
          <h2 id="components-title">Composants fondamentaux</h2>
        </div>
        <StatusBadge tone="accent">Aperçu système</StatusBadge>
      </div>

      <div className="component-preview__group">
        <h3>Actions</h3>
        <div className="component-preview__row">
          <Button onClick={() => setAnnouncement("Action principale activée dans cet aperçu local.")}>Principale</Button>
          <Button onClick={() => setAnnouncement("Action secondaire activée dans cet aperçu local.")} variant="secondary">Secondaire</Button>
          <Button onClick={() => setAnnouncement("Action discrète activée dans cet aperçu local.")} variant="subtle">Discrète</Button>
          <Button disabled variant="danger">Danger désactivé</Button>
          <Button disabled>Désactivée</Button>
          <Button isLoading>Chargement</Button>
        </div>
        <p aria-live="polite" className="component-preview__announcement" role="status">{announcement}</p>
      </div>

      <div className="component-preview__group">
        <h3>Champs</h3>
        <div className="component-preview__fields">
          <TextField
            autoComplete="email"
            description="Aide secondaire associée au champ."
            id="sample-email"
            label="Adresse e-mail"
            placeholder="nom@exemple.com"
            type="email"
          />
          <TextField
            error="Saisissez une adresse e-mail valide."
            id="sample-email-error"
            label="État d’erreur"
            placeholder="nom@exemple.com"
            type="email"
          />
          <TextAreaField
            description="Le contrôle conserve une taille confortable sur mobile."
            id="sample-message"
            label="Message"
            placeholder="Votre message…"
            rows={3}
          />
        </div>
      </div>

      <div className="component-preview__group">
        <h3>Indicateurs</h3>
        <div className="component-preview__row">
          <StatusBadge>Neutre</StatusBadge>
          <StatusBadge tone="accent">Accent</StatusBadge>
          <StatusBadge tone="success">Succès</StatusBadge>
          <StatusBadge tone="warning">À vérifier</StatusBadge>
          <StatusBadge tone="error">Erreur</StatusBadge>
        </div>
      </div>
    </section>
  );
}
