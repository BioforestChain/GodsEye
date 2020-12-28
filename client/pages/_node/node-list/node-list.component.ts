import { NodeListStat } from './node-list-stat/node-list-stat'
import { NodeListIdentity } from './node-list-identity/node-list-identity'
import { NodeListVersion } from './node-list-version/node-list-version'
import { NodeListDa } from './node-list-da/node-list-da'
import { NodeListModalIdentityDelete } from './node-list-modal-identity-delete/node-list-modal-identity-delete'
import { NodeListModalIdentityDisassociate } from './node-list-modal-identity-disassociate/node-list-modal-identity-disassociate'

export const NodeListComponent = [
  // NodeListStat,
  NodeListIdentity,
  NodeListModalIdentityDelete,
  NodeListModalIdentityDisassociate,
  NodeListVersion,
  NodeListDa,
]
