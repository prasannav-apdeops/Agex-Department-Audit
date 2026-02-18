import { Component, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { GridComponent } from '@progress/kendo-angular-grid';
import { RcmService } from '../service/rcm-service.service';
import { AuditService } from 'src/app/audit-management/services/audit.service';
import { DialogCloseResult, DialogRef, DialogService } from '@progress/kendo-angular-dialog';
import { ApprovalRejectCommonComponent } from '../approval-reject-common/approval-reject-common.component';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';

@Component({
  selector: 'grc-rik-details-add',
  templateUrl: './rik-details-add.component.html',
  styleUrls: ['./rik-details-add.component.scss']
})
export class RikDetailsAddComponent {
    @Input() inherentRiskAssessment: any;
    @Input() rcmId: any;
    @Input() individualAuditPlanSrno:any;
    status: any;
    readonly: boolean = false;
    @Input() roleChecker: boolean = false;
    approvalCmd: boolean = false
    @Output() statusCheck = new EventEmitter();
    @Output() heightStatus = new EventEmitter();
    formGroup:FormGroup
    @ViewChild('myGrid') myGrid!: GridComponent;
    gridData:any=[]
    riskTypes: Array<{ text: String, value: String }> = [
      { text: 'Operational Risk', value: 'OPR' },
      { text: 'Financial Risk', value: 'FIN' },
      { text: 'Compliance Risk', value: 'COM' },
      { text: 'Strategic Risk', value: 'STR' },
      { text: 'Reputational Risk', value: 'REP' }
    ];
    riskValueRearrange:any={'OPR':"Operational Risk",'FIN':'Financial Risk',
      'COM':'Compliance Risk','STR':'Strategic Risk','REP':'Reputational Risk'
    }
  editedRowIndex: any;
  @Input() auditData:any;
  enable_review_button: boolean;
  pendingIds:any=[];
  mySelection:any=[];
  rearrangeStepper:string=''
  @Input() roleApprover: boolean=false;
  constructor(public service:RcmService,
    public notification:EwsNotificationService,
    private dialogService: DialogService,
    private auditService: AuditService) {
      this.auditData=[this.auditService.auditPlan]
  }
  ngOnInit(){
    console.log(this.roleChecker)
    this.loadGrid();
    if (this.roleChecker || this.roleApprover) {
      this.readonly=true
    }
  }
  loadGrid(){
    this.gridData=[]
    this.service.loadRiskDetails('risk',this.individualAuditPlanSrno).subscribe((res:any)=>{
      console.log(res)
      this.gridData=res;
      this.enable_review_button=false;
      this.pendingIds=[]
      this.rearrangeStepper='';
      this.gridData.map((ele:any)=>{
        ele.tab_status=ele['status']
        if(ele.status=='PENDING_FOR_REVIEW'){
this.enable_review_button=true;
this.rearrangeStepper='all disable';
this.pendingIds.push(ele.id)
        }
        if(ele.status=='SUBMITTED_FOR_REVIEW'){
          this.rearrangeStepper='all disable';
        }
      })
      // if(this.rearrangeStepper=='send'){
        this.statusCheck.emit(this.rearrangeStepper)
      // }
      // this.gridData.map((ele:any)=>{

      // })
    })
  }
    ngAfterViewInit() {
      if (!this.roleChecker && !this.roleApprover) {
      setTimeout(() => {

      this.formGroup = new FormGroup({
        'riskArea': new FormControl('', Validators.required),
        'riskDesc': new FormControl('', Validators.required),
        'riskType': new FormControl('', Validators.required),
      })
      // Trigger the add command after the grid is initialized
      this.myGrid.addRow(this.formGroup)
    })
  }
    }
     public addHandler({sender}) {
      // this.closeEditor(sender);

      this.formGroup = new FormGroup({
        'riskArea': new FormControl('', Validators.required),
        'riskDesc': new FormControl('', Validators.required),
        'riskType': new FormControl('', Validators.required),
      })

      sender.addRow(this.formGroup);
    }
    createRisk(data){
      console.log(this.auditData)
      let data_post={
        
      "riskArea":this.formGroup.value['riskArea'],
      "riskDesc":this.formGroup.value['riskDesc'],
      "riskType":this.formGroup.value['riskType'],
      "individualAuditPlanSrno":this.individualAuditPlanSrno,
      "masterAuditPlanSrno":this.auditData && this.auditData[0]['masterAuditPlansrNo'],
      "fiscalYear":this.auditData && this.auditData[0]['fy'],
     "auditEntityId": this.auditData && this.auditData[0]['aeid']
      } 
      if(this.formGroup.valid){
      this.service.saveRisk(data_post).subscribe((res:any)=>{
        this.loadGrid();
        this.formGroup.reset();
      })
    } else{
      this.notification.showErrorNotification("Please fill the all fields")
    }
    }
    editHandler(e){
      console.log(e)
      
      this.closeEditor(e.sender);
      this.formGroup = new FormGroup({riskId: new FormControl(e.dataItem.riskId),
        riskArea:new FormControl(e.dataItem.riskArea,Validators.required),
        riskDesc:new FormControl(e.dataItem.riskDesc,Validators.required),
        riskType:new FormControl(e.dataItem.riskType,Validators.required),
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
        'riskArea': new FormControl('', Validators.required),
        'riskDesc': new FormControl('', Validators.required),
        'riskType': new FormControl(null, Validators.required),
      })

      grid.addRow(this.formGroup);
    }
    public cancelHandler({sender, rowIndex}) {
      this.closeEditor(sender, rowIndex);
  }
  
  public removeHandler({dataItem},title) {
    // this.editService.remove(dataItem);
    const dialogRef: DialogRef = this.dialogService.open({
          title: title,
          content:ApprovalRejectCommonComponent,
          width:"40%"
    })
    const info = dialogRef.content.instance as ApprovalRejectCommonComponent;
    info.label=title=='Decline'?'Are you sure you want to  Decline the Risk Details':'Are you sure you want to  deactivate the Risk Details';
    info.iraId=dataItem.id;
      info.tilte=title;
      info.tab='rd';
dialogRef.result.subscribe((result) => {
      if (result == 'Success') {
    this.loadGrid();
      }
      if (result instanceof DialogCloseResult) {
        console.log("close");
      }
    });

  }
  saveHandler(e){
    // console.log(e)
    let data_post={
      "id":e.dataItem.id,
      "riskId":e.dataItem.riskId,
      "riskArea":this.formGroup.value['riskArea'],
      "riskDesc":this.formGroup.value['riskDesc'],
      "riskType":this.formGroup.value['riskType'],
      "individualAuditPlanSrno":this.individualAuditPlanSrno,
      "masterAuditPlanSrno":this.auditData && this.auditData[0]['masterAuditPlansrNo'],
      "fiscalYear":this.auditData && this.auditData[0]['fy'],
     "auditEntityId": this.auditData && this.auditData[0]['aeid']
      } 
      this.service.saveRisk(data_post).subscribe((res:any)=>{
        this.closeEditor(e.sender);
        this.loadGrid();

      })
  }
  public isDisabled(args: any): any {
    // Example: Disable the row if 'UnitsOnOrder' is 0
    
    return {
        'k-disabled': args.dataItem.isActive=='N' && args.dataItem.status=="COMPLETED"
    };
  
  
  }
  submit_review(){
    this.service.submitRisk(this.pendingIds).subscribe((res:any)=>{
      this.loadGrid();      
    })
  }
  approval(){
    // console.log()
    this.service.approveRisk(this.mySelection).subscribe((res:any)=>{
      this.loadGrid();      
      this.mySelection=[]
    })
  }
  decline(data){

  }
  onCheckboxChange(id: number, checked: boolean) {
    if (checked) {
      this.mySelection.push(id);
    } else {
      this.mySelection = this.mySelection.filter(key => key !== id);
    }
  }
}
