import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { RiskMonitorService } from '../services/risk-monitor.service';
import { Kri } from '../models/risk-monitoring';
import { FormulaDetails } from '../models/formuls';
import { MetricsUpdate } from '../models/metrics-update';
import { UpdateMetricsService } from '../services/update-metrics.service';
import { FormulaService } from '../services/formula.service';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { SuccessEvent, UploadComponent, FileInfo } from '@progress/kendo-angular-upload'
import { environment } from 'src/environments/environment';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';
import { Router } from '@angular/router';
import { JwtTokenService } from 'src/app/services/jwt-token.service';
import { DataBindingDirective, GridComponent, FilterService } from '@progress/kendo-angular-grid';
import { saveAs } from '@progress/kendo-file-saver';
// import { OtherDetailsService } from 'src/app/risk-monitoring/services/other-details.service';
// import { OtherDetails } from 'src/app/risk-monitoring/models/otherDetails';

@Component({
  selector: 'grc-map-kri-metrics-lulu',
  templateUrl: './map-kri-metrics-lulu.component.html',
  styleUrls: ['./map-kri-metrics-lulu.component.scss']
})
export class MapKriMetricsLuluComponent implements OnInit {

  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
  @ViewChild(GridComponent) public gridComponent: GridComponent;
  public gridData: any[];
  public maxGridWidth: any;
  public skip = 0;
  public pageSize = 10;
  public kri: Kri;
  public metricsUpdate: MetricsUpdate;
  public kriId: any;
  public kriUniqueId: any;
  public formulaDetails: FormulaDetails;
  public fieldOne: string;
  public fieldTwo: string;
  public frequencyTypeval: string;
  @ViewChild('upload') uploadComponent: UploadComponent;
  public uploadSaveUrl: string = `${environment.riskMonitoringUrl}/kri/metricsupdate/upload`;
  public uploadRemoveUrl: string;
  public fileCount = 0;
  public dropdownListValues;
  public dropDownValuesList;
  public monthList: any[] = ["January", "February", "March", "April", "May", "June", "July", "August"
    , "September", "October", "November", "December"];
  public quaterlyList: any[] = ["Q1", "Q2", "Q3", "Q4"];
  public halfYearlyList: any[] = ["H1", "H2"];

  public showUpdateSection: boolean = false;
  public showWeeklyFrequency: boolean = false;
  public showDailyFrequency: boolean = false;
  public metricsForm: UntypedFormGroup;
  public dropDownValues: any;
  public dropDownValuesForFP: any;
  public viewPage: boolean = false;

  public showBtn: boolean = false;
  public showFrequencyDiv: boolean = true;
  public showFieldTwo: boolean = true
  public btnDisable: boolean = false;
  public hasWriteAccess: boolean = false;
  public detailId: number;
  // public otherDetails: OtherDetails;
  public valueFieldRegex = new RegExp(/^-?[0-9]\d*\.?\d*$/);


  constructor(private updateMetricsService: UpdateMetricsService,
    private riskMonitorService: RiskMonitorService, private formulaService: FormulaService,
    private ewsNotificationService: EwsNotificationService, private router: Router, private fb: UntypedFormBuilder) { }

  ngOnInit(): void {
    this.hasWritePermission();
    this.gridData = [this.riskMonitorService.kri];
    this.kriId = this.riskMonitorService.kri.kriId;
    this.kriUniqueId = this.riskMonitorService.kri.kriUniqueId;
    this.getmetricsUpdate();
    this.createForm();
    this.loadDropdown();
    // this.getOtherDetails();
    this.frequencyType();
    this.getScreenSize();

  }
  public loadDropdown(): void {
    this.updateMetricsService.getAllDropDownValuesForViewGridKRI().subscribe(
      res => {
        this.dropDownValues = res.result.financialYear;
        this.dropDownValuesForFP = res.result.financialPeriod;;


      });
  }

  public onValueChangeFreq(freq: any) {
    this.updateMetricsService.getFreqPeriod(freq).subscribe(
      res => {
        this.dropDownValuesList = res.result;
      });
  }

  public frequencyType(): void {
    this.updateMetricsService.getFrequencyType(this.kriId).subscribe(
      res => {
        this.frequencyTypeval = res.result.trim();
        // if (this.frequencyTypeval) {
        //   this.showUpdateSection = true
        // }
      }, err => {

      }, () => {
        // if (this.frequencyTypeval == 'Monthly') {
        //   this.dropDownValuesList = [...this.monthList];
        //   //this.showDropDownForFrequency=true;
        // }
        // else if (this.frequencyTypeval == 'Quarterly') {
        //   this.dropDownValuesList = [...this.quaterlyList];
        //   //this.showDropDownForFrequency=true;
        // } else if (this.frequencyTypeval.trim() == 'Half Yearly') {
        //   this.dropDownValuesList = [...this.halfYearlyList];
        //   //this.showDropDownForFrequency=true;
        // }
        // else if (this.frequencyTypeval == 'Weekly') {
        //   //this.dropDownValuesList = [...this.halfYearlyList];
        //   this.showWeeklyFrequency = true;
        //   this.showFrequencyDiv = false;
        // } else if (this.frequencyTypeval == 'Daily') {
        //   //this.dropDownValuesList = [...this.halfYearlyList];
        //   this.showDailyFrequency = true;
        //   this.showFrequencyDiv = false;
        // } else {
        //   this.showFrequencyDiv = false
        // }
        if (this.frequencyTypeval) {
          this.onValueChangeFreq(this.frequencyTypeval)
        }
        this.getFormulaField();
      });

  }
  public getFormulaField(): void {
    this.formulaService.getFormulaByKri(this.kriId).subscribe(
      res => {
        this.formulaDetails = res.result;
        this.fieldOne = this.formulaDetails.fieldNameOne;
        this.fieldTwo = this.formulaDetails.fieldNameTwo;
        // if (this.fieldOne || this.fieldTwo) {
        //   this.showUpdateSection = true;
        // }
        if (!this.fieldTwo) {
          this.showFieldTwo = false
        }
        //this.showSection();
      });
  }
  public showSection(): void {
    if ((this.fieldOne || this.fieldTwo) && this.frequencyTypeval) {
      this.showUpdateSection = true;
    }
  }

  public getmetricsUpdate() {
    this.updateMetricsService.getmetricsUpdateByKri(this.kriId).subscribe(
      res => {
        this.metricsUpdate = res.result;
      });
  }
  public createForm() {
    this.metricsForm = this.fb.group({
      financialYear: new UntypedFormControl('', Validators.required),
      frequency: new UntypedFormControl('', Validators.required),
      weeklyfrequency: new UntypedFormControl(''),
      // uploadfile : new FormControl(null, Validators.required),     
      remarks: new UntypedFormControl(),
      currentLevel: new UntypedFormControl("",[Validators.required, Validators.pattern(this.valueFieldRegex)])
      // currentLevel: new FormControl(),

    });
  }
  uploadFiletoServer() {
    this.uploadComponent.uploadFiles();
  }

  saveMapKri(val: string) {
    // const winputValueControl = this.metricsForm.get('weeklyfrequency');
    // const dinputValueControl = this.metricsForm.get('frequency');

    // Check if the control is empty and set an initial value if needed
    // if (winputValueControl?.value === null || winputValueControl.value === '') {
      //const initialValue = this.frequency === 'daily' ? 200 : 30; // Example initial values
      // const initialValue = "Test12345"; // You can set an initial numeric value
      // winputValueControl.setValue(initialValue);
    // }

    // if (dinputValueControl?.value === null || dinputValueControl.value === '') {
      //const initialValue = this.frequency === 'daily' ? 200 : 30; // Example initial values
      //const initialValue = "999"; // You can set an initial numeric value
      //dinputValueControl.setValue(initialValue);
      // dinputValueControl.setValue("Test1234");
    // }


    if (this.metricsForm.valid) {
      this.metricsUpdate = this.metricsForm.value;
      this.metricsUpdate.kriId = this.kriId.toString();
      this.metricsUpdate.kriUniqueId = this.kriUniqueId;
      // if (this.metricsUpdate.frequency == "Test1234") {
        //this.metricsUpdate.frequency= winputValueControl.toString();
      //   this.metricsUpdate.frequency = winputValueControl.value.toString();
      // }
      this.btnDisable = true;
      this.uploadFiletoServer();
      // if (val == 'save') {
      //   this.btnDisable = true;
      //   this.updateMetricsService.createMetrics(this.metricsUpdate).subscribe(
      //     (res: any) => {
      //       if (res.result.metricsId == 0) {
      //         this.ewsNotificationService.showErrorNotification("Error - same combination not allowed ");
      //       } else {
      //         this.ewsNotificationService.showNotification("KRI Metrics is craeted successfully");
      //       }
      //     },
      //     err => {
      //     },
      //     () => {
      //       this.getmetricsUpdate();
      //       this.metricsForm.reset();
      //       //this.uploadComponent.clearFiles();
      //       this.btnDisable = false;
      //     }
      //   );
      // } 
      // else {

      this.updateMetricsService.updateMetrics(this.metricsUpdate).subscribe(
        (res: any) => {
          if (res.result.metricsId == 0) {
            this.ewsNotificationService.showErrorNotification("Error - same combination not allowed ");
            // this.getmetricsUpdate();
            this.metricsForm.reset();
            this.viewPage = false;
            this.btnDisable = false;
          } else {
            this.ewsNotificationService.showNotification("KRI Metrics is Updated successfully");
            // this.getmetricsUpdate();
            this.metricsForm.reset();
            this.btnDisable = false;
            this.viewPage = true;
            this.router.navigate(["/side-navbar", "update-kri-metrics-lulu"]);
          }
        },
        err => {
        },
        () => {
          // this.viewPage = true;
          // this.btnDisable = false;
        }
      );

      //}
    } else {
      this.metricsForm.markAllAsTouched();
    }

  }

  public onCanceBtnClick() {
    this.router.navigate(["/side-navbar", "update-kri-metrics-lulu"]);
  }
  public editMetrics() {
    this.viewPage = false;
  }
  public clearFiles(upload) {
    this.fileCount = 0;
    upload.clearFiles();
  }
  public onSelectEvent(event) {
    this.fileCount += 1;
    /* const uploadControl = this.metricsForm.get('upload');
    if (uploadControl && event.files && event.files.length > 0) {
      uploadControl.setValue(event.files);
      uploadControl.updateValueAndValidity();
    } */
  }
  public onUploadEvent(event) {
    this.fileCount = 0;
    //e.data = {"defaultPassword":12345}
    /*  if (event.files && event.files.length > 0) {
       this.metricsForm.get('upload').setValue(event.files);
       this.metricsForm.get('upload').updateValueAndValidity();
     } */
  }
  public onRemoveEvent(e, upload) {
    if (this.fileCount > 0) {
      this.fileCount -= 1;
    }
  }
  public successEventHandler(e: SuccessEvent) {
    console.log('The ' + e.response + ' was successful!');
    if (e.response.status == 200) {
      this.ewsNotificationService.showNotification(e.response.body.result);
    } else {
      this.ewsNotificationService.showNotification(e.response.body.result);
    }
  }
  public errorEventHandler(e: ErrorEvent) {
    this.ewsNotificationService.showErrorNotification("Error while uploading file");
  }

  @HostListener('window:resize', ['$event'])
  public getScreenSize(event?) {
    let width = window.innerWidth;
    this.maxGridWidth = width - 150 + "px";
  }
  /**show tooltip**/
  public showTooltip(e: MouseEvent): void {
    const element = e.target as HTMLElement;
    if ((element.nodeName === 'TD' || element.nodeName === 'TH')
      && element.offsetWidth < element.scrollWidth) {
      this.tooltipDir.toggle(element);
    } else {
      this.tooltipDir.hide();
    }
  }
  public hasWritePermission() {
    let roles = ["ROLE_UKRIM_W_ERM"];
    this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
  }

  public onExportItemClick(item) {
    if (item.text == 'PDF') {
      this.gridComponent.saveAsPDF();
    } else if (item.text == 'Excel') {
      this.gridComponent.saveAsExcel();
    }
  }
  public downloadFile(fileId) {
    this.updateMetricsService.getDownloadAttachments(fileId).subscribe(
      res => {
        const dataURI = `data:${res.result.filetype};base64,${res.result.file}`;
        saveAs(dataURI, res.result.fileName);
      });
  }

  public getOtherDetails() {
    // this.otherDetailsService.getOtherDetailsByKri(this.kriId).subscribe(
    //   res => {
    //     this.otherDetails = res.result;
    //     this.detailId = res.result.detailId;
    //   },
    //   err => {
    //   },
    //   () => {
    //     if (this.otherDetails) {
    //       this.viewPage = true;
    //       this.showBtn = true;
    //       let formValues = this.otherDetails;
        
    //     }
    //   }
    // );
  }

}

