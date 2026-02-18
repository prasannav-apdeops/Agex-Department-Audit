import { Component, Input, OnInit } from '@angular/core';
import { RiskAssessmentControlService } from '../../service/risk-assessment.control.service';
import { BehaviorSubject } from 'rxjs';

@Component({
  selector: 'grc-view-risk-quantification',
  templateUrl: './view-risk-quantification.component.html',
  styleUrls: ['./view-risk-quantification.component.scss']
})
export class ViewRiskQuantificationComponent implements OnInit {
  @Input() public risk: any;
  public riskQuantification: any;
  public inherantRiskRating: any;
  constructor(
    private riskAssessmentService: RiskAssessmentControlService,

  ) { }

  ngOnInit(): void {
    console.log(this.risk)
    let itRiskID = this.risk?.mappingId == 0 ? this.risk?.itriskId : this.risk?.mappingId;
    this.getRiskQuantificationParticular(itRiskID);
  }

  public getRiskQuantificationParticular(itriskId: any) {
    this.riskAssessmentService.riskRegisterAssessment = new BehaviorSubject('');
    this.riskAssessmentService.getFindRiskRegisterAssessment(itriskId).subscribe(res => {
      if (res.result) {
        this.riskAssessmentService.riskRegisterAssessment.next(res.result)
        this.riskQuantification = res?.result?.quantificationDto;
        this.inherantRiskRating = this.riskQuantification.inherentRiskLevel;
      }
    }, err => {
    });
  }


}
