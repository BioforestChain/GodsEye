import './styles.scss'

import { ApplicationRef, enableProdMode } from '@angular/core'
import { platformBrowserDynamic } from '@angular/platform-browser-dynamic'
import { enableDebugTools } from '@angular/platform-browser'
import { AppModule } from '@app/app.module'

window.closeHint = function() {
  window.dispatchEvent(new CustomEvent('onclosehintrequest'))
}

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
function _domReadyHandler() {
  document.removeEventListener('DOMContentLoaded', _domReadyHandler, false)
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
