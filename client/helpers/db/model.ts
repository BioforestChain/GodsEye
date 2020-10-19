import { Message, Type, Field } from '@bfchain/protobuf'

@Type.d('server')
export class UIServerModel extends Message<UIServerModel> {
  static INC = 1
  @Field.d(UIServerModel.INC++, 'string')
  name!: string
  @Field.d(UIServerModel.INC++, 'string')
  host!: string
  @Field.d(UIServerModel.INC++, 'uint32')
  createTime!: number
}

@Type.d('node')
export class UINodesModel extends Message<UINodesModel> {
  static INC = 1
  @Field.d(UINodesModel.INC++, 'string')
  serverName!: string
  @Field.d(UINodesModel.INC++, 'string')
  email!: string
  @Field.d(UINodesModel.INC++, 'string')
  gensisBlockSignature!: string
  @Field.d(UINodesModel.INC++, 'string')
  host!: string
  @Field.d(UINodesModel.INC++, 'string')
  password!: string
}

export const dbSchema = {
  servers: '&name,&host,s',
  nodes: 'host,serverName,gensisBlockSignature,email,[serverName+gensisBlockSignature+host+email],s'
}
