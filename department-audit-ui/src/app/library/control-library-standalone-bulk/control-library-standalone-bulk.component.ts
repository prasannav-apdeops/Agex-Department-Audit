import { Component, OnInit } from '@angular/core';
import { SuccessEvent } from '@progress/kendo-angular-upload';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { environment } from '../../../environments/environment';
import { Router } from '@angular/router';

@Component({
  selector: 'grc-control-library-standalone-bulk',
  templateUrl: './control-library-standalone-bulk.component.html',
  styleUrls: ['./control-library-standalone-bulk.component.scss']
})
export class ControlLibraryStandaloneBulkComponent implements OnInit {

  public uploadSaveUrl: string = `${environment.controlLibraryUrl}/controlLibrary/bulk`;
  public uploadRemoveUrl: string;
  public fileCount = 0;

  constructor(private ewsNotificationService: EwsNotificationService, private router: Router) { }

  ngOnInit(): void {
  }
  public createControls(upload) {
    upload.uploadFiles();
  }

  public clearFiles(upload) {
    this.fileCount = 0;
    upload.clearFiles();
    this.router.navigate(["/side-navbar", "control-library-standalone-grid"]);
  }

  public onSelectEvent(e) {
    this.fileCount += 1;
  }

  public onUploadEvent(e) {
    this.fileCount = 0;
    e.data = { "defaultPassword": 12345 }
  }

  public onRemoveEvent(e, upload) {
    if (this.fileCount > 0) {
      this.fileCount -= 1;
    }
  }

  public successEventHandler(e: SuccessEvent) {
    if (e.response.status == 200) {
      this.ewsNotificationService.showNotification(e.response.body.result);
      this.viewGrid();
    } else {
      this.ewsNotificationService.showNotification(e.response.body.result);
    }
  }

  public errorEventHandler(e: ErrorEvent) {
    this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('itrisk.management.common.errorwhileuploadingfile'));
  }
  public viewGrid() {
    this.router.navigate(["/side-navbar", "control-library-standalone-grid"]);
  }

}
