import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuditPlan } from 'src/app/audit-management/models/audit-plan';
import { AuditService } from 'src/app/audit-management/services/audit.service';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { JwtTokenService } from 'src/app/services/jwt-token.service';

@Component({
  selector: 'grc-view-edit-details',
  templateUrl: './view-edit-details.component.html',
  styleUrls: ['./view-edit-details.component.scss']
})
export class ViewEditDetailsComponent {
  gridData: any;
  edit=false;
  historyUrl: any;
  keyRisk: any='';
  preliminaryAuditScope: any='';

  isAuditMakerR: boolean = false;
  isAuditMakerW: boolean = false;

  isAuditCheckerR: boolean = false;
  isAuditCheckerW: boolean = false;
  auditPlanData: AuditPlan;
  
  public disSave: boolean = false;
  
  constructor(public service:AuditService,public router:Router,private ewsNotificationService: EwsNotificationService){
    this.gridData=[this.service.detailAuditId];
    this.keyRisk=this.service.detailAuditId.keyRisks;
    this.preliminaryAuditScope=this.service.detailAuditId.preliminaryAuditScope;
    this.historyUrl=this.service.routingPath;
    this.auditPlanData = this.service.auditPlan;
  }

  ngOnInit(): void {
    this.enableRoles();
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

  editPage(){
    this.edit=true;
  }
  cancelPage(){
    this.edit=false
    this.keyRisk=this.service.detailAuditId.keyRisks;
    this.preliminaryAuditScope=this.service.detailAuditId.preliminaryAuditScope;
  }
  

redirect(){
  this.router.navigate(["/side-navbar", "map-created-audit-plan"], {
    queryParams: {
      fy:this.historyUrl.fy,
      srNo: this.historyUrl.srNo,
      masterAuditPlanId: this.historyUrl.masterAuditPlanId,
      tab:'detail'
    }
  })

}
update(){
  this.disSave = true;
  if(this.preliminaryAuditScope.length>0&& this.keyRisk.length>0){
  this.edit=true;
  let data={
    "aeid":this.service.detailAuditId && this.service.detailAuditId.aeid ,
    "keyRisks": this.keyRisk,
    "srNo": this.service.detailAuditId.srNo,
    "preliminaryAuditScope": this.preliminaryAuditScope,
    "stageWiseBreakUp": {
      "srNo":this.service.detailAuditId.stgSrNo,
    }
  }
  this.service.updateDetail(this.historyUrl.srNo,data).subscribe((res:any)=>{
    if(res && res['result']){
      this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('itrisk.management.common.saved/updatedsuccessfully'));
      this.disSave = false;
      this.redirect();
    }
  },err=>{
      this.disSave = false;
      this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('itrisk.management.common.errorwhilesaving/updating'))
  })
} else{
    this.disSave = false;
    this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('admo.detailed.audit.sumary.warning'))
}
}
}
