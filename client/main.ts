import './styles.scss'

import { ApplicationRef, enableProdMode } from '@angular/core'
import { platformBrowserDynamic } from '@angular/platform-browser-dynamic'
import { enableDebugTools } from '@angular/platform-browser'
import { AppModule } from '@app/app.module'


function main() {
  let modulePromise: any = null
  // @ts-ignore
  if (module.hot) {
    // @ts-ignore
    module.hot.accept()
    // @ts-ignore
    module.hot.dispose(() => {
      const oldRootElem = document.querySelector('app')
      const newRootElem = document.createElement('app')
      oldRootElem.parentNode.insertBefore(newRootElem, oldRootElem)
      if (modulePromise) {
        modulePromise.then((appModule) => {
          appModule.destroy()
          if (oldRootElem && oldRootElem.parentNode) {
            oldRootElem.parentNode.removeChild(oldRootElem)
          }
          return appModule
        })
      }
    })
  }

  modulePromise = platformBrowserDynamic().bootstrapModule(AppModule)

  return modulePromise.then(modRef => {
    const appRef = modRef.injector.get(ApplicationRef)
    const cmpRef = appRef.components[0]

    let _ng = (<any>window).ng
    enableDebugTools(cmpRef);
    (<any>window).ng.probe = _ng.probe;
    (<any>window).ng.coreTokens = _ng.coreTokens
    return modRef
  }).catch((err) => console.error(err))
}
function _appendVersionInfo() {
  if (location.search.indexOf('debug') > 0) {
    localStorage.setItem('debug', '1')
  }
  const debug = localStorage.getItem('debug')
  if (debug === '1') {
    const versionDiv = document.createElement('div')
    versionDiv.style.position = 'absolute'
    versionDiv.style.color = 'gray'
    versionDiv.style.right = '0px'
    versionDiv.style.bottom = '0px'
    versionDiv.style.zIndex = '9999'
    versionDiv.innerText = 'v0.3.1 build 20200819'
    document.body.appendChild(versionDiv)
  }
}
function _domReadyHandler() {
  document.removeEventListener('DOMContentLoaded', _domReadyHandler, false)
  _appendVersionInfo()
  main()
}

if (process.env.NODE_ENV === "production") {
  enableProdMode()
  platformBrowserDynamic().bootstrapModule(AppModule).catch(err => console.log(err));
} else {


  switch (document.readyState) {
    case 'loading':
      document.addEventListener('DOMContentLoaded', _domReadyHandler, false)
      break
    case 'interactive':
    case 'complete':
    default:
      main()
  }
}
