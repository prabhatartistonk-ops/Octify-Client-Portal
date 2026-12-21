import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { EXTRA_TITLES, NAV_ITEMS } from "../lib/navigation";

const BRAND = "Octify";
const TITLES = [
  ...NAV_ITEMS.flatMap((item) => [
    [item.to, item.label],
    ...(item.children ?? []).map((child) => [child.to, child.label]),
  ]),
  ...EXTRA_TITLES,
].sort((a, b) => b[0].length - a[0].length);

export function getPageTitle(pathname) {
  const page = TITLES.find(([path]) => pathname === path || pathname.startsWith(`${path}/`));
  return page ? `${page[1]} | ${BRAND}` : `${BRAND} Client Portal`;
}

export function useDocumentTitle() {
  const { pathname } = useLocation();
  useEffect(() => {
    document.title = getPageTitle(pathname);
  }, [pathname]);
}
