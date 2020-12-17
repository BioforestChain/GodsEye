const webpack = require('webpack')
const { merge } = require('webpack-merge')
const commonConfig = require('./webpack.common.js')
const helpers = require('./helpers')
const baseDir = helpers.baseDir

const ENV = 'development'

module.exports = merge(commonConfig({ env: ENV }), {
  mode: ENV,
  devtool: 'eval-cheap-module-source-map',
  entry: {
    polyfills: `${baseDir}/client/polyfills.ts`,
    main: [`${baseDir}/client/main.ts`],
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
          '@ngtools/webpack',
        ],
        exclude: [`${baseDir}/dist`, `${baseDir}/build`, `${baseDir}/node_modules`],
      },
      // {
      //   test: /\.js$/,
      //   use: [
      //     '@angular-devkit/build-optimizer/webpack-loader',
      //   ],
      //   exclude: [`${baseDir}/dist`, `${baseDir}/build`, `${baseDir}/node_modules`]
      // },
    ],
  },
  plugins: [new webpack.HotModuleReplacementPlugin(), new webpack.NoEmitOnErrorsPlugin(), new webpack.LoaderOptionsPlugin()],
  // stats: 'verbose',
  // infrastructureLogging: {
  //   level:'verbose'
  // },
  devServer: {
    port: helpers.port,
    host: helpers.host,
    hot: true,
    overlay: true,
    headers: { 'Access-Control-Allow-Origin': '*' },
    compress: true,
    historyApiFallback: {
      verbose: true,
      disableDotRule: true,
    },
    static: [
      {
        directory: `${baseDir}/www`,
        watch: {
          aggregateTimeout: 300,
          poll: 500,
          ignore: /node_modules/,
        },
      },
    ],
  },
})
