import { Component, ViewChild } from '@angular/core';
import { OnInit } from '@angular/core';
import { AdmoRCSAService } from '../admo-service/admo-rcsa.service';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { UtilityFileService } from '../utils/utility-file.service';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';
import { CompositeFilterDescriptor,  SortDescriptor } from '@progress/kendo-data-query';
import { DataBindingDirective, GridComponent } from '@progress/kendo-angular-grid';
import { Workbook } from '@progress/kendo-angular-excel-export';
import { saveAs } from '@progress/kendo-file-saver';
import { DatePipe } from '@angular/common';


@Component({
  selector: 'grc-admo-approval-dashbord',
  templateUrl: './admo-approval-dashbord.component.html',
  styleUrls: ['./admo-approval-dashbord.component.scss'],
  providers: [DatePipe]

})
export class AdmoApprovalDashbordComponent implements OnInit {
  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
  @ViewChild(TooltipDirective) public tooltipDir2: TooltipDirective;
  @ViewChild(DataBindingDirective) dataBinding: DataBindingDirective;
  @ViewChild(GridComponent) public gridComponent: GridComponent;
  public filters: CompositeFilterDescriptor;
  public sortDescriptor: Array<SortDescriptor>;
  public expanded = true;
  public impactScoreSummaryDetails: any;
  public residualScoreSummaryDetails: any;
  public riskTypeSummaryDetails: any;
  public loading = false;
  public imapctScore = {
    expanded: true,
    impactScoreDetails: [
      { riskLevel: 'Extreme Risk', count: 0 },
      { riskLevel: 'Significant Risk', count: 0 },
      { riskLevel: 'Moderate Risk', count: 0 },
      { riskLevel: 'Low Risk', count: 0 }
    ]
  };

  public residualScore = {
    expanded: true,
    residualScoreDetails: [
      { riskLevel: 'Active Management', count: 0 },
      { riskLevel: 'Continuous Review', count: 0 },
      { riskLevel: 'Periodic Monitoring', count: 0 },
      { riskLevel: 'No Major Concern', count: 0 }
    ]
  };
  public riskDetailsSummary: any = [];
  public isExporting = true;
   public profileName: any=sessionStorage.getItem("username");

  constructor(
    private admoService: AdmoRCSAService,
    private ewsNotificationService: EwsNotificationService,
    private utilityFile: UtilityFileService,
    private datePipe: DatePipe,

  ) { }
  ngOnInit(): void {
    this.approvalAllSummaries(this.admoService.admoRiskAssessmentCreateDetails?.aeRiskAssessmentId);
    if (this.admoService.admoRiskAssessmentCreateDetails?.status === 'Approved') {
      this.admoService.riskDetailsSummary.subscribe((data: any) => {
        if (data) {
          this.riskDetailsSummary = data;
          this.isExporting = this.riskDetailsSummary.length === 0;
        }
      });
    }
  }

  preventExpand(event: any) {
    event.preventDefault();
  }

  public createDepartment(): void {
    this.gridComponent.saveAsExcel();
  }





  getResidualRiskColorCodeExcel(risk: string): string {
    switch (risk) {
      case 'Active Management':
        return '#FF0000'; // light red
      case 'Continuous Review':
        return '#FFC000'; // yellow
      case 'Periodic Monitoring':
        return '#FFFF00'; // light green
      case 'No Major Concern':
        return '#00b050'; // mint
      default:
        return ''; // white
    }
  }

  public getControlRatingClass(risk: string): string {
    switch (risk) {
      case 'Adequate':
        return '#00b050';
      case 'Inadequate':
        return '#FF0000';
      default:
        return '';
    }
  }
  getInherentCodeExcel(risk: string): string {
    switch (risk) {
      case 'Extreme Risk':
        return '#FF0000';
      case 'Significant Risk':
        return '#FFC000';
      case 'Moderate Risk':
        return '#FFFF00';
      case 'Low Risk':
        return '#00b050';
      default:
        return ''; // white
    }
  }


  public sort: SortDescriptor[] = [{
    field: 'controlId',
    dir: 'desc'
  }];
  preventCollapse(event: any) {
    console.log('preventCollapse called');
    this.expanded = true;
  }

  public activityWiseSummary: any;
  public objectiveWiseSummary: any;
  public minGridHeight = "125px";
  public maxGridWidth: any;
  public approvalAllSummaries(payload: any): void {
    this.loading = true;
    this.admoService.approvalAllSummaries(payload).subscribe({
      next: (response) => {
        if (response.status === "Success") {
          this.impactScoreSummaryDetails = response?.result?.impactScores[0];
          this.imapctScore.impactScoreDetails.forEach((item: any) => {
            item.count = this.impactScoreSummaryDetails[item.riskLevel] ?? 0;
          });
          this.residualScoreSummaryDetails = response?.result?.residualScores[0];
          this.residualScore.residualScoreDetails.forEach((item: any) => {
            item.count = this.residualScoreSummaryDetails[item.riskLevel] ?? 0;
          });
          this.riskTypeSummaryDetails = Object.entries(response?.result?.riskTypeScores[0]).map(
            ([riskLevel, count]) => ({ riskLevel, count }));
          this.activityWiseSummary = response?.result?.activitySummary;
          this.objectiveWiseSummary = response?.result?.objectiveSummary;
          this.loading = false;
        }
        // 
      },
      error: (err) => {
        this.ewsNotificationService.showErrorNotification(
          this.ewsNotificationService.getLangVal(err.error.errorMsg)
        );
        this.loading = false;
      },
    });
  }


  public errorHandler(err: any): void {
    this.loading = false;
    this.ewsNotificationService.showErrorNotification(
      this.ewsNotificationService.getLangVal(err?.error?.errorMsg)
    );
  }

  getRiskColorClass(risk: string): string {
    return this.utilityFile.getRiskColorClass(risk);
  }
  getResidualRiskColorClass(risk: string): string {
    return this.utilityFile.getResidualRiskColorClass(risk);
  }

  onAction(item: any): void {
    item.expanded = !item.expanded;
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

  public showTooltip2(e: MouseEvent): void {
    const element = e.target as HTMLElement;
    if ((element.nodeName === 'TD' || element.nodeName === 'TH')
      && element.offsetWidth < element.scrollWidth) {
      this.tooltipDir2.toggle(element);
    } else {
      this.tooltipDir2.hide();
    }
  }

  public  exportFullDataToExcel() {
    const rows: WorkbookSheetRow[] = [];
     const newDate = Date.now();
    const datewithTime = this.datePipe.transform(newDate, 'dd-MM-yyyy H:mm');
    const profileAndDate = `Report Fetched By: ${this.profileName}\nReport Created On: ${datewithTime}`;
    rows.push({
       height: 50,
      cells: [
         {
          value: 'Abu Dhabi Media Office',
          colSpan: 7,
          color: 'black',
          textAlign: 'left',
          fontSize: 18,
          bold: true,
        
      },
        {
          value: 'Approval Summary',
          colSpan: 8,
          color: 'black',
          textAlign: 'center',
          fontSize: 18,
          bold: true,
        },
        {
          value: profileAndDate,
          colSpan: 7,
          color: 'black',
          textAlign: 'right',
          fontSize: 16,
          bold: true,
        },
      ],
    });

    const addTitle = (title: string, colSpan: number, fontSize = 16) => {
      rows.push({
        cells: [
          { value: title, bold: true, colSpan, textAlign: 'center', fontSize },
          ...Array(colSpan - 1).fill({})
        ]
      });
    };
    const addHeaders = (headers: string[], fontSize = 14) => {
      rows.push({ cells: headers.map(h => ({ value: h, bold: true, fontSize })) });
    };
    const addData = (data: any[], mapFn: (item: any) => WorkbookCell[]) => {
      data.forEach(item => rows.push({ cells: mapFn(item) }));
    };
    const addAverageRow = (label: string, totalInherent: number, totalResidual: number) => {
      rows.push({
        cells: [
          { value: label, bold: true, colSpan: 2, fontSize: 14 },
          { value: `${totalInherent}`, bold: true, fontSize: 14 },
          { value: `${totalResidual}`, bold: true, fontSize: 14 }
        ]
      });
    };
    const addSpacer = () => rows.push({ cells: [] });
    const addDashboardSection = (
      title: string,
      headers: string[],
      data: any[],
      mapFn: (item: any) => WorkbookCell[],
      totalInherent: number,
      totalResidual: number
    ) => {
      addTitle(title, headers.length);
      addHeaders(headers);
      addData(data, mapFn);
      addAverageRow('Average Total Risks', totalInherent, totalResidual);
      addSpacer();
    };
    const addCountSection = (
      title: string,
      headers: string[],
      data: any[],
      mapFn: (item: any) => WorkbookCell[]
    ) => {
      addTitle(title, headers.length);
      addHeaders(headers);
      addData(data, mapFn);
      addSpacer();
    };
    addTitle('Summary', 12);
    addHeaders([
      'AE Risk Assessment ID', 'Financial Year', 'Auditable Entity (AE) String', 'Auditable Entity',
      'Auditable Entity ID', 'Process Owner', 'IA Manager', 'Approver',
      'Average Inherent Risk Score', 'Average Inherent Risk Rating',
      'Average Residual Risk Rating', 'Residual Risk Management'
    ]);
    const summary = this.admoService.admoRiskAssessmentCreateDetails;
    rows.push({
      cells: [
        { value: summary.aeRiskUniqueId },
        { value: summary.financialYear },
        { value: summary.auditableEntityString },
        { value: summary.auditableEntity },
        { value: summary.auditableEntityUniqueId },
        { value: summary.businessOwner },
        { value: summary.iaManager },
        { value: summary.approver },
        { value: summary.totalAverageInherent },
        {
          value: summary.totalAverageInherentRating,
          color: this.getInherentCodeExcel(summary.totalAverageInherentRating)
        },
        { value: summary.totalAverageResidual },
        {
          value: summary.totalAverageResidualRating,
          color: this.getResidualRiskColorCodeExcel(summary.totalAverageResidualRating)
        }
      ]
    });
    addSpacer();
    addDashboardSection(
      'Activity Wise Dashboard',
      ['Activity Name', 'Residual Rating', 'Average Inherent', 'Average Residual'],
      this.activityWiseSummary?.details || [],
      item => [
        { value: item.aeActivity },
        { value: item.residualRiskMgmt, color: this.getResidualRiskColorCodeExcel(item.residualRiskMgmt) },
        { value: item.riskValue },
        { value: item.evaluationOfCurrentControls }
      ],
      this.activityWiseSummary.totalAverageInherent,
      this.activityWiseSummary.totalAverageResidual
    );
    addDashboardSection(
      'Objective Wise Dashboard',
      ['Objective Name', 'Residual Rating', 'Average Inherent', 'Average Residual'],
      this.objectiveWiseSummary?.details || [],
      item => [
        { value: item.aeObjective },
        { value: item.residualRiskMgmt, color: this.getResidualRiskColorCodeExcel(item.residualRiskMgmt) },
        { value: item.riskValue },
        { value: item.evaluationOfCurrentControls }
      ],
      this.objectiveWiseSummary.totalAverageInherent,
      this.objectiveWiseSummary.totalAverageResidual
    );
    addCountSection(
      'Inherent Risk Status',
      ['Inherent Risk', 'Count'],
      this.imapctScore.impactScoreDetails,
      item => [
        { value: item.riskLevel, color: this.getInherentCodeExcel(item.riskLevel) },
        { value: item.count }
      ]
    );
    addCountSection(
      'Residual Risk Management Status',
      ['Residual Risk Rating', 'Count'],
      this.residualScore.residualScoreDetails,
      item => [
        { value: item.riskLevel, color: this.getResidualRiskColorCodeExcel(item.riskLevel) },
        { value: item.count }
      ]
    );
    addCountSection(
      'Risk Type Wise Status',
      ['Risk Type', 'Count'],
      this.riskTypeSummaryDetails,
      item => [
        { value: item.riskLevel },
        { value: item.count }
      ]
    );
    addTitle('Risk Details', 22);
    addHeaders([
      'Risk Id', 'Activity', 'Objective', 'Risk Scenario Title', 'Risk Description Statement',
      'Root Cause', 'Consequences', 'Risk Type', 'Risk Owner', 'Likelihood', 'Likelihood Rating',
      'Impact', 'Impact Rating', 'Inherent Risk Rating', 'Existing Controls', 'Standard / Expected Controls',
      'Control Type', 'Control Rating', 'Control Design Rating', 'Control Adequacy',
      'Residual Risk Management', 'Audit Recommendation','Risk Remarks','Attachment Link'
    ]);
    addData(this.riskDetailsSummary || [], item => [
      { value: item.aeRiskId },
      { value: item.aeActivity },
      { value: item.aeObjective },
      { value: item.riskScenarioTitle },
      { value: item.riskDescription },
      { value: item.rootCause },
      { value: item.consequences },
      { value: item.riskType },
      { value: item.riskOwner },
      { value: item.likelihoodScore },
      { value: item.likelihoodRating },
      { value: item.impactScore },
      { value: item.impactRating },
      { value: item.inherentRiskRating, color: this.getInherentCodeExcel(item.inherentRiskRating) },
      { value: item.existingControl },
      { value: item.expectedControls },
      { value: item.controlType },
      { value: item.evaluationOfCurrentControls },
      { value: item.controlRating },
      { value: item.residualRiskRating, color: this.getControlRatingClass(item.residualRiskRating) },
      { value: item.residualRiskMgmt, color: this.getResidualRiskColorCodeExcel(item.residualRiskMgmt) },
      { value: item.auditRecommendation },
      { value: item.aeRemarks },
      { value: item.aeAttachmentLink }
    ]);
    const workbook = new Workbook({
      sheets: [{ name: 'Approval Summary', rows }]
    });

    workbook.toDataURL().then(dataUrl => {
      saveAs(dataUrl, 'Approval Summary.xlsx');
    });
  }
}

interface WorkbookCell {
  value: any;
  bold?: boolean;
  colSpan?: number;
  textAlign?: 'left' | 'center' | 'right';
  color?: string;
  fontSize?: number;
  image?:any
}

interface WorkbookSheetRow {
  cells?: WorkbookCell[];
   height?: number;
}
