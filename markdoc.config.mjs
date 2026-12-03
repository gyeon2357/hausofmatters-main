import { defineMarkdocConfig, component, nodes } from "@astrojs/markdoc/config";

export default defineMarkdocConfig({
 nodes: {
  image: {
   ...nodes.image,
   render: component("./src/components/ContentImage.astro"),
  },
 },
});
