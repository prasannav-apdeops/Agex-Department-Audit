import { ChangeDetectorRef, Component, Input, OnInit, ViewChild } from '@angular/core';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { saveAs, encodeBase64 } from '@progress/kendo-file-saver';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { OtherDetailsService } from '../../services/other-details.service';
import { OtherDetails } from '../../models/otherDetails';
import { IntlService } from '@progress/kendo-angular-intl';
import { environment } from 'src/environments/environment';
import { Router } from '@angular/router';
import { FileInfo, FileRestrictions, SuccessEvent, UploadComponent } from '@progress/kendo-angular-upload';
import { JwtTokenService } from '../../../services/jwt-token.service';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'grc-other-details-lulu',
  templateUrl: './other-details-lulu.component.html',
  styleUrls: ['./other-details-lulu.component.scss'],
  providers:[DatePipe]
})
export class OtherDetailsLuluComponent implements OnInit {
  @Input() kriId: any;
  @Input() kriUniqueId: any;
  public otherDetailsForm: UntypedFormGroup;
  public dropDownValues: any;
  public viewPage: boolean = false;
  public otherDetails: OtherDetails;
  public reviewFrequencyValues: any;
  public showBtn: boolean = false;
  public detailId: number;
  public otherdetailsIdforCreate;
  public shortFormat = 'dd/MM/yy';
  public btnDisable: boolean = false;
  public saveBtnDisable: boolean = false;
  public updateBtnDisable: boolean = true;

  public hasWriteAccess: boolean = false;
  public showFileDiv: boolean = false;
  public showFileDivActions: boolean = false;
  public saveDelBtnDisable: boolean = true;
  
  

  // file Upload
  public uploadFile: Array<any>;
  @ViewChild('upload') uploadComponent: UploadComponent;
  public uploadSaveUrl: string = `${environment.riskMonitoringUrl}/kri/otherdetail/upload`;
  public uploadRemoveUrl: string;
  public fileCount = 0;
  public data: any = {
    files: [],
  };
  public uploadedFiles: any;
  

  constructor(private fb: UntypedFormBuilder,
    private otherDetailsService: OtherDetailsService,
    private ewsNotificationService: EwsNotificationService,
    private cd: ChangeDetectorRef, private intl: IntlService, private router: Router, public datepipe: DatePipe) { }

  ngOnInit(): void {
    this.createForm();
    this.loadDropdown();
    this.getOtherDetails(this.kriId);
    this.hasWritePermission();
  }

  public loadDropdown(): void {
    this.otherDetailsService.getAllDropDownValues().subscribe(
      res => {
        this.dropDownValues = res.result;
        this.reviewFrequencyValues = this.dropDownValues.otherdetailsDropdownValues;
      });
  }
  public getOtherDetails(id) {
    this.showFileDiv=true;
    this.showFileDivActions=false;
   
    this.otherDetailsService.getOtherDetailsByKri(this.kriId).subscribe(
      res => {
        this.otherDetails = res.result;
        if (res.result) {
          this.viewPage = true;
         
          this.saveBtnDisable=true;
          this.showFileDiv=false;
          let getfiles = res.result.attachments;
              this.uploadedFiles = getfiles;
              if (this.uploadedFiles.length > 0) {
                this.showFileDiv = false;
                this.saveDelBtnDisable=true;
                this.showFileDivActions=true;
                  this.showFileDiv = false;
               
              } else {
                this.showFileDiv = false
              }
          
          //this.otherdetailsIdforCreate = this.otherDetails.detailId
         /*  this.otherDetailsService.getAttachments(this.kriId).subscribe(
            res => {
              let getfiles = res.result.attachments;
              this.uploadedFiles = getfiles;
              if (this.uploadedFiles.length > 0) {
                this.showFileDiv = true
              } else {
                this.showFileDiv = false
              }
            }); */
        } else {
          this.viewPage = true;
          this.showFileDiv=true;
        }
      });

  }

  public getUploadRecord() {
    //this.otherDetails.detailId
    this.otherDetailsService.getAttachments(this.otherDetails.kriId).subscribe(
      res => {
        this.uploadedFiles = res.result;
        this.showFileDiv = true
        let objectLenght = Object.keys(this.uploadedFiles).length;
         if (objectLenght > 0) {
          this.showFileDiv = true
        } else {
         // this.showFileDiv = false
        } 
      },
      err => {
        if (err.status == 412) {
          this.showFileDiv = true
        }
      });
  }


  public setValuesToFields(otherDetails: OtherDetails) {
    if(otherDetails.startDate == undefined) {
      // to avoid date NaN/NaN/NaN issue for fresh form of map KRI
    } else {
      this.otherDetailsForm.controls['startDate'].setValue(new Date(otherDetails.startDate));
    }
    console.log(this.otherDetailsForm.controls['startDate']);
    this.otherDetailsForm.controls['reviewFrequency'].setValue(otherDetails.reviewFrequency);
  }

  public hasWritePermission() {
    let roles = ["ROLE_CKRI_W_ERM"];
    this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
  }

  public createForm() {
    this.otherDetailsForm = this.fb.group({
      startDate: new UntypedFormControl('', Validators.required),
      reviewFrequency: new UntypedFormControl('', Validators.required),
    });
  }
  onCanceBtnClick() {
    this.otherDetailsForm.reset();
    this.router.navigate(["/side-navbar", "kri"]);
  }

  public saveOtherDetails(val) {
    if (this.otherDetailsForm.valid) {
      this.otherDetails = this.otherDetailsForm.value;
      this.otherDetails.kriId = this.kriId;
      this.otherDetails.kriUniqueId = this.kriUniqueId;
      if(this.otherDetails.startDate && this.otherDetails.startDate != null || this.otherDetails.startDate == '') {
        let LatestDate = '';
        LatestDate = this.datepipe.transform(this.otherDetails.startDate, 'yyyy-MM-dd') || '';
        console.log(LatestDate);
        this.otherDetails.startDate = LatestDate;
      }
      if (val == 'save') {
        this.btnDisable = true;
        this.otherDetailsService.createOtherDetails(this.otherDetails).subscribe(
          (res: any) => {
            this.otherdetailsIdforCreate = res.result.detailId;
            this.btnDisable = false;
            this.ewsNotificationService.showNotification("Other Details Created");
            this.getOtherDetails(res.result.kriId)
          },
          err => {
          },
          () => {
            // window.setTimeout(() => this.createDocument(), 2000);
            //this.createDocument()
            this.viewPage = true;
          }
        );
      } else {
        this.btnDisable = true;
        this.otherDetailsService.updateOtherDetails(this.otherDetails, this.kriId).subscribe(
          (res: any) => {
            this.ewsNotificationService.showNotification("Other Details Updated");
            this.getOtherDetails(res.result.kriId);
            this.btnDisable = false;
            this.uploadComponent.clearFiles();
            this.updateBtnDisable=true;
            this.showFileDiv=false;
          },
          err => {
          },
          () => {
            //this.createDocument()
            this.viewPage = true;
          }
        );
      }
    }
    else {
      this.otherDetailsForm.markAllAsTouched();
    }

  }
  editOtherDetails() {
    this.viewPage = false;
    this.showBtn = true;
    this.showFileDiv = true;
    //this.viewPage = true;
    this.saveDelBtnDisable=false;
    this.getUploadRecord();
    this.updateBtnDisable=false;
    this.showFileDiv=true;
   // this.getOtherDetails(this.otherDetails.kriId);
    this.setValuesToFields(this.otherDetails)
  }


  // File Upload Code

  public createDocument() {
    this.uploadComponent.uploadFiles();
  }

  public isDelete = false;
/*  */
  public deleteFile(file) {
    this.isDelete = true;
    this.otherDetailsService.deleteAttachment(file,this.otherDetails.kriId).subscribe(
      res => {
        this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('itrisk.management.common.filedeletedsuccessfully'));
        //this.getUploadRecord()
       // this.uploadedFiles=null;
       //this.getOtherDetails(this.otherDetails.kriId);
       this.getUploadRecord();
       this.uploadComponent.clearFiles();

      });
  }

  uploadFiletoServer() {
    this.uploadComponent.uploadFiles();
  }
  public clearFiles(upload) {
    this.fileCount = 0;
    upload.clearFiles();
  }
  public onSelectEvent(e) {
    this.fileCount += 1;
  }

  public onRemoveEvent(e, upload) {
    if (this.fileCount > 0) {
      this.fileCount -= 1;
    }
  }

  public downloadFile(file) {
    this.otherDetailsService.getDownloadAttachments(file,this.otherDetails.kriId).subscribe(
      res => {
        const dataURI = `data:${res.result.docType};base64,${res.result.supportDoc}`;
        saveAs(dataURI, res.result.docName);
      });
  }

  public successEventHandler(e: SuccessEvent) {
    console.log('The ' + e.response + ' was successful!');

    
    if (e.response.status == 200) {
      //this.ewsNotificationService.showNotification(e.response.body.result);
    } else {
      this.ewsNotificationService.showNotification(e.response.body.result);
    }
  }

  public onFileUploadError(evenr) {
    this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('itrisk.management.itrisk.assessment.errorwhilecreatingassessmentfiles'));
  }

  public onFileUploadSuccess(event) {
    this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('itrisk.management.itrisk.assessment.auditiscreated'));
    //this.router.navigate(["/side-navbar", "view-audit-planning-grid"]);
  }

  public onUploadEvent(e) {
    this.fileCount = 0;
     //e.headers.set('Accept', 'multipart/form-data');
   
  }

  myRestrictions: FileRestrictions = {
    maxFileSize: 4194304,
  };

}
