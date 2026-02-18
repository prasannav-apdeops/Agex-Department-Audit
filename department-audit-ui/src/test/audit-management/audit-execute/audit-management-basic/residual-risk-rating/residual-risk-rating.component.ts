import { Component, Input } from '@angular/core';
import { DialogService } from '@progress/kendo-angular-dialog';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { RcmService } from '../service/rcm-service.service';

@Component({
  selector: 'grc-residual-risk-rating',
  templateUrl: './residual-risk-rating.component.html',
  styleUrls: ['./residual-risk-rating.component.scss']
})
export class ResidualRiskRatingComponent {
  
  riskTypes:any=[ { text: '1- Excellent', value: 1 },
    { text: '2- Good', value: 2 },
    { text: '3-Fair', value: 3 },
    { text: '4-Poor', value: 4 },
    { text: '5- Unsatisfactory', value: 5}];
  
  avg_ctrl_rating:any='';
  rr_rating:any='';
  @Input() roleChecker: boolean;
  @Input() controlAssessment:any=[]
  @Input() inherentRiskAssessment:any=[]  
  @Input() roleApprover: boolean;
  @Input() rcmId: any;
  @Input() residualRisk:any;
  readonly: boolean=false;
  view: any;
  acr: number;
  inherit_ratingSum: any;
  view_rr: any;
  view_ca: any;
  current_status: any;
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
    if (this.controlAssessment!=undefined && this.controlAssessment['id'] && this.residualRisk==undefined) {
    this.loadGrid();
    this.loadinherentData()
    }
    if(this.residualRisk!=undefined && this.residualRisk['id']){
      this.loadGrid_rr()
      this.loadinherentData()
    }
  }
  loadGrid_rr(){
    this.service.load_ctrl_rr(this.residualRisk['id']).subscribe((res: any) => {
      if (res.status == 'Success') {
        this.view_rr = res['result']['residualRisk']['residualRiskIndividualControlRating'];
        this.view_ca=res['result']['controlAssessment']['controlAssessmentDetails'];
        console.log(this.view)
        this.avg_ctrl_rating=res['result']['residualRisk']['averageControlRating'];
        this.rr_rating=res['result']['residualRisk']['residualRiskAssessment'];
        this.current_status=res['result']['residualRisk']['status'];
        this.view_ca=this.view_ca.filter((ele:any)=> {return ele.isActive=='Y'});
        this.view_ca.forEach((ele:any)=>{
          this.view_rr.forEach((element:any)=>{
            if(ele['cadUniqueId']==element['cadUniqueId']){
              ele.individualControlRating=element.individualControlRating;
            }
          })
        })
        this.view=this.view_ca;
        if(this.current_status=='COMPLETED' || this.current_status=='SUBMITTED_FOR_REVIEW'|| 
          this.current_status=='APPROVED')
         this.readonly=true;
        
      }
    }, err => {
      if (err.error.status == 'Failed') {
        // this.createId();
      }
    }) 
  }
  loadinherentData(){
       this.service.loadIRA(this.inherentRiskAssessment['id']).subscribe((res:any)=>{
        this.inherentRiskAssessment=res.result;
        this.inherit_ratingSum=this.inherentRiskAssessment['ratingSum']
        // this.setForm()
      })
  }
  loadGrid() {
    this.view =[]
    this.service.load_ctrl_assmt(this.controlAssessment['id']).subscribe((res: any) => {
      if (res.status == 'Success') {
        this.view = res['result']['controlAssessmentDetails'];
        console.log(this.view)
        this.view=this.view.filter((ele:any)=> {return ele.isActive=='Y'});
  
        
      }
    }, err => {
      if (err.error.status == 'Failed') {
        // this.createId();
      }
    })
  }
  onCalc(){
    let ratingSum=0;
    let validate=false
this.view.forEach((ele:any)=>{
  // let imptVal = ele.individualControlRating.split('-');
  if(ele.individualControlRating){
   ratingSum+= parseInt(ele.individualControlRating);
  } else{
validate=true;
  }
})
if(validate){
  this.notification.showErrorNotification(this.notification.getLangVal('admo.rcm.ira.save.mandatory.msg'))
  return false;
}
this.avg_ctrl_rating=(ratingSum/(this.view.length)).toFixed(2)
if (this.inherit_ratingSum <= 6 && this.avg_ctrl_rating <= 4)
    this.rr_rating = "No Major Concern"
else if (this.inherit_ratingSum <= 6 && this.avg_ctrl_rating > 4)
    this.rr_rating = "Periodic Monitoring"
else if (this.inherit_ratingSum > 6 && this.avg_ctrl_rating <= 4)
    this.rr_rating = "Continuous Review"
else if (this.inherit_ratingSum > 6 && this.avg_ctrl_rating > 4)
    this.rr_rating='Active Management'
  }

  onSave(){
    // this.service.saveRR()
    let check_undefined=false;
    let residualRiskIndividualControlRating=[];
    this.view.forEach((ele:any)=>{
      // let imptVal = ele.individualControlRating.split('-');
      if(!ele.individualControlRating){
check_undefined=true
      }
      residualRiskIndividualControlRating.push({
        cadUniqueId:ele.cadUniqueId,
        individualControlRating:parseInt(ele.individualControlRating)
      })
    })
    if(check_undefined){
      this.notification.showErrorNotification("Please select the individual control rating for each control assessment item.")
      return false;
    }
    
  let data:any={
    averageControlRating:this.avg_ctrl_rating,
    residualRiskAssessment:this.rr_rating,
    riskDetailsId:this.rcmId,
    controlAssessmentId:this.controlAssessment['id'],
    residualRiskIndividualControlRating:residualRiskIndividualControlRating
  }
  if(this.residualRisk!=undefined && this.residualRisk['id']){
    data.id=this.residualRisk['id']
  }
  this.service.saveRR(data).subscribe((res:any)=>{
    this.notification.showNotification("Data saved or updated successfully.")
    this.residualRisk=res['result'];
      this.loadGrid_rr()

  })
  }
  resetVal(e){
    this.avg_ctrl_rating='';
    this.rr_rating='';
  }
}
