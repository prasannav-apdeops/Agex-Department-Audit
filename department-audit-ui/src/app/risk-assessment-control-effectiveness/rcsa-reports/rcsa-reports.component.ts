import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { UntypedFormBuilder, FormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { DataBindingDirective, GridComponent, FilterService } from '@progress/kendo-angular-grid';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { IntlService } from '@progress/kendo-angular-intl';
import { RiskAssessmentControlService } from '../service/risk-assessment.control.service'
import { TooltipDirective } from '@progress/kendo-angular-tooltip';
import { CompositeFilterDescriptor, process, SortDescriptor, FilterDescriptor } from '@progress/kendo-data-query';
import { ExcelExportData, Workbook, WorkbookSheetRow, WorkbookSheetRowCell } from '@progress/kendo-angular-excel-export';
import { saveAs } from '@progress/kendo-file-saver';
import { ActivatedRoute } from '@angular/router';
import { DatePipe } from '@angular/common';
import { JwtTokenService } from 'src/app/services/jwt-token.service';
import { Observable } from 'rxjs';


@Component({
  selector: 'grc-rcsa-reports',
  templateUrl: './rcsa-reports.component.html',
  styleUrls: ['./rcsa-reports.component.scss'],
  providers: [DatePipe]

})
export class RcsaReportsComponent implements OnInit {
  @ViewChild(DataBindingDirective) dataBinding: DataBindingDirective;
  @ViewChild(GridComponent) public gridComponent: GridComponent;
  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
  public searchForm: UntypedFormGroup;
  public loading: boolean = true;
  public maxGridWidth: any;
  public minGridHeight = "100px";
  public rowSelection: any[] = [];
  public pageSize = 10;
  public filters: CompositeFilterDescriptor;
  public sortDescriptor: Array<SortDescriptor>;
  public skip = 0;
  public isLoading = false;
  public organizationList: any;
  public departmentList: any;
  public financialYearList: any;
  public financialPeriodList: any;
  public riskOwnerList: any;
  public riskCategoryList: any;
  public riskSubCategoryList: any;
  public hasWriteAccess: boolean = false;
  public disableDropDown: boolean = false
  public profileName: any;
  public enableClearBtn: boolean = true;
  public enableSearchBtn: boolean = true;
  public enableExportBtn: boolean = true;
  public assessmentPending: boolean = false;
  public isRiskRegisterReport: boolean = false;
  public reportData: any;
  public today = new Date();
  public isEWRAReport: boolean = false;
  public isPendingPeriodicRiskAssessment = false;
  public reportTitle: string;

  public riskStatusList: any = [
    { riskStatusId: "101", riskStatusName: "Open", riskStatusDesc: "Open" },
    { riskStatusId: "102", riskStatusName: "Closed", riskStatusDesc: "Closed" },
    { riskStatusId: "103", riskStatusName: "In Progress", riskStatusDesc: "In Progress" },
    { riskStatusId: "All", riskStatusName: "All", riskStatusDesc: "All" },
  ];
  public exportBtn: any;
  public reportList: any = [
    { reportName: "Assessment Pending for Approval", reportDesc: "Assessment Pending for Approval" },
    { reportName: "Pending Perform Periodic Risk Assessment", reportDesc: "Pending Perform Periodic Risk Assessment" },
    { reportName: "Pending Control Effectiveness Evaluation", reportDesc: "Pending Control Effectiveness Evaluation" },
    { reportName: "Risk Register", reportDesc: "Risk Register" },
    { reportName: "EWRA Report", reportDesc: "EWRA Report" },
  ];


  constructor(
    private riskAssessmentService: RiskAssessmentControlService,
    private datePipe: DatePipe,
    private fb: UntypedFormBuilder,
    private ewsNotificationService: EwsNotificationService,) {
    this.getScreenSize();
    this.loadForm();
    this.loadOrganizationDetail
  }

  ngOnInit(): void {
    this.initilzation();
  }

  public initilzation(): void {
    this.profileName = sessionStorage.getItem("username");
    this.getScreenSize();
    this.hasWritePermission();
    this.loadOrganizationDetail();
    this.loadGetAllMaster();
    this.loadGetAllDepartment();
    // this.allData = this.allData.bind(this);
  }

  public loadForm(): void {
    this.searchForm = this.fb.group({
      reportName: [null],
      financialYear: [null],
      financialPeriod: [null],
      organization: [null],
      department: [null],
      riskOwner: [null],
      riskCategory: [null],
      riskSubCategory: [null],
      riskStatus: [null],
    })
  }

  public reportChangeValue: string;
  public reportNameChange(val) {
    if (val) {
      console.log('vv', val)
      this.reportChangeValue = val;
      this.enableSearchBtn = false;
    }
  }

  public loadGetAllMaster(): void {
    this.riskAssessmentService.getAllMaster().subscribe((response: any) => {
      let json1 = {
        financialYear: "All",
        financialYearId: "All"
      }
      let json2 = {
        financialPeriod: "All",
        financialPeriodId: "All"
      }
      let json3 = {
        riskCategory: "All",
        riskCategoryId: "All"
      }
      let json4 = {
        riskOwner: "All",
        riskOwnerId: "All"
      }
      this.financialYearList = response.result.financialYear;
      this.financialYearList.push(json1)
      this.financialPeriodList = response.result.financialPeriod;
      this.financialPeriodList.push(json2)
      this.riskCategoryList = response.result.categoryAndSubcategory;
      this.riskCategoryList.push(json3)
      this.riskOwnerList = response.result.riskOwner;
      this.riskOwnerList.push(json4)
    })
  };

  public loadGetAllDepartment(): void {
    this.riskAssessmentService.getAllDepartment().subscribe((response: any) => {
      let json = {
        departmentId: "All",
        departmentName: "All"
      }
      this.departmentList = response.result.filter((res: any) => res.activeFlag == 'Y');
      this.departmentList.push(json);
    })
  };

  // public getReport() {
  //   let formValue = this.searchForm.value;
  //   this.reportData = [];
  //   if (formValue.reportName == 'Assessment Pending for Approval') {
  //     delete formValue.reportName;
  //     let json =
  //     {
  //       "financialYear": formValue.financialYear == 'All' ? null : formValue.financialYear,
  //       "financialPeriod": formValue.financialPeriod == 'All' ? null : formValue.financialPeriod,
  //       "organization": formValue.organization == 'All' ? null : formValue.organization,
  //       "department": formValue.department == 'All' ? null : formValue.department,
  //       "riskOwner": formValue.riskOwner == 'All' ? null : formValue.riskOwner,
  //       "riskCategory": formValue.riskCategory == 'All' ? null : formValue.riskCategory,
  //       "riskSubCategory": formValue.riskSubCategory == 'All' ? null : formValue.riskSubCategory,
  //       "riskStatus": formValue.riskStatus == 'All' ? null : formValue.riskStatus,
  //     }
  //     console.log(json);
  //     this.isLoading = true;
  //     this.enableSearchBtn = true;
  //     this.isRiskRegisterReport = false;
  //     this.riskAssessmentService.assessmentPendingforApproval(json).subscribe((response: any) => {
  //       this.assessmentPending = true;
  //       this.reportData = response.result;
  //       if (this.reportData.length == 0) {
  //         this.isLoading = false;
  //         this.ewsNotificationService.showErrorNotification("Records not found / empty");
  //         this.enableSearchBtn = true;
  //         this.enableExportBtn = true;
  //         this.searchForm.reset();
  //       }
  //       if (this.reportData.length > 0) {
  //         this.assessmentPending = true;
  //         this.reportData = response.result;
  //         this.disableDropDown = this.reportData.length > 0 ? true : false;
  //         this.isLoading = this.reportData.length > 0 ? false : true;
  //         this.enableSearchBtn = this.reportData.length > 0 ? true : false;
  //         this.enableClearBtn = this.reportData.length > 0 ? false : true;
  //         this.enableExportBtn = this.reportData.length > 0 ? false : true;
  //         this.loading = false;
  //       }
  //       console.log('rr', this.reportData)
  //     })
  //   } else if (formValue.reportName == 'Risk Register') {
  //     delete formValue.reportName;
  //     let json =
  //     {
  //       "financialYear": formValue.financialYear == 'All' ? null : formValue.financialYear,
  //       "financialPeriod": formValue.financialPeriod == 'All' ? null : formValue.financialPeriod,
  //       "organization": formValue.organization == 'All' ? null : formValue.organization,
  //       "department": formValue.department == 'All' ? null : formValue.department,
  //       "riskOwner": formValue.riskOwner == 'All' ? null : formValue.riskOwner,
  //       "riskCategory": formValue.riskCategory == 'All' ? null : formValue.riskCategory,
  //       "riskSubCategory": formValue.riskSubCategory == 'All' ? null : formValue.riskSubCategory,
  //       "riskStatus": formValue.riskStatus == 'All' ? null : formValue.riskStatus,
  //     }
  //     this.isLoading = true;
  //     this.enableSearchBtn = true;
  //     this.assessmentPending = false;
  //     this.riskAssessmentService.getRiskRegsiterReport(json).subscribe((response: any) => {
  //       this.reportData = response.result;
  //       this.isRiskRegisterReport = true;
  //       if (this.reportData.length == 0) {
  //         this.isLoading = false;
  //         this.ewsNotificationService.showErrorNotification("Records not found / empty");
  //         this.enableSearchBtn = true;
  //         this.enableExportBtn = true;
  //         this.searchForm.reset();
  //       }
  //       if (this.reportData.length > 0) {
  //         this.isRiskRegisterReport = true;
  //         this.reportData = response.result;
  //         this.disableDropDown = this.reportData.length > 0 ? true : false;
  //         this.isLoading = this.reportData.length > 0 ? false : true;
  //         this.enableSearchBtn = this.reportData.length > 0 ? true : false;
  //         this.enableClearBtn = this.reportData.length > 0 ? false : true;
  //         this.enableExportBtn = this.reportData.length > 0 ? false : true;
  //         this.loading = false
  //       }
  //     })
  //   }
  // }
  public isPendingControlEffectiveness = false;
  public getReport() {
    let formValue = this.searchForm.value;
    this.reportData = [];
    const reportName = formValue.reportName;

    // Remove reportName for further processing
    delete formValue.reportName;

    // Construct the JSON object
    const json = this.constructReportJson(formValue);

    this.isLoading = true;
    this.enableSearchBtn = true;
    this.assessmentPending = false;
    this.isRiskRegisterReport = false;
    this.isPendingControlEffectiveness = false;
    this.isPendingPeriodicRiskAssessment = false;
    this.isEWRAReport = false;
    if (reportName === 'Assessment Pending for Approval') {
      this.reportTitle = reportName;
      this.assessmentPending = true;
      this.exportBtn = [{ text: 'PDF', icon: 'pdf' }, { text: 'Excel', icon: 'excel' }]
      this.fetchReportData(this.riskAssessmentService.assessmentPendingforApproval(json));
    } else if (reportName === 'Risk Register') {
      this.reportTitle = reportName;
      this.isRiskRegisterReport = true;
      this.exportBtn = [{ text: 'Excel', icon: 'excel' }]
      this.fetchReportData(this.riskAssessmentService.getRiskRegsiterReport(json));
    }
    else if (reportName === 'Pending Control Effectiveness Evaluation') {
      this.reportTitle = reportName;
      this.isPendingControlEffectiveness = true;
      this.exportBtn = [{ text: 'PDF', icon: 'pdf' }, { text: 'Excel', icon: 'excel' }]
      this.fetchReportData(this.riskAssessmentService.getControlEffectiveness(json));
    } else if (reportName === 'EWRA Report') {
      this.reportTitle = reportName;
      this.isEWRAReport = true;
      this.exportBtn = [{ text: 'Excel', icon: 'excel' }]
      this.fetchReportData(this.riskAssessmentService.getEWRAReportDetails(json));
    }
    else if (reportName === 'Pending Perform Periodic Risk Assessment') {
      this.reportTitle = reportName;
      this.isPendingPeriodicRiskAssessment = true;
      this.exportBtn = [{ text: 'PDF', icon: 'pdf' }, { text: 'Excel', icon: 'excel' }]
      this.fetchReportData(this.riskAssessmentService.getPerformPeriodicRiskAssessmentReport(json));
    }
  }

  private constructReportJson(formValue: any) {
    return {
      financialYear: formValue.financialYear === 'All' ? null : formValue.financialYear,
      financialPeriod: formValue.financialPeriod === 'All' ? null : formValue.financialPeriod,
      organization: formValue.organization === 'All' ? null : formValue.organization,
      department: formValue.department === 'All' ? null : formValue.department,
      riskOwner: formValue.riskOwner === 'All' ? null : formValue.riskOwner,
      riskCategory: formValue.riskCategory === 'All' ? null : formValue.riskCategory,
      riskSubCategory: formValue.riskSubCategory === 'All' ? null : formValue.riskSubCategory,
      riskStatus: formValue.riskStatus === 'All' ? null : formValue.riskStatus,
    };
  }

  private fetchReportData(observable: Observable<any>) {
    observable.subscribe((response: any) => {
      this.reportData = response.result;
      if (this.reportData.length === 0) {
        this.handleEmptyResults();
      } else {
        this.handleNonEmptyResults();
      }
      console.log('Report Data:', this.reportData);
    });
  }

  private handleEmptyResults() {
    this.isLoading = false;
    this.ewsNotificationService.showErrorNotification("Records not found / empty");
    this.enableSearchBtn = true;
    this.enableExportBtn = true;
    this.searchForm.reset();
    this.assessmentPending = false;
    this.isRiskRegisterReport = false;
    this.isPendingControlEffectiveness = false;
    this.isPendingPeriodicRiskAssessment = false;
    this.isEWRAReport = false;
  }

  private handleNonEmptyResults() {
    this.disableDropDown = true;
    this.isLoading = false;
    this.enableSearchBtn = true;
    this.enableClearBtn = false;
    this.enableExportBtn = false;
  }


  public loadOrganizationDetail(): void {
    this.riskAssessmentService.getAllOrganizations().subscribe((response: any) => {
      let json = {
        organizationId: "All",
        organizationName: "All"
      }
      this.organizationList = response.result.filter((res: any) => res.activeFlag == 'Y');
      this.organizationList.push(json)
    })
  };

  public onExportItemClick(item) {
    if (item.text == 'PDF') {
      this.gridComponent.saveAsPDF();
    } else if (item.text == 'Excel') {
      // this.gridComponent.saveAsExcel();
      this.generateRCSAExcelReport();
      console.log('hello')
    }
  }
  public categoryList(data: any): void {
    console.log('data', data)
    if (data == "All") {
      this.riskSubCategoryList = [];
      let json5 = {
        riskSubCategory: "All",
        riskSubCategoryID: "All"
      }
      this.riskSubCategoryList.push(json5)
      this.searchForm.patchValue({
        riskSubCategory: "All"
      })
    } else {
      this.searchForm.controls['riskSubCategory'].reset();
      this.riskSubCategoryList = [];
      let riskSubCategory = this.riskCategoryList.find((categoryValue: any) =>
        categoryValue.riskCategory == data)
      this.riskSubCategoryList = riskSubCategory.riskSubCategory;
      console.log('this.riskSubCategoryList', this.riskSubCategoryList)
    }

  }

  /**changes the grid width based on screen size**/
  @HostListener('window:resize', ['$event'])
  public getScreenSize(_event?) {
    let width = window.innerWidth;
    this.maxGridWidth = width - 150 + "px";
  }

  public hasWritePermission() {
    let roles = ["ROLE_CRA_W_ERM"];
    this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
  }

  public clear() {
    this.searchForm.reset();
    this.disableDropDown = false;
    this.enableSearchBtn = true;
    this.enableExportBtn = true;
    this.reportData = [];
    this.enableClearBtn = true;
    this.assessmentPending = false;
    this.isRiskRegisterReport = false;
    this.isPendingControlEffectiveness = false;
    this.isPendingPeriodicRiskAssessment = false;
    this.isEWRAReport = false;
    this.reportTitle = null;
  }

  /**For Arabic Export Content**/
  updateLang(langKey) {
    return this.riskAssessmentService.getLangVal(langKey);
  }


  public generateRCSAExcelReport(): void {
    let formValue = this.searchForm.value;
    if (this.reportChangeValue) {
      delete formValue.reportName;
      let json = this.buildJsonRequest(formValue);
      this.isLoading = true;
      if (this.reportChangeValue === 'Assessment Pending for Approval') {
        this.generateReport(json, 'generateRCSAExcelReport', "Assessment Pending for Approval List.xlsx");
      } else if (this.reportChangeValue === 'Risk Register') {
        this.generateReport(json, 'getRiskRegisterReportsExcel', "Risk Register.xlsx");
      } else if (this.reportChangeValue === 'Pending Control Effectiveness Evaluation') {
        this.generateReport(json, 'getControlEffectivenessExcel', "Pending Control Effectiveness Evaluation.xlsx");
      } else if (this.reportChangeValue === 'EWRA Report') {
        this.generateReport(json, 'getEWRAXLReportDetails', "EWRA Report.xlsx");
      } else if (this.reportChangeValue === 'Pending Perform Periodic Risk Assessment') {
        this.generateReport(json, 'getPerformPeriodicRiskAssessmentReportsExcel', "Pending Perform Periodic Risk Assessment.xlsx");
      }
    }
  }

  private buildJsonRequest(formValue: any): any {
    return {
      financialYear: formValue.financialYear === 'All' ? null : formValue.financialYear,
      financialPeriod: formValue.financialPeriod === 'All' ? null : formValue.financialPeriod,
      organization: formValue.organization === 'All' ? null : formValue.organization,
      department: formValue.department === 'All' ? null : formValue.department,
      riskOwner: formValue.riskOwner === 'All' ? null : formValue.riskOwner,
      riskCategory: formValue.riskCategory === 'All' ? null : formValue.riskCategory,
      riskSubCategory: formValue.riskSubCategory === 'All' ? null : formValue.riskSubCategory,
      riskStatus: formValue.riskStatus === 'All' ? null : formValue.riskStatus,
    };
  }

  private generateReport(json: any, serviceMethod: string, fileName: string): void {
    console.log("<<<<<<<<<", serviceMethod)
    this.riskAssessmentService[serviceMethod](json).subscribe((res: any) => {
      console.log('excel', res)
      const file = new Blob([res], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      });
      this.isLoading = false;
      saveAs(file, fileName);
    }, err => {
      console.log(err);
      this.isLoading = false;
      if (err.status === 412) {
        this.ewsNotificationService.showErrorNotification("Records not found / empty");
      } else {
        this.ewsNotificationService.showErrorNotification("Download was not successful, Please check Search Criteria");
      }
    });
  }


  public showTooltip(e: MouseEvent): void {
    const element = e.target as HTMLElement;
    if ((element.nodeName === 'TD' || element.nodeName === 'TH')
      && element.offsetWidth < element.scrollWidth) {
      this.tooltipDir.toggle(element);
    } else {
      this.tooltipDir.hide();
    }
  }
  get headerImageUrl(): string {
    return 'assets/images/lulu.png' + '?timestamp=' + Date.now();
  }

}
