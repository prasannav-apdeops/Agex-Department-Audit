import { Component, Input, ViewChild } from '@angular/core';
import { GridComponent } from '@progress/kendo-angular-grid';
import { RcmService } from '../service/rcm-service.service';
import { DialogService } from '@progress/kendo-angular-dialog';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { JwtHelperService } from '@auth0/angular-jwt';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'grc-observation-entry',
  templateUrl: './observation-entry.component.html',
  styleUrls: ['./observation-entry.component.scss'],providers:[DatePipe]
})
export class ObservationEntryComponent {
@Input() observation:any=[];
@Input() rcmId: any;
@ViewChild('myGridCA') myGridCA!: GridComponent;
@Input() roleChecker: boolean;
@Input() roleApprover: boolean;
  readonly: boolean=false;
  formGroup: FormGroup;
  view:any=[]
  editedRowIndex: any;
  roleAuditee: boolean=false;
  audit_complete: boolean;
  current_status: any;
  enable: boolean=true;
constructor(public service: RcmService,private dialogService: DialogService,
  public datePipe:DatePipe,
   public notification: EwsNotificationService) { }
   ngOnInit() {
    // this.readonly=this.roleChecker
    if(this.roleChecker){
      this.readonly=this.roleChecker
      } 
      if(this.roleApprover){
        this.readonly=this.roleApprover
      }
    if (this.observation!=undefined && this.observation['id']) {
    this.loadGrid();
    }
    this.checkAuditee()
  }
  checkAuditee(){
    let helper = new JwtHelperService();
        let token = sessionStorage.getItem('oauth-access-token');
        const tokenPayload = helper.decodeToken(token);
        let roles = tokenPayload.authorities;
       if(roles.includes('ROLE_RCM_R_AUDITEE_ERM')){
        this.roleAuditee=true;
       }
       
      
  }
  ngAfterViewInit(){
      setTimeout(() => {
      if(!this.roleApprover){
        this.formGroup = new FormGroup({
          'obsDesc': new FormControl('', Validators.required),
          'dueDate':new FormControl('')
          
        })
      } else{
        this.formGroup = new FormGroup({
          'obsDesc': new FormControl('', Validators.required),
          'dueDate':new FormControl(''),
          'obsResponse':new FormControl('', Validators.required),
          'sharePointLink':new FormControl('', Validators.required),
        })
      }
        // Trigger the add command after the grid is initialized
        console.log(this.formGroup)
        this.myGridCA.addRow(this.formGroup);
      })
      
  
    }
  loadGrid(){
this.service.load_obs(this.observation['id']).subscribe((res: any) => {
      if (res.status == 'Success') {
        this.view = res['result']['observationDetails'];
        this.current_status=res['result']['status'];
        this.view.map((ele:any)=>{
          if(ele.isActive=='Y'){
            ele.active=true;
          } else{
            ele.active=false;
          }
        })
        // this.view=this.view.filter((ele:any)=> {return ele.isActive=='Y'});
        if(res['result']['status']=='AUDITING_COMPLETED' || 
          res['result']['status']=='DECLINED_AUDITING' ||
          res['result']['status']=='SUBMITTED_FOR_AUDITING_REVIEW'
          || res['result']['status']=='APPROVED'
        ){
          this.audit_complete=true;
          this.readonly=true;
        }
        if(res['result']['status']=='COMPLETED' ||
           res['result']['status']=='SUBMITTED_FOR_REVIEW'
           || res['result']['status']=='AUDITING_COMPLETED'
           || res['result']['status']=='SUBMITTED_FOR_AUDITEE_REVIEW')
        this.readonly=true;
      }
    })

  }
  createId() {
    
    let data={
      "obsDesc": this.formGroup.value['obsDesc'],
     "dueDate":this.datePipe.transform(this.formGroup.value['dueDate'],'yyyy-MM-dd')
    }
this.enable=false;
    let url='api/rcm/risk/'+this.rcmId+'/obs/details/save'
    if(this.formGroup.valid){
    this.service.create_obs(url,data).subscribe((res: any) => {
      this.enable=true;
      this.notification.showNotification(this.notification.getLangVal('admo.rcm.ira.save.success.msg'))
      if (res && res.result) {
          this.observation=res.result;
          this.formGroup.reset()
        this.loadGrid()
      }
    })
  } else{
    
this.enable=true;
   
    this.notification.showErrorNotification(this.notification.getLangVal('admo.rcm.ira.save.mandatory.msg'))
  
  }
  }

    saveHandler(e){
      let data={}
      if(!this.roleApprover){
       data={
        "id":e.dataItem.id,
        "obsDesc": this.formGroup.value['obsDesc'],
        "dueDate":this.datePipe.transform(this.formGroup.value['dueDate'],'yyyy-MM-dd')
      }
    } else{
      data={
        "id":e.dataItem.id,
        "obsDesc": this.formGroup.value['obsDesc'],
        "dueDate":this.datePipe.transform(this.formGroup.value['dueDate'],'yyyy-MM-dd'),
         "obsResponse": this.formGroup.value['obsResponse'],
          "sharePointLink": this.formGroup.value['sharePointLink'],
      }
    }
    if(this.formGroup.valid){
      let url='api/rcm/risk/'+this.rcmId+'/obs/details/save'
          this.service.create_obs(url,data).subscribe((res: any) => {
            this.notification.showNotification(this.notification.getLangVal('admo.rcm.ira.save.success.msg'))
        if (res && res.result.observationDetails) {
          this.closeEditor(e.sender);
       this.loadGrid()
          
        }
      })
    }
    else{
    

   
    this.notification.showErrorNotification(this.notification.getLangVal('admo.rcm.ira.save.mandatory.msg'))
  
  }
    }
    editHandler(e){
      console.log(e)
      if(this.editedRowIndex)
      this.closeEditor(e.sender);
  

         if(!this.roleApprover){
        this.formGroup = new FormGroup({
          'obsDesc': new FormControl(e.dataItem.obsDesc, Validators.required),
          'dueDate': new FormControl(e.dataItem.dueDate?new Date(e.dataItem.dueDate):null),
        })
      } else{
        this.formGroup = new FormGroup({
          'obsDesc': new FormControl(e.dataItem.obsDesc, Validators.required),
          'dueDate': new FormControl(e.dataItem.dueDate?e.dataItem.dueDate:null),
          'obsResponse':new FormControl(e.dataItem.obsResponse, Validators.required),
          'sharePointLink':new FormControl(e.dataItem.sharePointLink, Validators.required),
        })
      }
      this.editedRowIndex = e.rowIndex;
      e.sender.editRow(e.rowIndex, this.formGroup);
    }

    private closeEditor(grid: GridComponent, rowIndex = this.editedRowIndex) {
      // close the editor
      console.log(grid)
      grid.closeRow(rowIndex);
      // reset the helpers
      
      this.editedRowIndex = undefined;
      this.formGroup = undefined;
      // this.addHandler(gr)
    if(!this.roleApprover){
        this.formGroup = new FormGroup({
          'obsDesc': new FormControl('', Validators.required),
          'dueDate':new FormControl('')
        })
      } else{
        this.formGroup = new FormGroup({
          'obsDesc': new FormControl('', Validators.required),
          'dueDate':new FormControl(''),
          'obsResponse':new FormControl('', Validators.required),
          'sharePointLink':new FormControl('', Validators.required),
        })
      }

      grid.addRow(this.formGroup);
    }
    public cancelHandler({sender, rowIndex}) {
      this.closeEditor(sender, rowIndex);
  }
  
  public removeHandler({dataItem}) {
    // this.editService.remove(dataItem);
    console.log(dataItem)
this.service.removeOBS(dataItem.id).subscribe((res:any)=>{
  this.notification.showNotification(this.notification.getLangVal('admo.rcm.ira.approved.success.removed.msg'));
  this.loadGrid()
})
  }
  approveHandler(dataItem){
    if(dataItem['obsResponse'] && dataItem['obsResponse'].trim()!='' && dataItem['sharePointLink'] && dataItem['sharePointLink'].trim()!=''){
  let data={
        "id":dataItem.id,
        "obsDesc": dataItem['obsDesc'],
        "dueDate":dataItem['dueDate'],
         "obsResponse": dataItem['obsResponse'],
          "sharePointLink": dataItem['sharePointLink'],
      }
    
  
      let url='api/rcm/risk/'+this.rcmId+'/obs/details/save'
          this.service.create_obs(url,data).subscribe((res: any) => {
            this.notification.showNotification(this.notification.getLangVal('admo.rcm.ira.save.success.msg'))
        if (res && res.result.observationDetails) {
          // this.closeEditor(e.sender);
       this.loadGrid()
          
        }
      })    
    } else{
      // this.notification.showErrorNotification("Please fill")
      this.notification.showErrorNotification(this.notification.getLangVal('admo.rcm.ira.save.mandatory.msg'))
    }
  }
  deactivate(dataItem){
    let path=dataItem.isActive=='Y'?'deactivate':'activate'
    let url='api/rcm/obs/details/'+dataItem.id+'/'+path
    this.service.deactivate_obs(url).subscribe((res: any) => {
          this.loadGrid();
    })

  }
}
