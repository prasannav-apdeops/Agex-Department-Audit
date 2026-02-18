import { Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { NotificationService, NotificationRef } from '@progress/kendo-angular-notification';

@Injectable({
  providedIn: 'root'
})
export class EwsNotificationService {

  notificationRef:NotificationRef;

  constructor(private notificationService: NotificationService,private translate: TranslateService) { }

  public showNotification(message): void {
    this.closeNotification();
    this.notificationRef=this.notificationService.show({
      content: message,
      cssClass: 'button-notification',
      hideAfter: 3000,
      position: { horizontal: 'center', vertical: 'top' },
      animation: { type: 'fade', duration: 0 },
      type: { style: 'success', icon: true },
      closable: false
    });
  }

  public showErrorNotification(message): void {
    this.closeNotification();
    this.notificationRef=this.notificationService.show({
      content: message,
      cssClass: 'button-notification',
      hideAfter: 3000,
      position: { horizontal: 'center', vertical: 'top' },
      animation: { type: 'fade', duration: 0 },
      type: { style: 'error', icon: true },
      closable: false
    });
  }

  public showErrorNotificationLong(message): void {
    this.closeNotification();
    this.notificationRef=this.notificationService.show({
      content: message,
      cssClass: 'button-notificationLarge',
      hideAfter: 8000,
      position: { horizontal: 'center', vertical: 'top' },
      animation: { type: 'fade', duration: 0 },
      type: { style: 'error', icon: true },
      closable: false
    });
  }
  
  closeNotification(){
    if(this.notificationRef)
      this.notificationRef.hide();
  }

  public getLangVal(langKey): any {
    return this.translate.instant(langKey); 
  }

  public getTranslatedMessageSplit(key: string, dynamicPart: string): string {
    const translated = this.translate.instant(key);
    return `${translated} - ${dynamicPart}`;
  }

}
