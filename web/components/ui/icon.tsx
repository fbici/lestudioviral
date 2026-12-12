import type { SVGProps } from "react";

export type IconName = "grid" | "layers" | "folder" | "image" | "book" | "inbox" | "settings" | "users" | "quote" | "file" | "link" | "history" | "search" | "arrow" | "plus" | "check" | "trash" | "edit" | "menu" | "code" | "cpu" | "phone" | "camera" | "shield" | "network" | "mail" | "lock" | "upload";

const paths: Record<IconName, string> = {
  grid: "M3 3h7v7H3z M14 3h7v7h-7z M14 14h7v7h-7z M3 14h7v7H3z",
  layers: "m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5",
  folder: "M3 6h7l2 2h9v11H3z M3 8V5h7l2 2",
  image: "M4 4h16v16H4z M4 16l5-5 4 4 3-3 4 4 M14 9h.01",
  book: "M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 1 4 17.5z M4 17.5A2.5 2.5 0 0 1 6.5 15H20 M8 7h8",
  inbox: "M4 4h16l2 11h-6l-2 3h-4l-2-3H2z M2 15h6 M16 15h6",
  settings: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm0-5v2m0 14v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M3 12h2m14 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42",
  users: "M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2m6-10a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm6-7.5a4 4 0 0 1 0 7.75M20 15a4 4 0 0 1 2 3.46V21",
  quote: "M4 5h7v7H5l-1 6m10-13h7v7h-6l-1 6",
  file: "M6 3h8l5 5v13H6z M14 3v5h5 M9 13h7m-7 4h7",
  link: "M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71m2.25 1.79A5 5 0 0 0 6.46 6.43l-3 3a5 5 0 1 0 7.07 7.07l1.71-1.71",
  history: "M3 12a9 9 0 1 0 2.64-6.36L3 8m0-5v5h5m4-1v5l3 2",
  search: "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm6-2 4 4",
  arrow: "M5 12h14m-6-6 6 6-6 6",
  plus: "M12 5v14m-7-7h14",
  check: "m5 12 4 4L19 6",
  trash: "M4 7h16m-10 4v6m4-6v6M6 7l1 14h10l1-14M9 7V4h6v3",
  edit: "m4 16-.8 4.8L8 20l11-11a2.1 2.1 0 0 0-3-3L4 16Zm10-9 3 3",
  menu: "M4 6h16M4 12h16M4 18h16",
  code: "m8 7-5 5 5 5m8-10 5 5-5 5m-3-12-2 14",
  cpu: "M9 9h6v6H9z M9 2v3m6-3v3m-6 14v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3M5 5h14v14H5z",
  phone: "M7 2h10v20H7z M10 18h4",
  camera: "M3 7h4l2-3h6l2 3h4v13H3z M12 10a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z",
  shield: "M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Zm-3-11 2 2 4-4",
  network: "M12 5v14M5 12h14M5 5h.01M19 5h.01M5 19h.01M19 19h.01M12 3h.01M12 21h.01",
  mail: "M3 5h18v14H3z M3 6l9 7 9-7",
  lock: "M5 11h14v10H5z M8 11V7a4 4 0 0 1 8 0v4",
  upload: "M12 16V4m-5 5 5-5 5 5M4 16v4h16v-4",
};

export function Icon({ name, ...props }: SVGProps<SVGSVGElement> & { name: IconName }) {
  return <svg aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" viewBox="0 0 24 24" {...props}><path d={paths[name]} /></svg>;
}
