declare var cordova: Cordova
interface GetFileOptions {
  create?: boolean
  exclusive?: boolean
}
interface FileSystemFileEntry {
  createWriter(successCallback: (writer: FileWriter) => void)
}
interface Entry {
  getFile(name: string, options?: GetFileOptions, successCallback?: (r: FileSystemFileEntry) => void, errorCallback?: (err: any) => void)
}
