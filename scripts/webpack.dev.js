const webpackMerge = require('webpack-merge');
const commonConfig = require('./webpack.common.js');
const helpers = require('./helpers');
const baseDir = helpers.baseDir;

const ENV = 'development';

module.exports = webpackMerge(commonConfig({ env: ENV }), {
  mode: ENV,
  devtool: "cheap-module-eval-source-map",
  module: {
    rules: [
      {
        test: /(?:\.ngfactory\.js|\.ngstyle\.js|\.ts)$/,
        use: [
          // '@angular-devkit/build-optimizer/webpack-loader',
          '@ngtools/webpack'
        ],
        exclude: [`${baseDir}/dist`, `${baseDir}/build`, `${baseDir}/node_modules`]
      },
    ]
  },
  plugins: [

  ],
  devServer: {
    port: 7000,
    host: 'localhost',
    hot: true,
    historyApiFallback: true,
    watchOptions: {
      ignore: /node_modules/
    },
    contentBase: `${baseDir}/dist/client`,
  }
});
