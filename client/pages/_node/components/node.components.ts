import { StartConfig } from './start-config/start-config'
import { OtherConfig } from './other-config/other-config'
import { LogConfig } from './log-config/log-config'
import { DiskMonitorConfig } from './disk-monitor-config/disk-monitor-config'
import { FlowControlConfig } from './flow-control-config/flow-control-config'
import { TransactionConfig } from './transaction-config/transaction-config'
import { NetworkConfig } from './network-config/network-config'
import { ModalSyncConfig } from './modal-sync-config/modal-sync-config'
import { ModalReqCheckWhiteList } from './modal-req-check-white-list/modal-req-check-white-list'
import { ModalApiRequestInterface } from './modal-api-request-interface/modal-api-request-interface'
import { ModalScheduleConfig } from './modal-schedule-config/modal-schedule-config'
import { SearchPage } from './search-page/search-page'
import { RealtimeNode } from './realtime-node/realtime-node'

export const NodeComponents = [
  StartConfig,
  OtherConfig,
  LogConfig,
  DiskMonitorConfig,
  FlowControlConfig,
  TransactionConfig,
  NetworkConfig,
  ModalSyncConfig,
  ModalReqCheckWhiteList,
  ModalApiRequestInterface,
  ModalScheduleConfig,
  SearchPage,
  RealtimeNode
]
