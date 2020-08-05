import { Injectable } from '@angular/core'
import { MatIconRegistry } from '@angular/material/icon'

/**
 * todo: 宽度有问题 = =
 * */
@Injectable()
export class SvgIcon {
  constructor(private iconRegistry: MatIconRegistry) {
    iconRegistry.addSvgIcon('icon_account_18', './assets/icon/icon_account_18.svg', )
    iconRegistry.addSvgIcon('icon_add_20', './assets/icon/icon_add_20.svg')
    iconRegistry.addSvgIcon('icon_admin_30_dis', './assets/icon/icon_admin_30_dis.svg')
    iconRegistry.addSvgIcon('icon_admin_30_nor', './assets/icon/icon_admin_30_nor.svg')
    iconRegistry.addSvgIcon('icon_arrow_down_blue', './assets/icon/icon_arrow_down_blue.svg')
    iconRegistry.addSvgIcon('icon_chain_30_dis', './assets/icon/icon_chain_30_dis.svg')
    iconRegistry.addSvgIcon('icon_chain_30_nor', './assets/icon/icon_chain_30_nor.svg')
    iconRegistry.addSvgIcon('icon_delete_circle_40', './assets/icon/icon_delete_circle_40.svg')
    iconRegistry.addSvgIcon('icon_email_18', './assets/icon/icon_email_18.svg')
    iconRegistry.addSvgIcon('icon_error_18', './assets/icon/icon_error_18.svg')
    iconRegistry.addSvgIcon('icon_error_18_white', './assets/icon/icon_error_18_white.svg')
    iconRegistry.addSvgIcon('icon_eyes_close_18', './assets/icon/icon_eyes_close_18.svg')
    iconRegistry.addSvgIcon('icon_eyes_nor_18', './assets/icon/icon_eyes_nor_18.svg')
    iconRegistry.addSvgIcon('icon_file', './assets/icon/icon_file.svg')
    iconRegistry.addSvgIcon('icon_finish_16', './assets/icon/icon_finish_16.svg')
    iconRegistry.addSvgIcon('icon_left_dis', './assets/icon/icon_left_dis.svg')
    iconRegistry.addSvgIcon('icon_left_nor', './assets/icon/icon_left_nor.svg')
    iconRegistry.addSvgIcon('icon_letter_box', './assets/icon/icon_letter_box.svg')
    iconRegistry.addSvgIcon('icon_more', './assets/icon/icon_more.svg')
    iconRegistry.addSvgIcon('icon_nav_back', './assets/icon/icon_nav_back.svg')
    iconRegistry.addSvgIcon('icon_nav_error', './assets/icon/icon_nav_error.svg')
    iconRegistry.addSvgIcon('icon_nav_msg', './assets/icon/icon_nav_msg.svg')
    iconRegistry.addSvgIcon('icon_nav_Navmenu_18', './assets/icon/icon_nav_Navmenu_18.svg')
    iconRegistry.addSvgIcon('icon_off_16', './assets/icon/icon_off_16.svg')
    iconRegistry.addSvgIcon('icon_password_18', './assets/icon/icon_password_18.svg')
    iconRegistry.addSvgIcon('icon_users_30_dis', './assets/icon/icon_users_30_dis.svg')
    iconRegistry.addSvgIcon('icon_users_30_nor', './assets/icon/icon_users_30_nor.svg')
  }
}
