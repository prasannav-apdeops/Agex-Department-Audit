import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { DataBindingDirective, GridComponent, FilterService } from '@progress/kendo-angular-grid';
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
import { ActivatedRoute } from '@angular/router';
import { OtherDetailsService } from 'src/app/kri-lulu/services/other-details.service';

const flatten = filter => {
  const filters = (filter || {}).filters;
  if (filters) {
    return filters.reduce((acc, curr) => acc.concat(curr.filters ? flatten(curr) : [curr]), []);
  }
  return [];
};


@Component({
  selector: 'grc-kri-report',
  templateUrl: './kri-report.component.html',
  styleUrls: ['./kri-report.component.scss']
})
export class KriReportComponent implements OnInit {

  @ViewChild(DataBindingDirective) dataBinding: DataBindingDirective;
  @ViewChild(GridComponent) public gridComponent: GridComponent;
  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
  public gridData: any[];
  public gridActionData: any[];
  public gridView: any[];
  public ViewKri: ViewKri;

  public kriForm: UntypedFormGroup;
  public kriActionForm: UntypedFormGroup;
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
  public defaultDep = { departmentName: "Select Department" };
  public defaultRO = { riskOwner: "Select Risk Owner" };
  public defaultStatus = { financialYear: "Select Status" };
  public defaultRiskCategory = { riskCategory: "Select Risk Category" };
  public defaultKRIValue = { riskCategory: "Select KRI Value" };
  public defaultReviewFrequency = { frequencyName: "Select Review Frequency" };

  
  public inlineMessage: string = '';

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
  public dropDownValuesForFP;
  public dropDownValuesList;
  public dropDownValuesForFPTemp: any;
  public dropDownValuesForRisk: any;
  public reviewFrequencyValues: any;
  public dropDownValuesForRiskCategory: any;
  public dropDownValues: any;
  public deptList: any;
  public showViewKRIDialog: boolean = false;
  isSaveEnabled: boolean = true;
  btnDisable: boolean = false;
  btnGetResult: boolean = false; 
  exportbtnDisable: boolean = true; 
  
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


  public statusKRIValues: Array<{ text: string, value: string }> = [
    { text: 'Select KRI Value', value: null },
    { text: 'Red', value: 'Red' },
    { text: 'Amber', value: 'Amber' },
    { text: 'Green', value: 'Green' }
  ];


  public kriUniqueId: any;
  public kriId: any;
  public today = new Date();

  public isChecked = false;
  public value: any = [];
  public freqStr: string = null;
  public dept : string = null;
  public finYear : string = null;
  public rag: string = null;
  public kriIds: string = null;
  
  public reqFrmDb;
  /* public monthList: any[] = ["January", "February", "March", "April", "May", "June", "July", "August"
    , "September", "October", "November", "December"]; */
  public quaterlyList: any[] = ["Q1", "Q2", "Q3", "Q4"];
 // public halfYearlyList: any[] = ["H1", "H2"];

  public monthList: any[] = [
    { financialPeriodId: 1, financialPeriod: 'January' },
    { financialPeriodId: 2, financialPeriod: 'February' },
    { financialPeriodId: 3, financialPeriod: 'March' },
    { financialPeriodId: 4, financialPeriod: 'April' },
    { financialPeriodId: 5, financialPeriod: 'May' },
    { financialPeriodId: 6, financialPeriod: 'June' },
    { financialPeriodId: 7, financialPeriod: 'July' },
    { financialPeriodId: 8, financialPeriod: 'August' },
    { financialPeriodId: 9, financialPeriod: 'September' },
    { financialPeriodId: 10, financialPeriod: 'October' },
    { financialPeriodId: 11, financialPeriod: 'November' },
    { financialPeriodId: 12, financialPeriod: 'December' }
  ];

  public weekList: any[] = [
    { financialPeriodId: 1, financialPeriod: 'W1' },
    { financialPeriodId: 2, financialPeriod: 'W2' },
    { financialPeriodId: 3, financialPeriod: 'W3' },
    { financialPeriodId: 4, financialPeriod: 'W4' },
    { financialPeriodId: 5, financialPeriod: 'W5' },
    { financialPeriodId: 6, financialPeriod: 'W6' },
    { financialPeriodId: 7, financialPeriod: 'W7' },
    { financialPeriodId: 8, financialPeriod: 'W8' },
    { financialPeriodId: 9, financialPeriod: 'W9' },
    { financialPeriodId: 10, financialPeriod: 'W10' },
    { financialPeriodId: 11, financialPeriod: 'W11' },
    { financialPeriodId: 12, financialPeriod: 'W12' },
    { financialPeriodId: 13, financialPeriod: 'W13' },
    { financialPeriodId: 14, financialPeriod: 'W14' },
    { financialPeriodId: 15, financialPeriod: 'W15' },
    { financialPeriodId: 16, financialPeriod: 'W16' },
    { financialPeriodId: 17, financialPeriod: 'W17' },
    { financialPeriodId: 18, financialPeriod: 'W18' },
    { financialPeriodId: 19, financialPeriod: 'W19' },
    { financialPeriodId: 20, financialPeriod: 'W20' },
    { financialPeriodId: 21, financialPeriod: 'W21' },
    { financialPeriodId: 22, financialPeriod: 'W22' },
    { financialPeriodId: 23, financialPeriod: 'W23' },
    { financialPeriodId: 24, financialPeriod: 'W24' },
    { financialPeriodId: 25, financialPeriod: 'W25' },
    { financialPeriodId: 26, financialPeriod: 'W26' },    

    { financialPeriodId: 27, financialPeriod: 'W27' },
    { financialPeriodId: 28, financialPeriod: 'W28' },
    { financialPeriodId: 29, financialPeriod: 'W29' },
    { financialPeriodId: 30, financialPeriod: 'W30' },
    { financialPeriodId: 31, financialPeriod: 'W31' },
    { financialPeriodId: 32, financialPeriod: 'W32' },
    { financialPeriodId: 33, financialPeriod: 'W33' },
    { financialPeriodId: 34, financialPeriod: 'W34' },
    { financialPeriodId: 35, financialPeriod: 'W35' },
    { financialPeriodId: 36, financialPeriod: 'W36' },
    { financialPeriodId: 37, financialPeriod: 'W37' },
    { financialPeriodId: 38, financialPeriod: 'W38' },
    { financialPeriodId: 39, financialPeriod: 'W39' },
    { financialPeriodId: 40, financialPeriod: 'W40' },
    { financialPeriodId: 41, financialPeriod: 'W41' },
    { financialPeriodId: 42, financialPeriod: 'W42' },

    { financialPeriodId: 43, financialPeriod: 'W43' },
    { financialPeriodId: 44, financialPeriod: 'W44' },
    { financialPeriodId: 45, financialPeriod: 'W45' },
    { financialPeriodId: 46, financialPeriod: 'W46' },
    { financialPeriodId: 47, financialPeriod: 'W47' },
    { financialPeriodId: 48, financialPeriod: 'W48' },
    { financialPeriodId: 49, financialPeriod: 'W49' },
    { financialPeriodId: 50, financialPeriod: 'W50' },
    { financialPeriodId: 51, financialPeriod: 'W51' },
    { financialPeriodId: 52, financialPeriod: 'W52' },
    { financialPeriodId: 53, financialPeriod: 'W53' }
    
  ];


  public halfYearlyList: any[] = [
    { financialPeriodId: 1, financialPeriod: 'H1' },
    { financialPeriodId: 2, financialPeriod: 'H2' }
    
  ];

  public yearlyList: any[] = [
    { financialPeriodId: 1, financialPeriod: '2023' },
    { financialPeriodId: 2, financialPeriod: '2024' },
    { financialPeriodId: 3, financialPeriod: '2027' }
    
  ];
  

  constructor(private riskMonitorService: RiskMonitorService, private fb: UntypedFormBuilder,
    private ewsNotificationService: EwsNotificationService,private otherDetailsService: OtherDetailsService,
    private intl: IntlService, private updateMetricsService: UpdateMetricsService,private router: ActivatedRoute) {
      this.createForm();
      this.ViewKri = this.kriForm.value; 
      this.router.queryParams.subscribe( params => {
        this.reqFrmDb = params['reqFrmDb']
        let type = params['type'];
        let text1 = params['kriId'];
        let text2 = params['fY'];
        let text3 = params['fP'];
        let text4 = params['ragV'];
        let text5 = params['dep'];
        if(this.reqFrmDb == 'true') {
          let objLenth = Object.keys(params).length
          if(objLenth < 1 ) {
            this.getResult();
          } else if(type == 'kri'){
            this.ViewKri.kriId = text1
            this.ViewKri.financialYear = text2;
            if(text3 == undefined ){
              this.ViewKri.financialPeriod = null;
            }else{
              this.ViewKri.financialPeriod = text3;
            }            
            this.freqStr = text3;
            this.finYear = text2;
            this.dept = text5;
            this.rag = text4;
            this.kriIds = text1;
            this.getResult();
          } else if(type == 'rag'){
            this.ViewKri.financialYear = text2;
            this.ViewKri.financialPeriod = text3;
            this.freqStr = text3;
            this.finYear = text2;
            this.dept = text5;
            this.rag = text4;
            this.kriIds = text1;
            this.ViewKri.kriValue = text4;
            this.ViewKri.departmentName = text5;
            this.getResult();
          }
        }
      })
    this.getScreenSize();
    this.allData = this.allData.bind(this);
  }

  ngOnInit(): void {

    // this.showGrid = false;
    this.loadDropdown();
    this.loadDropdownForDept();
    this.profileName = sessionStorage.getItem("username");
  }
  public createForm() {
    this.kriForm = this.fb.group({
      fromDate: new UntypedFormControl(),
      toDate: new UntypedFormControl(),
      financialYear: new UntypedFormControl(),
      financialPeriod: new UntypedFormControl(''),
      departmentName: new UntypedFormControl(),
      reviewFrequency: new UntypedFormControl(),
      kriValue: new UntypedFormControl(),
      riskOwner: new UntypedFormControl(),
      riskCategory: new UntypedFormControl(),
      kriId: new UntypedFormControl()
    });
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

    /* public onValueChange(valFrmDD) {
        this.isChecked = this.value.length === this.dropDownValuesForFP.length;
        let val = [];
        
        let valStr: any;
        if(valFrmDD.length > 0) {
          this.value.forEach( (ele: any) => {
            val.push(ele.frequency)
            valStr = val.toString();
          });
          this.freqStr = valStr;
        } else {
          this.kriForm.controls.financialPeriod.setValue([]);
        }
    } */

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

  public getResult(): void {   
    this.btnDisable = true;
    this.btnGetResult = true;
    let actionForm: any = this.kriForm.value;
    this.ViewKri = this.kriForm.value;    
   
    if (this.ViewKri.financialYear == "Select Financial Year") {
      this.ViewKri.financialYear = null;    }

    if (this.ViewKri.financialPeriod == "Select Financial Period") {
      this.ViewKri.financialPeriod = null;
    } else if(this.reqFrmDb != true) {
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
      
    this.loadCompleteKRI(this.ViewKri);
   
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
          Conf.searchColor = alert.searchColor;
          if (Conf.currentLevel != null && Conf.currentLevel !== undefined && !isNaN(Number(Conf.currentLevel))) {
            if (Conf.threshold == '>') {
              if (Conf.currentLevel > Conf.escalationLevel && Conf.searchColor != "Green" ) {
                Conf.colorCode = "Red"
              } else if (Conf.currentLevel > Conf.warningLevel && Conf.searchColor != "Green") {
                Conf.colorCode = "Amber"
              } else  {
                Conf.colorCode = "Green"
              }
            } else if (Conf.threshold == '<') {
              if (Conf.currentLevel < Conf.escalationLevel && Conf.searchColor != "Green") {
                Conf.colorCode = "Red"
              } else if ((Conf.currentLevel < Conf.warningLevel) && Conf.searchColor != "Green") {
                Conf.colorCode = "Amber"
              } else  {
                Conf.colorCode = "Green"
              }
            } else if (Conf.threshold == '>=') {
              if (Conf.currentLevel >=  Conf.escalationLevel && Conf.searchColor != "Green") {
                Conf.colorCode = "Red"
              }else if (Conf.currentLevel >= Conf.warningLevel && Conf.searchColor != "Green") {
                Conf.colorCode = "Amber"
              }else  {
                Conf.colorCode = "Green"
              }
            } else if (Conf.threshold == '<=') {
              if (Conf.currentLevel <= Conf.escalationLevel && Conf.searchColor != "Green") {
                Conf.colorCode = "Red"
              }else if (Conf.currentLevel  <= Conf.warningLevel && Conf.searchColor != "Green") {
                Conf.colorCode = "Amber"
              }else  {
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
        if(this.gridData != null){
          this.exportbtnDisable=false;
        }
        if(this.gridData.length == 0) {
          this.ewsNotificationService.showErrorNotification("Records not found / empty");
        }
      }
      
    );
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
          Conf.departmentName = alert.department;
          Conf.riskOwner = alert.owner;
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
              if (Conf.currentLevel >= Conf.escalationLevel) {
                Conf.colorCode = "Red"
              } else if ((Conf.currentLevel >= Conf.warningLevel) && (Conf.currentLevel < Conf.escalationLevel)) {
                Conf.colorCode = "Amber"
              } else if (Conf.currentLevel <= Conf.warningLevel) {
                Conf.colorCode = "Green"
              }
            } else if (Conf.threshold == '<=') {
              if (Conf.currentLevel <= Conf.warningLevel) {
                Conf.colorCode = "Red"
              } else if ((Conf.currentLevel >= Conf.warningLevel) && (Conf.currentLevel < Conf.escalationLevel)) {
                Conf.colorCode = "Amber"
              } else if (Conf.currentLevel >= Conf.escalationLevel) {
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

    //add legend to exported excel
    let legendRows: WorkbookSheetRow[] = [
      {
        cells: <WorkbookSheetRowCell[]>[
          { value: '' },
          { value: '' }
        ]
      },
      {
        cells: <WorkbookSheetRowCell[]>[
          { value: 'Red' },
          { background: '#ff2020' }
        ]
      },
      {
        cells: <WorkbookSheetRowCell[]>[
          { value: 'Amber' },
          { background: '#FFBF00' }
        ]
      },
      {
        cells: <WorkbookSheetRowCell[]>[
          { value: 'Green' },
          { background: '#028A0F' }
        ]
      }
    ]
    workbook.sheets[0].rows = [...workbook.sheets[0].rows, ...legendRows];
    new Workbook(workbook).toDataURL().then((dataUrl: string) => {
      saveAs(dataUrl, `KRI-Report.xlsx`);
    });
  }


  public onExportItemClick(item) {
    if (item.text == 'PDF') {
      this.gridComponent.saveAsPDF();
      //this.enable_pdf();
    } else if (item.text == 'Excel') {
      //this.gridComponent.saveAsExcel();
      this.excelExport();
    }
  }

  /**adds all pages data in exported excel**/
  public allData(): ExcelExportData {
    const result: ExcelExportData = {
      data: process(this.gridData, { filter: this.filters, sort: this.sortDescriptor }).data
    };
    return result;
  }
  public excelExport(){    

    let actionForm: any = this.kriForm.value;
    this.ViewKri = this.kriForm.value;

    if (this.ViewKri.financialPeriod != null && this.ViewKri.financialPeriod.length > 0) {
      console.log('Array length is:');
    } else {
      this.ViewKri.financialPeriod=null;
      console.log('Array is empty');
    }

    if(this.freqStr != null){      
      this.ViewKri.financialPeriod= this.freqStr ;
    }else if(this.ViewKri.financialPeriod == undefined ){
      this.ViewKri.financialPeriod = null; 
    }

    if(this.dept != null){      
      this.ViewKri.departmentName= this.dept ;
    }  
    
    if(this.finYear != null){      
      this.ViewKri.financialYear= this.finYear ;
    }  
    if(this.finYear != null){      
      this.ViewKri.financialYear= this.finYear ;
    }

    if(this.kriIds != null){      
      this.ViewKri.kriId= this.kriIds ;
      
    }
    if(this.rag  != null){      
      this.ViewKri.kriValue= this.rag ;
      
    }
    
   
    if (this.ViewKri.financialYear == "Select Financial Year") {
      this.ViewKri.financialYear = null; 
    }

    if (this.ViewKri.frequencyName == "Select Review Frequency") {
        this.ViewKri.frequencyName = null; 
   }

    if (this.ViewKri.financialPeriod == "Select Financial Period") {
      this.ViewKri.financialPeriod = null;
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
        //this.dropDownValuesForFP = res.result.financialPeriod;
        this.dropDownValuesForFPTemp = res.result.financialPeriod;
        this.dropDownValuesForRisk = res.result.riskOwner;
        this.dropDownValuesForRiskCategory = res.result.categoryAndSubcategory;
        console.log("this.dropDownValues  " + this.dropDownValuesForFP);
        this.otherDetailsService.getAllDropDownValues().subscribe(
          res => {
            this.dropDownValues = res.result;
            this.reviewFrequencyValues = this.dropDownValues.otherdetailsDropdownValues;
            console.log("this.dropDownValues  " + this.reviewFrequencyValues);
          });

        console.log("this.reviewFrequencyValues  " + this.reviewFrequencyValues);
      });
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


  onInputChange(event: any): void {
    this.isSaveEnabled = false;
    //this.isSaveEnabled = !!event.target.value; // Enable save button if value is not empty
  }

  
  public disabledDates = (date: Date): boolean => {
    const yesterday = (d => new Date(d.setDate(d.getDate() + 1)))(new Date(this.kriForm.get('fromDate')?.value));
    return (date.getTime() < yesterday.getTime());
  };

  public fromDateChange(): void {
    this.kriForm.controls['toDate'].reset();
    this.inlineMessage = ' ';
    this.btnGetResult = false;
  }

  public toDateChange(): void {
    let formValue = this.kriForm.value;
    const fromdate = this.kriForm.get('fromDate')?.value;
    if (fromdate ) {      
      this.inlineMessage = ' ';
      
    }else{
      this.inlineMessage = 'Please select From Date ';
      this.btnGetResult = true;
    }   

  }

  public clear() {    
    this.gridData = [];
    this.inlineMessage = ' ';
    this.btnDisable = false;
    this.btnGetResult = false;
    this.exportbtnDisable=true;
    this.kriForm.reset({
     financialPeriod: []
    });   
    this.onValueChange(0);
    this.freqStr = null;
  }
  
  enable_pdf(){
    let actionForm: any = this.kriForm.value;
    this.ViewKri = this.kriForm.value;
   
    if (this.ViewKri.financialYear == "Select Financial Year") {
      this.ViewKri.financialYear = null;    }

    if (this.ViewKri.financialPeriod == "Select Financial Period") {
      this.ViewKri.financialPeriod = null;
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
    // this.a=1; this.fromDate, this.toDate
   // this.riskMonitorService.postMethodBlov(this.ViewKri).subscribe((res:any)=>{
    this.riskMonitorService.getKRIRepGenerationpdf(this.ViewKri).subscribe((resultBlob:any) => {
      var file = new Blob([resultBlob], { type: 'application/pdf' })
      var fileURL = URL.createObjectURL(file);
       window.open(fileURL); 
      var a         = document.createElement('a');
      a.href        = fileURL; 
      a.target      = '_blank';
      a.download    = 'KRI-Report.pdf';
      document.body.appendChild(a);
      a.click();
  }); 
   
  }

  get headerImageUrl(): string {
    return 'assets/images/lulu.png' + '?timestamp=' + Date.now();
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

   public loadGetAllMaster(): void {
    this.riskMonitorService.getAllMaster().subscribe((response: any) => {
      let json1 = {
        financialYear: "All",
        financialYearId: "All"
      }
     
      this.dropDownValuesForFY = response.result.financialYear;
      this.dropDownValuesForFY.push(json1)
      
    })

}

public onValueChangeFreq(freq: any) {
  this.updateMetricsService.getFreqPeriod(freq).subscribe(
    res => {
      this.dropDownValuesForFP = res.result;
      console.log(" dropDownValuesList "+this.dropDownValuesList);
    });

    console.log(" dropDownValuesList "+this.dropDownValuesForFP);
}
}
