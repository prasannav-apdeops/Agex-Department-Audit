import { Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { Subject, Observable, BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class SharedService {
  private sharedData;

  private langInfo = new BehaviorSubject('');
  refreshTranslate= new BehaviorSubject<any>('');

  currentLangInfo = this.langInfo.asObservable();
  
  constructor(private translate: TranslateService) { }

  public sendJobName(data) {
    this.sharedData = data;
  }
  public receiveJobName() {
    return this.sharedData;
  }

  updateLangValue(langVal: string) {
    this.langInfo.next(langVal);
    console.log('getCurrentLangInfo  - ',this.getCurrentLangInfo());
  }

  getCurrentLangInfo(): any {
    let langInfo;
    this.currentLangInfo.subscribe(lang => { langInfo =  lang });
    return langInfo;
  }

  getLangVal(langKey: any): string {
    return this.translate.instant(langKey);
  }

}
