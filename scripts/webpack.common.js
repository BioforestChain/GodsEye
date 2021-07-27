const helpers = require('./helpers')
const HtmlWebpackPlugin = require('html-webpack-plugin')
const AngularCompilerPlugin = require('@ngtools/webpack').AngularCompilerPlugin
const CopyWebpackPlugin = require('copy-webpack-plugin')
const DefinePlugin = require('webpack').DefinePlugin
const MiniCssExtractPlugin = require('mini-css-extract-plugin')
const { PlatformSelectPlugin } = require('./platformSelectPlugin')
const dayjs = require('dayjs')

const baseDir = helpers.baseDir

module.exports = function ({ env }) {
  const isProd = env === 'production'
  console.log('====================== isProd:', isProd)
  return {
    entry: {
      polyfills: `${baseDir}/client/polyfills.ts`,
      main: `${baseDir}/client/main.ts`,
    },
    output: {
      path: `${baseDir}/www`,
      filename: '[name].bundle.js',
      chunkFilename: '[id].chunk.js',
      library: 'ac_[name]',
      libraryTarget: 'var',
      sourceMapFilename: '[file].map',
    },

    resolve: {
      mainFields: ['es2015', 'browser', 'module', 'main'],
      extensions: ['.ts', '.js', '.json', 'scss'],
      modules: [`${baseDir}/server`, `${baseDir}/node_modules`],
      alias: {
        '@assets': `${baseDir}/client/assets`,
      },
      plugins: [new PlatformSelectPlugin({ platform: 'browser' })],
      fallback: {
        buffer: require.resolve('buffer/'),
      },
    },
    module: {
      rules: [
        {
          test: /\.html$/,
          loader: 'raw-loader',
          // 下次还是path.resolve吧
          exclude: [`${baseDir}\\client\\index.html`],
        },
        {
          test: /\.css$/,
          use: [
            ...(isProd
              ? [
                  {
                    loader: MiniCssExtractPlugin.loader,
                  },
                ]
              : [
                  {
                    loader: 'style-loader',
                    options: {
                      insert: function insertAtBodyTop(element) {
                        const app = document.querySelector('app')
                        document.body.insertBefore(element, app)
                      },
                    },
                  },
                ]),
            {
              loader: 'css-loader',
              options: { sourceMap: false },
            },
          ],
        },
        {
          test: /\.(scss|sass)$/,
          use: [
            ...(isProd
              ? [
                  {
                    loader: MiniCssExtractPlugin.loader,
                  },
                ]
              : [
                  {
                    loader: 'style-loader',
                    // options: { insert: function insertAtBodyTop(element) {
                    //     const app = document.querySelector('app')
                    //     document.body.insertBefore(element, app)
                    //   } }
                  },
                ]),
            {
              loader: 'css-loader',
              options: { sourceMap: false, url: false, modules: false, esModule: false },
            },
            'postcss-loader',
            {
              loader: 'sass-loader',
              options: {
                sourceMap: false,
              },
            },
            {
              loader: 'sass-resources-loader',
              options: {
                sourceMap: true,
                resources: [`${baseDir}/client/styles/variables.scss`, `${baseDir}/client/styles/mixins.scss`],
              },
            },
          ],
        },
        {
          test: /\.(jpg|png|gif|pdf|eot|woff2?|svg|ttf|otf)$/,
          use: 'file-loader',
        },
      ],
    },
    plugins: [
      new DefinePlugin({
        ENV: JSON.stringify(env),
        PORT: JSON.stringify(helpers.port),
        HOST: JSON.stringify(helpers.host),
        TEST_DATA: JSON.stringify(isProd ? {} : { email: 'bngj@bnqkl.net', password: 'Qq1234' }),
      }),
      new HtmlWebpackPlugin({
        template: `${baseDir}/client/index.html`,
        templateParameters: {
          cordovaScript: !isProd ? '' : `<script src="cordova.js"></script>`,
        },
        filename: 'index.html',
        title: `上帝之眼v${dayjs().format('YYMMDD')}`,
        inject: 'body',
        xhtml: true,
        minify: true,
        base: isProd ? './' : '/',
      }),
      new AngularCompilerPlugin({
        tsConfigPath: `${baseDir}/client/tsconfig.json`,
        mainPath: `${baseDir}/client/main.ts`,
        // 这个设为false 程序运行错误
        skipCodeGeneration: true,
        sourceMap: !isProd,
        compilerOptions: {
          fullTemplateTypeCheck: isProd,
          enableIvy: isProd,
        },
      }),
      // 用 file-loader 代替，同时 file-loader 可以解决路径问题，但是国际化文件还是拷贝一下
      new CopyWebpackPlugin({
        patterns: [{ from: `${baseDir}/client/assets`, to: `${baseDir}/www/assets` }],
      }),
    ],
  }
}
