// Static export: `npm run build` -> ./out (data/portfolio.json is bundled into it).
// For GitHub Pages project sites run:  BASE_PATH=/Portfolio npm run build
module.exports = {
  output: "export",
  images: { unoptimized: true },
  basePath: process.env.BASE_PATH || "",
  trailingSlash: true,
};
