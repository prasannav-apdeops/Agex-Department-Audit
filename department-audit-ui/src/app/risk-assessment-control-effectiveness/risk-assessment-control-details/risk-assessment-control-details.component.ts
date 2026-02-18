import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { RiskAssessmentControlService } from '../service/risk-assessment.control.service';
import { CreateRiskAssessmentControlDetails } from '../model/risk-assessment-control';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'grc-risk-assessment-control-details',
  templateUrl: './risk-assessment-control-details.component.html',
  styleUrls: ['./risk-assessment-control-details.component.scss']
})
export class RiskAssessmentControlDetailsComponent implements OnInit {
  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
  public createAssessmentDetails: CreateRiskAssessmentControlDetails;
  public riskAssessmentDetails: any = [];
  public loading = false;
  public minGridHeight = "50px";
  public maxGridWidth: any;
  public riskJson: any;
  public isRiskAnalysisTab = true;
  public isRiskContainmentTab = true;
  public isApproveRejectBtn = false;
  public approveRejectJson: any;
  public approveRejectBtn: string;
  public approveRejectText: string;
  public isApproveReject = false;
  public approveRejectTextHeader: string;
  public isApproveRejectPopupBtn = false;
  public remarksApprovalReject: any;
  public approvedRejectHistory: any;
  public isApproveRejectParams = false;
  public isPeriodicFlow = false;
  public isApproveParams = false;
  public controlEffectiveParam: any;
  constructor(private riskAssessmentService: RiskAssessmentControlService,
    private activatedRoute: ActivatedRoute,
    private router: Router) {
    this.activatedRoute.queryParams.subscribe((params: any) => {
      this.controlEffectiveParam = params.controleffectiveness
      if (params.approve == 'true' || params.controleffectiveness == 'true') {
        this.isApproveRejectParams = true;
        this.isApproveParams = params.approve == 'true' ? true : false;
      } else if (params.periodicrisk === 'true') {
        this.isPeriodicFlow = true;
      }
    });

  }

  ngOnInit(): void {
    this.initilization();
  }


  public initilization(): void {
    this.getScreenSize();
    this.loadRiskAssessmentDetails();
  }


  public loadRiskAssessmentDetails(): void {
    this.riskAssessmentService.tabActive.subscribe((response: any) => {
      if (response.tab === 'Risk Analysis') {
        this.isRiskAnalysisTab = false;
      } if (response.tab === 'Risk Containment') {
        this.isRiskContainmentTab = false;
      }
    });
    this.createAssessmentDetails = this.riskAssessmentService.riskControlInformation;
    if (this.createAssessmentDetails.quantificationFlag === 'Y') {
      this.isRiskAnalysisTab = false;
    } if (this.createAssessmentDetails.analysisClassificationFlag === 'Y') {
      this.isRiskContainmentTab = false;
    }
    console.log('res', this.createAssessmentDetails)
    if (this.createAssessmentDetails) {
      this.riskJson = this.createAssessmentDetails;
      if (this.riskJson.approvalInitStatus === 'Submitted' && this.isApproveRejectParams) {
        this.isApproveRejectBtn = true;
      }
      this.loading = true;
      this.riskAssessmentDetails = [];
      this.riskAssessmentService.getParticularRiskDetails(this.createAssessmentDetails.itriskId).subscribe((riskDetails: any) => {
        this.riskAssessmentDetails.push(riskDetails.result);
        this.loading = false;
      }, err => {
        this.loading = false;
      });
    }

    if (this.isApproveRejectParams) {
      this.loadApprovalRject();
    }

  }


  public cancelPage(): void {
    if (this.controlEffectiveParam == 'true') {
      this.router.navigate(["/side-navbar", "control-effectiveness-risk-assessment-grid"]);
    }else if (this.isPeriodicFlow) {
      this.router.navigate(["/side-navbar", "perform-periodic-risk-assessment-control-grid"]);
    }else if (this.isApproveParams) {
      this.router.navigate(["/side-navbar", "approval-risk-assessment-control-grid"]);
    }  else {
      this.router.navigate(["/side-navbar", "create-risk-assessment-control"]);
    }
    

  }



  /**changes the grid width based on screen size**/
  @HostListener('window:resize', ['$event'])
  public getScreenSize() {
    let width = window.innerWidth;
    this.maxGridWidth = width - 150 + "px";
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


  public approveReject(type: any): void {
    this.isApproveReject = true;
    if (type === 'Approve') {
      this.approveRejectBtn = this.riskAssessmentService.getLangVal('itrisk.management.common.approve');
      this.approveRejectText = this.riskAssessmentService.getLangVal('itrisk.management.risk.approve.reason');
      this.approveRejectTextHeader = this.riskAssessmentService.getLangVal('itrisk.management.risk.accept.assessment');
      this.approveRejectJson = {
        "itRiskUniqueId": this.createAssessmentDetails.itriskUniqueId.toString(),
        "itRiskId": this.createAssessmentDetails.itriskId.toString(),
        // approvalLevel: this.createAssessmentDetails.approvalLevel,
        "approvalLevel": 'L1',
        "approvalStatus": 'Approved',
      }
    } else {
      this.approveRejectBtn = this.riskAssessmentService.getLangVal('itrisk.management.common.reject');
      this.approveRejectText = this.riskAssessmentService.getLangVal('itrisk.management.risk.reject.reason');
      this.approveRejectTextHeader = this.riskAssessmentService.getLangVal('itrisk.management.risk.reject.assessment');
      this.approveRejectJson = {
        "itRiskUniqueId": this.createAssessmentDetails.itriskUniqueId.toString(),
        "itRiskId": this.createAssessmentDetails.itriskId.toString(),
        "approvalLevel": 'L1',
        "approvalStatus": 'Rejected',
      }
    }
  }

  public closeApproveReject(): void {
    this.isApproveReject = false;
    this.remarksApprovalReject = null;

  }



  public approveRejectRisk(): void {
    this.isApproveRejectPopupBtn = true;
    const finalJson = Object.assign({ "comments": this.remarksApprovalReject }, this.approveRejectJson)
    this.riskAssessmentService.approveRejectRisk(finalJson).subscribe((riskDetails: any) => {
      console.log(riskDetails)
      this.isApproveReject = false;
      this.isApproveRejectPopupBtn = false;
      this.router.navigate(['/side-navbar/approval-risk-assessment-control-grid']);
    }, err => {
      this.isApproveRejectPopupBtn = false;
    });
  }



  public loadApprovalRject(): void {
    let json = {
      itRiskUniqueId: this.riskJson.itriskUniqueId,
      itRiskId: this.riskJson.itriskId,
      remarks: 'Submit for Approval'
    }
    this.riskAssessmentService.approvalRejectHistory(json).subscribe((approvalReject: any) => {
      this.approvedRejectHistory = approvalReject;
    }, err => {
    });
  }


}
