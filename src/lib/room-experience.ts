const ROOM_PAGES = new Set([
  "/contact",
  "/p/organosi/farmakeftiki/nosokomeiako",
]);

export function isRoomExperiencePath(pathname: string) {
  return ROOM_PAGES.has(pathname.replace(/\/+$/, "") || "/");
}
