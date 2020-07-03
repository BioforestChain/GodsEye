const TerserPlugin = require('terser-webpack-plugin')
const CopyWebpackPlugin = require('copy-webpack-plugin');

const helpers = require('./helpers');
const baseDir = helpers.baseDir;
module.exports = {
  // devtool: 'nosources-source-map',
  // mode: 'production',
  mode: 'development',
  devtool: 'source-map',
  entry: {
    lib: `${baseDir}/server/lib.ts`
  },
  output: {
    path: `${baseDir}/dist/server`,
    filename: '[name].js',
    libraryTarget: 'commonjs'
  },
  resolve: {
    // mainFields: ['es2015', 'browser', 'module', 'main'],
    // extensions: ['.ts', '.js', '.json', 'scss'],
    // modules: [`${baseDir}/server`, `${baseDir}/node_modules`],
  },
  target: 'node',
  module: {
    rules: [
      {
        test: /\.tsx?$/,
        use: [
          {
            loader: 'ts-loader',
            options: {
              transpileOnly: true,
              configFile: `${baseDir}/tsconfig.json`,
              complier: 'devkit-tsc'
            },
          },
        ],
        exclude: [`${baseDir}/dist`, `${baseDir}/build`, `${baseDir}/node_modules`]
      },
      {
        test: /\.jsx?$/,
        loader: path.resolve(__dirname, './fix-util-require.js')
      }
    ]
  },
  plugins: [
    new CopyWebpackPlugin([
      // { from: `${baseDir}/node_modules/@bfchain/coretools-obtain-genesis-info/build/cjs-es5/genesisInfos`, to: `${baseDir}/dist/genesisInfos` },
    ])
  ],
  // optimization: {
  //   minimize: true,
  //   minimizer: [
  //     new TerserPlugin({
  //       terserOptions: {
  //         ecma: 5,
  //         warning: true,
  //         compress: {
  //           pure_getters: true,
  //           passes: 2,
  //         },
  //         output: {
  //           ascii_only: true,
  //           comments: false,
  //         },
  //       },
  //     }),
  //   ],
  // },
}
