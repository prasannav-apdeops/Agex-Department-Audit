import { Component, EventEmitter, Input, Output, ViewChild } from '@angular/core';
import { RcmService } from '../service/rcm-service.service';
import { DialogCloseResult, DialogRef, DialogService } from '@progress/kendo-angular-dialog';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { DatePipe } from '@angular/common';
import { ApprovalRejectCommonComponent } from '../approval-reject-common/approval-reject-common.component';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { GridComponent } from '@progress/kendo-angular-grid';
import { SelectionRange } from '@progress/kendo-angular-dateinputs';

@Component({
  selector: 'grc-workpaper-section',
  templateUrl: './workpaper-section.component.html',
  styleUrls: ['./workpaper-section.component.scss'],
  providers: [DatePipe]
})
export class WorkpaperSectionComponent {
  @Input() rcmId: any;
  @Input() auditProgramDetails: any = []
  @Input() controlAssessment: any = []
  @Input() workPaperSection: any = []
  @ViewChild('myGridCA') myGridCA!: GridComponent;
  @Output() statusCheck = new EventEmitter();
  readonly: boolean = false;
  approvalCmd: boolean = false;
  @Input() roleChecker: boolean = false;
  public range: SelectionRange = { start: null, end: null };
  reviewerComment: any;
  view: any = [];
  @Input() mainGrid: any = []
  status: any;
  testingResult: any;
  samplingRationale: string='';
  sampleSize: any='';
  samplePeriod: Date;
  samplePopulation: string='';
  wcid: any;
  selectedTabIndex: any = 0;
  shareLinkUrl: string = '';
  formGroup: FormGroup;
  editedRowIndex: any;
  @Input() roleApprover: boolean = false;
  userFile: any;
  fileDetails: any;
  grid_view: any;
  enable: boolean=true;
  disable_update: boolean=false;
  constructor(public service: RcmService, private dialogService: DialogService,
    public datePipe: DatePipe,
    public notification: EwsNotificationService) { }
  ngOnInit() {
    
    if (this.roleChecker) {
      this.readonly = this.roleChecker
    }
    if (this.roleApprover) {
      this.readonly = this.roleApprover
    }




  }
  ngAfterViewInit() {


  }
  loadGrid() {
    this.view = []
    this.fileDetails = []
    this.service.loadWS_Grid(this.rcmId).subscribe((res: any) => {
      if (res.result) {
        this.view = res.result;

        this.samplePopulation = this.view['samplePopulation'];
        this.samplingRationale = this.view['samplingRationale'];
        this.shareLinkUrl = this.view['sharePointLink'];
        this.sampleSize = this.view['sampleSize'];
        this.range['start'] = new Date(this.view['samplePeriodFrom']);
        this.range['end'] = new Date(this.view['samplePeriodTo']);
        this.fileDetails = this.view['workPaperFiles'];
        this.fileDetails.forEach((ele:any)=>{
          if(ele && ele.fileName){
            let split=ele.fileName.split(".");
              ele.fName=split[0];
              ele.ftype=split[1];
          }
        })
        if (res['result']['status'] == 'COMPLETED' || res['result']['status'] == 'SUBMITTED_FOR_REVIEW' || res['result']['status'] == 'APPROVED') {
          this.readonly = true;
        }
      } else {
        this.view = []

      }
    })
  }
  onUpdate() {
    this.disable_update=true;
    if(this.samplePopulation ===undefined || this.samplePopulation.trim()==='' || this.sampleSize===undefined 
      || this.sampleSize==="" || this.sampleSize===null || this.samplingRationale === undefined || this.samplingRationale.trim()===''
   || this.shareLinkUrl===undefined || this.shareLinkUrl.trim()==="" || this.formattedValue==''){
     this.disable_update=false;

    this.notification.showErrorNotification(this.notification.getLangVal('admo.rcm.ira.save.mandatory.msg'))
  return false;
}
    const formData = new FormData();
if(this.userFile && this.userFile.length>0){
    this.userFile.forEach((file: any) => {
      if (file.rawFile) {
        formData.append('files', file.rawFile); // Append the file
      }
    });
  }
    formData.append('id', this.view['id'])
    formData.append('samplePopulation', this.samplePopulation)
    formData.append('samplePeriod', this.formattedValue)
    formData.append('sampleSize', this.sampleSize)
    formData.append('samplingRationale', this.samplingRationale)
    formData.append('sharePointLink', this.shareLinkUrl)
    
    this.service.saveWorkPaper(this.rcmId, formData).subscribe((res: any) => {
      // this.notification.showNotification(this.notification.getLangVal('admo.rcm.inr.save.success.msg'))
      this.userFile=[]
           this.disable_update=false;

      this.notification.showNotification(this.notification.getLangVal('admo.rcm.ira.save.success.msg'))
      this.loadGrid();
    },err=>{
           this.disable_update=false;
    })
  }
  public get formattedValue(): string {
    if (!(this.range && this.range.start && this.range.end)) {
      return '';
    }

    return this.datePipe.transform(this.range.start, 'dd/MM/yyyy') + ' - ' + this.datePipe.transform(this.range.end.toLocaleDateString(), 'dd/MM/yyyy');
  }
  onSave() {
    this.disable_update=true;
if(this.samplePopulation ===undefined || this.samplePopulation.trim()==='' || this.sampleSize===undefined 
      || this.sampleSize==="" || this.sampleSize===null || this.samplingRationale === undefined || this.samplingRationale.trim()===''
   || this.shareLinkUrl===undefined || this.shareLinkUrl.trim()==="" || this.formattedValue==''){
    this.disable_update=false;
  this.notification.showErrorNotification(this.notification.getLangVal('admo.rcm.ira.save.mandatory.msg'))
  return false;
}
    const formData = new FormData();
if(this.userFile && this.userFile.length>0){
    this.userFile.forEach((file: any) => {
      if (file.rawFile) {
        formData.append('files', file.rawFile); // Append the file
      }
    });
  }

    formData.append('samplePopulation', this.samplePopulation)
    formData.append('samplePeriod', this.formattedValue)
    formData.append('sampleSize', this.sampleSize)
    formData.append('samplingRationale', this.samplingRationale)
    formData.append('sharePointLink', this.shareLinkUrl)
    this.service.saveWorkPaper(this.rcmId, formData).subscribe((res: any) => {
      // this.notification.showNotification(this.notification.getLangVal('admo.rcm.inr.save.success.msg'))
      this.disable_update=false;
      this.notification.showNotification(this.notification.getLangVal('admo.rcm.ira.save.success.msg'))
      this.userFile=[];
      this.loadGrid();
    },err=>{
      this.disable_update=false;
    })
  }
  onUpload(event) {
    this.userFile = event.files
  }

  onTabSelect(event: any) {
    this.selectedTabIndex = event.index;
    if (this.selectedTabIndex == 2) {
      this.loadGrid();
    }
    if (this.selectedTabIndex == 3) {
      // 
      this.loadTRGrid();
      setTimeout(() => {

        this.formGroup = new FormGroup({
          'testingResult': new FormControl('', Validators.required),
          'isControlEffective': new FormControl(true, Validators.required)
        })
        // Trigger the add command after the grid is initialized
        console.log(this.formGroup)
        this.myGridCA.addRow(this.formGroup);
      })
    }
  }


  public addHandler({ sender }) {
    // this.closeEditor(sender);
    this.formGroup = new FormGroup({
      'testingResult': new FormControl('', Validators.required),
      'isControlEffective': new FormControl('', Validators.required)
    })

    sender.addRow(this.formGroup);
  }

  editHandler(e) {
    console.log(e)

    this.closeEditor(e.sender);
    this.formGroup = new FormGroup({
      'testingResult': new FormControl(e.dataItem.testingResult, Validators.required),
      'isControlEffective': new FormControl(e.dataItem.isControlEffective, Validators.required)
      // testingProcedureId: new FormControl(e.dataItem.testingProcedureId, Validators.required),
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
      'testingResult': new FormControl('', Validators.required),
      'isControlEffective': new FormControl(true, Validators.required)
    })

    grid.addRow(this.formGroup);
  }
  public cancelHandler({ sender, rowIndex }) {
    this.closeEditor(sender, rowIndex);
  }

  public removeHandler({ dataItem }) {
    // this.editService.remove(dataItem);
    this.service.removeTR(dataItem.id).subscribe((res:any)=>{
      this.notification.showNotification(this.notification.getLangVal('admo.rcm.ira.approved.success.removed.msg'));
  this.loadTRGrid()
})

  }
    createId() {
    // let url = `api/${this.rcmId}/control-assessment/details/cadId?aeId=${this.aeId}&fy=${this.fy}`

    let data={
      "testingResult": this.formGroup.value['testingResult'],
      "isControlEffective":this.formGroup.value['isControlEffective']?'Y':'N',
      
    }
this.enable=false;
if(this.formGroup.valid){
    let url='api/rcm/risk/'+this.rcmId+'/tr/save'
        this.service.create_tr(url,data).subscribe((res: any) => {
          this.notification.showNotification(this.notification.getLangVal('admo.rcm.ira.save.success.msg'));
          this.enable=true;
      if (res && res.result) {
          // this.controlAssessment=res.result;
          this.formGroup.reset()
        this.loadTRGrid()
      }
    })
  } else{
    this.enable=true;
    this.notification.showErrorNotification(this.notification.getLangVal('admo.rcm.ira.save.mandatory.msg'))
  }
  }
  saveHandler(e){
      let data={
        "id":e.dataItem.id,
        "testingResult": this.formGroup.value['testingResult'],
      "isControlEffective":this.formGroup.value['isControlEffective']?'Y':'N',
      }
  
      let url='api/rcm/risk/'+this.rcmId+'/tr/save'
      if(this.formGroup.valid){
          this.service.create_tr(url,data).subscribe((res: any) => {
            this.notification.showNotification(this.notification.getLangVal('admo.rcm.ira.save.success.msg'));
        if (res && res.result) {
          this.closeEditor(e.sender);
       this.loadTRGrid()
          
        }
      })
      } else{
    // this.enable=true;
    this.notification.showErrorNotification(this.notification.getLangVal('admo.rcm.ira.save.mandatory.msg'))
  }
    }
  loadTRGrid(){
    this.grid_view =[]
this.service.load_tr_assmt(this.rcmId).subscribe((res: any) => {
      if (res.status == 'Success') {
        this.grid_view = res['result'];
        console.log(this.view)

        this.grid_view=this.grid_view.filter((ele:any)=> {return ele.isActive=='Y'});
        this.grid_view.map((ele:any)=>{ele.isControlEffective=ele.isControlEffective=='Y'?true:false})
        if(res['result']['status']=='COMPLETED' || res['result']['status']=='SUBMITTED_FOR_REVIEW'|| res['result']['status']=='APPROVED')
        this.readonly=true;
        
      }
    }, err => {
      if (err.error.status == 'Failed') {
        // this.createId();
      }
    })
  }
  download(dataItem){
    let url="api/rcm/wps/file/"+dataItem.id+"/"+dataItem.fileName+"/download";
    let format={'png':'image/png'}
    this.service.downloadFile(url).subscribe((res:any)=>{
      console.log(res)
        const mimeType = res.headers.get('Content-Type') || 'image/jpeg';

const blob = new Blob([res.body],{ type: mimeType });
  const link = document.createElement('a');
  link.href = window.URL.createObjectURL(blob);
  link.download = dataItem.fileName;
  link.click();
    },err=>{
      console.log(err)
    })

  }
  redirect(link){
    window.open(link,'_blank');
  }
  delete(dataItem){
     let url="api/rcm/wps/file/"+dataItem.id;
      this.service.deleteFile(url).subscribe((res:any)=>{
        if(res?.result=="Success"){
          this.notification.showNotification("Deleted Successfully");
          this.loadGrid();
        }
      })
  }
}
