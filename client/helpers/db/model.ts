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
  @Field.d(UINodesModel.INC++, 'string')
  uid!: string
  @Field.d(UINodesModel.INC++, 'string')
  _id!: string
}

@Type.d('user')
export class UIUserModel extends Message<UIUserModel> {
  static INC = 1
  @Field.d(UIUserModel.INC++, 'string')
  uid!: string
  @Field.d(UIUserModel.INC++, 'string')
  email!: string
  @Field.d(UIUserModel.INC++, 'string')
  password!: string
}