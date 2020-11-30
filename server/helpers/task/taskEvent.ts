import { BFChainGodEyes } from '../../typings/types'
import { EventEmitterPro } from '@bfchain/util'

const taskEventEmitter = new EventEmitterPro<BFChainGodEyes.taskManagerEvent>()

export { taskEventEmitter }
