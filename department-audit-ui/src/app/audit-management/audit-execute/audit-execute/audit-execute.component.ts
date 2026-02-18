import { Component, HostListener, ViewChild } from '@angular/core';
import { AuditService } from '../../services/audit.service';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { GridComponent } from '@progress/kendo-angular-grid';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';

@Component({
  selector: 'grc-audit-execute',
  templateUrl: './audit-execute.component.html',
  styleUrls: ['./audit-execute.component.scss']
})
export class AuditExecuteComponent {
  auditPlanDetails:any;
  gridData: any=[];
  remainVals: any=[];
  exportDisable: boolean;
  public minGridHeight1 = "80px";
  public iaPlan: any=[];
  public exportBtn: any = [{ text: 'PDF', icon: 'pdf' }, { text: 'Excel', icon: 'excel' }];
  @ViewChild(GridComponent) public gridComponent: GridComponent;
  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
  loading=false;
  maxGridWidth: string;
  aeId: any;
  fy: string;
  masterAuditSrNo: number;
  indualSrno: number;
  constructor(private auditService: AuditService,public ewsNotificationService:EwsNotificationService){
    this.gridData = [this.auditService.auditPlan];
      this.remainVals = this.auditService.auditPlan;
      this.indualSrno=this.auditService.auditPlan['srNo'];
      // this.masterAuditSrNo=this.auditService.individualAuditPlan.masterAuditPlansrNo;
      if(this.auditService.auditPlan){
      this.fy=this.auditService.auditPlan['fy'];
      this.aeId=this.auditService.auditPlan['aeid'];
      }
      this.exportDisable = this.gridData.length > 0 ? false : true;
      this.getScreenSize();
  }
  public updateLang(langKey: any): void {
    return this.ewsNotificationService.getLangVal(langKey);
  }

      /**changes the grid width based on screen size**/
      @HostListener('window:resize', ['$event'])
      public getScreenSize(_event?) {
        let width = window.innerWidth;
        this.maxGridWidth = width - 10 + "px";
        
      }
  public onExcelExport(args: any): void {}
  public onExportItemClick(item) {
    if (item.text == 'PDF') {
      this.gridComponent.saveAsPDF();
    } else if (item.text == 'Excel') {
      this.gridComponent.saveAsExcel();
    }
  }
   /**show tooltip**/
   public showTooltip(e: MouseEvent): void {
    const element = e.target as HTMLElement;
    if ((element.nodeName === 'TD' || element.nodeName === 'TH')
      && element.offsetWidth < element.scrollWidth) {
      this.tooltipDir.toggle(element);
    } else {
      this.tooltipDir.hide();
    }
  }
}
