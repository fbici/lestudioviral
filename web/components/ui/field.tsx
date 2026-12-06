import type { InputHTMLAttributes, TextareaHTMLAttributes } from "react";
import styles from "./field.module.css";

type SharedFieldProps = {
  id: string;
  label: string;
  description?: string;
  error?: string;
  className?: string;
  "aria-describedby"?: string;
};

type TextFieldProps = SharedFieldProps &
  Omit<InputHTMLAttributes<HTMLInputElement>, "id" | "aria-describedby" | "aria-invalid">;

export function TextField({
  id,
  label,
  description,
  error,
  className,
  "aria-describedby": externalDescriptionId,
  ...inputProps
}: TextFieldProps) {
  const descriptionId = description ? `${id}-description` : undefined;
  const errorId = error ? `${id}-error` : undefined;

  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={id}>{label}</label>
      <input
        {...inputProps}
        aria-describedby={[externalDescriptionId, descriptionId, errorId].filter(Boolean).join(" ") || undefined}
        aria-invalid={error ? true : undefined}
        className={[styles.control, className].filter(Boolean).join(" ")}
        id={id}
      />
      {description ? <span className={styles.description} id={descriptionId}>{description}</span> : null}
      {error ? <span className={styles.error} id={errorId}>{error}</span> : null}
    </div>
  );
}

type TextAreaFieldProps = SharedFieldProps &
  Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "id" | "aria-describedby" | "aria-invalid">;

export function TextAreaField({
  id,
  label,
  description,
  error,
  className,
  "aria-describedby": externalDescriptionId,
  ...textareaProps
}: TextAreaFieldProps) {
  const descriptionId = description ? `${id}-description` : undefined;
  const errorId = error ? `${id}-error` : undefined;

  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={id}>{label}</label>
      <textarea
        {...textareaProps}
        aria-describedby={[externalDescriptionId, descriptionId, errorId].filter(Boolean).join(" ") || undefined}
        aria-invalid={error ? true : undefined}
        className={[styles.control, styles.textarea, className].filter(Boolean).join(" ")}
        id={id}
      />
      {description ? <span className={styles.description} id={descriptionId}>{description}</span> : null}
      {error ? <span className={styles.error} id={errorId}>{error}</span> : null}
    </div>
  );
}
