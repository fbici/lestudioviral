// Deterministic typography only: preserve the author's words and explicit Markdown.
// Plain short enumerations following a colon become semantic lists, even when
// pasted with blank lines between items. Prose without that cue is not guessed.
export function structureEditorial(text: string): string {
  const lines = text.replace(/\r\n?/g, "\n").split("\n");
  const result: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    result.push(lines[i]);
    if (!line.endsWith(":") || /^[#>*-]|^\d+\./.test(line)) continue;
    const items: string[] = [];
    let j = i + 1;
    while (j < lines.length) {
      const candidate = lines[j].trim();
      if (!candidate) {
        j++;
        continue;
      }
      if (
        candidate.length > 100 ||
        /^[#>*!\[\-]|^\d+\./.test(candidate) ||
        /[:?!]$/.test(candidate)
      )
        break;
      // A full sentence in a paragraph is prose, not a list label.
      if (/[.!?]\s+\p{Lu}/u.test(candidate)) break;
      items.push(candidate);
      j++;
    }
    if (items.length < 3) continue;
    result.push("", ...items.map((item) => `- ${item}`), "");
    i = j - 1;
  }
  return result.join("\n");
}
