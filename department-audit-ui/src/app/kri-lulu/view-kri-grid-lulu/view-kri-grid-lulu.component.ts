import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { DataBindingDirective, GridComponent, FilterService, EditEvent, CancelEvent, SaveEvent } from '@progress/kendo-angular-grid';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { IntlService } from '@progress/kendo-angular-intl';
import { RiskMonitorService } from '../services/risk-monitor.service';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';
import { CompositeFilterDescriptor, process, SortDescriptor, FilterDescriptor } from '@progress/kendo-data-query';
import { ExcelExportData, Workbook, WorkbookSheetRow, WorkbookSheetRowCell } from '@progress/kendo-angular-excel-export';
import { ViewKri } from '../models/risk-monitoring';
import { saveAs } from '@progress/kendo-file-saver';
import { UpdateMetricsService } from '../services/update-metrics.service';
import { MetricsUpdateActions } from '../models/metrics-update-actions';
import { DatePipe } from '@angular/common';
import { JwtTokenService } from '../../services/jwt-token.service';
import { OtherDetailsService } from 'src/app/kri-lulu/services/other-details.service';

const flatten = filter => {
  const filters = (filter || {}).filters;
  if (filters) {
    return filters.reduce((acc, curr) => acc.concat(curr.filters ? flatten(curr) : [curr]), []);
  }
  return [];
};


@Component({
  selector: 'grc-view-kri-grid-lulu',
  templateUrl: './view-kri-grid-lulu.component.html',
  styleUrls: ['./view-kri-grid-lulu.component.scss'],
  providers: [DatePipe]
})
export class ViewKriGridLuluComponent implements OnInit {

  @ViewChild(DataBindingDirective) dataBinding: DataBindingDirective;
  @ViewChild(GridComponent) public gridComponent: GridComponent;
  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
  public gridData: any[];
  public gridActionData: any[];
  public gridView: any[];
  public ViewKri: ViewKri;
  public today = new Date();
  public kriForm: UntypedFormGroup;
  public kriActionForm: UntypedFormGroup;
  public editActionForm: UntypedFormGroup;
  public fromDate;
  public toDate;
  public financeYear;
  public financePeriod;
  public riskowner;
  public department;
  public metricsUpdateActions: MetricsUpdateActions;
  public placeHolder: any = {
    vendorStatus: { financialYear: "Select Status" }
  };


  public defaultFY = { financialYear: "Select Financial Year" };
  public defaultFP = { financialPeriod: "Select Financial Period" };
  public defaultDep = { departmentName: "Select Depatment" };
  public defaultRO = { riskOwner: "Select Risk Owner" };
  public defaultStatus = { financialYear: "Select Status" };

  
  public defaultRiskCategory = { riskCategory: "Select Risk Category" };
  public defaultKRIValue = { riskCategory: "Select KRI Value" };
  public defaultReviewFrequency = { frequencyName: "Select Review Frequency" };

  public loading: boolean = true;
  public minGridHeight = "250px";
  public maxGridWidth: any;
  public skip = 0;
  public pageSize = 10;
  public autoId = 0;
  public exportBtn: any = [{ text: 'PDF', icon: 'pdf' }, { text: 'Excel', icon: 'excel' }];
  public filters: CompositeFilterDescriptor;
  public filter: CompositeFilterDescriptor;
  public sortDescriptor: Array<SortDescriptor>;
  public showGrid: boolean;
  public dropDownValuesForFY: any;
  public dropDownValuesForFP: any;
  public dropDownValuesForRisk: any;
  public dropDownValues: any;
  public deptList: any;
  public showViewKRIDialog: boolean = false;
  isSaveEnabled: boolean = true;
  public profileName: any;
  public currentList: any[] = [{
    "currentName": "Red",
    "currentValue": "Red"
  },
  {
    "currentName": "Amber",
    "currentValue": "Amber"
  },
  {
    "currentName": "Green",
    "currentValue": "Green"
  }];
  public hasWriteAccess: boolean = false;
  public statusOptions: Array<{ text: string, value: string }> = [
    { text: 'Select Status', value: null },
    { text: 'Open', value: 'Open' },
    { text: 'Closed', value: 'Closed' },
    { text: 'Pending', value: 'Pending' }
  ];

  public kriUniqueId: any;
  public kriId: any;
  public inlineMessage: string = '';
  public reviewFrequencyValues: any;
  public isChecked = false;
  public value: any = [];
  public freqStr: string = null;
  btnDisable: boolean = false;
  public reqFrmDb;

  constructor(private riskMonitorService: RiskMonitorService, private fb: UntypedFormBuilder,
    private ewsNotificationService: EwsNotificationService,private otherDetailsService: OtherDetailsService,
    private intl: IntlService, private updateMetricsService: UpdateMetricsService, private datePipe: DatePipe) {
    this.getScreenSize();
    this.allData = this.allData.bind(this);
  }

  ngOnInit(): void {
    this.createForm();
    this.hasWritePermission();
    this.createActionForm();
    this.showGrid = false;
    this.loadDropdown();
    this.loadDropdownForDept();
    this.profileName = sessionStorage.getItem("username");
  }
  public createForm() {
    this.kriForm = this.fb.group({
      fromDate: new UntypedFormControl(null, Validators.required),
      toDate: new UntypedFormControl(null, Validators.required),
      financialYear: new UntypedFormControl(null, Validators.required),
      financialPeriod: new UntypedFormControl(null, Validators.required),
      departmentName: new UntypedFormControl(null, Validators.required),
      remarks: new UntypedFormControl(null, Validators.required),
      riskOwner: new UntypedFormControl(null, Validators.required),
      reviewFrequency: new UntypedFormControl()


    });
  }

  public createActionForm() {
    this.kriActionForm = this.fb.group({
      actionCreatedDate: new UntypedFormControl(null, Validators.required),
      status: new UntypedFormControl(null, Validators.required),
      partiesResponsbile: new UntypedFormControl(null, Validators.required),
      justification: new UntypedFormControl(null, Validators.required),
      actionPlan: new UntypedFormControl(null, Validators.required),

    });
  }

  public getResult(): void {
   
      let actionForm: any = this.kriForm.value;
      this.ViewKri = this.kriForm.value;    
     
      if (this.ViewKri.financialYear == "Select Financial Year") {
        this.ViewKri.financialYear = null; 
      }
        console.log(" this.ViewKri.financialPeriod "+this.ViewKri.financialPeriod);
      if (this.ViewKri.financialPeriod == "Select Financial Period") {
        this.ViewKri.financialPeriod = null;
      }else if(this.reqFrmDb != true) {
      this.ViewKri.financialPeriod = this.freqStr;
      }
      if (this.ViewKri.departmentName == "Select Department") {
        this.ViewKri.departmentName = null;
      }
      //this.ViewKri.financialPeriod = null;
      if (this.ViewKri.riskOwner == "Select Risk Owner") {
        this.ViewKri.riskOwner = null;
      }
      if (this.ViewKri.riskCategory == "Select Risk Category") {
        this.ViewKri.riskCategory = null;
      }
      if (this.ViewKri.riskCategory == "Select KRI Value") {
        this.ViewKri.riskCategory = null;
      }  
      this.loadCompleteKRI(this.ViewKri);

  }

  public loadCompleteKRI(viewKri: ViewKri) {
    //this.riskMonitorService.getAllMappedKRI().subscribe(
    this.showGrid = true;
    this.loading = true;
    this.riskMonitorService.getKRIReportDetails(viewKri).subscribe(
      res => {
        this.gridData = res.result.kridashboard.map((alert) => {
          let Conf: ViewKri = new ViewKri();
          Conf.kriId = alert.kriId;
          Conf.kriUniqueId = alert.kriUniqueId;
          Conf.kriName = alert.kriName;
          Conf.kriDesc = alert.kriDesc;
          Conf.natureOfKri = alert.natureOfKri;
          Conf.riskIndicatorType = alert.riskIndicatorType;
          Conf.frequency = alert.frequency;
          Conf.riskCategory = alert.riskCategory;
          Conf.buninessLineOne = alert.buninessLineOne;
          Conf.kriApprStatus = alert.kriApprStatus;
          Conf.currentLevel = parseFloat(alert.currentLevel);
          Conf.warningLevel = parseFloat(alert.warningLevel);
          Conf.escalationLevel = parseFloat(alert.escalationLevel);
          Conf.reviewFrequency = alert.reviewFrequency;
          
          Conf.financialPeriod = alert.financialPeriod;
          Conf.financialYear = alert.financialYear;
          Conf.departmentName = alert.department;
          Conf.riskOwner = alert.owner;
          Conf.createdDate = alert.createdDate;
          Conf.modifiedDate = alert.modifiedDate;
          Conf.threshold = alert.threshold;
          if (Conf.currentLevel != null && Conf.currentLevel !== undefined && !isNaN(Number(Conf.currentLevel))) {
            if (Conf.threshold == '>') {
              if (Conf.currentLevel > Conf.escalationLevel) {
                Conf.colorCode = "Red"
              } else if (Conf.currentLevel > Conf.warningLevel) {
                Conf.colorCode = "Amber"
              } else  {
                Conf.colorCode = "Green"
              }
            } else if (Conf.threshold == '<') {
              if (Conf.currentLevel < Conf.escalationLevel) {
                Conf.colorCode = "Red"
              } else if (Conf.currentLevel < Conf.warningLevel) {
                Conf.colorCode = "Amber"
              } else  {
                Conf.colorCode = "Green"
              }
            } else if (Conf.threshold == '>=') {
              if (Conf.currentLevel >= Conf.escalationLevel) {
                Conf.colorCode = "Red"
              } else if (Conf.currentLevel >= Conf.warningLevel) {
                Conf.colorCode = "Amber"
              } else  {
                Conf.colorCode = "Green"
              }
            } else if (Conf.threshold == '<=') {
              if (Conf.currentLevel <= Conf.escalationLevel) {
                Conf.colorCode = "Red"
              } else if (Conf.currentLevel <= Conf.warningLevel) {
                Conf.colorCode = "Amber"
              } else {
                Conf.colorCode = "Green"
              }
            } else {
              if (Conf.currentLevel == Conf.escalationLevel) {
                Conf.colorCode = "Red"
              } else if (Conf.currentLevel == Conf.warningLevel) {
                Conf.colorCode = "Amber"
              } else  {
                Conf.colorCode = "Green"
              }
            }
          }
          return Conf;
        });
      },
      err => {
        this.ewsNotificationService.showErrorNotification("Error while loading data");
        this.loading = false;
        this.gridData = [];
      },
      () => {
        this.loading = false;
        this.minGridHeight = "120px";
      }
    );
  }

  public getActionData(val: string): void {
    this.gridActionData = null;
    console.log("krisd  is " + val);
    this.updateMetricsService.getActioNData(val).subscribe(
      res => {
        this.gridActionData = res.result;
        console.log("this.gridActionData " + this.gridActionData);
      });

  }  

  get headerImageUrl(): string {
    return 'assets/images/lulu.png' + '?timestamp=' + Date.now();
  }
  public loadAllData() {
    this.showGrid = true;
    this.loading = true;
    this.riskMonitorService.getAllMappedKRI().subscribe(
      res => {
        this.gridData = res.result.kridashboard.map((alert) => {
          let Conf: ViewKri = new ViewKri();
          Conf.kriId = alert.kriId;
          Conf.kriUniqueId = alert.kriUniqueId;
          Conf.kriName = alert.kriName;
          Conf.kriDesc = alert.kriDesc;
          Conf.natureOfKri = alert.natureOfKri;
          Conf.riskIndicatorType = alert.riskIndicatorType;
          Conf.frequency = alert.frequency;
          // Conf.currentLevel = alert.currentLevel;
          Conf.buninessLineOne = alert.buninessLineOne;
          Conf.kriApprStatus = alert.kriApprStatus;
          Conf.currentLevel = parseInt(alert.currentLevel);
          Conf.warningLevel = parseInt(alert.warningLevel);
          Conf.escalationLevel = parseInt(alert.escalationLevel);
          Conf.reviewFrequency = alert.reviewFrequency;
          Conf.financialYear = alert.financialYear;
          Conf.department = alert.department;
          Conf.owner = alert.owner;
          Conf.createdDate = alert.createdDate;
          Conf.modifiedDate = alert.modifiedDate;
          Conf.threshold = alert.threshold;
          if (Conf.currentLevel != null && Conf.currentLevel !== undefined && !isNaN(Number(Conf.currentLevel))) {
            if (Conf.threshold == '>') {
              if (Conf.currentLevel > Conf.escalationLevel) {
                Conf.colorCode = "Red"
              } else if ((Conf.currentLevel > Conf.warningLevel) && (Conf.currentLevel <= Conf.escalationLevel)) {
                Conf.colorCode = "Amber"
              } else if (Conf.currentLevel <= Conf.warningLevel) {
                Conf.colorCode = "Green"
              }
            } else if (Conf.threshold == '<') {
              if (Conf.currentLevel <= Conf.warningLevel) {
                Conf.colorCode = "Red"
              } else if ((Conf.currentLevel > Conf.warningLevel) && (Conf.currentLevel == Conf.escalationLevel)) {
                Conf.colorCode = "Amber"
              } else if (Conf.currentLevel > Conf.escalationLevel) {
                Conf.colorCode = "Green"
              }
            } else if (Conf.threshold == '>=') {
              if (Conf.currentLevel > Conf.escalationLevel) {
                Conf.colorCode = "Red"
              } else if ((Conf.currentLevel >= Conf.warningLevel) && (Conf.currentLevel < Conf.escalationLevel)) {
                Conf.colorCode = "Amber"
              } else if (Conf.currentLevel <= Conf.warningLevel) {
                Conf.colorCode = "Green"
              }
            } else if (Conf.threshold == '<=') {
              if (Conf.currentLevel <= Conf.warningLevel) {
                Conf.colorCode = "Amber"
              }else if (Conf.currentLevel <= Conf.escalationLevel) {
                Conf.colorCode = "Red"               
              }else  {
                Conf.colorCode = "Green"
              }
            } else {
              if (Conf.currentLevel == Conf.escalationLevel) {
                Conf.colorCode = "Red"
              } else if (Conf.currentLevel == Conf.warningLevel) {
                Conf.colorCode = "Amber"
              } else if ((Conf.currentLevel != Conf.warningLevel) || (Conf.currentLevel != Conf.escalationLevel)) {
                Conf.colorCode = "Green"
              }
            }
          }
          return Conf;
        });
      },
      err => {
        this.ewsNotificationService.showErrorNotification("Error while loading data");
        this.loading = false;
        this.gridData = [];
      },
      () => {
        this.loading = false;
        this.minGridHeight = "120px";
      }
    );
  }

  public onExcelExport(args: any): void {
    args.preventDefault();
    const workbook = args.workbook;
    const rows = workbook.sheets[0].rows;
    const newDate = Date.now()
    const datewithTime = this.datePipe.transform(newDate, 'dd-MM-yyyy HH:mm:ss', '+04:00');
    const profileAndDate = `Report Fetched By: ${this.profileName}\nReport Created On: ${datewithTime}`;
    rows.unshift({
      cells: [
        // Spanned header cell
        {
          value: 'LuLu International Exchange',
          colSpan: 2,
          color: 'black',
          textAlign: 'left',
          fontSize: 18,
          bold: true,
        },
        {
          value: 'KRI List',
          colSpan: 4,
          color: 'black',
          textAlign: 'center',
          fontSize: 18,
          bold: true,
        }, {
          value: profileAndDate,
          colSpan: 4,
          color: 'black',
          textAlign: 'right',
          fontSize: 16,
          bold: true,
          wrap: true,
        },
      ],
      height: 50,
    });
    //show color in severity column based on severity 
    rows.forEach((row) => {
      if (row.type === 'data') {
        row.cells.forEach((cell) => {
          switch (cell.value) {
            case "Red": cell.background = '#ff2020';
              cell.value = "";
              break;
            case "Amber": cell.background = '#FFBF00';
              cell.value = "";
              break;
            case "Green": cell.background = '#028A0F';
              cell.value = "";
              break;
          }
        });
      }
    });
   
    new Workbook(workbook).toDataURL().then((dataUrl: string) => {
      saveAs(dataUrl, `View-KRI-List.xlsx`);
    });
  }


  public onExportItemClick(item) {
    if (item.text == 'PDF') {
      this.gridComponent.saveAsPDF();
    } else if (item.text == 'Excel') {
      //this.gridComponent.saveAsExcel();
      this.excelExport();
    }
  }
  public excelExport(){    

    let actionForm: any = this.kriForm.value;
    this.ViewKri = this.kriForm.value;    
   
    if (this.ViewKri.financialYear == "Select Financial Year") {
      this.ViewKri.financialYear = null; 
    }

    if (this.ViewKri.financialPeriod == "Select Financial Period") {
      this.ViewKri.financialPeriod = null;
    }else if(this.reqFrmDb != true) {
      this.ViewKri.financialPeriod = this.freqStr;
    }

    if (this.ViewKri.departmentName == "Select Department") {
      this.ViewKri.departmentName = null;
    }

    if (this.ViewKri.riskOwner == "Select Risk Owner") {
      this.ViewKri.riskOwner = null;
    }
    if (this.ViewKri.riskCategory == "Select Risk Category") {
      this.ViewKri.riskCategory = null;
    }
    if (this.ViewKri.riskCategory == "Select KRI Value") {
      this.ViewKri.riskCategory = null;
    }  
    //this.loadCompleteKRI(this.ViewKri);

      this.riskMonitorService.postMethodBlov(this.ViewKri).subscribe((res:any)=>{
        var file = new Blob([res], { 
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
        });      
       
        saveAs(file,"KRI-Report.xlsx");
       
      },err=>{
        
        if ( err.status == 412) {
          this.ewsNotificationService.showErrorNotification("Records not found / empty");
        } else {
          this.ewsNotificationService.showErrorNotification("Download was not successful, Please check Search Criteria ")
        }
      })
  }

  /**adds all pages data in exported excel**/
  public allData(): ExcelExportData {
    const result: ExcelExportData = {
      data: process(this.gridData, { filter: this.filters, sort: this.sortDescriptor }).data
    };
    return result;
  }

  public filterChange(filter: CompositeFilterDescriptor): void {
    this.filter = filter;

  }

  /**called whenever sorting is applied on grid 
   * and returns all SortDescriptor array**/
  public onSortChange(event) {
    this.sortDescriptor = event;
  }
  public onFilter(inputValue: string): void {
    this.gridData = process(this.gridData, {
      filter: {
        logic: "or",
        filters: [
          {
            field: 'riskId',
            operator: 'contains',
            value: inputValue
          },
          {
            field: 'riskName',
            operator: 'contains',
            value: inputValue
          },
          {
            field: 'riskDesc',
            operator: 'contains',
            value: inputValue
          },
          {
            field: 'riskType',
            operator: 'contains',
            value: inputValue
          }
        ],
      }
    }).data;

    this.dataBinding.skip = 0;
  }


  /**changes the grid width based on screen size**/
  @HostListener('window:resize', ['$event'])
  public getScreenSize(_event?) {
    let width = window.innerWidth;
    this.maxGridWidth = width - 110 + "px";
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
  public updateLang(langKey: any): void {
    return this.ewsNotificationService.getLangVal(langKey);
  }

  public loadDropdown(): void {
    this.updateMetricsService.getAllDropDownValuesForViewGridKRI().subscribe(
      res => {
        this.dropDownValuesForFY = res.result.financialYear;
        this.dropDownValuesForFP = res.result.financialPeriod;
        this.dropDownValuesForRisk = res.result.riskOwner;

        console.log("this.dropDownValues  " + this.dropDownValues);
      });
      this.otherDetailsService.getAllDropDownValues().subscribe(
        res => {
          this.dropDownValues = res.result;
          this.reviewFrequencyValues = this.dropDownValues.otherdetailsDropdownValues;
          console.log("this.dropDownValues  " + this.reviewFrequencyValues);
        });

      console.log("this.reviewFrequencyValues  " + this.reviewFrequencyValues);
    console.log("this.dropDownValues  " + this.dropDownValues);
  }

  public loadDropdownForDept(): void {
    this.updateMetricsService.getDeptDropDownValuesForViewGridKRI().subscribe(
      res => {
        this.deptList = res.result;
        console.log("this.deptList " + this.deptList);
      });
  }

  public valueChange(value: any): void {

  }
  closeViewKRIDialog() {
    this.showViewKRIDialog = false;
  }

  editHandler(obj) {
    this.createActionForm();
    this.kriUniqueId = obj.kriUniqueId;
    this.kriId = obj.kriId;
    this.showViewKRIDialog = true;
    console.log(" kri id " + this.kriId);
    console.log(" kriUniqueId id " + this.kriUniqueId);
    this.getActionData(this.kriId);
    this.isSaveEnabled = true;
  }
  private editedRowIndex: number;

  public patchEditActionForm(dataItem, rowIndex) {
    this.editActionForm = this.fb.group({
      actionCreatedDate: new UntypedFormControl(new Date(dataItem.actionCreatedDate)),
      status: dataItem.status,
      partiesResponsbile: dataItem.partiesResponsbile,
      justification: dataItem.justification,
      actionPlan: dataItem.actionPlan,
      remarks: dataItem.remarks,
      kriIdFk: dataItem.kriIdFk,
      kriMetricsActionId: dataItem.kriMetricsActionId
    });
  }


  public editHandler1({ sender, rowIndex, dataItem }: EditEvent): void {
    // this.closeEditor(sender);

     this.patchEditActionForm(dataItem, rowIndex);

    this.editedRowIndex = rowIndex;

    sender.editRow(rowIndex, this.editActionForm);
  }

  public cancelHandler({ sender, rowIndex }: CancelEvent): void {
    this.closeEditor(sender, rowIndex);
  }

  private closeEditor(grid: GridComponent,rowIndex = this.editedRowIndex): void {
    grid.closeRow(rowIndex);
    this.editedRowIndex = undefined;
    this.editActionForm = undefined;
  }

  public saveHandler({ sender, rowIndex, formGroup }: SaveEvent): void {
    const objAction = formGroup.value;
    this.loading = true;
    this.updateMetricsService.updateKRIActions(objAction).subscribe(
      res => {
          this.ewsNotificationService.showNotification("KRI Actions Details Updated successfully");
          sender.closeRow(rowIndex);
          this.getActionData(this.kriId);
          this.loading = false;
      },
      err => {
          this.ewsNotificationService.showErrorNotification("Error while updating KRI Action Details");
          this.loading = false;
      }
    );
  }

  onInputChange(event: any): void {
    this.isSaveEnabled = false;
    //this.isSaveEnabled = !!event.target.value; // Enable save button if value is not empty
  }

  saveKRIAction() {
    let actionForm: any = this.kriActionForm.value;
    this.metricsUpdateActions = this.kriActionForm.value;
    this.metricsUpdateActions.kriIdFk = this.kriId.toString();

    let success: boolean = false;
    this.updateMetricsService.createKRIActions(this.metricsUpdateActions).subscribe(
      res => {
        success = true;
        this.ewsNotificationService.showNotification("KRI Actions Details saved successfully");
      },
      err => {
        this.ewsNotificationService.showErrorNotification("Error while Saving KRI Action Details");
      },
      () => {

        if (success) {

        }
      }
    );

    this.closeViewKRIDialog();

  }
  public disabledDates = (date: Date): boolean => {
    const yesterday = (d => new Date(d.setDate(d.getDate() + 1)))(new Date(this.kriForm.get('fromDate')?.value));
    return (date.getTime() < yesterday.getTime());
  };

  /* public fromDateChange(): void {
    this.kriForm.controls['toDate'].reset();
  } */

  public fromDateChange(): void {
    this.kriForm.controls['toDate'].reset();
    this.inlineMessage = ' ';
  }

  public toDateChange(): void {
    let formValue = this.kriForm.value;
    const fromdate = this.kriForm.get('fromDate')?.value;
    if (fromdate ) {      
      this.inlineMessage = ' ';
    }else{
      this.inlineMessage = 'Please select From Date ';
    }   

  }

  public hasWritePermission(): void {
    let roles = ["ROLE_VKRI_W_ERM"];
    this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
  }
  public clear() {    
    this.gridData = [];
    this.inlineMessage = ' ';
    this.btnDisable = false;
    //this.btnGetResult = false;
    //this.exportbtnDisable=true;
    this.kriForm.reset({
     financialPeriod: []
    });   
    this.onValueChange(0);
    this.freqStr = null;

 }
 
public onValueChangeFreq(freq: any) {
  this.updateMetricsService.getFreqPeriod(freq).subscribe(
    res => {
      this.dropDownValuesForFP = res.result;
      console.log(" dropDownValuesList "+this.dropDownValuesForFP);
    });

   // console.log(" dropDownValuesList "+this.dropDownValuesForFP);
}

 public populateFinancialPeriodList(data: any): void {
  //this.loadDropdown();
  this.dropDownValuesForFP = [];
  this.onValueChange(0);
  console.log("data isss "+data);
  if (data.trim() == "Monthly") { 
    //console.log("this.monthList "+this.monthList)     
  //this.dropDownValuesForFP = this.monthList;
    this.onValueChangeFreq("Monthly")
    console.log(" dropDownValuesForFP "+this.dropDownValuesForFP);
  }else if (data.trim() == "Half Yearly") {      
    //this.dropDownValuesForFP = this.halfYearlyList;
    this.onValueChangeFreq("Half Yearly")
  }else if (data.trim() == "Quarterly") {      
   // this.dropDownValuesForFP = this.dropDownValuesForFPTemp;
   this.onValueChangeFreq("Quarterly")
  }else if (data.trim() == "Weekly") {      
    //this.dropDownValuesForFP = this.weekList;
    this.onValueChangeFreq("Weekly")
  }else if (data.trim() == "Yearly") {     
    //console.log("this.dropDownValuesForFY "+this.dropDownValuesForFY) 
    this.onValueChangeFreq("Yearly")  
   // this.dropDownValuesForFP = this.yearlyList;
  }else if (data.trim() == "Daily") {     
    //console.log("this.dropDownValuesForFY "+this.dropDownValuesForFY) 
    this.onValueChangeFreq("Daily")  
  }
   // this.dropDownValuesForFP = this.yearlyList;

 // this.riskSubCategoryList = [];
  //let riskSubCategory = this.riskCategoryValues.find((categoryValue: any) =>
   // categoryValue.riskCategory == data)
  //return this.dropDownValuesForFP = riskSubCategory.riskSubCategory;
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
    this.kriForm.controls.financialPeriod.setValue([]);
  }
}

public get isIndet() {
  return this.value.length !== 0 && this.value.length !== this.dropDownValuesForFP.length;
}

public get toggleAllText() {
  return this.isChecked ? 'Deselect All' : 'Select All';
}
public isItemSelected(item) {
  // return this.value.some((x) => x.value === item.value);
  let checked:boolean=false;
  this.value.forEach((ele:any)=>{
    if(ele.frequency==item.frequency){
      checked=true;
    }
  })
  return checked;
}

public onClick() {
  this.isChecked = !this.isChecked;
  this.value = this.isChecked ? this.dropDownValuesForFP.slice() : [];
  let arrVal = [];
  if(this.value.length == 0) {
    this.freqStr = null;
  } else {
    this.value.forEach((ele:any)=>{
      arrVal.push(ele.frequency);
    });
    this.freqStr = arrVal.toString();
  }
}

}
