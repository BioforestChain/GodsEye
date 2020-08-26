import { StartConfig } from './start-config/start-config'
import { OtherConfig } from './other-config/other-config'
import { LogConfig } from './log-config/log-config'
import { DiskMonitorConfig } from './disk-monitor-config/disk-monitor-config'
import { FlowControlConfig } from './flow-control-config/flow-control-config'
import { TransactionConfig } from './transaction-config/transaction-config'
import { NetworkConfig } from './network-config/network-config'
import { NoticeConfig } from './notice-config/notice-config'

export const NodeConfigComponent = [
  StartConfig,
  OtherConfig,
  LogConfig,
  DiskMonitorConfig,
  FlowControlConfig,
  TransactionConfig,
  NetworkConfig,
  NoticeConfig
]
