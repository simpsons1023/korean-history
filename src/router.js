export function parseRoute() {
  const hash = window.location.hash.replace(/^#/, "");
  const raw = hash || "home";
  const [pathPart, queryPart = ""] = raw.split("?");
  const path = pathPart || "home";
  return {
    path,
    params: new URLSearchParams(queryPart),
  };
}

export function navigate(path, params = {}) {
  const query = new URLSearchParams(params).toString();
  window.location.hash = query ? `${path}?${query}` : path;
}

export function onRouteChange(callback) {
  window.addEventListener("hashchange", () => callback(parseRoute()));
}

