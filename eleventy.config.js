export default function (cfg) {
  cfg.addPassthroughCopy({ "src/assets": "assets" });
  cfg.addPassthroughCopy("src/admin");
  cfg.addFilter("upcoming", (list) => list.filter((p) => p.when === "upcoming"));
  cfg.addFilter("past", (list) => list.filter((p) => p.when === "past"));
  return {
    dir: { input: "src", includes: "_includes", data: "_data", output: "_site" },
    pathPrefix: process.env.PATH_PREFIX || "/cody-weber/",
    templateFormats: ["njk", "html"],
    htmlTemplateEngine: "njk",
  };
}
