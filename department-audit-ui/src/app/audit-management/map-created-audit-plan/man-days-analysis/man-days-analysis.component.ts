import { Component, EventEmitter, Output, ViewChild } from '@angular/core';
import { AuditService } from '../../services/audit.service';
import { ManDayPanelComponent } from './man-day-panel/man-day-panel.component';

@Component({
  selector: 'grc-man-days-analysis',
  templateUrl: './man-days-analysis.component.html',
  styleUrls: ['./man-days-analysis.component.scss']
})
export class ManDaysAnalysisComponent {
public auditPlanSrNo: any;
  public fy: any;
  @ViewChild('child') child:ManDayPanelComponent;
  
  selectedPanel: string = 'manDay';
  total_rsb: number=0;
  status_rsb=true;
   constructor(private auditService: AuditService,){
    this.auditPlanSrNo = this.auditService.auditPlan.srNo;
      this.fy = this.auditService.auditPlan.fy;
      // this.getRsrWiseData()
   }

onManDaySelect(event: any): void {
  const panelId = 'manDay';
  this.selectedPanel = panelId;
}

onBudgetSelect(event: any): void {
  const panelId = 'budget';
  this.selectedPanel = panelId;
}
  public getRsrWiseData(e?:any) {
// console.log(this.child)    
    this.auditService.getRsrWiseBrkUpData(this.auditPlanSrNo, this.fy).subscribe(
      res => {
        if(res && res?.result){
          let total=0;
          res?.result.forEach((acc,inc)=>{
            // if(acc.consultant || acc.iad || acc.ias){
            //   total +=Number(acc.consultant)+Number(acc.iad)+Number(acc.ias)
            // }
            // consultant direct value
          const consultant = Number(acc.consultant) || 0;

          // sum resourceWiseBreakUpDetails values
          const resourceTotal = (acc.resourceWiseBreakUpDetails || []).reduce(
            (sum: number, r: any) => sum + (Number(r.columnValue) || 0),0);
            total += consultant + resourceTotal;
          })
            this.total_rsb=total
            if(this.total_rsb==e.stage){
            this.status_rsb=false;
          } else{
            this.status_rsb=true;
          }
          if(e.status){
            this.emitStatus.emit("success");
          }
              console.log(total)
            }
          })
        }
    @Output() emitStatus= new EventEmitter<any>();
    dropdownCheck(e){
      this.getRsrWiseData(e);
      

    }
    tabStatus(e){
        if(e.status){
        this.emitStatus.emit("success");
      }
    }

}
