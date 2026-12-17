import { UI_VERSION_KEY, oldUiHref, oldUiUrl } from "./paths";

/**
 * Leave the new UI for the old panel and remember the choice (`pi-ui-version=old`).
 * Without `path` it opens the old route that matches the current screen.
 */
export function openOldUi(path?: string): void {
  try {
    localStorage.setItem(UI_VERSION_KEY, "old");
  } catch {
    /* storage can be blocked; the redirect below still works */
  }
  // Read the location now (not at render time) so the link always matches the screen the user is on.
  window.location.assign(path ? oldUiUrl(path) : oldUiHref(window.location.pathname + window.location.search));
}
