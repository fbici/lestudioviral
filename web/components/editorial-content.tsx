import { MarkdownContent } from "./markdown-content";
import { structureEditorial } from "../features/catalog/editorial";
export function EditorialContent({
  text,
  lang,
}: {
  text: string;
  lang?: string;
}) {
  return (
    <div className="editorial-presentation" lang={lang}>
      <MarkdownContent
        text={structureEditorial(text)}
        className="editorial-content"
      />
    </div>
  );
}
