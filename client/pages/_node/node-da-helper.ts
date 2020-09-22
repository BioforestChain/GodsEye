import { saveFile } from '../../helpers/content-downloader'
import * as ExportExcel from 'js-export-excel'
export async function daExportExcel(data, dataSource, fileName) {
  const isCordovaApp = window.hasOwnProperty('cordova')
  const excel = new ExportExcel({
    saveAsBlob: isCordovaApp,
    filename: fileName,
    datas: [
      {
        sheetData: data,
        sheetFilter: dataSource.map(item => item.aa),
        sheetHeader: dataSource.map(item => item.index),
      },
    ],
  })
  const blob = excel.saveExcel()
  if (isCordovaApp) {
    await saveFile(blob, fileName)
  }
}
