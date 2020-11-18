interface ApiResponse<T> {
  code: number
  data?: T
}

export interface ApiNodeListItem {
  _id: string
  hostname: string
  port: number
  createdAt: string
  updatedAt: string
  name: string
  password: string
  creator: string
}
export type GetNodeListResponse = ApiResponse<{
  [type: string]: ApiNodeListItem[]
}>

export interface ApiChangePasswordResult {
  successCount: number
  failCount: number
  successInfo: {
    hostname: string
    port: number
    // id用于查找数据库记录
    _id: string
  }[]
  failInfo: any[]
  message: string
  data: any
  arg: any
}
export type ChangePasswordResponse = ApiResponse<ApiChangePasswordResult>
