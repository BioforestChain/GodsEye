// 引入hammerjs，修复MatSlider等不能拖动问题
import 'hammerjs'

import { BrowserModule } from '@angular/platform-browser'
import { BrowserAnimationsModule } from '@angular/platform-browser/animations'
import { NgModule } from '@angular/core'
import { HttpClient, HttpClientModule } from '@angular/common/http'
// 引入hammerjs，修复MatSlider等不能拖动问题
import 'hammerjs'
// i18n 相关
import { TranslateLoader, TranslateModule } from '@ngx-translate/core'
import { TranslateHttpLoader } from '@ngx-translate/http-loader'

import { AppRoutingModule } from './app-routing.module'
import { AppComponent } from './app.component'

import { env, port } from '../helpers/constants'
// import { Observable, from } from 'rxjs'

// export class WebpackTranslateLoader implements TranslateLoader {
//   getTranslation(lang: string): Observable<any> {
//     return from(import(`../assets/i18n/${lang}.json`))
//   }
// }

const prefix = env === 'production' ? 'assets/i18n/' : `//localhost:${port}/assets/i18n/`
export function createTranslateLoader(http: HttpClient) {
  return new TranslateHttpLoader(http, prefix, '.json')
}

@NgModule({
  declarations: [
    AppComponent,
  ],
  imports: [
    BrowserModule,
    BrowserAnimationsModule,
    TranslateModule.forRoot({
      loader: {
        provide: TranslateLoader,
        useFactory: createTranslateLoader,
        deps: [HttpClient],
        // useClass: WebpackTranslateLoader
      },
    }),
    HttpClientModule,
    AppRoutingModule,
  ],
  bootstrap: [AppComponent],
})
export class AppModule {
}
