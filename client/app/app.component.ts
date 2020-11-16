import { Component } from '@angular/core'

import { TranslateService } from '@ngx-translate/core'
import { AppService } from '@app/app.service'
import { ViewDidEnter } from '@ionic/angular'
import { hwKeyInterceptor } from '@helpers/utils'

@Component({
  selector: 'app',
  template: `
    <ion-app>
      <ion-router-outlet></ion-router-outlet>
    </ion-app>
  `,
})
export class AppComponent{
  // @ViewChild(Menu, { static: false }) menu!: Menu
  constructor(public translate: TranslateService, private appService: AppService) {
    global['translate'] = translate
    // global['snackBar'] = snackBar
    // api.login({});
    this.initTranslate()
    hwKeyInterceptor.interceptBackButton()
  }
  initTranslate() {
    // Set the default language for translation strings, and the current language.
    this.translate.setDefaultLang('zh-Hans')
    // if (this.appSetting.share_settings.lang) {
    //   return this.translate.use(this.appSetting.share_settings.lang);
    // }
    const browserLang = this.translate.getBrowserLang()

    if (browserLang) {
      if (browserLang === 'zh') {
        const browserCultureLang = this.translate.getBrowserCultureLang()
        if (browserCultureLang.match(/-TW|CHT|Hant/i)) {
          this.translate.use('zh-Hant')
        } else {
          this.translate.use('zh-Hans')
        }
      } else {
        const langs = this.translate.getLangs()
        const current_lang = this.translate.getBrowserLang()
        if (langs.indexOf(current_lang) !== -1) {
          this.translate.use(current_lang)
        } else {
          const maybe_lang = langs.find(lang => current_lang.startsWith(lang) || lang.startsWith(current_lang)) || 'eng'
          this.translate.use(maybe_lang)
        }
      }
    } else {
      this.translate.use('eng') // Set your language here
    }

    // this.translate.get(["BACK_BUTTON_TEXT"]).subscribe(values => {
    //   this.config.set("ios", "backButtonText", values.BACK_BUTTON_TEXT);
    // });
  }
}
