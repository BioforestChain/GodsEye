import { EventEmitterPro } from '@bfchain/util'

const taskEventEmitter = new EventEmitterPro<BFChainGodEyes.taskManagerEvent>()

export { taskEventEmitter }
