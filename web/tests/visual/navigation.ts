const router = {
  replace: (href: string) => {
    console.info("Test router.replace", href);
  },
  push: (href: string) => {
    console.info("Test router.push", href);
  },
  refresh: () => {},
};
export const useRouter = () => router;
export const usePathname = () =>
  `/bureau-prive-lsv-7c2a91e4f683b6d0/${new URLSearchParams(window.location.search).get("view") || ""}`.replace(
    /\/$/,
    "",
  );
