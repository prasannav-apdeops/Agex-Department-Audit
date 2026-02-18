import { Component, OnInit } from '@angular/core';
import { AdmoRCSAService } from '../admo-service/admo-rcsa.service';

@Component({
  selector: 'grc-admo-perform-risk-details',
  templateUrl: './admo-perform-risk-details.component.html',
  styleUrls: ['./admo-perform-risk-details.component.scss']
})
export class AdmoPerformRiskDetailsComponent implements OnInit {

  public admoRiskAssessmentCreateDetails: any;
  public isResidualTab: boolean = true;
  public isActionPlanTab: boolean = false;
  constructor(private admoService: AdmoRCSAService,) { }

  ngOnInit(): void {
    this.admoRiskAssessmentCreateDetails = this.admoService.admoRiskAssessmentCreateDetails;
    const details = this.admoRiskAssessmentCreateDetails;
    this.isResidualTab = details?.iaInherentSubmitButtonFlag === 'Y' && details?.iaResidualSubmitButtonFlag === 'Y'?false :true;
    this.isActionPlanTab= details?.finalApproverSubmitFlag === 'Y' && details?.finalApproverSubmitButtonFlag === 'Y'?true :false;
  }

  public onTabSelect(event: any): void {
    if (event.index === 1) {
      this.admoService.inherentRiskFormCancel.next(false);
    } else if (event.index === 2) {
      this.admoService.ResidualRiskFormCancel.next(false);
    }
  }

}
