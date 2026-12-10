document.querySelectorAll(".filters button").forEach((b) =>
  b.addEventListener("click", () => {
    document.querySelectorAll(".filters button").forEach((x) => x.classList.toggle("on", x === b));
    document
      .querySelectorAll("#gal .item")
      .forEach((i) => (i.hidden = b.dataset.f !== "all" && i.dataset.c !== b.dataset.f));
  }),
);
