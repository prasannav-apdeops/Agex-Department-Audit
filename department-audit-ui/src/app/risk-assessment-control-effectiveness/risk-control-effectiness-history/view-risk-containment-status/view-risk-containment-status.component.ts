import { Component, Input, OnInit } from '@angular/core';
import { RiskAssessmentControlService } from '../../service/risk-assessment.control.service';
import { JwtTokenService } from 'src/app/services/jwt-token.service';

@Component({
  selector: 'grc-view-risk-containment-status',
  templateUrl: './view-risk-containment-status.component.html',
  styleUrls: ['./view-risk-containment-status.component.scss']
})
export class ViewRiskContainmentStatusComponent implements OnInit {
  @Input() public risk: any;
  public riskContainmentStatus: any;
  public isClosed = false;
  public uploadedFiles: any;
  public showFileDiv: boolean = false;
  public hasWriteAccess = false;

  constructor(
    private riskAssessmentService: RiskAssessmentControlService,
  ) { }

  ngOnInit(): void {
    this.getRiskContainmentStatusParticular();
    this.hasWritePermission();

  }


  public getRiskContainmentStatusParticular() {
    this.riskAssessmentService.riskRegisterAssessment.subscribe((res: any) => {
        if (res) {
        this.riskContainmentStatus = res.containmentStatusDto;
        this.isClosed = this.riskContainmentStatus.riskStatus == 'Closed' ? false : true;
        this.riskAssessmentService.getAttachments(this.riskContainmentStatus?.itriskId).subscribe(
          res => {
            let getfiles = res.result;
            this.uploadedFiles = getfiles;
            if (this.uploadedFiles?.length > 0) {
              this.showFileDiv = true
            } else {
              this.showFileDiv = false
            }
          });
      }
    }, err => {

    });
  }

  public hasWritePermission() {
    let roles = ["ROLE_CRA_W_ERM"];
    this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
  }
}
