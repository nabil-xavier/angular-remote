const ModuleFederationPlugin = require("webpack/lib/container/ModuleFederationPlugin");
const mf = require("@angular-architects/module-federation/webpack");
const path = require("path");
const share = mf.share;

const sharedMappings = new mf.SharedMappings();
sharedMappings.register(path.join(__dirname, "tsconfig.json"), [
  /* mapped paths to share */
]);

module.exports = {
  output: {
    uniqueName: "angularRemote",
    publicPath: "auto",
  },
  optimization: {
    runtimeChunk: false,
  },
  resolve: {
    alias: {
      ...sharedMappings.getAliases(),
    },
  },
  plugins: [
    new ModuleFederationPlugin({
      name: "angularRemote",
      filename: "remoteEntry.js",
      exposes: {
        "./ProductsModule": "./src/app/products/products.module.ts",
        "./Mount": "./src/mount.ts",
        "./Dialog": "./src/app/dialog/dialog.component.ts",
        "./DialogModule": "./src/app/dialog/dialog.module.ts",
      },
    }),
    sharedMappings.getPlugin(),
  ],
};
