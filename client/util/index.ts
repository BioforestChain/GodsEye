export function isIpAddress(text: string): boolean {
    return /^(?:[0-9]{1,3}\.){3}[0-9]{1,3}/.test(text)
}
