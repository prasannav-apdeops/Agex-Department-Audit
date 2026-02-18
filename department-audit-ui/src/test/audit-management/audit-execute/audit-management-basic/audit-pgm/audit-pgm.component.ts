import { Component, EventEmitter, Input, Output, ViewChild, ViewEncapsulation } from '@angular/core';
import { RcmService } from '../service/rcm-service.service';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { GridComponent } from '@progress/kendo-angular-grid';

@Component({
  selector: 'grc-audit-pgm',
  templateUrl: './audit-pgm.component.html',
  styleUrls: ['./audit-pgm.component.scss'],
    // encapsulation: ViewEncapsulation.

})
export class AuditPgmComponent {
  checked:boolean=true;
  @Input() rcmId:any;
  @Input() noHistory:boolean=false;
  formGroup:FormGroup;
  testingProcedure: any;
  observations: any;
  status: any=false;
  @Input() roleChecker: any;
  @Output() statusCheck= new EventEmitter();
  readonly: boolean=false;
  @Input() auditProgramDetails:any=[]
  @Input() roleApprover: boolean;
  view:any=[]
  editedRowIndex: any;
  @ViewChild('myGridCA') myGridCA!: GridComponent;
  enable: boolean=true;
  constructor(public service:RcmService,private ewsNotificationService: EwsNotificationService){}
  ngOnInit(){
    // this.loadData();
    // this.checkReadOnly();
    // this.readonly=this.roleChecker
    if(this.roleChecker){
      this.readonly=this.roleChecker
      } 
      if(this.roleApprover){
        this.readonly=this.roleApprover
      }
    if (this.auditProgramDetails!=undefined && this.auditProgramDetails['id']) {
      this.loadGrid();
      }
  }
  loadGrid(){
    // this.service.load_ctrl_assmt(this.controlAssessment['id']).subscribe((res: any) => {
    this.service.loadAuditPgm(this.auditProgramDetails['id']).subscribe((res:any)=>{
      if(res){
        this.view = res['result']['auditProgramDetails'];
        console.log(this.view)
        this.view=this.view.filter((ele:any)=> {return ele.isActive=='Y'});
        if(res['result']['status']=='COMPLETED' || res['result']['status']=='SUBMITTED_FOR_REVIEW' || res['result']['status']=='APPROVED')
          this.readonly=true;
        
      }
    })
  }
  createId(){
    let data={
      "testingProcedures": this.formGroup.value['testingProcedures'],
    }
this.enable=false
if(this.formGroup.valid){
    let url='api/rcm/risk/'+this.rcmId+'/ap/details/save'
        this.service.create_ap(url,data).subscribe((res: any) => {
          this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('admo.rcm.ira.save.success.msg'));
          this.enable=true
      if (res && res.result.auditProgramDetails) {
        // this.dialog.close("Success")
        this.auditProgramDetails=res.result;
        this.formGroup.reset();
        this.loadGrid()
      }
    })
  } else{
    this.enable=true
    this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('admo.rcm.ira.save.mandatory.msg'))
  }
  }
  ngAfterViewInit(){
      setTimeout(() => {
  
        this.formGroup = new FormGroup({
          'testingProcedures': new FormControl('', Validators.required),
          
        })
        // Trigger the add command after the grid is initialized
        console.log(this.formGroup)
        if(!this.noHistory){
        this.myGridCA.addRow(this.formGroup);
        }
      })
      
  
    }
  checkReadOnly(){
    if(this.roleChecker){
      this.readonly=true;
    this.status=true;  
    } 

  }
  loadData(){
    this.service.loadAuditPgm(this.rcmId).subscribe((res:any)=>{
      if(res){
        this.testingProcedure=res.result.testingProcedures;
        this.observations=res.result.observations;
        this.checked=res.result.controlEffective;
        this.status=res.result.status=='COMPLETED'?true:false;
      }
    })
  }
  

  public addHandler({sender}) {
        // this.closeEditor(sender);
        this.formGroup = new FormGroup({
          'testingProcedures': new FormControl('', Validators.required),
        })
  
        sender.addRow(this.formGroup);
      }
  
      editHandler(e){
        console.log(e)
        
        this.closeEditor(e.sender);
        this.formGroup = new FormGroup({
          testingProcedures:new FormControl(e.dataItem.testingProcedures,Validators.required),
        })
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
        this.formGroup = new FormGroup({
          'testingProcedures': new FormControl('', Validators.required),

        })
  
        grid.addRow(this.formGroup);
      }
      public cancelHandler({sender, rowIndex}) {
        this.closeEditor(sender, rowIndex);
    }
    
    public removeHandler({dataItem}) {
      // this.editService.remove(dataItem);
      console.log(dataItem)
      this.service.removeAP(dataItem.id).subscribe((res:any)=>{
        this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('admo.rcm.ira.approved.success.removed.msg'));
        this.loadGrid()
      })
  
    }

    saveHandler(e){
      let data={
        "id":e.dataItem.id,
        "testingProcedures": this.formGroup.value['testingProcedures'],        
      }
  if(this.formGroup.valid){
      let url='api/rcm/risk/'+this.rcmId+'/ap/details/save'
          this.service.create_ap(url,data).subscribe((res: any) => {
            this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('admo.rcm.ira.save.success.msg'));
        if (res && res.result.auditProgramDetails) {
          this.closeEditor(e.sender);
       this.loadGrid()
          
        }
      })
    } else{
this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('admo.rcm.ira.save.mandatory.msg'))      
    }
    }
}
