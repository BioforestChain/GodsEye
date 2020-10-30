export async function downloadFile(url, name) {
  return new Promise((resolve, reject) => {
    fetch(url)
      .then(async resp => {
        const blob = await resp.blob()
        const x = await saveFile(blob, name)
        resolve(x)
      })
      .catch(e => reject(e))
  })
}
export async function saveFile(blob, name) {
  return new Promise((resolve, reject) => {
    window.resolveLocalFileSystemURL(cordova.file.externalRootDirectory, root => {
      const savedFileName = `${name}`
      // @ts-ignore
      root.getFile(
        savedFileName,
        { create: true },
        entry => {
          entry.createWriter(writer => {
            writer.write(blob)
            resolve(savedFileName)
          })
        },
        err => {
          reject(err)
        }
      )
    })
  })
}
