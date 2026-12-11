const root = document.querySelector("#platforms");
const make = (tag, classes, text) => {
  const element = document.createElement(tag);
  if (classes) element.className = classes;
  if (text) element.textContent = text;
  return element;
};
const read = async (path) => {
  const result = await fetch(path, { cache: "no-cache" });
  if (!result.ok) throw new Error(path + ": " + result.status);
  return result.json();
};
function cardText(item, role) {
  const img = make("img", "card-text " + role);
  img.src = item.src;
  img.alt = item.text;
  img.decoding = "async";
  return img;
}
function buildRow(offer) {
  const card = offer.card;
  const row = make("li");
  const link = make("a", "product");
  link.href = offer.url;
  link.title = [card.name.text, card.spec.text, card.files.text, card.price.text].join(" · ");
  link.target = "_blank";
  link.rel = "noopener";
  const cover = make("img", "thumb");
  cover.src = card.cover;
  cover.alt = "";
  cover.decoding = "async";
  const footer = make("span", "product-footer");
  footer.append(cardText(card.files, "files"), cardText(card.price, "price"));
  link.append(cover, cardText(card.name, "name"), cardText(card.spec, "spec"), footer);
  row.append(link);
  return row;
}
function buildPlatform(platform, entries) {
  const details = make("details");
  details.name = "sales-platform";
  const heading = make("summary");
  heading.append(make("span", "", platform.name), make("span", "count", platform.offers.length + (platform.complete ? " 件" : " 件已核對")));
  details.append(heading);
  details.addEventListener("toggle", () => {
    if (!details.open || details.childElementCount > 1) return;
    const panel = make("div", "drawer");
    const controls = make("div", "controls");
    const filter = make("input");
    filter.type = "search";
    filter.placeholder = "搜尋本站字型";
    filter.setAttribute("aria-label", "搜尋 " + platform.name + " 字型");
    controls.append(filter, make("span", "updated", "核對日期 " + platform.checked));
    const list = make("ul", "rows");
    const empty = make("p", "status", "沒有符合的商品。");
    const more = make("button", "more", "顯示更多");
    more.type = "button";
    let visible = 0;
    let filtered = platform.offers;
    function appendRows() {
      for (const offer of filtered.slice(visible, visible + 24)) list.append(buildRow(offer));
      visible += 24;
      more.hidden = visible >= filtered.length;
      empty.hidden = filtered.length !== 0;
    }
    filter.addEventListener("input", () => {
      const query = filter.value.trim().toLowerCase();
      filtered = platform.offers.filter(offer => {
        const font = entries.get(offer.slug);
        return [offer.title, offer.original, font?.zh, font?.en, font?.ja, offer.kind].some(value => value?.toLowerCase().includes(query));
      });
      visible = 0;
      list.replaceChildren();
      appendRows();
    });
    more.addEventListener("click", appendRows);
    panel.append(controls);
    if (!platform.complete) panel.append(make("p", "status", "此處顯示目前已核對的公開商品。"));
    panel.append(list, empty, more);
    details.append(panel);
    appendRows();
  });
  return details;
}
Promise.all([read("assets/catalogue.json"), read("assets/platform-sales.json")]).then(([catalogue, sales]) => {
  const entries = new Map(catalogue.map(font => [font.slug, font]));
  root.replaceChildren(...sales.platforms.map(platform => buildPlatform(platform, entries)));
}).catch(() => {
  root.replaceChildren(make("p", "status", "目前無法讀取商品資料，請重新整理。"));
});
