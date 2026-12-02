import { defineBuildConfig } from "unbuild";

export default defineBuildConfig({
  entries: [
    { input: "src/index", name: "index" },
    { input: "src/core", name: "core" },
    { input: "src/module", name: "module" },
    { input: "src/runtime/plugin", name: "runtime/plugin" },
  ],

  declaration: false,
  clean: true,
  failOnWarn: false,

  rollup: {
    emitCJS: false,
  },

  externals: ["nuxt", "@nuxt/kit", "#app", "vue"],
});
