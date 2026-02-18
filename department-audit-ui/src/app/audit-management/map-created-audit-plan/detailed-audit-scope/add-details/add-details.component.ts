import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuditService } from 'src/app/audit-management/services/audit.service';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';

@Component({
  selector: 'grc-add-details',
  templateUrl: './add-details.component.html',
  styleUrls: ['./add-details.component.scss']
})
export class AddDetailsComponent {
  gridData: any;
  historyUrl:any;
  keyRisk:any='';
  preliminaryAuditScope:any='';
  public disSave: boolean = false;

  constructor(public service:AuditService,public router:Router,private ewsNotificationService: EwsNotificationService){
    this.gridData=[this.service.detailAuditId];
    this.historyUrl=this.service.routingPath;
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
  save(){
    this.disSave = true;
    console.log(this.keyRisk.length)
    if(this.keyRisk.length>0 && this.preliminaryAuditScope.length>0 && this.keyRisk.length<8000 && this.preliminaryAuditScope.length<8000){
    let data={
      "aeid":this.service.detailAuditId && this.service.detailAuditId.aeid ,
      "keyRisks": this.keyRisk,
      "preliminaryAuditScope": this.preliminaryAuditScope,
      "stageWiseBreakUp": {
        "srNo":this.service.detailAuditId.stgSrNo,
      }
    }
    this.service.saveDetail(this.historyUrl.srNo,data).subscribe((res:any)=>{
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
    this.disSave = false
    this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('admo.detailed.audit.sumary.warning'))
  }
}

}
