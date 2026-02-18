import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { JwtTokenService } from 'src/app/services/jwt-token.service';
import { AuditService } from '../services/audit.service';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { AuditPlan } from '../models/audit-plan';

@Component({
  selector: 'grc-map-created-audit-plan',
  templateUrl: './map-created-audit-plan.component.html',
  styleUrls: ['./map-created-audit-plan.component.scss']
})
export class MapCreatedAuditPlanComponent {
 
   selectedTabIndex = 0;
   public title: string = "Create Master Audit Plan";
   public masterAuditPlanId: any = null;
   public routerSubscription: Subscription;
   public mappedSrNo: any = null;
   tabOne:boolean=true;
   public mappedFy: any = null;
   public showSubmit = false
   activeTabIndex: number = 0; // Default to first tab

   isAuditMakerR: boolean = false;
   isAuditMakerW: boolean = false;

   isAuditCheckerR: boolean = false;
   isAuditCheckerW: boolean = false;

   showPopUpConfirmationDialog: boolean = false;

   public dialogBoxTitle: string = "master.common.take.deactivate";
   public deleteForm: UntypedFormGroup;

   public isApprove: boolean = null;
   public disblBtn: boolean = null;
   public auditplanData: AuditPlan;
  tabLevel: any;


   constructor(private activatedRoute: ActivatedRoute,
     private ewsNotificationService: EwsNotificationService,
      private auditService: AuditService, 
    private router: Router, private fb: UntypedFormBuilder) { 
      this.routerSubscription = this.activatedRoute.queryParams.subscribe(params => {
        this.mappedFy = params['fy'];
        this.tabOne=params['tab']=='detail'?false:true;
        this.mappedSrNo = params['srNo'];
        this.masterAuditPlanId = params["masterAuditPlanId"];
      });
      this.auditplanData = this.auditService.auditPlan;
    }
   
    ngOnInit() {
      this.onTabSelect(this.activeTabIndex);
      this.enableRoles();
      this.tabStatus()
    }
    tabStatus(){
this.auditService.getTabStatus(this.mappedSrNo).subscribe((res:any)=>{
  if(res){
  this.tabLevel=res['result']
  }
})
    }

    
    // isTabActive(index: number): boolean {
    //   return this.activeTabIndex === index;
    // }

    onTabSelect(e: any): void {
      this.activeTabIndex = e.index;
      if(this.activeTabIndex != 5) {
        // this.showSubmit = true;
         this.showSubmit = false;
      } 
      // if(this.tabOne == false) {
      //   this.showSubmit = true;
      // }
    }
    onShowSubmit(e){
        // if(this.activeTabIndex == 5) {
        this.showSubmit = e;
      // } else {
        // this.showSubmit = false;
      // }
    }

    submitAuditPlan() {
      let payload = {
        srNo: this.mappedSrNo,
        active: 'Y',
        desc: this.auditService.auditPlan.desc,
        fy: this.auditService.auditPlan.fy,
        masterAuditPlanId:this.masterAuditPlanId
      }

      this.auditService.submitAP(payload).subscribe(
        (res) => {
          this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('audit.submitted'));
          this.redirectToAP();
        },
        (error) => {
          this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('audit.error.submitted'));
        },
        () => {
        });
     
    }

    redirectToAP() {
      this.router.navigate(["/side-navbar", "master-audit-plan"], {});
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

    approveAP() {
      this.removeHandler(true);
    }

    rejectAP() {
      this.removeHandler(false);
    }

    confirmStatusChange() {
      const remarksControl = this.deleteForm.get('remarks');
      remarksControl?.markAsTouched();
      remarksControl?.updateValueAndValidity();

      if(this.deleteForm.valid) {
        if(this.isApprove) {
          this.disblBtn = true;
          this.confirmApprove();
        } else {
          this.disblBtn = true;
          this.confirmReject();
        }
      }
    }

    confirmApprove() {
      let remarksObj = {
        remarks: this.deleteForm.get('remarks').value
      }
      
      this.auditService.approveAP(this.mappedSrNo, remarksObj).subscribe(
        (res) => {
          this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('audit.approved'));
          this.redirectToAP();
        },
        (error) => {
          this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('audit.error.approved'));
        },
        () => {
        });
    }


    confirmReject() {
      let remarksObj = {
        remarks: this.deleteForm.get('remarks').value
      }
      this.auditService.rejectAP(this.mappedSrNo, remarksObj).subscribe(
        (res) => {
          this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('audit.rejected'));
          this.redirectToAP();
        },
        (error) => {
          this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('audit.error.rejected'));
        },
        () => {
        });
    }

    public removeHandler(event) {
      this.showPopUpConfirmationDialog = true;
      if (event == true) {
        this.isApprove = true;
        this.dialogBoxTitle = "itrisk.management.common.approve";
      } else {
        this.isApprove = false;
        this.dialogBoxTitle = "itrisk.management.common.reject";
      }
      this.showPopUpConfirmationDialog = true;
      this.createDeleteForm();
    }
    public closeDeleteConfirmationDialog() {
      this.showPopUpConfirmationDialog = false;
    }
  
    // public closeBatchDeleteConfirmationDialog() {
    //   this.showPopUpConfirmationDialog = false;
    // }
    public cancelDelete() {
      this.closeDeleteConfirmationDialog();
    }
  
    public DeleteKRI() {
      this.showPopUpConfirmationDialog = true;
    }
  
    public createDeleteForm() {
      this.deleteForm = this.fb.group({
        remarks: new UntypedFormControl(null, Validators.required),
      });
    }
    getTabStatus(tabname){
      if(this.tabLevel[tabname]=="INCOMPLETED"){
        this.showSubmit=false;
        return true; 
      }else{
          return false;
        }
    }

 }
 