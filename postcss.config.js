const Autoprofixer = require('autoprefixer')

module.exports = {
  plugins: [
    Autoprofixer({ browsers: ['last 1 versions', 'iOS >= 8', 'Android >= 4'] })
  ]
}
