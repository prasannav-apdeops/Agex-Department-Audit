import { Component, HostListener, Input, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { GridComponent, SelectableSettings } from '@progress/kendo-angular-grid';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';
import { CompositeFilterDescriptor, SortDescriptor, process } from '@progress/kendo-data-query';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { AdmoRCSAService } from '../admo-service/admo-rcsa.service';
import { ExcelExportOptions, ExportExcelService } from 'src/app/export-excel/export-excel.service';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'grc-work-flow-log-details',
  templateUrl: './work-flow-log-details.component.html',
  styleUrls: ['./work-flow-log-details.component.scss'],
  providers: [DatePipe]
})
export class WorkFlowLogDetailsComponent implements OnInit {


  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
  @ViewChild(TooltipDirective) public tooltipDir2: TooltipDirective;
  @ViewChild(GridComponent) public gridComponent: GridComponent;
  public exportBtn: any = [{ text: 'PDF', icon: 'pdf' }, { text: 'Excel', icon: 'excel' }];
  public pageSize = 10;
  public skip = 0;
  public maxGridWidth: any;
  public minGridHeight = "100px";
  public loading: boolean = false;
  public filters: CompositeFilterDescriptor;
  public sortDescriptor: Array<SortDescriptor>;
  public selectableSettings: SelectableSettings;
  public rowSelection: any[] = [];
  public resumeAllDetails: any[] = [];
  public profileName: any = sessionStorage.getItem("username");
  public dateTime: any;
  public isExportDisable = true;
  workFlowHistory: any[] = [];
  public isWorkFlowLog = true;
  @Input() workFlowDetails: any;
  dialogBoxTitle: string = '';
  constructor(private ewsNotificationService: EwsNotificationService,
    private datePipe: DatePipe,
    private admoRCSAService: AdmoRCSAService,
  ) { }
  ngOnInit(): void {
    console.log(this.workFlowDetails);
    this.getScreenSize();
    this.getWorkFlowHistory();
    this.dialogBoxTitle = this.ewsNotificationService.getTranslatedMessageSplit(
      'admo.risk.assessment.workflow.log',
      this.workFlowDetails?.aeRiskUniqueId
    );
    this.admoRCSAService.workFlowDetailsLog.subscribe((value) => {
      this.isWorkFlowLog = value;
    });

  }

  getWorkFlowHistory(): void {
    this.loading = true;
    let workflowData = {
      assessmentId: this.workFlowDetails?.aeRiskAssessmentId
    }
    this.admoRCSAService.allWorkFlowHistory(workflowData).subscribe({
      next: (response) => {
        const stageMap: { [key: string]: string } = {
          INHERENT_RISK: 'Inherent Risk',
          RESIDUAL_RISK: 'Residual Risk',
          FINAL_APPROVAL: 'Final Approval'
        };
        this.workFlowHistory = response.result;
        this.workFlowHistory.forEach((element: any) => {
          element.workFlowStage = stageMap[element.aeRiskStage] || element.aeRiskStage;
        });
        this.workFlowHistory = (response.result || []).sort(
          (a:any, b:any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal(err.error.errorMsg));
      },
    });
  }
  public showTooltip2(e: MouseEvent): void {
    const element = e.target as HTMLElement;
    if ((element.nodeName === 'TD' || element.nodeName === 'TH')
      && element.offsetWidth < element.scrollWidth) {
      this.tooltipDir2.toggle(element);
    } else {
      this.tooltipDir2.hide();
    }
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

  onDialogClose() {
    this.admoRCSAService.workFlowDetailsLog.next(false);
  }


}
