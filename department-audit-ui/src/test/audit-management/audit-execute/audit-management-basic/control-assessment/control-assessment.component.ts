import { Component, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { RcmService } from '../service/rcm-service.service';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { DialogCloseResult, DialogRef, DialogService } from '@progress/kendo-angular-dialog';
import { ApprovalRejectCommonComponent } from '../approval-reject-common/approval-reject-common.component';
import { GridComponent } from '@progress/kendo-angular-grid';
import { FormControl, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'grc-control-assessment',
  templateUrl: './control-assessment.component.html',
  styleUrls: ['./control-assessment.component.scss']
})
export class ControlAssessmentComponent {
  view: any = []
  @Input() noHistory:boolean=false;
  
  @Input() rcmId: any;
  @Output() statusCheck= new EventEmitter();
  @ViewChild('myGridCA') myGridCA!: GridComponent;
  nature_of_ctrl: Array<{ text: String, value: String }> = [
    { text: 'Preventive', value: 'Preventive' },
    { text: 'Detective', value: 'Detective' }
  ];
  fin_types: Array<{ text: String, value: String }> = [
    { text: 'Financial', value: 'Financial' },
    { text: 'Non-Financial', value: 'Non-Financial' }
  ];
  ctrl_type: Array<{ text: String, value: String }> = [
    { text: 'Manual', value: 'Manual' },
    { text: 'Automated', value: 'Automated' },
    { text: 'Semi-Automated', value: 'Semi-Automated' },
  ];
  freq_type: Array<{ text: String, value: String }> = [
    { text: 'Daily', value: 'Daily' },
    { text: 'Weekly', value: 'Weekly' },
    { text: 'Fortnightly', value: 'Fortnightly' },
    { text: 'Monthly', value: 'Monthly' },
    { text: 'Quarterly', value: 'Quarterly' },
    { text: 'Half yearly', value: 'Half yearly' },
    { text: 'Annually', value: 'Annually' },
    { text: 'Transaction Based', value: 'Transaction Based' },
  ];
  @Input() status: any;
  ctrl_ass_id: any;
  readonly: boolean=false;
  formGroup:FormGroup;
  approvalCmd: boolean;
  @Input() roleChecker: boolean;
  reviewerComment: any;
  editedRowIndex: any;
  @Input() controlAssessment:any=[]
  
  @Input() roleApprover: boolean;
  enable: boolean=true;
  constructor(public service: RcmService,private dialogService: DialogService,
     public notification: EwsNotificationService) { }
  ngOnInit() {
    // this.readonly=this.roleChecker
    if(this.roleChecker){
      this.readonly=this.roleChecker
      } 
      if(this.roleApprover){
        this.readonly=this.roleApprover
      }
    if (this.controlAssessment!=undefined && this.controlAssessment['id']) {
    this.loadGrid();
    }
  }
  ngAfterViewInit(){
    setTimeout(() => {

      this.formGroup = new FormGroup({
        'controlDesc': new FormControl('', Validators.required),
        'classification': new FormControl('', Validators.required),
        'natureOfControl': new FormControl('', Validators.required),
        'controlType': new FormControl('', Validators.required),
        'frequency': new FormControl('', Validators.required)
      })
      // Trigger the add command after the grid is initialized
      console.log(this.formGroup)
      this.myGridCA.addRow(this.formGroup);
    })
    

  }
  loadGrid() {
     this.view =[]
    this.service.load_ctrl_assmt(this.controlAssessment['id']).subscribe((res: any) => {
      if (res.status == 'Success') {
        this.view = res['result']['controlAssessmentDetails'];
        console.log(this.view)
        this.view=this.view.filter((ele:any)=> {return ele.isActive=='Y'});
        if( res['result']['status']=='SUBMITTED_FOR_REVIEW'|| res['result']['status']=='APPROVED')
        this.readonly=true;
        
      }
    }, err => {
      if (err.error.status == 'Failed') {
        // this.createId();
      }
    })
  }
  
  createId() {
    // let url = `api/${this.rcmId}/control-assessment/details/cadId?aeId=${this.aeId}&fy=${this.fy}`
this.enable=false;
    let data={
      "controlDesc": this.formGroup.value['controlDesc'],
      "classification":this.formGroup.value['classification'],
      "natureOfControl":this.formGroup.value['natureOfControl'],
      "controlType":this.formGroup.value['controlType'],
      "frequency":this.formGroup.value['frequency']
    }
if(this.formGroup.valid){
    let url='api/rcm/risk/'+this.rcmId+'/ca/details/save'
        this.service.create_ctrl(url,data).subscribe((res: any) => {
          this.notification.showNotification(this.notification.getLangVal('admo.rcm.ira.save.success.msg'));
          this.enable=true
      if (res && res.result.controlAssessmentDetails) {
          this.controlAssessment=res.result;
          this.formGroup.reset()
        this.loadGrid()
      }
    },()=>{
      this.enable=true
    })
  } else {
    this.enable=true
    this.notification.showErrorNotification(this.notification.getLangVal('admo.rcm.ira.save.mandatory.msg'))
  }
  }
  
    public addHandler({sender}) {
      // this.closeEditor(sender);
      this.formGroup = new FormGroup({
        'controlDesc': new FormControl('', Validators.required),
        'classification': new FormControl('', Validators.required),
        'natureOfControl': new FormControl('', Validators.required),
        'controlType': new FormControl('', Validators.required),
        'frequency': new FormControl('', Validators.required)
      })

      sender.addRow(this.formGroup);
    }
    saveHandler(e){
      let data={
        "id":e.dataItem.id,
        "controlDesc": this.formGroup.value['controlDesc'],
        "classification":this.formGroup.value['classification'],
        "natureOfControl":this.formGroup.value['natureOfControl'],
        "controlType":this.formGroup.value['controlType'],
        "frequency":this.formGroup.value['frequency']
      }
  if(this.formGroup.valid){
      let url='api/rcm/risk/'+this.rcmId+'/ca/details/save'
          this.service.create_ctrl(url,data).subscribe((res: any) => {
            this.notification.showNotification(this.notification.getLangVal('admo.rcm.ira.save.success.msg'));
        if (res && res.result.controlAssessmentDetails) {
          this.closeEditor(e.sender);
       this.loadGrid()
          
        }
      })
    } else{
      this.notification.showErrorNotification(this.notification.getLangVal('admo.rcm.ira.save.mandatory.msg'))
    }
    }
    editHandler(e){
      console.log(e)
      if(this.editedRowIndex)
      this.closeEditor(e.sender);
      this.formGroup = new FormGroup({
        controlDesc: new FormControl(e.dataItem.controlDesc,Validators.required),
        classification:new FormControl(e.dataItem.classification,Validators.required),
        natureOfControl:new FormControl(e.dataItem.natureOfControl,Validators.required),
        controlType:new FormControl(e.dataItem.controlType,Validators.required),
        frequency:new FormControl(e.dataItem.frequency,Validators.required),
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
        'controlDesc': new FormControl('', Validators.required),
        'classification': new FormControl('', Validators.required),
        'natureOfControl': new FormControl('', Validators.required),
        'controlType': new FormControl('', Validators.required),
        'frequency': new FormControl('', Validators.required)
      })

      grid.addRow(this.formGroup);
    }
    public cancelHandler({sender, rowIndex}) {
      this.closeEditor(sender, rowIndex);
  }
  
  public removeHandler({dataItem}) {
    // this.editService.remove(dataItem);
    console.log(dataItem)
this.service.removeCA(dataItem.id).subscribe((res:any)=>{
  this.notification.showNotification(this.notification.getLangVal('admo.rcm.ira.approved.success.removed.msg'));
  this.loadGrid()
})
  }
}
