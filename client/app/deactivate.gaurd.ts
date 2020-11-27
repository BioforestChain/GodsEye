import { Injectable } from '@angular/core'
import { ActivatedRouteSnapshot, CanActivate, CanDeactivate, Router, RouterStateSnapshot, UrlTree } from '@angular/router'
import { Observable } from 'rxjs'

@Injectable({ providedIn: 'root' })
export class checkLoginMachine implements CanActivate {
  constructor(private router: Router) {}
  canActivate() {
    // 这里拦截路由
    return true
  }
}


export interface ComponentDeactivate {
  back(): boolean
}
@Injectable({ providedIn: 'root' })
export class CheckCanLeave implements CanDeactivate<ComponentDeactivate> {
  canDeactivate(
    component: ComponentDeactivate,
    currentRoute: ActivatedRouteSnapshot,
    currentState: RouterStateSnapshot,
    nextState?: RouterStateSnapshot,
  ): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
    return true
  }
}


