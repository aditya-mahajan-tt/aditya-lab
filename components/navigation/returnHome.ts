// Next's same-path router navigation drops the fragment without firing
// hashchange. Use a native fragment change to restore the guided view in
// place, preserving the renderer and the browser's Back behaviour.
export function returnHome(event?: { preventDefault(): void }) {
  if (location.pathname !== "/" || location.hash !== "#map") return false;
  event?.preventDefault();
  location.hash = "";
  // Browsers can leave a trailing # after clearing the fragment.
  history.replaceState(history.state, "", "/");
  return true;
}
