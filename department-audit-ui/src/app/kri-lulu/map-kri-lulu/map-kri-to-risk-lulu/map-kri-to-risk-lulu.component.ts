import { ChangeDetectorRef, Component, HostListener, Input, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { DataBindingDirective, GridComponent, GridDataResult, RowArgs, SelectableSettings } from '@progress/kendo-angular-grid';
import { RiskMonitorService } from '../../services/risk-monitor.service';
import { MapKriToRiskService } from "../../services/map-kri-to-risk.service"
import { JwtTokenService } from '../../../services/jwt-token.service';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';;
import { Kri, RiskKriMaping } from '../../models/risk-monitoring';
import { RiskAssessmentControlService } from '../../../risk-assessment-control-effectiveness/service/risk-assessment.control.service'
import { orderBy, SortDescriptor } from '@progress/kendo-data-query';

@Component({
  selector: 'grc-map-kri-to-risk-lulu',
  templateUrl: './map-kri-to-risk-lulu.component.html',
  styleUrls: ['./map-kri-to-risk-lulu.component.scss']
})
export class MapKriToRiskLuluComponent implements OnInit {

  @ViewChild(DataBindingDirective) dataBinding: DataBindingDirective;
  @ViewChild(GridComponent) public gridComponent: GridComponent;
  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
  //public gridData: Kri[];
  public gridData: any[];
  public sortedGridData: any[];
  @Input() kriId: any;
  @Input() kriUniqueId: any;
  public kri: Kri;
  public loading: boolean = true;
  public minGridHeight = "250px";
  public maxGridWidth: any;
  public skip = 0;
  public pageSize = 10;
  public autoId = 0;
  public hasWriteAccess: boolean = false;
  public resumeAllDetails: [];
  public rowSelection: any[] = [];
  public selectableSettings: SelectableSettings;
  public changeditriskId: string;
  public selectedRows: any;
  public showMappingGrid: boolean = false;
  public selectedResult: any;
  public kriRiskMapId: string;
  public btnDisable: boolean = true;
  public riskQuantification: any;
  public riskContainmentStatus: any;
  public uploadedFiles: any;
  public showFileDiv: boolean = false;
  public analysisClassificationDetails: any;
  public isShowActionPlan = false;
  public gridDataReduce: any;
  public isClosed = false;

  public gridView: GridDataResult;
  public sortByItriskId: SortDescriptor[] = [
    {
      field: "itriskId",
      dir: "asc",
    },
  ];
  
  constructor(private riskMonitorService: RiskMonitorService,
    private ewsNotificationService: EwsNotificationService,
    private mapKriToRiskService: MapKriToRiskService,
    private riskAssessmentService: RiskAssessmentControlService,
    private router: Router, private cdr: ChangeDetectorRef) {
    this.loadResumeRiskAssessment();
    this.getScreenSize();
  }

  ngOnInit(): void {
    this.setSelectableSettings();
    this.hasWritePermission();
  }

  public getMappedRisk() {
    this.loading = true
    this.mapKriToRiskService.getRiskMappingByKri(this.kriId).subscribe(
      res => {
        if(res.result.length > 0) {
            this.kriRiskMapId = res.result[0].kriRiskMapId;
            console.log('mahes', this.kriRiskMapId)
            let newVal = [];
            res.result.forEach((ele) => {
            newVal.push(parseInt(ele.riskId))
          })
          this.rowSelection = this.sortedGridData.filter(risk => 
            newVal.includes(risk.itriskId)
          );
          
          this.sortedGridData.map(item => {
            const isMatch = this.rowSelection.some(obj => obj.itriskId === item.itriskId);
            item.isRowSelcted = isMatch;
          })
          this.gridData = this.sortedGridData.sort((a, b) => {
            if (a.isRowSelcted !== b.isRowSelcted) {
              // Sort by `isRowSelcted` (true first)
              return Number(b.isRowSelcted) - Number(a.isRowSelcted);
            }
            // If `isRowSelcted` is the same, sort by `itriskId` 
            return a.itriskId - b.itriskId;
          });
          // this.grid.refresh();
          // this.cdr.detectChanges();
          
          // this.gridView = {
          //   data: orderBy(this.gridData, this.sortByItriskId),
          //   total: this.gridData.length
          // };
          this.loading = false;
        } else {
          this.gridData = this.sortedGridData;
          // this.ewsNotificationService.showNotification("No results found in mapping");
          console.log("No results found in mapping api");
          this.loading = false;
        }
      },
      err => {
        this.loading = false;
        this.ewsNotificationService.showErrorNotification("Error while sorting KRI data"); 
      },
    );
  }

  public loadResumeRiskAssessment() {
    this.gridData = [];
    this.loading = true;
    this.riskAssessmentService.allResumeRiskAssessment().subscribe(
      res => {
        // this.gridData = res.result;//.filter(res => res.deleteFlag != 'D');
        if(res.result.length > 0) {
          res.result.forEach((element: any, index) => {
            res.result[index].isRemaks = element.activeFlag === 'Y' ? true : false
          });
          // this.loading = false;
          // this.minGridHeight = "120px";
          this.sortedGridData = res.result
          this.getMappedRisk();
        } else {
          this.gridData = [];
          this.loading = false;
          this.ewsNotificationService.showNotification("No results found")
        }
      },
      err => {
        this.loading = false;
        this.ewsNotificationService.showErrorNotification("Error while loading KRI data");
      },
      () => {
       
      }
    );
  }

  public saveRisk() {
    if (this.kriRiskMapId) {
      this.btnDisable = true;
      this.selectedResult = this.selectedRows.map(({ itriskId, itriskUniqueId }) => ({ itriskId, itriskUniqueId }))
      this.selectedResult.forEach((ele: any, index: any) => {
        this.selectedResult[index].kriId = this.kriId;
        this.selectedResult[index].kriUniqueId = this.kriUniqueId;
      })
      this.selectedResult = this.selectedResult.map(item => {
        return {
          riskId: item.itriskId,
          riskRegId: item.itriskUniqueId,
          kriId: item.kriId,
          kriUniqueId: item.kriUniqueId
        };
      });
      this.mapKriToRiskService.UpdateMapRisk(this.selectedResult, this.kriId).subscribe(
        (res) => {
          this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('itrisk.management.risk.monitoring.KRI.created.success.msg'));
          this.btnDisable = false;
        },
        err => {
          this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('itrisk.management.risk.monitoring.KRI.created.error.msg'));
          this.btnDisable = false;
        },
        () => {
          this.router.navigate(["/side-navbar", "kri"]);
          this.btnDisable = false;
        }
      );
    } else {
      this.selectedResult = this.selectedRows.map(({ itriskId, itriskUniqueId }) => ({ itriskId, itriskUniqueId }))
      this.selectedResult.forEach((ele: any, index: any) => {
        this.selectedResult[index].kriId = this.kriId;
        this.selectedResult[index].kriUniqueId = this.kriUniqueId;
      })
      this.selectedResult = this.selectedResult.map(item => {
        return {
          riskId: item.itriskId,
          riskRegId: item.itriskUniqueId,
          kriId: item.kriId,
          kriUniqueId: item.kriUniqueId
        };
      });
      this.btnDisable = true;
      this.mapKriToRiskService.saveMapRisk(this.selectedResult).subscribe(
        (res) => {
          this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('itrisk.management.risk.monitoring.KRI.created.success.msg'));
          this.btnDisable = false;
        },
        err => {
          this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('itrisk.management.risk.monitoring.KRI.created.error.msg'));
        },
        () => {
          this.router.navigate(["/side-navbar", "kri"]);
          this.btnDisable = false;
        }
      );
    }
  }

  /**changes the grid width based on screen size**/
  @HostListener('window:resize', ['$event'])
  public getScreenSize(_event?) {
    let width = window.innerWidth;
    this.maxGridWidth = width - 150 + "px";
  }

  public hasWritePermission() {
    let roles = ["ROLE_CKRI_W_ERM"];
    this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
  }

  public updateLang(langKey: any): void {
    return this.ewsNotificationService.getLangVal(langKey);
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

  /**selectable settings**/
  public setSelectableSettings(): void {
    this.selectableSettings = {
      checkboxOnly: true,
      mode: 'multiple',
      enabled: true
    };
  }
  public rowSelectionKey(context: RowArgs): string {
    return context.dataItem;
  }



  
  public onSelectedKeysChange(e) {
    this.selectedRows = e
    this.btnDisable =false
    
  }


 
  public cellClickHandler(data:any):void{
    console.log(data)
    this.riskContainmentStatus=[];
    this.showFileDiv=false;
    this.riskQuantification = [];
    this.riskContainmentStatus=[];
    this.analysisClassificationDetails=[];
    this.getRiskQuantificationParticular(data.itriskId)
    this.getRiskContainmentStatusParticular(data.itriskId);
    this.getAnalysisClassificationID(data.itriskId);
    this.isRiskAssessmentDetails = true;
  }

  public getRiskQuantificationParticular(itriskId: any) {
    this.riskAssessmentService.getRiskQuantificationParticular(itriskId).subscribe(res => {
      if (res.result) {
        this.riskQuantification = res.result
      }
    }, err => {

    });
  }
  public getRiskContainmentStatusParticular(itriskId: any) {
    this.uploadedFiles = [];
    this.riskAssessmentService.getRiskContainmentStatusParticular(itriskId).subscribe(res => {
      if (res.result) {
        this.riskContainmentStatus = res.result
        this.isClosed = this.riskContainmentStatus.riskStatus == 'Closed' ? false : true;
        this.riskAssessmentService.getAttachments(itriskId).subscribe(
          res => {
            let getfiles = res.result;
            this.uploadedFiles = getfiles;
            if (this.uploadedFiles.length > 0) {
              this.showFileDiv = true
            } else {
              this.showFileDiv = false
            }
          });
      }
    }, err => {

    });
  }

  getAnalysisClassificationID(itRiskID: number): void {
    this.riskAssessmentService.getAnalysisClassificationID(itRiskID).subscribe((response: any) => {
      this.analysisClassificationDetails = response.result;
      if (this.analysisClassificationDetails) {
        this.isShowActionPlan = true;
        this.gridDataReduce = response.result.controlTestingEffectiveness;
      } else {
        this.isShowActionPlan = false;
      }
    }, err => {

    })
  }

  public isRiskAssessmentDetails = false;
  cancelControlPopup():void{
    this.isRiskAssessmentDetails = false;
  }
}