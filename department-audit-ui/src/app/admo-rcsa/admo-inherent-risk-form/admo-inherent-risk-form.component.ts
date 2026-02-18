import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AdmoRCSAService } from '../admo-service/admo-rcsa.service';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { AdmoRiskAssessmentCreateDetails } from '../admo-modal/admo-risk-assessment-control';
import { take } from 'rxjs/operators';
import { UtilityFileService } from '../utils/utility-file.service';

@Component({
  selector: 'grc-admo-inherent-risk-form',
  templateUrl: './admo-inherent-risk-form.component.html',
  styleUrls: ['./admo-inherent-risk-form.component.scss']
})
export class AdmoInherentRiskFormComponent implements OnInit {
  public isAddViewInherentRisk: boolean = false;
  public isInherentFormControl = false;
  public isLikelihoodRating = false;
  public isImpactRating = false;
  public inherentRiskForm: FormGroup;
  public isEditInherentRisk: boolean = false;
  public isSaveUpdate: boolean = false;
  public saveUpdateText: string = "admo.master.management.save";
  public isSaveUpdateDisable = false;
  public riskLevel: string;
  public inherentRiskDetails: any;
  public admoRiskAssessmentCreateDetails: any = AdmoRiskAssessmentCreateDetails;
  public viewInherentList: any;
  public isInherentView = false;
  constructor(private fb: FormBuilder,
    private admoService: AdmoRCSAService,
    private ewsNotificationService: EwsNotificationService,
        private utilityFile: UtilityFileService
    
  ) {

  }

  ngOnInit(): void {
    this.loadInherentDetails();
    this.loadInherentRiskForm();
  }


  loadInherentDetails(): void {
    this.admoService.inherentRiskCreateDetails.pipe(take(1)).subscribe({
      next: (response) => {
        if (!response) return;
        this.inherentRiskDetails = response;
        if (response.inherentFlag === 'Y') {
          this.fetchInherentRisk(response);
        } else {
          this.setupNewInherentRisk();
        }
      },
      error: (err) => this.showError(err)
    });
  }
  
  private fetchInherentRisk(response: any): void {
    const { assessmentId } = this.inherentRiskDetails;
    const { aeInherentId } = response;
    this.admoService.findByInherentRisk(assessmentId, aeInherentId).subscribe({
      next: (res) => {
        if (res.status !== 'Success') return;
        this.viewInherentList = res.result;
        const submitFlag = this.admoService.admoRiskAssessmentCreateDetails.iaInherentSubmitFlag;
        this.isEditInherentRisk = submitFlag === 'Y' || response.isInherentView;
        this.isInherentView = !!response.isInherentView;
      },
      error: (err) => this.showError(err)
    });
  }
  
  private setupNewInherentRisk(): void {
    this.isAddViewInherentRisk = true;
    this.isEditInherentRisk = true;
    this.isSaveUpdate = true;
    this.saveUpdateText = "admo.master.management.save";
  }
  
  private showError(err: any): void {
    const msg = this.ewsNotificationService.getLangVal(err?.error?.errorMsg);
    this.ewsNotificationService.showErrorNotification(msg);
  }
  

  public loadInherentRiskForm(): void {
    this.inherentRiskForm = this.fb.group({
      likelihoodScore: ['', Validators.required],
      likelihoodRating: [''],
      impactScore: ['', Validators.required],
      impactRating: [''],
      riskValue: [''],
      inherentRiskRating: [''],
    })
  }

  public likelihoodValueChange(likelihood: string): void {
    this.isLikelihoodRating = true;
    this.updateRiskForm('likelihoodRating', likelihood, {
      1: 'Rare',
      2: 'Unlikely',
      3: 'Possible',
      4: 'Likely',
      5: 'Almost Certain'
    });
  }

  public impactValueChange(impact: string): void {
    this.isImpactRating = true;
    this.updateRiskForm('impactRating', impact, {
      1: 'Insignificant',
      2: 'Minor',
      3: 'Moderate',
      4: 'Significant',
      5: 'Catastrophic'
    });
  }

  private updateRiskForm(field: 'likelihoodRating' | 'impactRating', value: string, map: { [key: number]: string }): void {
    const mappedValue = map[Number(value)];
    const inherentRisk = this.calculateLikelihoodImpact();
    this.riskLevel = this.getRiskLevel(inherentRisk);
    this.inherentRiskForm.patchValue({
      [field]: mappedValue,
      riskValue: inherentRisk,
      inherentRiskRating: this.riskLevel
    });
  }


 getRiskColorClass(risk: string): string {
    return this.utilityFile.getRiskColorClass(risk);
  }
  

  private getRiskLevel(risk: number): string | undefined {
    if (risk <= 5) return 'Low Risk';
    if (risk === 6) return 'Moderate Risk';
    if (risk === 7) return 'Significant Risk';
    if (risk >= 8) return 'Extreme Risk';
  }

  private calculateLikelihoodImpact(): any {
    let calcuateRiskValue = this.inherentRiskForm.value.likelihoodScore + this.inherentRiskForm.value.impactScore
    return calcuateRiskValue;
  }


  public likelihoodRatingList: number[] = this.generateLikelihoodList(1, 5);
  public generateLikelihoodList(start: number, end: number): number[] {
    return Array.from({ length: end - start + 1 }, (_, i) => (start + i));
  }



  public saveInherentRisk(): void {
    if (!this.inherentRiskForm.valid) {
      this.inherentRiskForm.markAllAsTouched();
      return;
    }

    const { aeRiskDetailId, aeRiskId, aeInherentId, inherentFlag, assessmentId } = this.inherentRiskDetails;
    const basePayload: any = { aeRiskDetailId, aeRiskId };
    const isUpdate = inherentFlag === 'Y';
    if (isUpdate) {
      basePayload.aeInherentId = aeInherentId;
    }
    const finalObject = { ...basePayload, ...this.inherentRiskForm.value };
    this.isSaveUpdateDisable = true;
    const request$ = isUpdate
      ? this.admoService.updateInherentRisk(assessmentId, aeInherentId, finalObject)
      : this.admoService.saveInherentRisk(assessmentId, finalObject);

    const successMessageKey = isUpdate
      ? 'admo.risk.assessment.perform.risk.inherent.update'
      : 'admo.risk.assessment.perform.risk.inherent.create';

    request$.subscribe({
      next: (response) => {
        if (response.status === 'Success') {
          this.cancelInherentRisk();
          this.ewsNotificationService.showNotification(
            this.ewsNotificationService.getLangVal(successMessageKey)
          );
        }
      },
      error: (err) => {
        this.ewsNotificationService.showErrorNotificationLong(
          this.ewsNotificationService.getLangVal(err.error.errorMsg)
        );
      },
    });
  }


  public cancelInherentRisk(): void {
    if (this.isInherentView) {
      this.admoService.ResidualRiskFormCancel.next(true);
    } else {
      this.admoService.inherentRiskFormCancel.next(true);
    }
  }

  public editValue(): void {
    this.isEditInherentRisk = !this.isEditInherentRisk;
    this.isAddViewInherentRisk = !this.isAddViewInherentRisk;
    this.saveUpdateText = "admo.master.management.update";
    this.isSaveUpdate = true;
    this.loadInherentRiskEdit(this.viewInherentList);
  }

  loadInherentRiskEdit(response): void {
    this.inherentRiskForm.patchValue({
      likelihoodScore: parseInt(response.likelihoodScore),
      likelihoodRating: response.likelihoodRating,
      impactScore: parseInt(response.impactScore),
      impactRating: response.impactRating,
      riskValue: response.riskValue,
      inherentRiskRating: response.inherentRiskRating
    });
    this.likelihoodValueChange(response.likelihoodScore);
    this.impactValueChange(response.impactScore);
  }

}
