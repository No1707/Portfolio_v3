import { absolute } from "#shared/lib/site-url";

export default defineEventHandler((event) => {
  setHeader(event, "content-type", "text/plain");
  return ["User-Agent: *", "Allow: /", "", `Sitemap: ${absolute("/sitemap.xml")}`, ""].join("\n");
});
