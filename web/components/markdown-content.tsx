import { Fragment, type ReactNode } from "react";
// A deliberately small Markdown subset. React escapes all text; raw HTML is never
// injected. Links and images are restricted to HTTPS or local absolute paths.
export function safeContentUrl(value: string): string | null {
  const url = value.trim();
  if (!url || /[\\\u0000-\u0020]/.test(url)) return null;
  if (url.startsWith("/") && !url.startsWith("//")) return url;
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" ? parsed.href : null;
  } catch {
    return null;
  }
}
function inline(text: string): ReactNode[] {
  const pattern =
    /(\*\*[^*\n]+\*\*|\*[^*\n]+\*|`[^`\n]+`|\[[^\]\n]+\]\([^\s)]+\))/g;
  const parts: ReactNode[] = [];
  let start = 0;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(text))) {
    if (match.index > start) parts.push(text.slice(start, match.index));
    const token = match[0],
      key = match.index;
    if (token.startsWith("**"))
      parts.push(<strong key={key}>{token.slice(2, -2)}</strong>);
    else if (token.startsWith("*"))
      parts.push(<em key={key}>{token.slice(1, -1)}</em>);
    else if (token.startsWith("`"))
      parts.push(<code key={key}>{token.slice(1, -1)}</code>);
    else {
      const link = token.match(/^\[([^\]]+)\]\((.+)\)$/)!;
      const url = safeContentUrl(link[2]);
      parts.push(
        url ? (
          <a
            key={key}
            href={url}
            {...(url.startsWith("https:")
              ? { target: "_blank", rel: "noopener noreferrer" }
              : {})}
          >
            {link[1]}
          </a>
        ) : (
          <Fragment key={key}>{link[1]}</Fragment>
        ),
      );
    }
    start = pattern.lastIndex;
  }
  if (start < text.length) parts.push(text.slice(start));
  return parts;
}
export function MarkdownContent({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  const blocks = text
    .replaceAll("\r\n", "\n")
    .split(/\n\s*\n/)
    .filter((block) => block.trim());
  return (
    <div className={`markdown-content ${className}`}>
      {blocks.map((block, index) => {
        const image = block.trim().match(/^!\[([^\]]*)\]\(([^\s)]+)\)$/);
        if (image) {
          const url = safeContentUrl(image[2]);
          return url ? (
            <figure key={index}>
              <img src={url} alt={image[1]} loading="lazy" />
              {image[1] && <figcaption>{image[1]}</figcaption>}
            </figure>
          ) : (
            <p key={index}>{image[1]}</p>
          );
        }
        if (/^#{1,3}\s/.test(block)) {
          const title = block.replace(/^#{1,3}\s+/, "");
          return /^###/.test(block) ? (
            <h3 key={index}>{inline(title)}</h3>
          ) : (
            <h2 key={index}>{inline(title)}</h2>
          );
        }
        const lines = block.split("\n");
        if (lines.every((line) => /^[-*]\s+/.test(line)))
          return (
            <ul key={index}>
              {lines.map((line, i) => (
                <li key={i}>{inline(line.replace(/^[-*]\s+/, ""))}</li>
              ))}
            </ul>
          );
        if (lines.every((line) => /^\d+\.\s+/.test(line)))
          return (
            <ol key={index}>
              {lines.map((line, i) => (
                <li key={i}>{inline(line.replace(/^\d+\.\s+/, ""))}</li>
              ))}
            </ol>
          );
        if (lines.every((line) => /^>\s?/.test(line)))
          return (
            <blockquote key={index}>
              {inline(lines.map((line) => line.replace(/^>\s?/, "")).join(" "))}
            </blockquote>
          );
        return (
          <p key={index}>
            {lines.map((line, i) => (
              <Fragment key={i}>
                {i > 0 && <br />}
                {inline(line)}
              </Fragment>
            ))}
          </p>
        );
      })}
    </div>
  );
}
