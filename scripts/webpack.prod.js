const MiniCssExtractPlugin = require('mini-css-extract-plugin');
const TerserPlugin = require('terser-webpack-plugin');
const { merge } = require('webpack-merge');
const commonConfig = require('./webpack.common.js');
const helpers = require('./helpers');
const baseDir = helpers.baseDir;
const ENV = 'production';
const fs = require('fs')

module.exports = merge(commonConfig({ env: ENV }), {
  mode: ENV,
  output: {
    path: `${baseDir}/www`,
    filename: '[name].[chunkhash].bundle.js',
    chunkFilename: '[name].[chunkhash].chunk.js',
    publicPath: './'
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
    ]
  },
  plugins: [
    // { filename: '[name]-[hash].css', chunkFilename: '[name]-[chunkhash].css' }
    new MiniCssExtractPlugin({
      filename: '[name].[chunkhash].css',
      chunkFilename: '[name].[chunkhash].css'
    }),
    // function custom() {
    //   this.plugin('done', (stats) => {
    //     fs.writeFileSync(`${baseDir}/build/client/assets.json`, JSON.stringify(stats.toJson().assets))
    //   })
    // }
  ],
  optimization: {
    minimize: true,
    minimizer: [
      // 开启之后代码量每减少，所以这个没有aot效果
      new TerserPlugin({
        terserOptions: {
          ecma: 6,
          // 选项不支持了。 所以注释了
          // warning: true,
          compress: {
            pure_getters: true,
            passes: 2
          },
          output: {
            ascii_only: true,
            comments: false
          },
        }
      })
    ],
  }
});
