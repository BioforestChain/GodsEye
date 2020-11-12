const webpack = require("webpack");
// const tsconfigPaths = require("tsconfig-paths");
// const { loadTsconfig } = require("tsconfig-paths/lib/tsconfig-loader");
// const TsconfigPathsPlugin = require("tsconfig-paths-webpack-plugin");
const path = require("path");
const TerserPlugin = require("terser-webpack-plugin");
const DefinePlugin = require("webpack/lib/DefinePlugin");
const CopyWebpackPlugin = require("copy-webpack-plugin");

// 项目路径
const root = path.join.bind(path, path.resolve(__dirname, ".."));

const sourceMap = false;
// 要处理的文件后缀
const SUPPORTED_EXTENSIONS = [".js", ".json", ".node", ".mjs", ".ts", ".tsx"];
// 扩展，黑科技，暂时没有
const externals = [];

const transpileOnly = false;

// add TsconfigPathsPlugin to support `paths` resolution in tsconfig we need to catch here because the plugin will error if there's no tsconfig in the working directory
// 大概就是说。要加个paths，不然编译不了，不过加了也报错 = =
// const resolvePlugins = [];
// try {
//     const tsconfig = tsconfigPaths.loadConfig(`${baseDir}/src`);
//     const fullTsconfig = loadTsconfig(tsconfig.configFileAbsolutePath);
//
//     const tsconfigPathsOptions = { silent: true, path: `${baseDir}/src/tsconfig.json` };
//     if (fullTsconfig.compilerOptions.allowJs) {
//         tsconfigPathsOptions.extensions = SUPPORTED_EXTENSIONS;
//     }
//     resolvePlugins.push(new TsconfigPathsPlugin(tsconfigPathsOptions));
//     if (tsconfig.resultType === "success") {
//         tsconfigMatchPath = tsconfigPaths.createMatchPath(tsconfig.absoluteBaseUrl, tsconfig.paths);
//     }
// } catch (e) {
//     console.warn('TsconfigPathsPlugin error: ', e)
// }

// resolvePlugins.push({
//     apply(resolver) {
//         const resolve = resolver.resolve;
//         resolver.resolve = function(context, path, request, resolveContext, callback) {
//             const self = this;
//             resolve.call(self, context, path, request, resolveContext, function(err, innerPath, result) {
//                 if (result) return callback(null, innerPath, result);
//                 if (err && !err.message.startsWith("Can't resolve"))
//                     return callback(err);
//                 // Allow .js resolutions to .tsx? from .tsx?
//                 if (request.endsWith(".js") && context.issuer && (context.issuer.endsWith(".ts") || context.issuer.endsWith(".tsx"))) {
//                     return resolve.call(self, context, path, request.slice(0, -3), resolveContext, function(err, innerPath, result) {
//                         if (result) return callback(null, innerPath, result);
//                         if (err && !err.message.startsWith("Can't resolve"))
//                             return callback(err);
//                         // make not found errors runtime errors
//                         callback(null, __dirname + "/@@notfound.js?" + (externalMap.get(request) || request), request);
//                     });
//                 }
//                 // make not found errors runtime errors
//                 callback(null, __dirname + "/@@notfound.js?" + (externalMap.get(request) || request), request);
//             });
//         };
//     },
// });

const externalMap = new Map();

if (Array.isArray(externals)) {
    externals.forEach(external => externalMap.set(external, external));
} else if (typeof externals === "object") {
    Object.keys(externals).forEach(external => externalMap.set(external, externals[external]));
}

module.exports = {
    // 入口文件
    entry: {
        index: root("index.js"),
        bootstrapWorker: root("src/cluster/bootstrapWorker.ts"),
        locksManager: root("node_modules/@bfchain/locks-manager/build/cjs/index.js"),
    },
    amd: false,
    optimization: {
        nodeEnv: false,
        // 是否开启压缩
        minimize: true,
        minimizer: [
            new TerserPlugin({
                // 压缩源码配置
                terserOptions: {
                    ecma: undefined,
                    parse: {},
                    compress: {},
                    mangle: true, // Note `mangle.properties` is `false` by default.
                    module: false,
                    // Deprecated
                    output: null,
                    format: {
                        comments: false,
                    },
                    toplevel: false,
                    nameCache: null,
                    ie8: false,
                    keep_classnames: false,
                    keep_fnames: true,
                    safari10: false,
                },
                // 不要压缩国际化，因为i18n包通过字符串匹配读取内容。创世块是buffer，也不能压缩
                exclude: /\/locales|genesisInfos/,
                extractComments: false,
            }),
        ],
        moduleIds: "deterministic",
        chunkIds: "deterministic",
        mangleExports: false,
    },
    devtool: sourceMap ? "source-map" : false,
    mode: "production",
    target: "node",
    // 输出配置，路径和文件名在这里改
    output: {
        path: root("dist"),
        // Webpack only emits sourcemaps for files ending in .js
        filename: "[name].js",
        libraryTarget: "commonjs2",
        strictModuleExceptionHandling: true,
    },
    resolve: {
        extensions: SUPPORTED_EXTENSIONS,
        // webpack defaults to `module` and `main`, but that's not really what node.js supports, so we reset it
        mainFields: ["main"],
        // plugins: resolvePlugins,
    },
    node: false,
    externals: async ({ context, request }, callback) => {
        if (externalMap.has(request)) return callback(null, `commonjs ${externalMap.get(request)}`);
        return callback();
    },
    module: {
        rules: [
            // 默认所有模块都能加载到
            // {
            //     test: /@@notfound\.js$/,
            //     use: [{
            //         loader: eval('__dirname + "/loaders/notfound-loader.js"')
            //     }]
            // },
            // 当前项目仅处理.ts文件
            {
                test: /\.tsx?$/,
                use: [{
                    loader: "ts-loader",
                    options: {
                        transpileOnly,
                        // 用内部编译器，所以无需编译成js在打包
                        compiler: "@bfchain/devkit-tsc",
                        compilerOptions: {
                            outDir: "//",
                            noEmit: false,
                            target: "ES2015",
                        },
                    },
                }],
            },
        ],
    },
    plugins: [
        // 这里注入全局变量，打包完之后直接替换源码
        new DefinePlugin({}),
        new CopyWebpackPlugin({
            patterns: [
                {
                    from: root("node_modules/@bfchain/coretools-obtain-genesis-info/build/cjs/genesisInfos"),
                    to: root("dist/assets/genesisInfos"),
                },
                {
                    from: "node_modules/@bfchain/commander/build/cjs/locales/*.js",
                    to: root("dist/assets/commander/locales/"),
                    flatten: true,
                }, // 用root报错
                { from: root("src/locales"), to: root("dist/assets/locales/[name].js") },
            ],
        }),
        {
            // 这里写生命周期，对源码或者打包后的源码进行操作
            apply(compiler) {
                // override "not found" context to try built require first
                compiler.hooks.compilation.tap("bdk", compilation => {
                    // run at webpack5.4.0
                    webpack.javascript.JavascriptModulesPlugin.getCompilationHooks(compilation).renderModuleContent.tap("bdk", (rawSource, ContextModule, options) => {
                        if (rawSource && rawSource._value && rawSource._value.match(/webpackEmptyAsyncContext|webpackEmptyContext/)) {
                            // ensure __webpack_require__ is added to wrapper
                            ContextModule.type = "custom";
                            rawSource._value = rawSource._value.replace(
                                "var e = new Error",
                                `if (typeof req === 'number' && __webpack_require__.m[req])\n` +
                                `  return __webpack_require__(req);\n` +
                                `try { return require(req) }\n` +
                                `catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e }\n` +
                                `var e = new Error`,
                            );
                        }
                    });
                    // run at webpack5.0.0-alpha.17
                    // compilation.moduleTemplates.javascript.hooks.render.tap("bdk", (moduleSourcePostModule, module, options, dependencyTemplates) => {
                    //     if (module._contextDependencies && moduleSourcePostModule._value.match(/webpackEmptyAsyncContext|webpackEmptyContext/)) {
                    //         // ensure __webpack_require__ is added to wrapper
                    //         module.type = "custom";
                    //         return moduleSourcePostModule._value.replace(
                    //             "var e = new Error",
                    //             `if (typeof req === 'number' && __webpack_require__.m[req])\n` +
                    //             `  return __webpack_require__(req);\n` +
                    //             `try { return require(req) }\n` +
                    //             `catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e }\n` +
                    //             `var e = new Error`,
                    //         );
                    //     }
                    // });

                    // 直接操作源码，是否应该用更好的方式？比如replaceSource
                    compilation.hooks.finishModules.tap("bdk", (modules) => {
                        modules.forEach(module => {
                            if (module.request && path.resolve(module.request) === root("node_modules/socket.io/lib/index.js")) {
                                const source = `if (v && !clientSource) {
    clientSource = read(resolvePath( 'socket.io-client/dist/socket.io.js'), 'utf-8');
    try {
      clientSourceMap = read(resolvePath( 'socket.io-client/dist/socket.io.js.map'), 'utf-8');
    } catch(err) {
      debug('could not load sourcemap file');
    }
  }`;
                                if (module._source._value.includes(source)) {
                                    console.log("\n-------------------find file: ", module.request);
                                    module._source._value = module._source._value.replace(source, `if (v && !clientSource) {
    // clientSource = read(resolvePath( 'socket.io-client/dist/socket.io.js'), 'utf-8');
    // try {
    //   clientSourceMap = read(resolvePath( 'socket.io-client/dist/socket.io.js.map'), 'utf-8');
    // } catch(err) {
    //   debug('could not load sourcemap file');
    // }
  }`);
                                }
                            }
                        });
                    });
                });
                // compiler.hooks.normalModuleFactory.tap("bdk", NormalModuleFactory => {
                //     function handler(parser) {
                //         parser.hooks.assign.for("require").intercept({
                //             register: tapInfo => {
                //                 if (tapInfo.name !== "CommonJsPlugin") {
                //                     return tapInfo;
                //                 }
                //                 tapInfo.fn = () => {};
                //                 return tapInfo;
                //             },
                //         });
                //     }
                //     NormalModuleFactory.hooks.parser.for("javascript/auto").tap("bdk", handler);
                //     NormalModuleFactory.hooks.parser.for("javascript/dynamic").tap("bdk", handler);
                //     return NormalModuleFactory;
                // });
            },
        },
    ],
};