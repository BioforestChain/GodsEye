module.exports = function (source) {
  // 修复 REQ()('xxxx') 动态rquire问题
  return source.replace(/REQ\(\)\(\"/g, 'require("')
}
