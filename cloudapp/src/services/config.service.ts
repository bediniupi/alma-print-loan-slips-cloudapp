import { Injectable } from "@angular/core";
import { CloudAppConfigService } from "@exlibris/exl-cloudapp-angular-lib";
import { Observable, of } from "rxjs";
import { map, tap } from "rxjs/operators";
import { Config, Profile, defaultProfile } from "../models/configuration";
import { merge, cloneDeep, union } from "lodash";

@Injectable({
  providedIn: 'root'
})
export class ConfigService {
  _config: Config;

  constructor( 
    private configService: CloudAppConfigService
  ) {  }

  get(): Observable<Config> {
    if (this._config) {
      return of(this._config);
    } else {
      return this.configService.get()
        .pipe(
          map(config => {
            const saved = (config && config.profiles) || {};
            const profiles: {[key: string]: Profile} = {};
            union(['default'], Object.keys(saved)).forEach(name => {
              profiles[name] = merge(cloneDeep(defaultProfile), saved[name]);
            });
            return { ...config, profiles } as Config;
          }),
          tap(config=>this._config=config)
        );
    }
  }

  set(val: Config) {
    this._config = val;
    return this.configService.set(val);
  }

}
