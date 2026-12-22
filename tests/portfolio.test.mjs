import test from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
async function files(dir) {
  return (
    await Promise.all(
      (await readdir(dir, { withFileTypes: true })).map((entry) =>
        entry.isDirectory()
          ? files(path.join(dir, entry.name))
          : path.join(dir, entry.name),
      ),
    )
  ).flat();
}
test("all engineering case studies and workbench pages have localized static HTML", async () => {
  for (const locale of ["en", "pt-BR"]) {
    for (const route of [
      "work/design-systems",
      "work/frontend-performance",
      "work/data-visualization",
      "work/creative-engineering",
      "workbench",
    ]) {
      const html = await readFile(
        `dist/${locale}/${route}/index.html`,
        "utf8",
      );
      assert.ok(html.includes(`lang="${locale}"`));
      assert.match(html, /<h1[ >]/);
      assert.doesNotMatch(html, /href="\/projects\/"/);
    }
  }
});
test("both static revenue pages export the standalone chart marks", async () => {
  for (const locale of ["en", "pt-BR"]) {
    const html = await readFile(`dist/${locale}/work/data-visualization/index.html`, "utf8");
    const monthly = html.match(/<section[^>]*data-chart-demo[^>]*>[\s\S]*?<\/section>/)?.[0];
    assert.ok(monthly, "Expected the standalone monthly example");
    assert.equal(html.split('data-mark="bar"').length - 1, 189);
    for (const [mark, count] of [["bar", 36], ["line", 1], ["point", 12]]) {
      assert.equal(monthly.split(`data-mark="${mark}"`).length - 1, count,
        `${locale} export is missing revenue ${mark} marks. Verify the scroll-chart dependency and rebuild dist/.`);
    }
    assert.doesNotMatch(html, /class="charts-table/);
  }
});
test("modern production files are independent of design services and private references", async () => {
  const modern = (await Promise.all(["dist/en", "dist/pt-BR", "dist/_next"].map(files))).flat();
  modern.push("dist/index.html");
  for (const file of modern) {
    assert.doesNotMatch(file, /(?:stitch|\.zip|DESIGN\.md)/i);
    if (!/\.(html|css|js|txt)$/.test(file)) continue;
    const content = await readFile(file, "utf8");
    assert.doesNotMatch(content, /CHART_PACKAGES_READ|NODE_AUTH_TOKEN|npm\.pkg\.github\.com|warkentien2-scroll-chart-[\d.]+\.tgz/);
    assert.doesNotMatch(
      content,
      /lh3\.googleusercontent\.com|fonts\.googleapis\.com|fonts\.gstatic\.com|cdn\.tailwindcss\.com|stitch\.withgoogle|docs\/design/,
    );
    // Match the disallowed standalone figure without flagging amounts such as $24,200.
    assert.doesNotMatch(
      content,
      /CSS Falcon|12M\+ Monthly|(?<!\d)4,200|1,000,000\+|zero-jank|66% LCP|engineering.hour savings/i,
    );
  }
  for (const name of ["syne", "hanken-grotesk", "jetbrains-mono"]) {
    const font = await readFile(`dist/fonts/${name}.woff2`);
    assert.ok(font.length > 1000);
    assert.equal(font.subarray(0, 4).toString(), "wOF2");
  }
  const home = await readFile("dist/index.html", "utf8");
  assert.equal([...home.matchAll(/data-tile="/g)].length, 6);
  const images = [...home.matchAll(/src="(\/images\/[^"]+)"/g)];
  assert.equal(images.length, 6);
  for (const [, image] of images) await readFile(`dist${image}`);
});

