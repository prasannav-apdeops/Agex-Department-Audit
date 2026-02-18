import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';
import { AdmoRCSAService } from '../admo-service/admo-rcsa.service';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { AdmoRiskAssessmentCreateDetails } from '../admo-modal/admo-risk-assessment-control';
import { CompositeFilterDescriptor, SortDescriptor } from '@progress/kendo-data-query';
import { take } from 'rxjs/operators';
import { Router } from '@angular/router';
import { JwtTokenService } from 'src/app/services/jwt-token.service';

@Component({
  selector: 'grc-admo-inherent-risk',
  templateUrl: './admo-inherent-risk.component.html',
  styleUrls: ['./admo-inherent-risk.component.scss']
})
export class AdmoInherentRiskComponent implements OnInit {
  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
  public pageSize = 10;
  public maxGridWidth: any;
  public gridInherentList: any = [];
  public loading = false;
  public gridJson: any;
  public admoRiskAssessmentCreateDetails: any = AdmoRiskAssessmentCreateDetails;
  public minGridHeight = "100px";
  public filters: CompositeFilterDescriptor;
  public sortDescriptor: Array<SortDescriptor>;
  public isInherentFormControl = false;
  public dialogBoxTitle: string;
  public isIAManager = false;
  public isIAManagerDisabled = false;
  public isBusinessOwner = false;
  constructor(private admoService: AdmoRCSAService,
    private ewsNotificationService: EwsNotificationService,
    private router: Router,

  ) { }

  ngOnInit(): void {
    this.hasWritePermission();
    this.getScreenSize();
    this.admoRiskAssessmentCreateDetails = this.admoService.admoRiskAssessmentCreateDetails;
    this.getInherentRiskAll(this.admoRiskAssessmentCreateDetails?.aeRiskAssessmentId);
    this.admoService.inherentRiskFormCancel.subscribe({
      next: (response) => {
        if (response) {
          this.isInherentFormControl = false;
          this.getInherentRiskAll(this.admoRiskAssessmentCreateDetails?.aeRiskAssessmentId);
        }
      },
      error: (err) => {
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal(err.error.errorMsg));
      }
    });
  }

    public hasWriteAccess: boolean = false;
    public hasWritePermission() {
      let roles = ["ADMO_ROLE_PRA_W_ERM"];
      this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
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
  @HostListener('window:resize', ['$event'])
  public getScreenSize(): void {
    let width = window.innerWidth;
    this.maxGridWidth = width - 150 + "px";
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

  public getInherentRiskAll(aeRiskAssessmentId: any): void {
    this.loading = true;
    this.admoService.getAllRiskDetails(aeRiskAssessmentId).subscribe({
      next: (response) => {
        if (response.status === "Success") {
          this.loading = false;
          this.gridInherentList = response.result;
          const iaFlag = this.admoRiskAssessmentCreateDetails?.iaInherentSubmitFlag;
          this.isIAManager = this.allInherentFlagsYes && iaFlag !== 'Y';
          if (this.admoRiskAssessmentCreateDetails?.poInherentSubmitButtonFlag === 'Y') {
            this.isBusinessOwner = true;
          } if (this.admoRiskAssessmentCreateDetails?.poInherentSubmitFlag === 'Y'
            && this.admoRiskAssessmentCreateDetails?.iaInherentSubmitFlag === 'Y') {
            this.isBusinessOwner = false;
          }
        }
      },
      error: (err) => {
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal(err.error.errorMsg));
        this.loading = false;
      },
    });
  }

  get allInherentFlagsYes(): boolean {
    return this.gridInherentList.length > 0 && this.gridInherentList.every((item: any) => item.inherentFlag === 'Y');
  }

  public inherentRiskFormControl(riskAssessmentId: any): void {
    this.admoService.inherentRiskCreateDetails.next(riskAssessmentId);
    this.isInherentFormControl = true;
    this.dialogBoxTitle = this.ewsNotificationService.getTranslatedMessageSplit(
      `admo.risk.assessment.perform.risk.inherent`,
      riskAssessmentId.aeRiskId
    );
  }




  public cancelInherentRisk(): void {
    this.isInherentFormControl = false;
  }

  public addSumbitWorkflow(): void {
    let json = {
      assessmentId: this.admoRiskAssessmentCreateDetails?.aeRiskAssessmentId,
      aeRiskStage: "INHERENT_RISK"
    }
    this.isIAManagerDisabled = true;
    this.admoService.workFlowIAManager(json).subscribe({
      next: (response) => {
        if (response.status === "Success") {
          this.router.navigate(["/side-navbar", "admo-perform-risk-assessment"]);
          // if (this.isBusinessOwner) {
          //   this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('admo.risk.assessment.submit.business.manager.workflow'));
          // } else {
          //   this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('admo.risk.assessment.submit.ia.manager.workflow'));
          // }
          this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal(response.result.statusAfter));
        }
      },
      error: (err) => {
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal(err.error.errorMsg));
        this.isIAManagerDisabled = false;
      },
    });
  }

}
