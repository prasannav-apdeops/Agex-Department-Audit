import { Component, Input, OnInit } from '@angular/core';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { ThresholdService } from '../../services/threshold.service';
import { ThresholdDefinition } from '../../models/kri';
import { Router } from '@angular/router';
import { JwtTokenService } from '../../../services/jwt-token.service';

@Component({
  selector: 'grc-threshold-definition-lulu',
  templateUrl: './threshold-definition-lulu.component.html',
  styleUrls: ['./threshold-definition-lulu.component.scss']
})
export class ThresholdDefinitionLuluComponent implements OnInit {
  @Input() kriId: any;
  @Input() kriUniqueId: any;
  public thresholdForm: UntypedFormGroup;
  public dropDownValues: any;
  public viewPage: boolean = false;
  public kriThresholdDataCollection: any;
  public kriThresholdMeasuringScaleValues: any;
  public kriThresholdTypeValues: any;
  public thresholdDefinition: ThresholdDefinition;
  public showBtn: boolean = false;
  public thresholdDefId: number;
  public numberPattern = /^(?!-0(\.0+)?$)-?(0|[1-9]\d*)(\.\d+)?$/;
  public customError: string;
  public showCustomError: boolean = false;
  public btnDisable: boolean = false;
  public hasWriteAccess: boolean = false;

  constructor(private fb: UntypedFormBuilder,
    private thresholdService: ThresholdService,
    private ewsNotificationService: EwsNotificationService, private router: Router) { }

  ngOnInit(): void {
    this.createForm();
    this.loadDropdown();
    this.getThreshold();
    this.hasWritePermission();
  }

  public loadDropdown(): void {
    this.thresholdService.getAllDropDownValues().subscribe(
      res => {
        this.dropDownValues = res.result;
        this.kriThresholdDataCollection = this.dropDownValues.kriThresholdDataCollection;
        this.kriThresholdMeasuringScaleValues = this.dropDownValues.kriThresholdMeasuringScale;
        this.kriThresholdTypeValues = this.dropDownValues.kriThresholdType;

      });
  }
  public createForm() {
    this.thresholdForm = this.fb.group({
      dataCollection: new UntypedFormControl('', Validators.required),
      measurementDesc: new UntypedFormControl('', Validators.required),
      threshold: new UntypedFormControl('', Validators.required),
      measuringScale: new UntypedFormControl('', Validators.required),
      warningLevel: new UntypedFormControl('', [Validators.required,Validators.pattern(this.numberPattern)]),
      escalationLevel: new UntypedFormControl('', [Validators.required, Validators.pattern(this.numberPattern)]),
    });
  }

  public setValuesToFields(thresholdDefinition: ThresholdDefinition): void {
    this.thresholdForm.controls['dataCollection'].setValue(thresholdDefinition.dataCollection);
    this.thresholdForm.controls['measurementDesc'].setValue(thresholdDefinition.measurementDesc);
    this.thresholdForm.controls['threshold'].setValue(thresholdDefinition.threshold);
    this.thresholdForm.controls['measuringScale'].setValue(thresholdDefinition.measuringScale);
    this.thresholdForm.controls['warningLevel'].setValue(thresholdDefinition.warningLevel);
    this.thresholdForm.controls['escalationLevel'].setValue(thresholdDefinition.escalationLevel);
  }
  public hasWritePermission() {
    let roles = ["ROLE_CKRI_W_ERM"];
    this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
  }

  onCanceBtnClick() {
    this.thresholdForm.reset();
    this.router.navigate(["/side-navbar", "kri"]);
  }
  public valueChangeThreshold(value: any): void {
    if (value) {
      this.thresholdForm.controls.warningLevel.setValue('');
      this.thresholdForm.controls.escalationLevel.setValue('');
    }
  }
  public valueChange(value: any): void {
    let baseValue2 = this.thresholdForm.get('warningLevel').value;
    let value1 = this.thresholdForm.get('threshold').value;
    let value2 = parseFloat(baseValue2)
    let value3 = parseFloat(value);

    switch (value1) {
      case '>':
        if (value2 > value3) {
          this.showCustomError = true;
          this.customError = "Value entered to be more than Warning level";
        } else {
          this.showCustomError = false;
        }
        break;
      case '<':
        if (value2 < value3) {
          this.showCustomError = true;
          this.customError = "Value entered to be less than Warning level";
        } else {
          this.showCustomError = false;
        }
        break;
      case '=':
        if (value2 == value3) {
          this.showCustomError = true;
          this.customError = "Values in Warning and Escalation level cannot be same";
        } else {
          this.showCustomError = false;
        }
        break;
      case '>=':
        if (value2 >= value3) {
          this.showCustomError = true;
          this.customError = "Value entered to be more than Warning level";
        } else {
          this.showCustomError = false;
        }
        break;
      case '<=':
        if (value2 <= value3) {
          this.showCustomError = true;
          this.customError = "Value entered to be less than Warning level";
        } else {
          this.showCustomError = false;
        }
        break;
      default:
        this.showCustomError = false;
    }
  }

  public getThreshold() {
    this.thresholdService.getThresholdDefinitionByKri(this.kriId).subscribe(
      res => {
        this.thresholdDefinition = res.result;
        if (res.result) {
          this.viewPage = true;
        } else {
          this.viewPage = false;
        }
      });
  }

  public saveThreshold(val) {
    if (this.thresholdForm.valid) {
      this.thresholdDefinition = this.thresholdForm.value;
      this.thresholdDefinition.kriId = this.kriId;
      this.thresholdDefinition.kriUniqueId = this.kriUniqueId;
      if (val == 'save') {
        this.btnDisable = true;
        this.thresholdService.createThresholdDefinition(this.thresholdDefinition).subscribe(
          res => {
            this.ewsNotificationService.showNotification("Threshold Created");
            this.btnDisable = false;
            this.getThreshold();
          },
          err => {
          },
          () => {
            this.viewPage = true;
            this.showBtn = true;
          }
        );
      } else {
        this.btnDisable = true;
        //this.thresholdDefinition.thresholdDefId = this.thresholdDefId;
        this.thresholdService.updatThreshold(this.thresholdDefinition, this.kriId).subscribe(
          res => {
            this.ewsNotificationService.showNotification("Threshold Updated");
            this.btnDisable = false;
            this.getThreshold();
          },
          err => {
          },
          () => {
            this.viewPage = true;
          }
        );
      }
    } else {
      this.thresholdForm.markAllAsTouched();
    }

  }

  public editThreshold() {
    this.viewPage = false;
    this.showBtn = true;
    this.setValuesToFields(this.thresholdDefinition)
  }

}
