import { Component, OnInit } from '@angular/core';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { Kri } from '../../kri-lulu/models/risk-monitoring';
import { RiskMonitorService } from '../../kri-lulu/services/risk-monitor.service';
import { JwtTokenService } from 'src/app/services/jwt-token.service';
import { AuditService } from '../services/audit.service';
import { AuditPlan } from '../models/audit-plan';

@Component({
  selector: 'grc-create-master-audit-plan',
  templateUrl: './create-master-audit-plan.component.html',
  styleUrls: ['./create-master-audit-plan.component.scss']
})
export class CreateMasterAuditPlanComponent implements OnInit {

  public auditCreationForm: UntypedFormGroup;
  public dropDownValues: any;
  public kri: Kri;
  public auditPlan: AuditPlan;
  public kriNatureValues: any;
  public riskIndicatorTypeValues: any;
  public enterpriseKiValues: any;
  public editable: boolean = false;
  public viewPage: boolean = false;
  public isParmsLoaded: boolean = false;
  public title: string = "admo.master.audit.createMasterAuditPlan";
  public fyList: any;
  public routerSubscription: Subscription;
  public isDisabled = true;
  public kriIdforEdit: any;
  public btnDisable: boolean = false;
  public hasWriteAccess: boolean = false;
  public enterpriseKiChecked: boolean = false;
  public idFetched: boolean = false;
  
  isAuditMakerR: boolean = false;
  isAuditMakerW: boolean = false;

  isAuditCheckerR: boolean = false;
  isAuditCheckerW: boolean = false;

  constructor(private fb: UntypedFormBuilder,
    private riskMonitorService: RiskMonitorService,
    private ewsNotificationService: EwsNotificationService,
    private activatedRoute: ActivatedRoute,
    private router: Router,
    private auditService: AuditService) {
    /**read parametes from router**/
    this.routerSubscription = this.activatedRoute.queryParams.subscribe(params => {
      this.editable = params["editable"] ? JSON.parse(params["editable"]) : false;
      this.viewPage = params["viewPage"] ? JSON.parse(params["viewPage"]) : false;
      this.isParmsLoaded = true;
    });
  }

  ngOnInit(): void {
    this.enableRoles();
    this.createForm();
    this.loadDropdown();
    if (this.editable) {
      this.title = "admo.master.audit.editauditplan";
    } else if (this.viewPage) {
      this.title = "admo.master.audit.viewauditplan";
    }
    if (this.editable || this.viewPage) {
      this.auditPlan = this.auditService.auditPlan;
      this.kriIdforEdit = this.auditPlan.srNo;
      this.setValuesToFields(this.auditPlan);
    }
  }

  public loadDropdown(): void {
    this.riskMonitorService.getAllDropDownValues().subscribe(
      res => {
        this.dropDownValues = res.result;
        this.kriNatureValues = this.dropDownValues.kriNature;
        this.riskIndicatorTypeValues = this.dropDownValues.riskIndicatorType;
        this.enterpriseKiValues = this.dropDownValues.enterpriseKi;
      });

      this.auditService.getAllfyList().subscribe(
        res => {
          this.fyList = res.result;
        }
      )

  }

  public createForm() {
    this.auditCreationForm = this.fb.group({
      srNo: new UntypedFormControl(null),
      masterAuditPlanId: new UntypedFormControl(null),
      desc: new UntypedFormControl(null, Validators.required),
      fy: new UntypedFormControl(null, Validators.required),
      active: new UntypedFormControl('Y'),
      status: new UntypedFormControl('')
    });
  }
  public setValuesToFields(auditPlan: AuditPlan) {
    this.auditCreationForm.controls['srNo'].setValue(auditPlan.srNo);
    this.auditCreationForm.controls['masterAuditPlanId'].setValue(auditPlan.masterAuditPlanId);
    this.auditCreationForm.controls['desc'].setValue(auditPlan.desc);
    this.auditCreationForm.controls['fy'].setValue(auditPlan.fy);
    this.auditCreationForm.controls['active'].setValue(auditPlan.active);
    this.auditCreationForm.controls['status'].setValue(auditPlan.status);
  }

  public onChange(value: any): void {
    console.log(`valueChange ${value}`);
    this.auditPlan = this.auditCreationForm.value;
    if(value) {
      this.auditService.getFetchMasterAuditPlanId(value).subscribe(
        res => {
          this.auditCreationForm.controls['masterAuditPlanId'].setValue(res.result.masterAuditPlanId);
          this.auditCreationForm.controls['srNo'].setValue(res.result.srNo);
          this.auditPlan.masterAuditPlanId = res.result.masterAuditPlanId;
          this.auditPlan.srNo = res.result.srNo;
          this.idFetched = true;
        });
    } else if(!value) {
      this.idFetched = false;
      this.auditCreationForm.value.masterAuditPlanId = null;
    }
  }

  public createAudit() {
    if (this.auditCreationForm.valid) {
      let payload: any = this.auditCreationForm.value
      delete payload.status;
      this.auditPlan = payload;//this.auditCreationForm.value;
      this.btnDisable = true;
      this.auditService.createAuditPlan(this.auditPlan).subscribe(
        (res) => {
          this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('admo.master.management.audit.created.success.msg'));
          this.viewGrid();
          this.btnDisable = false;
        },
        err => {
          this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('admo.master.management.audit.created.error.msg'));
        },
        () => {
          // this.router.navigate(["/side-navbar", "kri"]);
        }
      );
    }
    else {
      this.auditCreationForm.markAllAsTouched();
    }
  }
  public updateAudit() {
    if (this.auditCreationForm.valid) {
      this.auditCreationForm.value;
       if(this.auditCreationForm.value.active == true) {
        this.auditCreationForm.value.active = 'Y';
       } else {
        this.auditCreationForm.value.active = 'N';
       }
      //  this.auditCreationForm.value.status = 'Updated';
      // this.kri.kriId = this.kriIdforEdit;
      this.btnDisable = true;
      let payload: any = this.auditCreationForm.value
      delete payload.status;
      this.auditService.createAuditPlan(payload).subscribe(
        (res) => {
          this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('admo.master.management.audit.updated.success.msg'));
          this.viewGrid();
          this.btnDisable = false;
        },
        err => {
          this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('admo.master.management.audit.updated.error.msg'));
        },
        () => { }
      );
    } else {
      this.auditCreationForm.markAllAsTouched();
    }
  }
  public editRisk() {
    this.editable = true;
    this.viewPage = false;
    this.title = "admo.master.audit.editauditplan";
  }
  public cancel() {
    this.router.navigate(["/side-navbar", "master-audit-plan"]);
  }

  public viewGrid() {
    this.router.navigate(["/side-navbar", "master-audit-plan"]);
  }

  public enableRoles() {
    let mk_R = ["ROLE_RCM_R_MAKER_ERM"];
    let mk_W = ["ROLE_RCM_W_MAKER_ERM"];
    let ch_R = ["ROLE_RCM_R_APPROVER_ERM"];// Approver
    let ch_W = ["ROLE_RCM_W_APPROVER_ERM"];
    this.isAuditMakerR = new JwtTokenService().hasRoles(mk_R);
    this.isAuditMakerW = new JwtTokenService().hasRoles(mk_W);
    this.isAuditCheckerR = new JwtTokenService().hasRoles(ch_R);
    this.isAuditCheckerW = new JwtTokenService().hasRoles(ch_W);
  }

}
