// @ts-ignore
export const env = ENV
export const fetchUrl = ''
// @ts-ignore
export const port = PORT
// @ts-ignore
export const host = HOST

// // 1代表普通更新,2代表强制更新
// export const typeList = [
//   { value: 1, name: '普通更新' },
//   { value: 2, name: '强制更新' }
// ]
// export const  useList = [
//   { value: 1, name: 'bcf的更新包' },
//   { value: 2, name: '升级程序的更新包' }
// ]
// // win32 or darwin or linux
// export const osList = [
//   { value: 'win32', name: 'win32' },
//   { value: 'darwin', name: 'darwin' },
//   { value: 'linux', name: 'linux' }
// ]

export enum USER_ROLE {
  // 节点管理员
  NodeAdmin = 2,
  // 链管理员
  ChainAdmin = 5,
  // 超级管理员
  SuperAdmin = 13
}

//用户身份
// export enum ROLE {
//   /**超级管理员 */
//   SUPER_ADMIN = 13,
//   /**管理员 */
//   ADMIN = 5,
//   /**用户 */
//   USER = 2,
// }

//用户状态
export enum USER_STATUS {
  /**正常 */
  NORMAL = 0,
  /**未激活 */
  UNACTICATED = 1,
}

//節點列表類型
export enum NODE_LIST_TYPE {
  /**已關閉 */
  CLOSED = 0,
  /**運行並綁定了受托人 */
  RUN_AND_HAVE_DELEGATES = 1,
  /**未綁定受托人但是有身份 */
  RUN_AND_HAVE_NOT_DELEGATES_HAVE_IDENTITY = 2,
  /**未綁定受托人且沒有身份 */
  RUN_AND_HAVE_NOT_DELEGATES_HAVE_NOT_IDENTITY = 3,
}
// enum NODE_LIST_TYPE {
//   /**有身份 */
//   HAVE_IDENTITY = 0,
//   /**无身份 */
//   HAVE_NOT_IDENTITY = 1,
// }


//添加節點狀態
export enum ADD_NODE_STATUS {
  /**添加节点绑定身份均成功(至少绑成功一个) */
  ADD_NODE_AND_BIND_ACCOUNT_SUCCESS = 0,
  /**添加节点失败 */
  ADD_NODE_FAIL = 1,
  /**添加节点成功,但没绑定受托人 */
  ADD_NODE_SUCCESS_BIND_ACCOUNT_FAIL = 2,
}
