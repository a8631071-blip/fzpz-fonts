(() => {
  const site = "https://a8631071-blip.github.io/fzpz-fonts/";
  const current = new URL(window.location.href);
  if (current.origin !== new URL(site).origin ||
      ![new URL(site).pathname, new URL("index.html", site).pathname].includes(current.pathname)) return;

  const endpoint = new URL("https://hitscounter.dev/api/hit");
  endpoint.search = new URLSearchParams({ url: site, output: "json" });
  fetch(endpoint, {
    cache: "no-store",
    credentials: "omit",
    referrerPolicy: "no-referrer",
  }).then(response => {
    if (!response.ok) throw new Error("Page view count unavailable");
    return response.json();
  }).then(({ total_hits: value }) => {
    if (!Number.isSafeInteger(value) || value < 1) return;
    document.getElementById("visit-number").textContent = new Intl.NumberFormat().format(value);
    document.getElementById("visit-total").hidden = false;
  }).catch(() => {
    // The catalogue is usable without the counter.
  });
})();
