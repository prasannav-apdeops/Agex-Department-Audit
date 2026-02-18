import { Component, Input } from '@angular/core';
import { DialogRef } from '@progress/kendo-angular-dialog';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { AuditReportService } from '../service/audit-report.service';

@Component({
  selector: 'grc-report-approval-reject-common',
  templateUrl: './report-approval-reject-common.component.html',
  styleUrls: ['./report-approval-reject-common.component.scss']
})
export class ReportApprovalRejectCommonComponent {
  @Input() label:any;
  @Input() riskId:any;
  @Input() title:any;
  @Input() tab:any;
  @Input() fromMaker:boolean=false;
  // @Input() compString:any;
  apiList:any={'ira':'inherent-risk','ca':'control-assessment','wp':'workpaper'}
  statusList:any={'Proceed':'approve','Retry':'reset'}
  cmts:String;
  constructor(private auditReportService: AuditReportService,public dialog : DialogRef,public notification:EwsNotificationService){

  }
  onSave(){
    let url:String;
    let payload: any;
    let notificationmsg: any;
    let finalStatus;
    if(this.tab=='fs'){
        if(this.title=='Decline') {
            url = 'api/rcm/finding/decline';
            payload = {
              "riskIds": [this.riskId],
              'comment': {
                'comment': this.cmts
              }
            };
            notificationmsg = 'The request was declined successfully';
        } else if(this.title=='Accept') {
            url = 'api/rcm/finding/accept';
            payload={
              'riskIds': this.riskId,
              'comment': {
                'comment': this.cmts
              }
            };
            notificationmsg = 'The request was accepted successfully';
        } 
    } else if(this.title == 'Deactivate' || this.title == 'Activate') {
        url = this.title == 'Deactivate' ? 'api/rcm/finding/details/'+this.riskId+'/deactivate' : 'api/rcm/finding/details/'+this.riskId+'/activate';
        payload={"comment":this.cmts};
        notificationmsg = this.title == 'Deactivate' ? 'The request was deactivated successfully' : 'The request was activated successfully.'
    }

    // Draft Report
    if(this.tab=='dr'){
        if(this.title=='Decline') {
            url = 'api/rcm/draft-report/decline';
            payload = {
              "individualAuditPlanSrno": this.riskId,
              'comment': {
                'comment': this.cmts
              }
            };
            notificationmsg = 'The request was declined successfully';
        } else if(this.title=='Accept') {
            url = 'api/rcm/draft-report/accept';
            payload={
              'individualAuditPlanSrno': this.riskId,
              'comment': {
                'comment': this.cmts
              }
            };
            notificationmsg = 'The request was accepted successfully';
        } 
    } 

    // Closing-meeting
    if(this.tab=='cm'){
        if(this.title=='Reject') {
            url = 'api/rcm/closing-meeting/reject';
            payload = {
              "individualAuditPlanSrno": this.riskId,
              'comment': {
                'comment': this.cmts
              }
            };
            notificationmsg = 'The request was rejected successfully';
        } else if(this.title=='Approve') {
            url = 'api/rcm/closing-meeting/approve';
            payload={
              'individualAuditPlanSrno': this.riskId,
              'comment': {
                'comment': this.cmts
              }
            };
            notificationmsg = 'The request was approved and Draft Report submitted to Auditee';
        } 
    } 

    // Management Comments
    if(this.tab=='mgt'){
        if(this.title=='Reject') {
            url = 'api/rcm/management-comments/decline';
            payload = {
              "individualAuditPlanSrno": this.riskId,
              'comment': {
                'comment': this.cmts
              }
            };
            notificationmsg = 'The request was rejected successfully';
        } else if(this.title=='Approve') {
            url = 'api/rcm/management-comments/approve';
            payload={
              'individualAuditPlanSrno': this.riskId,
              'comment': {
                'comment': this.cmts
              }
            };
            notificationmsg = 'The request was approved successfully';
        } 
    } 
    
    // Management Comments
    if(this.tab=='fr'){
        if(this.title=='Reject') {
            url = 'api/rcm/final-report/decline';
            payload = {
              "individualAuditPlanSrno": this.riskId,
              'comment': {
                'comment': this.cmts
              }
            };
            notificationmsg = 'The request was rejected successfully';
        } else if(this.title=='Approve') {
            url = 'api/rcm/final-report/accept';
            payload={
              'individualAuditPlanSrno': this.riskId,
              'comment': {
                'comment': this.cmts
              }
            };
            notificationmsg = 'The request was approved successfully';
        } 
    } 
   
    if(this.title == 'Deactivate'|| this.title == 'Activate') {
      this.auditReportService.deActivateCall(url,payload).subscribe((res:any)=>{
        this.notification.showNotification(notificationmsg);
        this.dialog.close("Success");
      }) 
    } else if(this.tab=='mgt' || this.tab=='fr' || this.tab=='cm'){
        this.auditReportService.approverCallPUT(url,payload).subscribe((res:any)=>{
        this.notification.showNotification(notificationmsg);
        if(this.title=='Reject') {
            if(this.tab=='cm') {
              finalStatus = 'REJECTED';
            } else {
              finalStatus = 'DECLINED';
            }
        } else if(this.title=='Approve') {
            finalStatus = 'APPROVED';
        } 
        // this.dialog.close("Success");
        this.dialog.close({
          status: finalStatus,       // dynamic backend status
          action: 'Success'
        });
      }) 
    } else {
      this.auditReportService.approverCall(url,payload).subscribe((res:any)=>{
      this.notification.showNotification(notificationmsg);
      this.dialog.close("Success");
      // this.dialog.close({
      //   status: res.status,       // dynamic backend status
      //   action: 'Success'
      // });
    }) 
    }
  }
  
  cancel(){
    this.dialog.close({
      // status: res.status,       // dynamic backend status
      action: 'Success'
    });
  }

}
