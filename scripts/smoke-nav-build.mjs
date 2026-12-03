const { getHandbookNav } = await import("../lib/nav/build-nav-for-locale.ts");

const nav = await getHandbookNav("en");
console.log("rows", nav.rows.length);
console.log("pages", nav.pageByHref.size);
console.log(
  "sample",
  nav.rows
    .filter((r) => r.step >= 4)
    .slice(0, 3)
    .map((r) => [r.step, r.label, r.href]),
);
