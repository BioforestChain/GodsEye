import { NodeListPerformance } from './node-list-performance/node-list-performance'
import { NodeListIdentity } from './node-list-identity/node-list-identity'
import { NodeListVersion } from './node-list-version/node-list-version'
import { NodeListDa } from './node-list-da/node-list-da'
import { NodeListModalIdentityDelete } from './node-list-modal-identity-delete/node-list-modal-identity-delete'
import { NodeListModalIdentityDisassociate } from './node-list-modal-identity-disassociate/node-list-modal-identity-disassociate'

export const NodeListComponent = [
  NodeListPerformance,
  NodeListIdentity,
  NodeListModalIdentityDelete,
  NodeListModalIdentityDisassociate,
  NodeListVersion,
  NodeListDa,
]
