import { Component, OnInit, ViewChild, HostListener, Input } from '@angular/core';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { RiskQuantification } from '../model/risk-assessment-control';
import { RiskAssessmentControlService } from '../service/risk-assessment.control.service';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';
import { JwtTokenService } from 'src/app/services/jwt-token.service';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'grc-risk-quantification',
  templateUrl: './risk-quantification.component.html',
  styleUrls: ['./risk-quantification.component.scss']
})
export class RiskQuantificationComponent implements OnInit {

  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
  public RiskQuantificationForm: UntypedFormGroup;
  public formGroup: UntypedFormGroup;
  public riskQuantification: RiskQuantification;
  public hasWriteAccess: boolean = false;
  public editable: boolean = false;
  public viewPage: boolean = false;
  public inherantRiskRating: any;
  public itriskId: any;
  public isDisabledSave = false;
  public riskScoreValue: any;
  public InherantRiskClassValue: any;
  public isPeriodicFlow = false;
  public riskQunatificationHistory: any;
  public isPerviousResponseQuantification = false;
  public isCancelBtn = false;

  @Input() riskJson: any;
  public liklyhoodList: any = [
    { text: '1-Rare', value: '1' },
    { text: '2-Unlikely', value: '2' },
    { text: '3-Possible', value: '3' },
    { text: '4-Likely', value: '4' },
    { text: '5-Very Likely', value: '5' },
  ];

  public impactList: any = [
    { text: '1-Negligible', value: '1' },
    { text: '2-Low', value: '2' },
    { text: '3-Moderate', value: '3' },
    { text: '4-High', value: '4' },
    { text: '5-Critical', value: '5' },
  ];
  public isApprove = true;
  public periodicParams: string;
  public isPreviousApprove = false;
  constructor(private fb: UntypedFormBuilder,
    private riskAssessmentService: RiskAssessmentControlService,
    private ewsNotificationService: EwsNotificationService,
    private activatedRoute: ActivatedRoute,

  ) {
    this.activatedRoute.queryParams.subscribe((params: any) => {
      if (params.approve === 'true' ) {
        this.isApprove = false;
        this.viewPage = true;
        this.isPreviousApprove = true;
      }else  if (params.controleffectiveness === 'true') {
        this.isApprove = false;
        this.viewPage = true;
        this.isPreviousApprove = false;
      }
       else if (params.periodicrisk === 'true') {
        this.periodicParams = params.periodicrisk;
        this.isPeriodicFlow = true;
        this.isApprove = true;
      }
    });
  }

  ngOnInit(): void {
    this.createForm();
    this.itriskId = this.riskJson.itriskId;
    console.log('>>>', this.riskJson)
    this.getRiskQuantificationParticular(this.itriskId);
    if (this.isPeriodicFlow ||this.isPreviousApprove && this.riskJson.periodicAssessmentFlag ==='Y' ) {
      this.getRiskQuantificationHistory(this.itriskId);
    }
    this.hasWritePermission();
  }

  public createForm() {
    this.RiskQuantificationForm = this.fb.group({
      likelihoodScore: new UntypedFormControl(null, Validators.required),
      impactScore: new UntypedFormControl(null, Validators.required),
      riskConsiquences: new UntypedFormControl(null, Validators.required),
      riskOwner: new UntypedFormControl(null),
      riskAppetite: new UntypedFormControl(null),
    });
  }



  public liklyhoodChange() {
    this.RiskQuantificationForm.controls['impactScore'].reset();
    this.inherantRiskRating = ''
    this.riskScoreValue = '';
    this.InherantRiskClassValue = '';
  }


  public impactChange() {
    let val1 = (this.RiskQuantificationForm.get('likelihoodScore').value).charAt(0);
    let val2 = (this.RiskQuantificationForm.get('impactScore').value).charAt(0);
    let val3 = val1 * val2
    this.riskScoreValue = val3;
    if (val3 >= 1 && val3 <= 5) {
      this.inherantRiskRating = 'Low';
      this.InherantRiskClassValue = 1;
    }
    else if (val3 >= 6 && val3 <= 10) {
      this.inherantRiskRating = 'Medium';
      this.InherantRiskClassValue = 2;
    }
    else if (val3 >= 11 && val3 <= 15) {
      this.inherantRiskRating = 'Medium High';
      this.InherantRiskClassValue = 3;
    }
    else {
      this.inherantRiskRating = 'High';
      this.InherantRiskClassValue = 4;
    }
  }

  public cancel() {

  }
  public getRiskQuantificationParticular(itriskId: any) {
    this.riskAssessmentService.getRiskQuantificationParticular(itriskId).subscribe(res => {
      if (res.result) {
        this.riskQuantification = res.result
        this.isDisabledSave = false;
        this.saveUpdateText = 'itrisk.management.common.edit';
        this.setValuesToFields(res.result);
        this.viewPage = true;
        this.isCancelBtn = false;
        this.tabChange();

      }
    }, err => {

    });
  }

  public saveUpdateText: any = 'itrisk.management.common.save';

  public addRiskQuantification() {
    let QuantificationForm = this.RiskQuantificationForm.value;
    if (this.RiskQuantificationForm.valid) {
      if (this.saveUpdateText == 'itrisk.management.common.save') {
        let riskQuantification: RiskQuantification = new RiskQuantification();
        riskQuantification.itriskId = this.itriskId;
        riskQuantification.likelihoodScore = QuantificationForm.likelihoodScore;
        riskQuantification.impactScore = QuantificationForm.impactScore;
        riskQuantification.riskScore = this.riskScoreValue;
        riskQuantification.inherentRiskClass = this.InherantRiskClassValue;
        riskQuantification.riskAppetite = QuantificationForm.riskAppetite;
        riskQuantification.inherentRiskLevel = this.inherantRiskRating;
        riskQuantification.riskConsiquences = QuantificationForm.riskConsiquences;
        riskQuantification.riskOwner = QuantificationForm.riskOwner;
        this.isDisabledSave = true;
        this.riskAssessmentService.addRiskQuantification(riskQuantification).subscribe((res: any) => {
          this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('itrisk.management.risk.register.it.risk.Quantification.create'));
          this.getRiskQuantificationParticular(this.itriskId)
          this.isDisabledSave = false;
          this.tabChange();
        }, err => {
          this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('itrisk.management.risk.register.it.risk.Quantification.errer'));
          this.isDisabledSave = false;
        });
      } else if (this.saveUpdateText == 'itrisk.management.common.edit') {
        this.setValuesToFields(this.riskQuantification);
        this.viewPage = false;
        this.isDisabledSave = false;
        this.isCancelBtn = true;
        this.saveUpdateText = 'itrisk.management.risk.register.tab.risk.analysis.edit';
      } else if (this.saveUpdateText == 'itrisk.management.risk.register.tab.risk.analysis.edit') {
        let riskQuantificationModify: RiskQuantification = new RiskQuantification();
        riskQuantificationModify.quantificationId = this.riskQuantification.quantificationId,
          riskQuantificationModify.itriskId = this.riskQuantification.itriskId,
          riskQuantificationModify.likelihoodScore = QuantificationForm.likelihoodScore;
        riskQuantificationModify.impactScore = QuantificationForm.impactScore;
        riskQuantificationModify.riskScore = this.riskScoreValue;
        riskQuantificationModify.inherentRiskClass = this.InherantRiskClassValue;
        riskQuantificationModify.riskAppetite = QuantificationForm.riskAppetite;
        riskQuantificationModify.inherentRiskLevel = this.inherantRiskRating;
        riskQuantificationModify.riskConsiquences = QuantificationForm.riskConsiquences;
        riskQuantificationModify.riskOwner = QuantificationForm.riskOwner;
        riskQuantificationModify.quantificationFlag = this.riskQuantification.quantificationFlag;
        riskQuantificationModify.quantificationStatus = this.riskQuantification.quantificationStatus;
        riskQuantificationModify.mappingId = this.riskQuantification.mappingId;
        this.isDisabledSave = true;
        this.riskAssessmentService.modifyRiskQuantification(riskQuantificationModify).subscribe((res: any) => {
          this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('itrisk.management.risk.register.it.risk.Quantification.update'));
          this.getRiskQuantificationParticular(this.itriskId)
          if (this.periodicParams === 'true') {
            this.getRiskQuantificationHistory(this.itriskId);
          }
          this.tabChange();
        }, err => {
          this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('itrisk.management.risk.register.it.risk.Quantification.errer.update'));
          this.isDisabledSave = false;
        });
      }
    } else {
      this.RiskQuantificationForm.markAllAsTouched();
    }
  }

  public tabChange(): void {
    let json: any = {
      tab: 'Risk Analysis'
    }
    this.riskAssessmentService.tabActive.next(json);
  }

  public setValuesToFields(riskQuantification: RiskQuantification): void {
    this.RiskQuantificationForm.controls['likelihoodScore'].setValue(riskQuantification.likelihoodScore);
    this.RiskQuantificationForm.controls['impactScore'].setValue(riskQuantification.impactScore);
    this.riskScoreValue = riskQuantification.riskScore;
    this.InherantRiskClassValue = riskQuantification.inherentRiskClass;
    this.RiskQuantificationForm.controls['riskAppetite'].setValue(riskQuantification.riskAppetite);
    this.inherantRiskRating = riskQuantification.inherentRiskLevel;
    const Consiquences = riskQuantification.riskConsiquences == undefined ? '' : riskQuantification.riskConsiquences;
    const Owner = riskQuantification.riskOwner == undefined ? '' : riskQuantification.riskOwner;
    this.RiskQuantificationForm.controls['riskConsiquences'].setValue(Consiquences);
    this.RiskQuantificationForm.controls['riskOwner'].setValue(Owner);
  }

  public cancelQuantification(): void {
    this.isDisabledSave = true;
    this.getRiskQuantificationParticular(this.itriskId);
    if (this.periodicParams === 'true') {
      this.isPeriodicFlow = true;
      this.isApprove = false;
    }
  }

  public hasWritePermission() {
    let roles = ["ROLE_CRA_W_ERM"];
    this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
  }


  public getRiskQuantificationHistory(itriskId: any) {
    this.riskAssessmentService.getRiskQuantificationHistory(itriskId).subscribe(res => {
      console.log('test,res', res)
      if (res.result.length > 0) {
        this.riskQunatificationHistory = res.result[0];
        this.isPerviousResponseQuantification = true;
        this.isApprove = false;
        this.isPeriodicFlow = this.isPreviousApprove ? false : true;
      }
    }, err => {
    });
  }

  public addAssess(): void {
    this.isApprove = true;
    this.isPeriodicFlow = false;
    this.isCancelBtn = true;
    this.viewPage = false;
    this.saveUpdateText = 'itrisk.management.risk.register.tab.risk.analysis.edit'
  }

}
