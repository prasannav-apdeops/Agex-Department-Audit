import { Component, Input, Output, ViewChild,EventEmitter, OnInit } from '@angular/core';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';
import { CompositeFilterDescriptor, SortDescriptor } from '@progress/kendo-data-query';
import { AuditService } from '../../services/audit.service';
import { ActivatedRoute, Router } from '@angular/router';
import { JwtTokenService } from 'src/app/services/jwt-token.service';


@Component({
  selector: 'grc-detailed-audit-scope',
  templateUrl: './detailed-audit-scope.component.html',
  styleUrls: ['./detailed-audit-scope.component.scss']
})
export class DetailedAuditScopeComponent implements OnInit {
  public loading: boolean = false;
  public minGridHeight = "250px";
  public maxGridWidth: any;
  public skip = 0;
  public pageSize = 10;
  public autoId = 0;
  public hasWriteAccess: boolean = false;
  public filters: CompositeFilterDescriptor;
  public sortDescriptor: Array<SortDescriptor>;
  public showBtn: boolean = false;
  public showCreateBtn: boolean = true;
  @Input() apSrNo:any;
  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
  gridData:any=[];
  finYr: any;
  isAuditMakerR: boolean=false;
  lengthCheck: number;

constructor(public auditService:AuditService,public router:Router,public queryParam:ActivatedRoute){
  this.queryParam.queryParams.subscribe((res:any)=>{
    console.log(res);
    this.auditService.routingPath=res;
  })
  this.finYr = this.auditService.auditPlan.fy;
   
}
    /**called whenever filter is applied on grid 
   * and returns all filter descriptors**/
    public onFilterChange(event) {
      this.filters = event;
    }
  
    /**called whenever sorting is applied on grid 
     * and returns all SortDescriptor array**/
    public onSortChange(event) {
      this.sortDescriptor = event;
    }
    public sort: SortDescriptor[] = [{
      field: 'aeid',
      dir: 'asc'
    }];

    public showTooltip(e: MouseEvent): void {
      const element = e.target as HTMLElement;
      if ((element.nodeName === 'TD' || element.nodeName === 'TH')
        && element.offsetWidth < element.scrollWidth) {
        this.tooltipDir.toggle(element);
      } else {
        this.tooltipDir.hide();
      }
    }
    addDetail(dataItem){
      this.auditService.detailAuditId=dataItem;
      this.router.navigate(["side-navbar","add-detailed-audit-plan"])
    }
    viewDetail(dataItem){
      this.auditService.detailAuditId=dataItem;
      this.router.navigate(["side-navbar","view-detailed-audit-plan"])
    }
    ngOnInit(){
      this.loadGrid();
      let mk_W = ["ROLE_RCM_W_MAKER_ERM"];
      this.isAuditMakerR = new JwtTokenService().hasRoles(mk_W);
            // this.isAuditMakerW = new JwtTokenService().hasRoles(mk_W);
    }
    @Output() statusSubmit=new EventEmitter<any>()
    loadGrid(){
      this.auditService.getDetailService(this.apSrNo, this.finYr).subscribe((res:any)=>{
        this.gridData=res['result'];
        this.lengthCheck=0;
        this.gridData.forEach((ele:any)=>{
          if(ele?.stageWiseBreakUp?.totalStageValue>=0){
            ele.manDays=ele.stageWiseBreakUp.totalStageValue;
            ele.stgSrNo=ele.stageWiseBreakUp.srNo;
          }
          if(ele?.srNo){
            this.lengthCheck++;
          }
         
        })
         let status=this.lengthCheck==this.gridData.length;
          this.statusSubmit.emit(status);
      })
    }
}
