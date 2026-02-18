import { Component, Input } from '@angular/core';
import { RcmService } from '../service/rcm-service.service';
import { DialogRef } from '@progress/kendo-angular-dialog';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';

@Component({
  selector: 'grc-approval-reject-common',
  templateUrl: './approval-reject-common.component.html',
  styleUrls: ['./approval-reject-common.component.scss']
})
export class ApprovalRejectCommonComponent {
  @Input() label:any;
  @Input() iraId:any;
  @Input() tilte:any;
  @Input() tab:any;
  @Input() fromMaker:boolean=false;
  apiList:any={'ira':'inherent-risk','ca':'control-assessment','wp':'workpaper'}
  statusList:any={'Proceed':'approve','Retry':'reset'}
  cmts:String;
  constructor(private rcmService: RcmService,public dialog : DialogRef,public notification:EwsNotificationService){

  }
  onSave(){
    let url:String;
     if(this.tab=='rd'){
      url=this.tilte=='Decline'?'api/rcm/risk/'+this.iraId+'/decline':'api/rcm/risk/'+this.iraId+'/deactivate';
    }
    else{
      
    url=this.tilte=='Decline'?'api/rcm/risk/'+this.iraId+'/'+this.tab+'/decline':'api/rcm/risk/'+this.iraId+'/'+this.tab+'/reject';
    }
    if(this.fromMaker){
        url=this.tilte=='Decline'?'api/rcm/risk/'+this.iraId+'/'+this.tab+'/maker/decline':'';
    }
    let payload={"comment":this.cmts};
    let notificationmsg=this.tilte=='Decline'?'The request was declined successfully':'The request was rejected successfully.'
    this.rcmService.approverCall(url,payload).subscribe((res:any)=>{
      this.notification.showNotification(notificationmsg)
      this.dialog.close("Success");
    })
  }
  cancel(){
    this.dialog.close("wait");
  }

}
