import { Pipe, PipeTransform, OnDestroy, ChangeDetectorRef } from "@angular/core";
import { AmountEulerPipe } from "../amount-euler/amount-euler";
import { TranslateService } from "@ngx-translate/core/";

type Observable<T> = import("rxjs").Observable<T>;

const SOURCE_PROTO_SYMBOL = Symbol("__proto__");
function T(handle: string, key: string | string[], interpolateParams?: Object | undefined) {
  try {
    return key ? (window["translate"] as TranslateService)[handle](key, interpolateParams) : key;
  } finally {
    FanyiPipe.recoverInterpolateParams(interpolateParams);
  }
}

@Pipe({
  name: "fanyi",
  pure: false,
})
export class FanyiPipe implements PipeTransform, OnDestroy {
  constructor(public translate: TranslateService, private cdRef: ChangeDetectorRef) {}
  private _lang_change_sub = this.translate.onLangChange.asObservable().subscribe(v => {
    const { _cache } = this;
    if (_cache) {
      const new_value = T("instant", _cache.i18n_key, _cache.interpolateParams) as string;
      if (_cache.value !== new_value) {
        _cache.value = new_value;
        this.cdRef.markForCheck();
      }
    }
  });
  ngOnDestroy() {
    this._cache = undefined;
    this._lang_change_sub.unsubscribe();
  }
  static getInterpolateParams(interpolateParams?: Object) {
    if (typeof interpolateParams === "object" && interpolateParams) {
      interpolateParams[SOURCE_PROTO_SYMBOL] = Object.getPrototypeOf(interpolateParams);
      Object.setPrototypeOf(interpolateParams, interpolateParams_proto);
    } else {
      interpolateParams = interpolateParams_proto;
    }
    return interpolateParams;
  }
  static recoverInterpolateParams(interpolateParams?: Object) {
    if (interpolateParams && SOURCE_PROTO_SYMBOL in interpolateParams) {
      Object.setPrototypeOf(interpolateParams, interpolateParams[SOURCE_PROTO_SYMBOL]);
    }
  }
  static getTranslateParams(message: string, interpolateParams?: Object) {
    const i18n_key = message.startsWith("@@") ? message.substr(2) : message;
    return {
      i18n_key,
      interpolateParams: FanyiPipe.getInterpolateParams(interpolateParams),
    };
  }
  static transform(message: string, _interpolateParams?: Object) {
    if (message) {
      const { i18n_key, interpolateParams } = FanyiPipe.getTranslateParams(message, _interpolateParams);
      return T("instant", i18n_key, interpolateParams) as string;
    }
    return message;
  }
  static has(key: string) {
    if (key) {
      key = key.startsWith("@@") ? key.substr(2) : key;
      const { i18n_key, interpolateParams } = FanyiPipe.getTranslateParams(key);
      const message = T("instant", i18n_key, interpolateParams) as string;
      return message !== key;
    }
    return false;
  }
  static get(key: string | string[], _interpolateParams?: Object) {
    const interpolateParams = FanyiPipe.getInterpolateParams(_interpolateParams);
    return T("get", key, interpolateParams) as Observable<any>;
  }
  static stream(key: string | string[], _interpolateParams?: Object) {
    const interpolateParams = FanyiPipe.getInterpolateParams(_interpolateParams);
    return T("stream", key, interpolateParams) as Observable<any>;
  }
  private _cache?: {
    value: string;
    i18n_key: string;
    interpolateParams: Object;
    message: string;
    source_interpolateParams?: Object;
  };
  transform(message: string, source_interpolateParams?: Object) {
    if (
      !this._cache ||
      this._cache.message !== message ||
      this._cache.source_interpolateParams !== source_interpolateParams
    ) {
      if (!message) {
        const { i18n_key, interpolateParams } = FanyiPipe.getTranslateParams("", undefined);
        this._cache = {
          value: "",
          i18n_key,
          interpolateParams,
          message,
          source_interpolateParams,
        };
      } else {
        const { i18n_key, interpolateParams } = FanyiPipe.getTranslateParams(message, source_interpolateParams);
        const value = T("instant", i18n_key, interpolateParams) as string;
        this._cache = {
          value,
          i18n_key,
          interpolateParams,
          message,
          source_interpolateParams,
        };
      }
    }
    return this._cache.value;
  }
}

const pipe = {
  amountEuler(num: string | number, toFixed?: number) {
    return AmountEulerPipe.transform(num, { toFixed });
  },
};
const interpolateParams_proto = new Proxy(
  {},
  {
    get(target: object, propertyKey: string | number | symbol, receiver?: any) {
      if (typeof propertyKey === "string" && propertyKey.startsWith("pipe_")) {
        const pipe_info = propertyKey.split("_");
        const pipe_name = pipe_info[1];
        if (pipe.hasOwnProperty(pipe_name)) {
          const args = pipe_info.slice(2).map(key => Reflect.get(receiver, key));
          return pipe[pipe_name](...args);
        }
      }
      return global["appSetting"][propertyKey];
    },
  },
);
