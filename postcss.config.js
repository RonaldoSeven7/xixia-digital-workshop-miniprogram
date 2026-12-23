module.exports = {
  plugins: [
    require('autoprefixer')({
      overrideBrowserslist: ['iOS >= 8', 'Android >= 4.4']
    }),
    require('postcss-flexbugs-fixes')
  ]
}
