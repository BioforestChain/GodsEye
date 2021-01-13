declare interface Window {
  /**
   * 关闭由appHint指令打开的提示窗口
   */
  closeHint(): void
}
/**
 * 请求关闭appHint
 * @param ev 自定义事件，detail为undefined
 */
declare var onclosehintrequest: ((this: Window, ev: CustomEvent<undefined>) => any) | null
