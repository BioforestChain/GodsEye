import { Message, Type, Field } from '@bfchain/protobuf'

@Type.d('db-server')
export class UIServerModule extends Message<UIServerModule> {
  static INC = 1
  @Field.d(UIServerModule.INC++, 'string')
  name!: string
  @Field.d(UIServerModule.INC++, 'string')
  ip!: string
  @Field.d(UIServerModule.INC++, 'uint32')
  port!: number
  @Field.d(UIServerModule.INC++, 'uint32')
  createTime!: number
}

@Type.d('db-node')
export class UINodesModule extends Message<UINodesModule> {
  static INC = 1
  @Field.d(UINodesModule.INC++, 'string')
  server!: string
  @Field.d(UINodesModule.INC++, 'string')
  email!: string
  @Field.d(UINodesModule.INC++, 'string')
  magic!: string
  @Field.d(UINodesModule.INC++, 'string')
  host!: string
  @Field.d(UINodesModule.INC++, 'string')
  systemKey!: string
}
