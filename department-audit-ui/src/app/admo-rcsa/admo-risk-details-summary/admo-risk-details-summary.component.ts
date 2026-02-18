import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { GridComponent } from '@progress/kendo-angular-grid';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';
import { CompositeFilterDescriptor, SortDescriptor } from '@progress/kendo-data-query';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { AdmoRCSAService } from '../admo-service/admo-rcsa.service';
import { AdmoRiskAssessmentCreateDetails } from '../admo-modal/admo-risk-assessment-control';
import { UtilityFileService } from '../utils/utility-file.service';

@Component({
  selector: 'grc-admo-risk-details-summary',
  templateUrl: './admo-risk-details-summary.component.html',
  styleUrls: ['./admo-risk-details-summary.component.scss']
})
export class AdmoRiskDetailsSummaryComponent implements OnInit {

  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
  @ViewChild(GridComponent) public gridComponent: GridComponent;
  public exportBtn: any = [{ text: 'PDF', icon: 'pdf' }, { text: 'Excel', icon: 'excel' }];
  public pageSize = 10;
  public skip = 0;
  public maxGridWidth: any;
  public minGridHeight = "100px";
  public loading: boolean = false;
  public filters: CompositeFilterDescriptor;
  public sortDescriptor: Array<SortDescriptor>;
  public gridInherentList: any[] = [];
  public admoRiskAssessmentCreateDetails: any = AdmoRiskAssessmentCreateDetails;
  public viewAllText = 'admo.risk.view.all.details';
  public riskdetailsColumns = [
    { field: 'aeRiskId', title: 'admo.master.management.RiskId', width: 180, visible: true },
    { field: 'aeActivity', title: 'admo.risk.assessment.activity', width: 250, visible: true },
    { field: 'aeObjective', title: 'admo.risk.assessment.objective', width: 250, visible: true },
    { field: 'riskScenarioTitle', title: 'admo.risk.assessment.riskScenarioTitle', width: 250, visible: true },
    { field: 'riskDescription', title: 'admo.risk.assessment.riskDescriptionStatement', width: 250, visible: true },
    { field: 'riskClassification', title: 'admo.risk.classification', width: 250, visible: true },
    { field: 'rootCause', title: 'admo.risk.assessment.rootcause', width: 250, visible: true },
    { field: 'consequences', title: 'admo.risk.assessment.consequences', width: 250, visible: true },
    { field: 'riskType', title: 'admo.master.management.Risk.category', width: 250, visible: true },
    { field: 'riskOwner', title: 'Risk Owner', width: 250, visible: true },
    { field: 'likelihoodScore', title: 'admo.risk.assessment.inherent.risk.likelihood', width: 250, visible: false },
    { field: 'likelihoodRating', title: 'admo.risk.assessment.inherent.risk.likelihood.rating', width: 250, visible: false },
    { field: 'impactScore', title: 'admo.risk.assessment.inherent.risk.impact', width: 250, visible: false },
    { field: 'impactRating', title: 'admo.risk.assessment.inherent.risk.impact.rating', width: 250, visible: false },
    { field: 'inherentRiskRating', title: 'admo.risk.assessment.inherent.risk.rating', width: 250, visible: false },
    { field: 'existingControl', title: 'admo.residual.risk.existing.controls', width: 250, visible: false },
    { field: 'existingControlAttachmentLink', title: 'admo.risk.details.risk.supporting.document.link', width: 250, visible: false },
    { field: 'feedbackonControl', title: 'admo.risk.details.risk.feedback.control', width: 250, visible: false },
    { field: 'expectedControls', title: 'admo.residual.risk.standard.controls', width: 250, visible: false },
    { field: 'controlType', title: 'admo.master.management.controlType', width: 250, visible: false },
    { field: 'evaluationOfCurrentControls', title: 'admo.residual.risk.evaluation.controls', width: 250, visible: false },
    { field: 'controlRating', title: 'admo.residual.risk.control.rating', width: 250, visible: false },
    { field: 'residualRiskRating', title: 'admo.residual.risk.rating', width: 250, visible: false },
    { field: 'residualRiskMgmt', title: 'admo.residual.risk.management', width: 250, visible: false },
    { field: 'auditRecommendation', title: 'admo.residual.risk.audit.recommendation', width: 250, visible: false },
  ];
  constructor(private ewsNotificationService: EwsNotificationService,
    private utilityFile: UtilityFileService,
    private admoService: AdmoRCSAService) { }




  get visibleColumns() {
    return this.riskdetailsColumns.filter(col => col.visible);
  }

  public toggleGroupFields = ['likelihoodScore', 'likelihoodRating', 'impactScore', 'impactRating',
    'inherentRiskRating', 'existingControl', 'existingControlAttachmentLink', 'feedbackonControl',
    'expectedControls', 'controlType', 'evaluationOfCurrentControls', 'controlRating',
    'residualRiskRating', 'residualRiskMgmt', 'auditRecommendation'];

  public toggleGroupColumns(): void {
    const isAnyVisible = this.riskdetailsColumns
      .filter(col => this.toggleGroupFields.includes(col.field))
      .some(col => col.visible);
    this.riskdetailsColumns.forEach(col => {
      if (this.toggleGroupFields.includes(col.field)) {
        col.visible = !isAnyVisible;
      }
    });
    this.viewAllText = isAnyVisible ? 'admo.risk.view.all.details' : 'admo.risk.view.all.reset';
  }

  ngOnInit(): void {
    this.admoRiskAssessmentCreateDetails = this.admoService.admoRiskAssessmentCreateDetails;
    this.getInherentRiskAll(this.admoRiskAssessmentCreateDetails?.aeRiskAssessmentId);
    this.getScreenSize();
  }
  public updateLang(langKey: any): void {
    return this.ewsNotificationService.getLangVal(langKey);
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

  public getInherentRiskAll(aeRiskAssessmentId: any): void {
    this.loading = true;
    this.admoService.getAllRiskDetails(aeRiskAssessmentId).subscribe({
      next: (response) => {
        if (response.status === "Success") {
          this.loading = false;
          this.gridInherentList = response.result;
          this.admoService.riskDetailsSummary.next(this.gridInherentList);
        }
      },
      error: (err) => {
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal(err.error.errorMsg));
        this.loading = false;
      },
    });
  }


  getRiskColorClass(risk: string): string {
    return this.utilityFile.getRiskColorClass(risk);
  }

  getResidualRiskColorClass(risk: string): string {
    return this.utilityFile.getResidualRiskColorClass(risk);
  }

  getRiskRatingClass(risk: string): string {
    return this.utilityFile.getRiskRatingClass(risk);
  }

  public isSaveDisabled = false;
  public onSave(dataItem: any): void {
    this.isSaveDisabled = true;
    this.admoService.updateRiskNew(this.admoRiskAssessmentCreateDetails?.aeRiskAssessmentId, dataItem).subscribe({
      next: (response) => {
        if (response.status === "Success") {
          this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('admo.risk.assessment.riskDetail.update'));
          this.getInherentRiskAll(this.admoRiskAssessmentCreateDetails?.aeRiskAssessmentId);
          this.isSaveDisabled = false;
          dataItem.isEditing = false;
          dataItem.isCancel = false;
        }
      },
      error: (err) => {
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal(err.error.errorMsg));
        this.isSaveDisabled = false;
        dataItem.isEditing = false;
        dataItem.isCancel = false;
      },
    });
  }

  public onEdit(dataItem: any): void {
    dataItem.isEditing = true;
    dataItem.isCancel = true;
  }

  public cancelRisk(dataItem: any): void {
    dataItem.isEditing = false;
    dataItem.isCancel = false;
    this.getInherentRiskAll(this.admoRiskAssessmentCreateDetails?.aeRiskAssessmentId);
  }

  public urlValidateCheck(value: any): void {
    const urlPattern = /^(https?:\/\/)?(www\.)?[a-zA-Z0-9\.\-]+\.[a-zA-Z]{2,5}(\.[a-zA-Z]{2,5})?(\/.*)?$/;
    if (value.aeAttachmentLink && !urlPattern.test(value.aeAttachmentLink)) {
      this.isSaveDisabled = true;
      this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('admo.risk.details.attachment.error'));
    } else {
      this.isSaveDisabled = false;
    }
  }
}
