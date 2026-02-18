import { Component, OnInit } from '@angular/core';
import { SuccessEvent } from '@progress/kendo-angular-upload';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { environment } from '../../../environments/environment';
@Component({
  selector: 'ews-bulk-user-creation',
  templateUrl: './bulk-user-creation.component.html',
  styleUrls: ['./bulk-user-creation.component.scss']
})
export class BulkUserCreationComponent implements OnInit {

  public uploadSaveUrl:string=`${environment.userManagementUrl}/users/bulk`;
  public uploadRemoveUrl:string;
  public fileCount = 0;

  constructor(private ewsNotificationService:EwsNotificationService) { }

  ngOnInit(): void {
  }

  public createUsers(upload){
    upload.uploadFiles();
  }

  public clearFiles(upload){
    this.fileCount = 0;
    upload.clearFiles();
  }

  public onSelectEvent(e) {
    this.fileCount += 1;
  }

  public onUploadEvent(e) {
    this.fileCount = 0;
    e.data = {"defaultPassword":12345}
  }

  public onRemoveEvent(e, upload) {
    if (this.fileCount > 0) {
      this.fileCount -= 1;
    }
  }

  public successEventHandler(e: SuccessEvent) {debugger;
    console.log('The ' + e.response + ' was successful!');
    if(e.response.status==200){
      this.ewsNotificationService.showNotification(e.response.body.result);
    }else{
      this.ewsNotificationService.showNotification(e.response.body.result);
    }
  }

  public errorEventHandler(e: ErrorEvent) {
    this.ewsNotificationService.showErrorNotification("Error while uploading file");
  }

}
