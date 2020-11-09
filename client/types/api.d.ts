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
