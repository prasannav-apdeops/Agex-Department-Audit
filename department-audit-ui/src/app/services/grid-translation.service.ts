import { Injectable } from '@angular/core';
import { MessageService } from '@progress/kendo-angular-l10n';
import * as en_grid from '../../assets/json/en_grid_translations.json';
import * as ar_grid from '../../assets/json/ar_grid_translations.json';


@Injectable()
export class GridTranslationService extends MessageService {
  en_grid_data: any = (en_grid as any).default;
  ar_grid_data: any = (ar_grid as any).default; 

  public set language(value: string) {
    this.jsonData = value === 'ar' ? this.ar_grid_data : this.en_grid_data;
    console.log('this.jsonData  -- ',this.jsonData);
    if (this.jsonData) {
      this.localeId = value;
      this.notify(this.jsonData.rtl);
    }
    /*fetch(jsonURLInfo).then(res => res.json())
      .then(json => {
        this.jsonData = json;
        if (this.jsonData) {
          this.localeId = value;
          this.notify(this.jsonData.rtl);
        }
      });*/
  }

  public get language(): string {
    return this.localeId;
  }

  private jsonData: any = {};

  private localeId = 'en';

  private get messages(): string | void {
    const lang = this.jsonData;
    if (lang) {
      return lang.messages;
    }
  }

  public get(key: string): string {
    return this.messages[key];
  }
}
