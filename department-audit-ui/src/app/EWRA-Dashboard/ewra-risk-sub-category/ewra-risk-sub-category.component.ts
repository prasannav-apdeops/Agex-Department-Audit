import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { UntypedFormBuilder, FormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { DataBindingDirective, GridComponent, FilterService } from '@progress/kendo-angular-grid';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { IntlService } from '@progress/kendo-angular-intl';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';
import { RiskAssessmentControlService } from '../../risk-assessment-control-effectiveness/service/risk-assessment.control.service'
import { CompositeFilterDescriptor, process, SortDescriptor, FilterDescriptor } from '@progress/kendo-data-query';
import { ExcelExportData, Workbook, WorkbookSheetRow, WorkbookSheetRowCell } from '@progress/kendo-angular-excel-export';
import { saveAs } from '@progress/kendo-file-saver';
import { DatePipe } from '@angular/common';
import { JwtTokenService } from 'src/app/services/jwt-token.service';
import { Observable } from 'rxjs';
import { MasterService } from 'src/app/master/service/master.service';

@Component({
  selector: 'grc-ewra-risk-sub-category',
  templateUrl: './ewra-risk-sub-category.component.html',
  styleUrls: ['./ewra-risk-sub-category.component.scss'],
  providers: [DatePipe]
})
export class EwraRiskSubCategoryComponent implements OnInit {
  @ViewChild(DataBindingDirective) dataBinding: DataBindingDirective;
  @ViewChild(GridComponent) public gridComponent: GridComponent;
  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
  public isLoading: boolean = false;
  public profileName: any;
  public maxGridWidth: any;
  public minGridHeight = "100px";
  public hasWriteAccess: boolean = false;
  public financialYearList: any;
  public financialPeriodList: any;
  public searchForm: UntypedFormGroup;
  public formDisable = false;
  public skip = 0;
  public pageSize = 10;
  public sortDescriptor: Array<SortDescriptor>;
  public subCategoryDetailsList: any;
  public subCategoryDetailsFooterList: any;
  public isSubCategoryList = false;
  public riskStatusList: any;
  minToDate: Date | null = null;
  public exportBtn: any = [{ text: 'PDF', icon: 'pdf' }, { text: 'Excel', icon: 'excel' }];

  constructor(
    private riskAssessmentService: RiskAssessmentControlService,
    private datePipe: DatePipe,
    private fb: UntypedFormBuilder,
    private masterService: MasterService,

    private ewsNotificationService: EwsNotificationService,) {
    this.loadForm();
  }


  ngOnInit(): void {
    this.initilzation();
  }

  public loadForm(): void {
    this.searchForm = this.fb.group({
      financialYear: [null, Validators.required],
      financialPeriod: [null, Validators.required],
      weightageFrom: [null, Validators.required],
      weightageTo: [null, Validators.required],
      riskStatus: [null, Validators.required]
    })
    this.searchForm.get('weightageFrom')?.valueChanges.subscribe((fromDate: Date) => {
      if (fromDate) {
        this.minToDate = new Date(fromDate); 
      }
    });
  }

  public initilzation(): void {
    this.profileName = sessionStorage.getItem("username");
    this.getScreenSize();
    this.hasWritePermission();
    this.loadGetAllMaster();
    this.loadRiskStatus();

    // this.allData = this.allData.bind(this);
  }

  public loadGetAllMaster(): void {
    this.riskAssessmentService.getAllMaster().subscribe((response: any) => {
      this.financialYearList = response.result.financialYear;
      this.financialPeriodList = response.result.financialPeriod;
    })
  };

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


  public fromDateChange(): void {
    this.searchForm.controls['weightageTo'].reset();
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
  public onSortChange(event): void {
    this.sortDescriptor = event;
  }
  public sort: SortDescriptor[] = [{
    field: 'riskId',
    dir: 'desc'
  }];

  public searchDetails: any;
  public searchCategory(): void {
    if (this.searchForm.valid) {
      this.isSubCategoryList = false;
      this.isLoading = true;
      let filterJson = {
        financialYear: this.finacialYear,
        financialPeriod: this.finacialPeriod,
        fromDate: this.datePipe.transform(this.searchForm.value.weightageFrom, 'dd-MM-yyyy'),
        toDate: this.datePipe.transform(this.searchForm.value.weightageTo, 'dd-MM-yyyy'),
        riskContainmentStatus: this.riskStatus
      }
      this.searchDetails = filterJson;
      this.formDisable = true;
      this.masterService.subCategoryDetails(filterJson).subscribe((response: any) => {
        this.subCategoryDetailsList = response.result.subCategoryList;
        this.subCategoryDetailsFooterList = response.result;
        this.isLoading = false;
        this.isSubCategoryList = true;
      },
        error => {
          this.isLoading = false;
          this.isSubCategoryList = false;

        });
    } else {
      this.searchForm.markAllAsTouched();
    }

  }




  columns = [
    { title: 'master.common.srno', field: 'serialNumber', width: 100, cellTemplate: 'serialNumberTemplate' },
    { title: 'itrisk.management.risk.library.riskcategory', field: 'riskCategory', width: 200 },
    { title: 'master.risk.sub.category', field: 'riskSubCategorys', width: 200, cellTemplate: 'subcategoryTemplate' },
    { title: 'IR Score - Subcategory', field: 'irSubCategoryScore', width: 200, cellTemplate: 'subcategoryScoreTemplate' },
    { title: 'Weightage', field: 'weightageInPercentage', width: 150, cellTemplate: 'subcategoryWeightageTemplate' },
    { title: 'Weighted IR Score - Subcategory', field: 'irWeightedScore', width: 250, cellTemplate: 'WeightedIRScore' },
    { title: 'IR Score', field: 'irScore', width: 100 },
    { title: 'IR Class', field: 'irClass', width: 150, cellTemplate: 'irClassTemplate' },
    { title: 'RR Score - Subcategory', field: 'rrSubCategoryScore', width: 250, cellTemplate: 'subcategoryRRScoreTemplate' },
    { title: 'Weighted RR Score - Subcategory', field: 'rrWeightedScore', width: 250, cellTemplate: 'WeightedRRScore' },
    { title: 'RR Score', field: 'rrScore', width: 150 },
    { title: 'RR Class', field: 'rrClass', width: 150, cellTemplate: 'rrClassTemplate' },
  ];

  calculateColumnWidth(column: any): string {
    return column.width ? `${column.width}px` : '100px';
  }

  getIrClassColor(rrClass: string): string {
    if (rrClass === 'Low') {
      return 'greenText';
    } else if (rrClass === 'Medium') {
      return 'yellowText';
    } else if (rrClass === 'Medium-High') {
      return 'amberText';
    } else if (rrClass === 'High') {
      return 'redText';
    }
    return '';
  }

  getRrClassColor(rrClass: string): string {
    if (rrClass === 'Low') {
      return 'greenText';
    } else if (rrClass === 'Medium') {
      return 'yellowText';
    } else if (rrClass === 'Medium-High') {
      return 'amberText';
    } else if (rrClass === 'High') {
      return 'redText';
    }
    return '';
  }

  public updateLang(langKey: any): void {
    return this.ewsNotificationService.getLangVal(langKey);
  }

  public onExportItemClick(item) {
    this.isLoading = true;
    if (item.text == 'PDF') {
      this.masterService.EWRASubCategoryPDF(this.searchDetails).subscribe((resultBlob: any) => {
        var file = new Blob([resultBlob], { type: 'application/pdf' })
        var fileURL = URL.createObjectURL(file);
        window.open(fileURL);
        var a = document.createElement('a');
        a.href = fileURL;
        a.target = '_blank';
        a.download = 'EWRA Sub-Category.pdf';
        document.body.appendChild(a);
        a.click();
        this.isLoading = false;
      }, err => {
        this.isLoading = false;
        if (err.status === 412) {
          this.ewsNotificationService.showErrorNotification("Records not found / empty");
        } else {
          this.ewsNotificationService.showErrorNotification("Download was not successful, Please check Search Criteria");
        }
      });
    } else if (item.text == 'Excel') {
      this.masterService.EWRASubCategoryExcel(this.searchDetails).subscribe((res: any) => {
        const file = new Blob([res], {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        });
        this.isLoading = false;
        saveAs(file, 'EWRA Sub-Category List.xlsx');
      }, err => {
        this.isLoading = false;
        if (err.status === 412) {
          this.ewsNotificationService.showErrorNotification("Records not found / empty");
        } else {
          this.ewsNotificationService.showErrorNotification("Download was not successful, Please check Search Criteria");
        }
      });
    }
  }

  public loadRiskStatus():void{
    this.riskStatusList =  [
      { riskStatusId: "101", riskStatusName: "Open", riskStatusDesc: "Open" },
      { riskStatusId: "102", riskStatusName: "Closed", riskStatusDesc: "Closed" },
      { riskStatusId: "103", riskStatusName: "In Progress", riskStatusDesc: "In Progress" },
    ];
  }

  public riskStatus: any;
  public valueRisk: any = [];
  public isCheckedStatus = false;
  public finacialPeriod: any;
  public valueFinacialPeriod: any = [];
  public isCheckedPeriod = false;
  public finacialYear: any;
  public valueFinacialYear: any = [];
  public isCheckedYear = false;

  public resetForm(): void {
    this.searchForm.reset();
    this.formDisable = false;
    this.isSubCategoryList = false;
    this.valueRisk = [];
    this.isCheckedStatus = false;
    this.valueFinacialPeriod = [];
    this.isCheckedPeriod = false;
    this.valueFinacialYear = [];
    this.isCheckedYear = false;
    this.updateRiskStatus();
    this.updatePeriod();
    this.updateYear();
    this.loadRiskStatus();
    this.loadGetAllMaster();
  }

  public onValueChangeRiskStatus(valueStatus: any[]) {
    if (valueStatus.length === 0) {
      this.isCheckedStatus = false;
    } else {
      this.isCheckedStatus = valueStatus.length === this.riskStatusList.length;
    }
    this.valueRisk = valueStatus;
    this.updateRiskStatus();
  }

  public onClickRiskStatus() {
    this.isCheckedStatus = !this.isCheckedStatus;
    this.valueRisk = this.isCheckedStatus ? [...this.riskStatusList] : [];
    this.updateRiskStatus();
  }

  private updateRiskStatus() {
    const selectedNames = this.valueRisk.map((ele) => ele.riskStatusName);
    this.riskStatus = selectedNames.join(', ');
  }

  public isItemSelectedRiskStatus(item: any): boolean {
    return this.valueRisk.some((ele) => ele.riskStatusName === item.riskStatusName);
  }

  public get toggleAllText(): string {
    return this.isCheckedStatus ? 'Deselect All' : 'Select All';
  }
  public get isIndet() {
    return this.valueRisk.length !== 0 && this.valueRisk.length !== this.riskStatusList.length;
  }

  
  public onValueChangePeriod(valuePeriod: any[]) {
    if (valuePeriod.length === 0) {
      this.isCheckedPeriod = false;
    } else {
      this.isCheckedPeriod = valuePeriod.length === this.financialPeriodList.length;
    }
    this.valueFinacialPeriod = valuePeriod;
    this.updatePeriod();
  }

  public onClickPeriod() {
    this.isCheckedPeriod = !this.isCheckedPeriod;
    this.valueFinacialPeriod = this.isCheckedPeriod ? [...this.financialPeriodList] : [];
    this.updatePeriod();
  }

  private updatePeriod() {
    const selectedNames = this.valueFinacialPeriod.map((ele) => ele.financialPeriod);
    this.finacialPeriod = selectedNames.join(', ');
  }

  public isItemSelectedPeriod(item: any): boolean {
    return this.valueFinacialPeriod.some((ele) => ele.financialPeriod === item.financialPeriod);
  }

  public get toggleAllTextPeriod(): string {
    return this.isCheckedPeriod ? 'Deselect All' : 'Select All';
  }
  public get isIndetPeriod() {
    return this.valueFinacialPeriod.length !== 0 && this.valueFinacialPeriod.length !== this.financialPeriodList.length;
  }



  
  public onValueChangeYear(valueYear: any[]) {
    if (valueYear.length === 0) {
      this.isCheckedYear = false;
    } else {
      this.isCheckedYear = valueYear.length === this.financialYearList.length;
    }
    this.valueFinacialYear = valueYear;
    this.updateYear();
  }

  public onClickYear() {
    this.isCheckedYear = !this.isCheckedYear;
    this.valueFinacialYear = this.isCheckedYear ? [...this.financialYearList] : [];
    this.updateYear();
  }

  private updateYear() {
    const selectedNames = this.valueFinacialYear.map((ele) => ele.financialYear);
    this.finacialYear = selectedNames.join(', ');
  }

  public isItemSelectedYear(item: any): boolean {
    return this.valueFinacialYear.some((ele) => ele.financialYear === item.financialYear);
  }

  public get toggleAllTextYear(): string {
    return this.isCheckedYear ? 'Deselect All' : 'Select All';
  }
  public get isIndetYear() {
    return this.valueFinacialYear.length !== 0 && this.valueFinacialYear.length !== this.financialYearList.length;
  }




}
