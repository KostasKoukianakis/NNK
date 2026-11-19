// Session changes require a fresh document to discard cached protected routes.
export function navigateAfterSessionChange(path: string) {
  window.location.assign(path);
}
