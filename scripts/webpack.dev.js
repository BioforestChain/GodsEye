const webpack = require('webpack')
const webpackMerge = require('webpack-merge');
const commonConfig = require('./webpack.common.js');
const helpers = require('./helpers');
const baseDir = helpers.baseDir;

const ENV = 'development';

module.exports = webpackMerge(commonConfig({ env: ENV }), {
  mode: ENV,
  devtool: "cheap-module-eval-source-map",
  entry: {
    polyfills: `${baseDir}/client/polyfills.ts`,
    main: [
      `webpack-dev-server/client?http://${helpers.host}:${helpers.port}`,
      `webpack/hot/only-dev-server`,
      `${baseDir}/client/main.ts`
    ]
  },
  output: {
    publicPath: `http://${helpers.host}:${helpers.port}/`,
    filename: '[name].bundle.js',
  },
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
      // {
      //   test: /\.js$/,
      //   use: [
      //     '@angular-devkit/build-optimizer/webpack-loader',
      //   ],
      //   exclude: [`${baseDir}/dist`, `${baseDir}/build`, `${baseDir}/node_modules`]
      // },
    ]
  },
  plugins: [
    new webpack.HotModuleReplacementPlugin(),
    new webpack.NoEmitOnErrorsPlugin(),
    new webpack.LoaderOptionsPlugin()
  ],
  devServer: {
    port: helpers.port,
    host: helpers.host,
    hot: true,
    noInfo: true,
    inline: true,
    overlay: true,
    lazy: false,
    headers: { 'Access-Control-Allow-Origin': '*' },
    compress: true,
    publicPath: 'http://localhost:7000/',
    historyApiFallback: {
      verbose: true,
      disableDotRule: true
    },
    watchOptions: {
      aggregateTimeout: 300,
      poll: 500,
      ignore: /node_modules/
    },
    contentBase: `${baseDir}/www`,
  }
});
