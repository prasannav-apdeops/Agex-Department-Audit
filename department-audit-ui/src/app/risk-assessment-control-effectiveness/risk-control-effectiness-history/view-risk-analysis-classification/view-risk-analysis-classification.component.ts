import { Component, HostListener, Input, OnInit, ViewChild } from '@angular/core';
import { RiskAssessmentControlService } from '../../service/risk-assessment.control.service';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';

@Component({
  selector: 'grc-view-risk-analysis-classification',
  templateUrl: './view-risk-analysis-classification.component.html',
  styleUrls: ['./view-risk-analysis-classification.component.scss']
})
export class ViewRiskAnalysisClassificationComponent implements OnInit {
  @Input() public risk: any;
  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
  public analysisClassificationDetails: any;
  public residualRiskRating: any;
  public isShowActionPlan = false;
  public gridDataReduce: any;
  public maxGridWidth: any;

  constructor(
    private riskAssessmentService: RiskAssessmentControlService,

  ) { }

  ngOnInit(): void {
    console.log(this.risk)
    this.getScreenSize();
    this.getAnalysisClassificationID();
  }

  public getAnalysisClassificationID() {
    this.riskAssessmentService.riskRegisterAssessment.subscribe((res: any) => {
      if (res) {
        this.analysisClassificationDetails = res?.analysisClasificationDto;
        this.residualRiskRating = this.analysisClassificationDetails?.residualRiskRating;
        if (this.analysisClassificationDetails?.controlTestingEffectiveness?.length > 0) {
          this.isShowActionPlan = true;
          this.gridDataReduce = this.analysisClassificationDetails?.controlTestingEffectiveness;
        }
      }
    }, err => {
    });
  }


  @HostListener('window:resize', ['$event'])
  public getScreenSize() {
    let width = window.innerWidth;
    this.maxGridWidth = width - 130 + "px";
  }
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
