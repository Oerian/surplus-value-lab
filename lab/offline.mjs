import { readFileSync, writeFileSync } from "node:fs";
const read = (path) => readFileSync("dist" + path, "utf8");
const html = read("/index.html")
  .replace(/<link [^>]*href="([^"]+)"[^>]*>/, (_, file) => {
    const css = read(file).replace(
      /url\(["']?(\/assets\/[^"')]+\.woff2)["']?\)/g,
      (_, font) =>
        "url(data:font/woff2;base64," +
        readFileSync("dist" + font).toString("base64") +
        ")",
    );
    return "<style>" + css + "</style>";
  })
  .replace(
    /<script [^>]*src="([^"]+)"[^>]*><\/script>/,
    (_, file) =>
      '<script type="module">' +
      read(file).replace(/<\/script/gi, "<\\/script") +
      "</script>",
  );
writeFileSync("剩余价值实验室-离线版.html", html);
