import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { DataBindingDirective, GridComponent } from '@progress/kendo-angular-grid';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';
import { CompositeFilterDescriptor, SortDescriptor } from '@progress/kendo-data-query';
import { RiskAssessmentControlService } from '../service/risk-assessment.control.service';

@Component({
  selector: 'grc-risk-register-view',
  templateUrl: './risk-register-view.component.html',
  styleUrls: ['./risk-register-view.component.scss']
})
export class RiskRegisterViewComponent implements OnInit {

  @ViewChild(DataBindingDirective) dataBinding: DataBindingDirective;
  @ViewChild(GridComponent) public gridComponent: GridComponent;
  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
  public gridData: any;
  public loading: boolean = true;
  public minGridHeight = "100px";
  public maxGridWidth: any;
  public skip = 0;
  public pageSize = 10;
  public filters: CompositeFilterDescriptor;
  public sortDescriptor: Array<SortDescriptor>;
  public sort: SortDescriptor[] = [{
    field: 'controlId',
    dir: 'desc'
  }];
  constructor(private riskAssessmentService: RiskAssessmentControlService,) { }

  ngOnInit(): void {
    this.getScreenSize();

    this.loading = true;
    this.loadHistroyDetails();
  }


  @HostListener('window:resize', ['$event'])
  public getScreenSize() {
    let width = window.innerWidth;
    this.maxGridWidth = width - 150 + "px";
  }


  public loadHistroyDetails(): void {
    this.loading = true;
    this.riskAssessmentService.allResumeRiskAssessment().subscribe((response: any) => {
      this.gridData = response.result.filter((flag: any) => flag.registerFlag === 'Y');
      this.gridData.forEach((ele:any,index:any)=>{
        this.gridData[index].itriskId = ele.itriskId.toString()
      })
      this.loading = false;
    }, error => {
      this.loading = false;
    })
  };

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
  public onFilterChange(event) {
    this.filters = event;
  }

  /**called whenever sorting is applied on grid 
 * and returns all SortDescriptor array**/
  public onSortChange(event) {
    this.sortDescriptor = event;
  }



}
