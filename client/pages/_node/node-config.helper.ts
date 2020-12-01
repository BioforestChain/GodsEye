import cloneDeep from 'lodash.clonedeep'

export function transformConfigFromServer(configEmu) {
  const config = cloneDeep(configEmu)
  try {
    // 接收到的每字节手续费要自己转换成分子分母，分母为1，页面上填入的单位就是B
    if (typeof config.transactionConfig.minFeePerByte === 'number') {
      config.transactionConfig.minFeePerByte = {
        numerator: config.transactionConfig.minFeePerByte,
        denominator: 1,
      }
    } else {
      config.transactionConfig.minFeePerByte = {
        numerator: Number((config.transactionConfig.minFeePerByte.numerator / config.transactionConfig.minFeePerByte.denominator).toFixed(8)),
        denominator: 1,
      }
    }
  } catch (e) {
    console.error('transform transformConfigFromClient fail...')
  }
  return config
}
export function transformConfigFromClient(configEmu, isBatch = false) {
  const config = cloneDeep(configEmu)
  try {
    if (config.transactionConfig) {
      // 最小字节手续费转为整数
      config.transactionConfig.minFeePerByte = {
        numerator: Number((config.transactionConfig.minFeePerByte.numerator * 100000000).toFixed(0)),
        denominator: 100000000,
      }
      // 自动投票手续费接受的是字符串
      if (config.transactionConfig.autoVote && config.transactionConfig.autoVote.fee) {
        config.transactionConfig.autoVote.fee = String(config.transactionConfig.autoVote.fee)
      }
    }
    // 矿机不支持修改serviceConfig，此为兼容旧数据
    if (config.serviceConfig) delete config.serviceConfig
    // 端口不可改，不传
    if (config.chainPort) delete config.chainPort
    // 往矿机发的时候没有，且批量，就不传
    if (isBatch) {
      if (config.startConfig && config.startConfig.peers.length === 0) delete config.startConfig.peers
    }
  } catch (e) {
    console.error('transform transformConfigFromClient fail...')
  }
  return config
}