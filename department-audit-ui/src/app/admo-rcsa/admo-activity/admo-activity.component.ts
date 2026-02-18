import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';
import { AdmoRCSAService } from '../admo-service/admo-rcsa.service';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { ActivatedRoute, Router } from '@angular/router';
import { CompositeFilterDescriptor, SortDescriptor } from '@progress/kendo-data-query';

@Component({
  selector: 'grc-admo-activity',
  templateUrl: './admo-activity.component.html',
  styleUrls: ['./admo-activity.component.scss']
})
export class AdmoActivityComponent implements OnInit {
  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
  public pageSize = 10;
  public maxGridWidth: any;
  public gridDataReduce: any = [];
  public formGroup: FormGroup;
  public isAddResponse = true;
  private editedRowIndex: number;
  public gridJson: any;
  public gridJsonIndex: any;
  public admoRiskAssessmentCreateDetails: any;
  public loading = false;
  public routerLink: any;
  public isViewActivityObjective = false;
  public skip = 0;
  public minGridHeight = "100px";
  public filters: CompositeFilterDescriptor;
  public sortDescriptor: Array<SortDescriptor>;
  createFormGroup = (dataItem: any) => new FormGroup({
    activeFlag: new FormControl(dataItem.activeFlag),
    aeActivityId: new FormControl(dataItem.aeActivityId),
    aeActivityUniqueId: new FormControl(dataItem.aeActivityUniqueId),
    aeRiskSaveFlag: new FormControl(dataItem.aeRiskSaveFlag),
    aeRiskSubmitFlag: new FormControl(dataItem.aeRiskSubmitFlag),
    createdAt: new FormControl(dataItem.createdAt),
    createdBy: new FormControl(dataItem.createdBy),
    createdDate: new FormControl(dataItem.createdDate),
    deleteFlag: new FormControl(dataItem.deleteFlag),
    reason: new FormControl(dataItem.reason),
    modifiedAt: new FormControl(dataItem.modifiedAt),
    modifiedDate: new FormControl(dataItem.modifiedDate),
    status: new FormControl(dataItem.status),
    description: new FormControl(dataItem.description, Validators.required),
    riskDetailExistsFlag: new FormControl(dataItem.riskDetailExistsFlag ?? 'N'),
  });

  constructor(private admoService: AdmoRCSAService,
    private ewsNotificationService: EwsNotificationService,
    private router: Router,
    private activatedRoute: ActivatedRoute,

  ) {
    this.activatedRoute.queryParams.subscribe((params: any) => {
      this.routerLink = params;
    });
  }

  ngOnInit(): void {
    // Initialize component
    this.getScreenSize();
    this.admoRiskAssessmentCreateDetails = this.admoService.admoRiskAssessmentCreateDetails;
    if (this.admoRiskAssessmentCreateDetails) {
      this.getFindAllActivity(this.admoRiskAssessmentCreateDetails?.aeRiskAssessmentId);
    }
    this.isViewActivityObjective = !this.shouldShowViewActivityObjective(); //not showwing the back button if the user is on perform risk summary page

  }

  private shouldShowViewActivityObjective(): boolean {
    return this.routerLink.performrisksummary === 'admo-perform-risk' &&
      this.admoService.admoRiskAssessmentCreateDetails?.iaInherentSubmitFlag === 'N';
  }
  // Add any additional methods or properties needed for the component

  public showTooltip(e: MouseEvent): void {
    const element = e.target as HTMLElement;
    if ((element.nodeName === 'TD' || element.nodeName === 'TH')
      && element.offsetWidth < element.scrollWidth) {
      this.tooltipDir.toggle(element);
    } else {
      this.tooltipDir.hide();
    }
  }


  public addHandler({ sender }) {
    this.closeEditor(sender);
    this.tableFormLoad();
    sender.addRow(this.formGroup);
    this.isAddResponse = false;
  }

  tableFormLoad(): void {
    this.formGroup = this.createFormGroup({
      aeActivityUniqueId: null,
      description: null,

    });
  }

  @HostListener('window:resize', ['$event'])
  public getScreenSize(): void {
    let width = window.innerWidth;
    this.maxGridWidth = width - 150 + "px";
  }


  public editHandler({ sender, rowIndex, dataItem }) {
    this.closeEditor(sender);
    this.formGroup = this.createFormGroup(dataItem);
    this.editedRowIndex = rowIndex;
    sender.editRow(rowIndex, this.formGroup);
  }
  public cancelHandler({ sender, rowIndex }) {
    this.closeEditor(sender, rowIndex);
  }
  private closeEditor(grid, rowIndex = this.editedRowIndex) {
    this.gridJson = grid;
    this.gridJsonIndex = rowIndex;
    grid?.closeRow(rowIndex);
    this.editedRowIndex = undefined;
    this.formGroup = undefined;
  }
  public removeHandler({ rowIndex, dataItem }): void {
    this.getControlDelete(dataItem);
    this.gridDataReduce.splice(rowIndex, 1);
  }

  public saveHandler({ sender, rowIndex, formGroup, isNew }): void {
    const item = formGroup.value;
    if (isNew) {
      this.gridDataReduce?.push(item);
      this.saveControlNew(item);

    } else {
      this.gridDataReduce[rowIndex] = item;
      this.saveControlNew(item);
    }
    sender.closeRow(rowIndex);
  }

  public saveControlNew(aeActivityDetails): void {
    this.loading = true;
    let filter = this.gridDataReduce?.find((o: any) => o.aeActivityId == aeActivityDetails.aeActivityId);
    let baseJson = this.createBaseJson(aeActivityDetails, filter);
    if (aeActivityDetails.aeActivityUniqueId) {
      this.updateActivity(baseJson);
    } else {
      this.createActivity(aeActivityDetails.description);
    }
  }

  private createBaseJson(aeActivityDetails: any, filter: any): any {
    return {
      activeFlag: filter?.activeFlag,
      aeActivityId: filter?.aeActivityId,
      aeActivityUniqueId: filter?.aeActivityUniqueId,
      aeRiskSaveFlag: filter?.aeRiskSaveFlag,
      aeRiskSubmitFlag: filter?.aeRiskSubmitFlag,
      createdAt: filter?.createdAt,
      createdBy: filter?.createdBy,
      createdDate: filter?.createdDate,
      deleteFlag: filter?.deleteFlag,
      reason: filter?.reason,
      modifiedAt: filter?.modifiedAt,
      modifiedBy: filter?.modifiedBy,
      modifiedDate: filter?.modifiedDate,
      status: filter?.status,
      description: aeActivityDetails?.description,
    };
  }

  public getControlDelete(aeActivityDetails: any): void {
    let filter = this.gridDataReduce?.find((o: any) => o.aeActivityId == aeActivityDetails.aeActivityId);
    let baseJson = {
      aeActivityId: filter?.aeActivityId,
    }
    this.admoService.deleteActivity(this.admoRiskAssessmentCreateDetails?.aeRiskAssessmentId, baseJson).subscribe({
      next: (response) => {
        if (response.status === "Success") {
          this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('admo.risk.assessment.activity.removed'));
          this.backNavigatePerformGrid();
          this.getFindAllActivity(this.admoRiskAssessmentCreateDetails?.aeRiskAssessmentId);
        }
      },
      error: (err) => {
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal(err.error.errorMsg));
      },
    });
  }
  private updateActivity(json: any): void {
    this.admoService.updateActivityNew(this.admoRiskAssessmentCreateDetails?.aeRiskAssessmentId, json).subscribe({
      next: (response) => {
        if (response.status === "Success") {
          this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('admo.risk.assessment.activity.update'));
          this.backNavigatePerformGrid();
          this.getFindAllActivity(this.admoRiskAssessmentCreateDetails?.aeRiskAssessmentId);
        }
      },
      error: (err) => {
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal(err.error.errorMsg));
      },
    });
  }

  private createActivity(description: string): void {
    let finalJson = {
      description: description,
    };
    this.admoService.createActivityNew(this.admoRiskAssessmentCreateDetails?.aeRiskAssessmentId, finalJson).subscribe({
      next: (response) => {
        if (response.status === "Success") {
          this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('admo.risk.assessment.activity.create'));
          this.backNavigatePerformGrid();
          this.getFindAllActivity(this.admoRiskAssessmentCreateDetails?.aeRiskAssessmentId);
        }
      },
      error: (err) => {
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal(err.error.errorMsg));
      },
    });
  }


  public getFindAllActivity(aeRiskAssessmentId: any): void {
    this.loading = true;
    this.admoService.getFindAllActivity(aeRiskAssessmentId).subscribe({
      next: (response) => {
        if (response.status === "Success") {
          this.loading = false;
          this.gridDataReduce = (response.result || []).map((item: any) => ({
            ...item,
            riskDetailExistsFlag: (item?.riskDetailExistsFlag ?? 'N')
          }));
        }
      },
      error: (err) => {
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal(err.error.errorMsg));
        this.loading = false;
      },
    });
  }



  backPage(): void {
    this.router.navigate(["/side-navbar", "admo-create-risk-assessment"]);
  }

  public isDuplicateDescription = false;
  public duplicateVerify(): void {
    const description = this.formGroup.get('description').value;
    const isDuplicate = this.gridDataReduce.some(item => item.description === description && item.aeActivityUniqueId !== this.formGroup.get('aeActivityUniqueId').value);
    this.isDuplicateDescription = isDuplicate;
    if (isDuplicate) {
      this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('admo.risk.assessment.activity.duplicate'));
      this.formGroup.get('description').setErrors({ duplicate: true });
    } else {
      this.formGroup.get('description').setErrors(null);
    }
    this.getTrimmedLevelValue();
  }

  public getTrimmedLevelValue(): string {
    let levelValue = this.formGroup.get('description')?.value;
    if (typeof levelValue === 'string') {
      levelValue = levelValue.trim();
      this.formGroup.get('description')?.setValue(levelValue, { emitEvent: false });
      if (levelValue === '') {
      this.formGroup.get('description')?.setErrors({ required: true });
      } else {
        this.formGroup.get('description')?.setErrors(null);
      }
    }
    return levelValue;
  }

  backNavigatePerformGrid(): void {
    if (this.shouldShowViewActivityObjective()) {
      let json = {
        name: 'ACTIVITY',
        state: 'SUCCESS'
      }
      this.admoService.activityObjectiveRefresh.next(json);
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

}
