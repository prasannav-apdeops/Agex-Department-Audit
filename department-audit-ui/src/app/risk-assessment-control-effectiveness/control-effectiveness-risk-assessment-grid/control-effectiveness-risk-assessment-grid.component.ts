import { ChangeDetectorRef, Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { ExcelExportData, Workbook } from '@progress/kendo-angular-excel-export';
import { DataBindingDirective, GridComponent, RowArgs, SelectableSettings } from '@progress/kendo-angular-grid';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';
import { CompositeFilterDescriptor, SortDescriptor, process } from '@progress/kendo-data-query';
import { saveAs } from '@progress/kendo-file-saver';
import { JwtTokenService } from 'src/app/services/jwt-token.service';
import { RiskAssessmentControlService } from '../service/risk-assessment.control.service';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { DatePipe } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'grc-control-effectiveness-risk-assessment-grid',
  templateUrl: './control-effectiveness-risk-assessment-grid.component.html',
  styleUrls: ['./control-effectiveness-risk-assessment-grid.component.scss'],
  providers: [DatePipe]
})
export class ControlEffectivenessRiskAssessmentGridComponent implements OnInit {
  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
  @ViewChild(GridComponent) public gridComponent: GridComponent;
  @ViewChild(DataBindingDirective) dataBinding: DataBindingDirective;

  public selectableSettings: SelectableSettings;
  public maxGridWidth: any;
  public minGridHeight = "100px";
  public rowSelection: any[] = [];
  public pageSize = 10;
  public loading: boolean = false;
  public filters: CompositeFilterDescriptor;
  public sortDescriptor: Array<SortDescriptor>;
  public skip = 0;
  public isApproveRejectBtn = false;
  public controlEffectivenessDetails: any = [];
  public exportBtn: any = [{ text: 'PDF', icon: 'pdf' }, { text: 'Excel', icon: 'excel' }];
  public hasWriteAccess: boolean = false;
  public profileName: any;
  public today = new Date();
  public isDownload = true;
  constructor(private riskAssessmentService: RiskAssessmentControlService,
    private ewsNotificationService: EwsNotificationService,
    private datePipe: DatePipe,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    this.initilzation();
  }




  public initilzation(): void {
    this.profileName = sessionStorage.getItem("username");
    this.getScreenSize();
    this.setSelectableSettings();
    this.loadResumeRiskAssessment();
    this.hasWritePermission();
    this.allData = this.allData.bind(this);
  }

  public loadResumeRiskAssessment(): void {
    this.loading = true;
    this.riskAssessmentService.allResumeRiskAssessment().subscribe((response: any) => {
      this.controlEffectivenessDetails = response.result.filter((flag: any) =>
        flag.controlEvaluation != 'N' && flag.approvalInitStatus == 'Approved');
      this.controlEffectivenessDetails.forEach((ele:any,index:any)=>{
        this.controlEffectivenessDetails[index].itriskId = ele.itriskId.toString()
      })
      this.loading = false;
      this.isDownload = this.controlEffectivenessDetails?.length > 0 ? false : true;

    }, (err) => {
      this.loading = false;

    },
      () => {
        this.loading = false;

      });
  };




  public onCheckboxChange(e, data): void {
    if (e.target.checked) {
      this.rowSelection.push(data)
    } else {
      let index = this.rowSelection.findIndex((details: any) => details.itriskId === data.itriskId);
      if (index !== -1) {
        this.rowSelection.splice(index, 1);
      }
    }
    if (this.rowSelection.length > 1) {
      this.isApproveRejectBtn = true;
    } else {
      this.isApproveRejectBtn = false;
    }
  }

  public rowSelectionKey(context: RowArgs): string {
    return context.dataItem;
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
  public setSelectableSettings(): void {
    this.selectableSettings = {
      checkboxOnly: true,
      mode: 'multiple',
      enabled: true
    };
  }
  public onFilterChange(event): void {
    this.filters = event;
  }

  public sort: SortDescriptor[] = [{
    field: 'riskId',
    dir: 'desc'
  }];
  public onSortChange(event): void {
    this.sortDescriptor = event;
  }
  @HostListener('window:resize', ['$event'])
  public getScreenSize(): void {
    let width = window.innerWidth;
    this.maxGridWidth = width - 150 + "px";
  }

  public selectedRows: any = [];
  public onExportItemClick(item) {
    this.selectedRows = [];
    if (this.rowSelection.length > 0) {
      this.rowSelection.forEach(id => {
        let risk = this.controlEffectivenessDetails.find((p: any) => p.itriskId === id.itriskId);
        if (risk) {
          this.selectedRows.push(risk);
        }
      });
      if (item.text == 'PDF') {
        this.controlEffectivenessDetails = this.selectedRows;
        this.gridComponent.saveAsPDF();
        this.loadResumeRiskAssessment()
      } else if (item.text == 'Excel') {
        this.controlEffectivenessDetails = this.selectedRows;
        this.gridComponent.saveAsExcel();
        this.loadResumeRiskAssessment()
      }
    }
    else {
      if (item.text == 'PDF') {
        this.gridComponent.saveAsPDF();
      } else if (item.text == 'Excel') {
        this.gridComponent.saveAsExcel();
      }
    }
  }
  public updateLang(langKey: any): void {
    return this.ewsNotificationService.getLangVal(langKey);
  }
  public onExcelExport(args: any): void {
    args.preventDefault();
    const workbook = args.workbook;
    const rows = workbook.sheets[0].rows;
    rows.forEach((row) => {
      if (row.type === 'data') {
        row.cells.forEach((cell) => {
          switch (cell.value) {
            case "Low": cell.background = '#00b050';
              cell.value = "Low";
              break;
            case "Medium": cell.background = '#FFFF00';
              cell.value = "Medium";
              break;
            case "Medium High": cell.background = '#FFC000';
              cell.value = "Medium High";
              break;
            case "High": cell.background = '#FF0000';
              cell.value = "High";
              break;
          }
        });
      }
    });
    const newDate = Date.now()
    const datewithTime = this.datePipe.transform(newDate, 'dd-MM-yyyy HH:mm:ss', '+04:00');
    const profileAndDate = `Report Fetched By: ${this.profileName}\nReport Created On: ${datewithTime}`;
    rows.unshift({
      cells: [
        // Spanned header cell
        {
          value: 'Abu Dhabi Media Office',
          colSpan: 2,
          color: 'black',
          textAlign: 'left',
          fontSize: 18,
          bold: true,
        },
        {
          value: 'Control Effectiveness Evaluation List',
          colSpan: 3,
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
    workbook.sheets[0].rows = [...workbook.sheets[0].rows,];
    new Workbook(workbook).toDataURL().then((dataUrl: string) => {
      saveAs(dataUrl, `Control Effectiveness Evaluation list.xlsx`);
    });
  }
  public allData(): ExcelExportData {
    const result: ExcelExportData = {
      data: process(this.controlEffectivenessDetails, { filter: this.filters, sort: this.sortDescriptor }).data
    };
    return result;
  }



  get headerImageUrl(): string {
    return 'assets/images/lulu.png' + '?timestamp=' + Date.now();
  }
  public hasWritePermission() {
    let roles = ["ROLE_CEE_W_ERM"];
    this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
  }

  public viewHandler(jsonData: any): void {
    this.riskAssessmentService.riskControlInformation = jsonData;
    this.router.navigate(["/side-navbar", "risk-assessment-control"], {
      queryParams: {
        controleffectiveness: true,
      }
    })
  }


}
