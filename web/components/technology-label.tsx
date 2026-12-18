import { resolveTechnologyIcon } from "../features/technologies/icons";
export type TechnologyIdentity = {
  name: string;
  slug?: string;
  icon_key?: string | null;
};
export function TechnologyIcon({
  technology,
}: {
  technology: TechnologyIdentity;
}) {
  const key = resolveTechnologyIcon(technology);
  return key ? (
    <img
      className="technology-icon"
      src={`/icons/technologies/${key}.svg`}
      alt=""
      aria-hidden="true"
      width={24}
      height={24}
      loading="lazy"
      decoding="async"
    />
  ) : (
    <svg
      className="technology-icon technology-icon--generic"
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
    >
      <path d="m8 6-6 6 6 6m8-12 6 6-6 6m-3-15-2 18" />
    </svg>
  );
}
export function TechnologyLabel({
  technology,
}: {
  technology: TechnologyIdentity;
}) {
  return (
    <span className="technology-label">
      <TechnologyIcon technology={technology} />
      <span>{technology.name}</span>
    </span>
  );
}
