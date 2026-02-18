import { Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
import { DataBindingDirective, GridComponent } from '@progress/kendo-angular-grid';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { ChartService } from '../services/chart.service';
import { Router } from '@angular/router';
import { ExcelExportComponent } from '@progress/kendo-angular-excel-export';
import { saveAs } from '@progress/kendo-file-saver';
import { ChartComponent, SeriesItemComponent } from '@progress/kendo-angular-charts';
import { exportPDF } from '@progress/kendo-drawing';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import html2canvas from 'html2canvas';
import { JwtTokenService } from 'src/app/services/jwt-token.service';
import { UpdateMetricsService } from 'src/app/kri-lulu/services/update-metrics.service';
import { ChartsComponent } from '../chart/chart.component';
import { MultiSelectComponent } from '@progress/kendo-angular-dropdowns';
import { RiskAssessmentControlService } from 'src/app/risk-assessment-control-effectiveness/service/risk-assessment.control.service';

@Component({
  selector: 'grc-kri-dashboard',
  templateUrl: './kri-dashboard.component.html',
  styleUrls: ['./kri-dashboard.component.scss']
})

export class KriDashboardComponent implements OnInit {
  @ViewChild(GridComponent) public gridComponent: GridComponent;
  @ViewChild('excelexport') public excelExport: ExcelExportComponent;

  public exportBtn: any = [{ text: 'PDF', icon: 'pdf' }, { text: 'Excel', icon: 'excel' }];
  exportOptions: string[] = ["image", "svg", "pdf"];
  exportInherentOptions: string[] = ["image"];

  // @Input() chartData: ChartData;
  @ViewChild('chart')
  private chart: ChartsComponent;
  @ViewChild('chart1')
  private chart1: ChartsComponent;
  public kriForm: UntypedFormGroup;
  public ragForm: UntypedFormGroup;

  public inherantForm: UntypedFormGroup;
  public residualForm: UntypedFormGroup;

  public defaultFY = { financialYear: "Select Financial Year" };
  public defaultFP = { financialPeriod: "Select Financial Period" };
  public defaultKri = { kriName: "Select KRI Name", kriId: null };
  public defaultDep = { departmentName: "Select Department" };
  public dropDownValuesForFY: any;
  public dropDownValuesForFP: any;
  public dropDownValuesForFPRag: any;
  public dropDownValuesForKriName: any;
  public deptList: any;
  public reviewFrequencyValues: any;


  public statusKRIValues: Array<{ text: string, value: string }> = [
    { text: 'All', value: 'All' },
    { text: 'Red', value: 'Red' },
    { text: 'Amber', value: 'Amber' },
    { text: 'Green', value: 'Green' }
  ];

  public isShowColumnChart: boolean = false;
  public isShowPieChart: boolean = false;
  public isShowExprtKri: boolean = false;
  public isShowExprtRag: boolean = false;
  public isGetListInherant = false;
  public isLoading = false;


  chartDatas: any = {
    categories: [],
    categoryAxisTitle: 'Financial Period',
    chartType: 'column',
    title: 'KRI',
    descriptions: [],
    valueAxisTitle: 'KRI Value',
    seriesData: []
  }

  pieChartDatas: any = {
    categories: [],
    title: 'RAG Threshold',
    chartType: 'pie',
    descriptions: [],
    seriesData: []
  }

  public kriPayload: any = {
    kriId: '',
    financialYear: '',
    frequency: '',
  };

  public ragPayload: any = {
    financialYear: '',
    frequency: '',
    ragValue: '',
    department: ''
  };

  public hasWriteAccess: boolean = false;
  public isChecked = false;
  public isRagChecked = false;
  public value: any = [];
  public kri: any;
  public valueRag: any = [];
  public valueInherant: any = [];
  public valueResidual: any = [];
  public freqStr: string = null;
  public freqRagStr: string = null;

  public organizationList: any;
  public departmentList: any;
  public financialYearList: any;
  public financialPeriodList: any;
  public riskOwnerList: any;
  public riskCategoryList: any;
  public riskSubCategoryList: any;
  public disableInherantBtn: boolean = true
  public multi: any[];
  public multi2: any[];
  public isInherent = false

  public riskStatusList: any = [
    { riskStatusId: "101", riskStatusName: "Open", riskStatusDesc: "Open" },
    { riskStatusId: "102", riskStatusName: "Closed", riskStatusDesc: "Closed" },
    { riskStatusId: "103", riskStatusName: "In Progress", riskStatusDesc: "In Progress" },
    { riskStatusId: "All", riskStatusName: "All", riskStatusDesc: "All" },
  ];

  constructor(private chartService: ChartService,
    private ewsNotificationService: EwsNotificationService,
    private router: Router, private fb: UntypedFormBuilder,
    private updateMetricsService: UpdateMetricsService,
    private riskAssessmentService: RiskAssessmentControlService,
   ) {
    this.hasWritePermission();
    this.loadKriForm();
    this.loadRagForm();
    this.getActiveKRIList();
    this.loadDropdown();
    this.loadDropdownForDept();
    this.loadFrequency();
    this.loadFormInherant();
    this.loadFormResidual();
    this.loadOrganizationDetail();
    this.loadGetAllMaster();
    this.loadGetAllDepartment();
  }


  ngOnInit(): void {
    this.getAllResidualCount('On-Load');
    this.viewAllInherantRisk();
  }

  // RCSA Dashboard----------------------------------------------------------------

  public loadFormInherant(): void {
    this.inherantForm = this.fb.group({
      financialYear: new UntypedFormControl(null, Validators.required),
      financialPeriod: new UntypedFormControl(null),
      organization: new UntypedFormControl(null, Validators.required),
      department: new UntypedFormControl(null, Validators.required),
      riskOwner: new UntypedFormControl(null, Validators.required),
      riskCategory: new UntypedFormControl(null, Validators.required),
      riskSubCategory: new UntypedFormControl(null, Validators.required),
      riskStatus: new UntypedFormControl(null, Validators.required),
    })
  }

  public loadFormResidual(): void {
    this.residualForm = this.fb.group({
      financialYear: new UntypedFormControl(null, Validators.required),
      financialPeriod: new UntypedFormControl(null),
      organization: new UntypedFormControl(null, Validators.required),
      department: new UntypedFormControl(null, Validators.required),
      riskOwner: new UntypedFormControl(null, Validators.required),
      riskCategory: new UntypedFormControl(null, Validators.required),
      riskSubCategory: new UntypedFormControl(null, Validators.required),
      riskStatus: new UntypedFormControl(null, Validators.required),
    })
  }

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

  public categoryList(data: any): void {
    this.riskSubCategoryList = [];
    this.inherantForm.controls['riskSubCategory'].reset();
    if (data === "All") {
      this.addSubCategory("All", "All");
      this.inherantForm.patchValue({ riskSubCategory: "All" });
    } else {
      const riskSubCategory = this.getRiskSubCategory(data);
      if (riskSubCategory) {
        this.riskSubCategoryList = riskSubCategory.riskSubCategory;
      }
      this.addSubCategory("All", "All");
    }
  }

  public categoryList1(data: any): void {
    this.riskSubCategoryList = [];
    this.residualForm.controls['riskSubCategory'].reset();
    if (data === "All") {
      this.addSubCategory("All", "All");
      this.residualForm.patchValue({ riskSubCategory: "All" });
    } else {
      this.residualForm.controls['riskSubCategory'].reset();
      const riskSubCategory = this.getRiskSubCategory(data);
      if (riskSubCategory) {
        this.riskSubCategoryList = riskSubCategory.riskSubCategory;
      }
      this.addSubCategory("All", "All");
    }
  }

  private addSubCategory(name: string, id: string): void {
    this.riskSubCategoryList.push({ riskSubCategory: name, riskSubCategoryID: id });
    this.riskSubCategoryList = this.removeDuplicatesInherent(this.riskSubCategoryList, ['riskSubCategoryId', 'riskSubCategoryID']);

  }

  private getRiskSubCategory(category: string): any {
    return this.riskCategoryList.find((categoryValue: any) =>
      categoryValue.riskCategory === category
    );
  }
  private removeDuplicatesInherent(array: any[], keys: string[]) {
    const seen = new Set();
    return array.filter(item => {
      const identifier = keys.map(key => item[key]).join('|');
      if (seen.has(identifier)) return false;
      seen.add(identifier);
      return true;
    });
  }



  public get isIndetInherant() {
    return this.valueInherant.length !== 0 && this.valueInherant.length !== this.dropDownValuesForFP.length;
  }

  public get toggleAllTextInherant() {
    return this.isChecked ? 'Deselect All' : 'Select All';
  }

  public isItemSelectedInherant(item) {
    let checked: boolean = false;
    this.valueInherant.forEach((ele: any) => {
      if (ele.financialPeriod == item.financialPeriod) {
        checked = true;
      }
    })
    return checked;
  }

  public onClickInherant() {
    this.isChecked = !this.isChecked;
    this.valueInherant = this.isChecked ? this.dropDownValuesForFP.slice() : [];
    let arrVal = [];
    if (this.valueInherant.length == 0) {
      this.freqStr = '';
    } else {
      this.valueInherant.forEach((ele: any) => {
        arrVal.push(ele.financialPeriod);
      });
      this.freqStr = arrVal.toString();
    }
  }

  markAsTouchedInherant() {
    this.kriForm.controls.frequency.markAsTouched();
  }

  public onValueChangeInherant(valFrmDD) {
    this.isChecked = this.valueInherant.length === this.dropDownValuesForFP.length;
    let val = [];
    let valStr: any;
    if (valFrmDD.length > 0) {
      this.valueInherant.forEach((ele: any) => {
        val.push(ele.financialPeriod)
        valStr = val.toString();
      });
      this.freqStr = valStr;
    } else {
      this.kriForm.controls.frequency.setValue([]);
    }
  }

  public get isIndetResidual() {
    return this.valueResidual.length !== 0 && this.valueResidual.length !== this.dropDownValuesForFP.length;
  }

  public get toggleAllTextResidual() {
    return this.isChecked ? 'Deselect All' : 'Select All';
  }

  public isItemSelectedResidual(item) {
    let checked: boolean = false;
    this.valueResidual.forEach((ele: any) => {
      if (ele.financialPeriod == item.financialPeriod) {
        checked = true;
      }
    })
    return checked;
  }

  public onClickResidual() {
    this.isChecked = !this.isChecked;
    this.valueResidual = this.isChecked ? this.dropDownValuesForFP.slice() : [];
    let arrVal = [];
    if (this.valueResidual.length == 0) {
      this.freqStr = '';
    } else {
      this.valueResidual.forEach((ele: any) => {
        arrVal.push(ele.financialPeriod);
      });
      this.freqStr = arrVal.toString();
    }
  }

  markAsTouchedResidual() {
    this.kriForm.controls.frequency.markAsTouched();
  }

  public onValueChangeResidual(valFrmDD) {
    this.isChecked = this.valueResidual.length === this.dropDownValuesForFP.length;
    let val = [];
    let valStr: any;
    if (valFrmDD.length > 0) {
      this.valueResidual.forEach((ele: any) => {
        val.push(ele.financialPeriod)
        valStr = val.toString();
      });
      this.freqStr = valStr;
    } else {
      this.kriForm.controls.frequency.setValue([]);
    }
  }

  public getInherantData() {
    let formValue = this.inherantForm.value;
    this.router.navigate(["/side-navbar", "inherent-heatmap-list-rcsa"], {
      queryParams: {
        financialYear: formValue.financialYear == 'All' ? null : formValue.financialYear,
        financialPeriod: formValue.financialPeriod == 'All' ? null : formValue.financialPeriod,
        organization: formValue.organization == 'All' ? null : formValue.organization,
        department: formValue.department == 'All' ? null : formValue.department,
        riskOwner: formValue.riskOwner == 'All' ? null : formValue.riskOwner,
        riskCategory: formValue.riskCategory == 'All' ? null : formValue.riskCategory,
        riskSubCategory: formValue.riskSubCategory == 'All' ? null : formValue.riskSubCategory,
        riskStatus: formValue.riskStatus == 'All' ? null : formValue.riskStatus,
      }
    })
  }


  public redirectInherentMap(type: any, impactScore: any, likelihoodScore: any) {
    let formValue = this.inherantForm.value;
    if (type === 'inherent') {
      this.router.navigate(["/side-navbar", "inherent-heatmap-list-rcsa"], {
        queryParams: {
          financialYear: formValue.financialYear == 'All' ? null : formValue.financialYear,
          financialPeriod: formValue.financialPeriod == 'All' ? null : formValue.financialPeriod,
          organization: formValue.organization == 'All' ? null : formValue.organization,
          department: formValue.department == 'All' ? null : formValue.department,
          riskOwner: formValue.riskOwner == 'All' ? null : formValue.riskOwner,
          riskCategory: formValue.riskCategory == 'All' ? null : formValue.riskCategory,
          riskSubCategory: formValue.riskSubCategory == 'All' ? null : formValue.riskSubCategory,
          riskStatus: formValue.riskStatus == 'All' ? null : formValue.riskStatus,
          likelihoodScore: likelihoodScore == undefined ? null : likelihoodScore,
          impactScore: impactScore == undefined ? null : impactScore,
        }
      })
    } else {
      let formValueResidual = this.residualForm.value;
      this.router.navigate(["/side-navbar", "residual-heatmap-list-rcsa"], {
        queryParams: {
          financialYear: formValueResidual.financialYear == 'All' ? null : formValueResidual.financialYear,
          financialPeriod: formValueResidual.financialPeriod == 'All' ? null : formValueResidual.financialPeriod,
          organization: formValueResidual.organization == 'All' ? null : formValueResidual.organization,
          department: formValueResidual.department == 'All' ? null : formValueResidual.department,
          riskOwner: formValueResidual.riskOwner == 'All' ? null : formValueResidual.riskOwner,
          riskCategory: formValueResidual.riskCategory == 'All' ? null : formValueResidual.riskCategory,
          riskSubCategory: formValueResidual.riskSubCategory == 'All' ? null : formValueResidual.riskSubCategory,
          riskStatus: formValueResidual.riskStatus == 'All' ? null : formValueResidual.riskStatus,
          inherentRiskRating: impactScore == undefined ? null : impactScore,
          riskControlEffectiveness: likelihoodScore == undefined ? null : likelihoodScore,
        }

      })
    }


  }

  public viewAllInherantRiskList(data) {
    if (data == 'inherent') {
      this.router.navigate(["/side-navbar", "inherent-heatmap-list-rcsa"], {
        queryParams: {
          text1: 'inherent',
          text2: 'inherent'
        }
      })
    }
    else {
      this.router.navigate(["/side-navbar", "residual-heatmap-list-rcsa"], {
        queryParams: {
          text1: 'residual',
          text2: 'residual'
        }
      }

      );
    }
  }

  public viewAllInherantRisk() {
    this.getAllInherentData('On-Load')
  }

  public getAllInherentData(type: any) {
    this.isLoading = true;
    this.chartService.getInherentRiskMap().subscribe(
      res => {
        this.processResponse(res, type);
      },
      err => {
        this.isLoading = false;
        this.isInherent = false;
        this.ewsNotificationService.showErrorNotification("No records found");
      }
    );
  }

  private processResponse(res: any, type: any) {
    this.multi = res;
    const hasData = this.multi.length > 0;

    if (type === 'On-Load') {
      this.isInherent = hasData;
      this.isExportInherent = !hasData;
    } else {
      this.isInherent = hasData;
      this.isInherentDisable = hasData;
      this.isGetListInherant = hasData;
      this.isExportInherent = !hasData;
    }

    this.isLoading = false;
  }

  public resetStatusChange(type: any): void {
    if (type === 'Inherent') {
      this.inherantForm.controls['riskStatus'].reset();
    } else {
      this.residualForm.controls['riskStatus'].reset();
    }
  }



  public loadDropdown(): void {
    this.updateMetricsService.getAllDropDownValuesForViewGridKRI().subscribe(
      res => {
        this.dropDownValuesForFY = res.result.financialYear;
        this.dropDownValuesForFP = [];//res.result.financialPeriod;
        this.dropDownValuesForFPRag = [];
      });
  }

  public onValueChangeRF(freq: any) {
    this.dropDownValuesForFP = [];
    this.onValueChange(0);
    this.kriForm.controls.frequency.setValue([]);
    this.updateMetricsService.getFreqPeriod(freq).subscribe(
      res => {
        this.dropDownValuesForFP = res.result;
      });
  }

  public onValueChangeRFRag(freq: any) {
    this.dropDownValuesForFPRag = [];
    this.onValueChangeRag(0);
    this.ragForm.controls.frequency.setValue([]);
    this.updateMetricsService.getFreqPeriod(freq).subscribe(
      res => {
        this.dropDownValuesForFPRag = res.result;
      });
  }

  public loadFrequency(): void {
    // this.otherDetailsService.getAllDropDownValues().subscribe(
    //   res => {
    //     this.reviewFrequencyValues = res.result.otherdetailsDropdownValues;
    //   });
  }

  public getActiveKRIList(): void {
    this.updateMetricsService.getActiveKri().subscribe(
      res => {
        this.dropDownValuesForKriName = res;
      });
  }

  public loadDropdownForDept(): void {
    this.updateMetricsService.getDeptDropDownValuesForViewGridKRI().subscribe(
      res => {
        this.deptList = res.result;
      });
  }

  public get isIndet() {
    return this.value.length !== 0 && this.value.length !== this.dropDownValuesForFP.length;
  }

  public get toggleAllText() {
    return this.isChecked ? 'Deselect All' : 'Select All';
  }

  public isItemSelected(item) {
    let checked: boolean = false;
    this.value.forEach((ele: any) => {
      if (ele.frequency == item.frequency) {
        checked = true;
      }
    })
    return checked;
  }

  public onClick() {
    this.isChecked = !this.isChecked;
    this.value = this.isChecked ? this.dropDownValuesForFP.slice() : [];
    let arrVal = [];
    if (this.value.length == 0) {
      this.freqStr = '';
    } else {
      this.value.forEach((ele: any) => {
        arrVal.push(ele.frequency);
      });
      this.freqStr = arrVal.toString();
    }
  }

  markAsTouched() {
    this.kriForm.controls.frequency.markAsTouched();
  }

  public onValueChange(valFrmDD) {
    if (this.value.length == 0) {
      this.isChecked = false;
    } else {
      this.isChecked = this.value.length === this.dropDownValuesForFP.length;
    }
    let val = [];
    let valStr: any;
    if (valFrmDD.length > 0) {
      this.value.forEach((ele: any) => {
        val.push(ele.frequency)
        valStr = val.toString();
      });
      this.freqStr = valStr;
    } else {
      this.kriForm.controls.frequency.setValue([]);
    }
  }

  public get isIndetRag() {
    return this.valueRag.length !== 0 && this.valueRag.length !== this.dropDownValuesForFPRag.length;
  }

  public get toggleAllTextRag() {
    return this.isRagChecked ? 'Deselect All' : 'Select All';
  }

  public isItemSelectedRag(item) {
    let checked: boolean = false;
    this.valueRag.forEach((ele: any) => {
      if (ele.frequency == item.frequency) {
        checked = true;
      }
    })
    return checked;
  }

  public onClickRag() {
    this.isRagChecked = !this.isRagChecked;
    this.valueRag = this.isRagChecked ? this.dropDownValuesForFPRag.slice() : [];
    let arrVal = [];
    if (this.valueRag.length == 0) {
      this.freqRagStr = '';
    } else {
      this.valueRag.forEach((ele: any) => {
        arrVal.push(ele.frequency);
      });
      this.freqRagStr = arrVal.toString();
    }
  }

  markAsTouchedRag() {
    this.ragForm.controls.frequency.markAsTouched();
  }

  public onValueChangeRag(valFrmDD) {
    if (this.valueRag.length == 0) {
      this.isRagChecked = false;
    } else {
      this.isRagChecked = this.valueRag.length === this.dropDownValuesForFPRag.length;
    }
    let val = [];
    let valStr: any;
    if (valFrmDD.length > 0) {
      this.valueRag.forEach((ele: any) => {
        val.push(ele.frequency)
        valStr = val.toString();
      });
      this.freqRagStr = valStr;
    } else {
      this.ragForm.controls.frequency.setValue([]);
    }
  }

  onkriChange(kri: any) {
    this.dropDownValuesForKriName.forEach(ele => {
      if (ele.kriId == kri) {
        this.kri = ele.kriName;
      }
    })
  }

  public loadAssetDetails(): void {
    // this.riskMonitorService.getAllDropdown().subscribe(
    //   res => {
    //   });
    // this.riskMonitorService.getAllDropdown().subscribe(
    //   res => {
    //     let json = {
    //       assetTypeDesc: 'All',
    //       assetTypeName: 'All',
    //       assetTypeId: 'All'
    //     }
    //   });
  }

  loadKriForm(): void {
    this.kriForm = this.fb.group({
      kriId: new UntypedFormControl(null, Validators.required),
      reviewFrequency: new UntypedFormControl(null, Validators.required),
      financialYear: new UntypedFormControl(null, Validators.required),
      frequency: new UntypedFormControl(null, Validators.required),
    });
  }

  loadRagForm(): void {
    this.ragForm = this.fb.group({
      reviewFrequency: new UntypedFormControl(null, Validators.required),
      financialYear: new UntypedFormControl(null, Validators.required),
      frequency: new UntypedFormControl(null, Validators.required),
      ragValue: new UntypedFormControl(null, Validators.required),
      department: new UntypedFormControl(null, Validators.required)
    });
  }

  public loadRAG() {
    let seriesData: any = [];
    this.pieChartDatas['chartType'] = 'pie';
    let val = this.ragForm.value;
    this.ragPayload.financialYear = val.financialYear;
    this.ragPayload.frequency = this.freqRagStr;
    if (val.ragValue == 'All') {
      this.ragPayload.ragValue = null;
    } else {
      this.ragPayload.ragValue = val.ragValue;
    }
    this.ragPayload.department = val.department;
    this.chartService.getRAGByAll(this.ragPayload).subscribe((res: any) => {
      res.result.forEach(element => {
        seriesData.push({
          'category': element['frequency'],
          'value': element['currentLevel'],
          'ragType': element['ragType'],
          'colorString': null,
        })
      });
      seriesData.forEach(item => {
        /** assigning color based on ragType **/
        if (item.ragType == 'r') {
          item.colorString = 'red';
        } else if (item.ragType == 'a') {
          item.colorString = '#FFBF00';
        } if (item.ragType == 'g') {
          item.colorString = 'green';
        }
      })
      this.pieChartDatas['seriesData'] = seriesData;
      this.isShowPieChart = true;
      this.isShowExprtRag = true;
    }, err => {
      this.isShowPieChart = false;
      this.isShowExprtRag = false;
      this.ewsNotificationService.showErrorNotification(err.error.errorMsg)
    })
  }

  public loadKri() {
    let val = this.kriForm.value;
    this.kriPayload.kriId = val.kriId;
    this.kriPayload.financialYear = val.financialYear;
    this.kriPayload.frequency = this.freqStr;
    this.chartDatas['chartType'] = null;
    this.chartService.getKRIByAll(this.kriPayload).subscribe((res: any) => {
      console.log(res);
      this.chartDatas['title'] = this.kri;
      let fieldVal = [];
      let valuefield: any = []
      this.chartDatas['chartType'] = 'column';
      res.result.forEach(element => {
        fieldVal.push(element['frequency']);
        valuefield.push(element['currentLevel']);
        this.chartDatas['categories'] = fieldVal;
        this.chartDatas['seriesData'] = [{ data: valuefield }];
        this.isShowColumnChart = true;
        this.isShowExprtKri = true;
      });
    }, err => {
      this.isShowColumnChart = false;
      this.isShowExprtKri = false;
      this.ewsNotificationService.showErrorNotification(err.error.errorMsg)
    })
  }

  public getAllKri() {
    let val = this.kriForm.value;
    let val1 = val.kriId;
    let val2 = val.financialYear;
    let val3 = null
    if (this.freqStr != '') {
      val3 = this.freqStr;
    }
    this.router.navigate(["/side-navbar", "kri-report"], {
      queryParams: {
        type: 'kri',
        reqFrmDb: true,
        kriId: val1,
        fY: val2,
        fP: val3
      }
    });
  }

  public getAllRag() {
    let val = this.ragForm.value;
    let val1 = val.financialYear;
    let val2 = null;
    let val3 = null;
    if (this.freqRagStr != '') {
      val2 = this.freqRagStr;
    }
    if (val.ragValue == 'All') {
      val3 = null;
    } else {
      val3 = val.ragValue;
    }
    let val4 = val.department;
    this.router.navigate(["/side-navbar", "kri-report"], {
      queryParams: {
        type: 'rag',
        reqFrmDb: true,
        fY: val1,
        fP: val2,
        ragV: val3,
        dep: val4
      }
    });
  }


  public onExportItemClick(item) {
    if (item.text == 'PDF') {
      this.gridComponent.saveAsPDF();
    } else if (item.text == 'Excel') {
      this.gridComponent.saveAsExcel();
    }
  }

  public save(): void {
    // Export started
    this.excelExport.toDataURL()
      .then(data => {
        saveAs(data, 'Heatmap.xlsx');
        // Export ended, but save operation may continue
      })
  }

  exportChart(item, chartDatas): void {
    switch (item) {
      case "image": this.exportImage();
        break;
      case "pdf": this.exportPDF();
        break;
      case "svg": this.exportSVG();
        break;
      default: console.log("Default hangler");
        break;
    }
  }


  exportImage(): void {
    this.chart.exportImage('KRI-Chart');
  }

  exportPDF(): void {
    this.chart.exportPDF('KRI-Chart');
  }

  exportSVG(): void {
    this.chart.exportSVG('KRI-Chart')
  }

  exportRAGChart(item, pieChartDatas): void {
    switch (item) {
      case "image": this.exportImageRAG();
        break;
      case "pdf": this.exportPDFRAG();
        break;
      case "svg": this.exportSVGRAG();
        break;
      default: console.log("Default hangler");
        break;
    }
  }

  exportImageRAG(): void {
    this.chart1.exportImage('RAG-Threshold');
  }

  exportPDFRAG(): void {
    this.chart1.exportPDF('RAG-Threshold');
  }

  exportSVGRAG(): void {
    this.chart1.exportSVG('RAG-Threshold')
  }

  public loadCountryDetails(): void {
    // this.riskMonitorService.countryDropdown().subscribe((response: any) => {
    //   let json = {
    //     countryId: 'All',
    //     countryName: 'All'
    //   }
     
    // });
  }

  public hasWritePermission(): void {
    let roles = ["ROLE_CKRI_R_ERM"];
    this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
  }


  public isExportInherent = true;
  public statusValueChange(): void {
    let formValue = this.inherantForm.value;
    let json = {
      financialYear: formValue.financialYear == 'All' ? null : formValue.financialYear,
      financialPeriod: formValue.financialPeriod == 'All' ? null : formValue.financialPeriod,
      organization: formValue.organization == 'All' ? null : formValue.organization,
      department: formValue.department == 'All' ? null : formValue.department,
      riskOwner: formValue.riskOwner == 'All' ? null : formValue.riskOwner,
      riskCategory: formValue.riskCategory == 'All' ? null : formValue.riskCategory,
      riskSubCategory: formValue.riskSubCategory == 'All' ? null : formValue.riskSubCategory,
      riskStatus: formValue.riskStatus == 'All' ? null : formValue.riskStatus,
    }
    const allValuesNull = (obj: any) => {
      return Object.values(obj).every(value => value === null);
    };
    if (this.inherantForm.valid) {
      if (allValuesNull(json)) {
        this.getAllInherentData('On-Check');
      } else {
        this.isLoading = true;
        this.isExportInherent = true;
        this.multi = [];
        this.chartService.filterInherentMapCount(json).subscribe(
          res => {
            console.log(res)
            this.multi = res.result;
            this.isInherent = this.multi.length > 0 ? true : false;
            this.isInherentDisable = this.multi.length > 0 ? true : false;
            this.isGetListInherant = this.multi.length > 0 ? true : false;
            this.isExportInherent = this.multi.length > 0 ? false : true;
            this.isLoading = false;
          },
          err => {
            this.isInherent = false;
            this.inherantForm.reset();
            this.ewsNotificationService.showErrorNotification("No records found");
            this.isLoading = false;
          },
        );
      }
    }
  }


  public isResidual = false;
  public isExportResidual = true;

  public getAllResidualCount(type: any) {
    console.log(type)
    this.isLoading = true;
    this.chartService.getresidualRiskMap().subscribe(
      res => {
        this.processResponseResidual(res, type);
      },
      err => {
        this.isLoading = false;
        this.ewsNotificationService.showErrorNotification("No records found");
      },
    );
  }

  private processResponseResidual(res: any, type: any) {
    this.residualHeatList = res.reverse();
    const hasData = this.residualHeatList.length > 0;
    if (type === 'On-Load') {
      this.isResidual = hasData;
      this.isExportResidual = !hasData;
    } else {
      this.isResidual = hasData;
      this.isResidualDisable = hasData;
      this.isResidualGetList = hasData;
      this.isExportResidual = !hasData;
    }
    this.isLoading = false;
  }

  public residualHeatList: any;
  public isResidualGetList = false;

  public statusValueChangeResidual(): void {
    let formValue = this.residualForm.value;
    let json = {
      financialYear: formValue.financialYear == 'All' ? null : formValue.financialYear,
      financialPeriod: formValue.financialPeriod == 'All' ? null : formValue.financialPeriod,
      organization: formValue.organization == 'All' ? null : formValue.organization,
      department: formValue.department == 'All' ? null : formValue.department,
      riskOwner: formValue.riskOwner == 'All' ? null : formValue.riskOwner,
      riskCategory: formValue.riskCategory == 'All' ? null : formValue.riskCategory,
      riskSubCategory: formValue.riskSubCategory == 'All' ? null : formValue.riskSubCategory,
      riskStatus: formValue.riskStatus == 'All' ? null : formValue.riskStatus,
    }
    const allValuesNull = (obj: any) => {
      return Object.values(obj).every(value => value === null);
    };
    if (this.residualForm.valid) {
      if (allValuesNull(json)) {
        this.getAllResidualCount('On-Check');
      } else {
        this.isLoading = true;
        this.isExportResidual = true;
        this.residualHeatList = [];
        this.chartService.filterResidulMapCount(json).subscribe(
          res => {
            console.log(res)
            this.residualHeatList = res.result.reverse();
            this.isResidual = this.residualHeatList.length > 0 ? true : false;
            this.isResidualGetList = this.residualHeatList.length > 0 ? true : false;
            this.isExportResidual = this.residualHeatList.length > 0 ? false : true;
            this.isLoading = false;
          },
          err => {
            this.ewsNotificationService.showErrorNotification("No records found");
            this.isLoading = false;
            this.isResidual = false;
            this.residualForm.reset();
          });
      }
    }

  }


  public getResidualList() {
    let formValue = this.residualForm.value;
    this.router.navigate(["/side-navbar", "residual-heatmap-list-rcsa"], {
      queryParams: {
        financialYear: formValue.financialYear == 'All' ? null : formValue.financialYear,
        financialPeriod: formValue.financialPeriod == 'All' ? null : formValue.financialPeriod,
        organization: formValue.organization == 'All' ? null : formValue.organization,
        department: formValue.department == 'All' ? null : formValue.department,
        riskOwner: formValue.riskOwner == 'All' ? null : formValue.riskOwner,
        riskCategory: formValue.riskCategory == 'All' ? null : formValue.riskCategory,
        riskSubCategory: formValue.riskSubCategory == 'All' ? null : formValue.riskSubCategory,
        riskStatus: formValue.riskStatus == 'All' ? null : formValue.riskStatus,
      }
    })
  }


  @ViewChild("inherentMap") inherentMap: ElementRef;
  @ViewChild("downloadLink") downloadLink: ElementRef;
  @ViewChild("residualMap") residualMap: ElementRef;
  @ViewChild("downloadLink") downloadLinkResidual: ElementRef;

  downloadImage(type: any) {
    const element = type === 'Inherent' ? this.inherentMap.nativeElement : this.residualMap.nativeElement;
    const filename = type === 'Inherent' ? "Inherent Risk Heat Map.jpeg" : "Residual Risk Heat Map.jpeg";
    this.captureAndDownload(element, filename);
  }

  private captureAndDownload(element: HTMLElement, filename: string) {
    html2canvas(element).then(canvas => {
      const link = document.createElement('a');
      link.href = canvas.toDataURL("image/jpeg");
      link.download = filename;
      link.click();
    });
  }


  public isInherentDisable = false;
  public isResidualDisable = false;

  public clearDisabled(type: any): void {
    if (type === 'Inherent') {
      this.isInherentDisable = false;
      this.inherantForm.reset();
      this.isGetListInherant = false;
      this.isExportInherent = true;
      this.getAllInherentData('On-Load');
    } else {
      this.isResidualDisable = false;
      this.residualForm.reset();
      this.isResidualGetList = false;
      this.isExportResidual = true;
      this.getAllResidualCount('On-Load');
    }

  }



}
// 
