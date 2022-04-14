export enum ESTORAGE {
    userPermissions = 'userPermissions',
    interfaceNames = 'interfaceNames',
    userInfo = 'userInfo'
}

/**
 * 获取session
 * @param sessionName 
 * @returns SessionData
 */
export function getSessionStorage(sessionName: string) {
    return JSON.parse(sessionStorage.getItem(sessionName))
}

/**
 * 设置session
 * @param sessionName 
 * @returns Booblean
 */
 export function setSessionStorage(sessionName: string,data) {
    return sessionStorage.setItem(sessionName, JSON.stringify(data))
}


/**
 * 获取localStorage
 * @param sessionName 
 * @returns SessionData
 */
 export function getLocalStorage(localName: string) {
    return JSON.parse(localStorage.getItem(localName))
}
