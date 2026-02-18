import {Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { DataBindingDirective, GridComponent, RowArgs, SelectableSettings } from '@progress/kendo-angular-grid';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';
import { CompositeFilterDescriptor, SortDescriptor, process } from '@progress/kendo-data-query';
import { JwtTokenService } from 'src/app/services/jwt-token.service';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { AdmoRCSAService } from 'src/app/admo-rcsa/admo-service/admo-rcsa.service';
import { UtilityFileService } from 'src/app/admo-rcsa/utils/utility-file.service';
import { ExportExcelService, ExcelExportOptions } from '../../../app/export-excel/export-excel.service';

@Component({
  selector: 'grc-residual-heatmap-list-rcsa',
  templateUrl: './residual-heatmap-list-rcsa.component.html',
  styleUrls: ['./residual-heatmap-list-rcsa.component.scss'],
  providers: [DatePipe]

})
export class ResidualHeatmapListRcsaComponent implements OnInit {
 @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
  @ViewChild(GridComponent) public gridComponent: GridComponent;
  @ViewChild(DataBindingDirective) dataBinding: DataBindingDirective;

  public selectableSettings: SelectableSettings;
  public maxGridWidth: any;
  public minGridHeight = "100px";
  public rowSelection: any[] = [];
  public pageSize = 10;
  public loading: boolean = false;
  public filters: CompositeFilterDescriptor;
  public sortDescriptor: Array<SortDescriptor>;
  public skip = 0;
  public isApproveRejectBtn = false;
  public residualHeatMapList: any = [];
  public exportBtn: any = [{ text: 'PDF', icon: 'pdf' }, { text: 'Excel', icon: 'excel' }];
  public hasWriteAccess: boolean = false;
  public profileName: any;
  public today = new Date();
  public isDownload = true;
  public text1: any;
  public text2: any;
  public financialYear: string;
  public financialPeriod: string;
  public auditableEntity: string;
  public riskType: string;
  public riskOwner: string;
  public riskCategory: string;
  public riskSubCategory: string;
  public riskStatus: string;
  public evaluationOfCurrentControls: string;
  public riskValue: string;
  public dateTime: any;

  constructor(private riskAssessmentService: AdmoRCSAService,
    private ewsNotificationService: EwsNotificationService,
    private excelExportService: ExportExcelService,
    private datePipe: DatePipe, private utilityFile: UtilityFileService,
  
    private router: ActivatedRoute) {
    this.router.queryParams.subscribe(params => {
      this.financialYear = params['financialYear'];
      this.auditableEntity = params['auditableEntity'];
      this.riskType = params['riskType'];
      this.text1 = params['text1'];
      this.text2 = params['text2'];
      this.evaluationOfCurrentControls = params['evaluationOfCurrentControls'];
      this.riskValue = params['riskValue'];

    });
    this.getAllDetails();
  }



  ngOnInit(): void {
    this.initilzation();
    this.dateTime = this.datePipe.transform(Date.now(), 'dd-MM-yyyy HH:mm:ss');
  }

  public getAllDetails(): void {
    if (this.text1 == 'residual' && this.text2 == 'residual') {
      this.getCompleteResidualDetails();
    } else {
      this.filterResidualMapListAdmo();
    }
  
  }

  public initilzation(): void {
    this.profileName = sessionStorage.getItem("username");
    this.getScreenSize();
    this.setSelectableSettings();
    this.hasWritePermission();
  }


  public getCompleteResidualDetails(): void {
    this.loading = true;
    let json = {
      financialYear: null,
      auditableEntity: null,
      riskType: null,
      riskValue: null,
      evaluationOfCurrentControls: null,
     }
    this.riskAssessmentService.filterResidualMapListAdmo(json).subscribe((response: any) => {
      this.residualHeatMapList = response.result;
      this.loading = false;
      this.isDownload = this.residualHeatMapList?.length > 0 ? false : true;
    }
      , (err) => {
        this.loading = false;
      },
      () => {
        this.loading = false;

      });
  };

 getRiskColorClass(risk: string): string {
    return this.utilityFile.getRiskColorClass(risk);
  }
  getResidualRiskColorClass(risk: string): string {
    return this.utilityFile.getResidualRiskColorClass(risk);
  }


  public filterResidualMapListAdmo(): void {
    this.loading = true;
    let json = {
      financialYear: this.financialYear == 'All' ? null : this.financialYear == undefined ? null : this.financialYear,
      auditableEntity: this.auditableEntity == 'All' ? null : this.auditableEntity == undefined ? null : this.auditableEntity,
      riskType: this.riskType == 'All' ? null : this.riskType == undefined ? null : this.riskType,
      evaluationOfCurrentControls: this.evaluationOfCurrentControls == undefined ? null : this.evaluationOfCurrentControls,
      riskValue: this.riskValue == undefined ? null : this.riskValue,
    }
    this.riskAssessmentService.filterResidualMapListAdmo(json).subscribe((response: any) => {
      this.residualHeatMapList = response.result;
      this.loading = false;
      this.isDownload = this.residualHeatMapList?.length > 0 ? false : true;
    }, (err) => {
      this.loading = false;
    },
      () => {
        this.loading = false;

      });
  };



  public onCheckboxChange(e, data): void {
    if (e.target.checked) {
      this.rowSelection.push(data)
    } else {
      let index = this.rowSelection.findIndex((details: any) => details.itriskId === data.itriskId);
      if (index !== -1) {
        this.rowSelection.splice(index, 1);
      }
    }
    if (this.rowSelection.length > 1) {
      this.isApproveRejectBtn = true;
    } else {
      this.isApproveRejectBtn = false;
    }
  }

  public rowSelectionKey(context: RowArgs): string {
    return context.dataItem;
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
  public setSelectableSettings(): void {
    this.selectableSettings = {
      checkboxOnly: true,
      mode: 'multiple',
      enabled: true
    };
  }
  public onFilterChange(event): void {
    this.filters = event;
  }

  public sort: SortDescriptor[] = [{
    field: 'riskId',
    dir: 'desc'
  }];
  public onSortChange(event): void {
    this.sortDescriptor = event;
  }
  @HostListener('window:resize', ['$event'])
  public getScreenSize(): void {
    let width = window.innerWidth;
    this.maxGridWidth = width - 150 + "px";
  }

  public selectedRows: any = [];
  public onExportItemClick(item) {
    this.selectedRows = [];
   

      if (item.text == 'PDF') {
        this.gridComponent.saveAsPDF();
      } else if (item.text == 'Excel') {
        this.exportExcel();
      }
    
  }
  public updateLang(langKey: any): void {
    return this.ewsNotificationService.getLangVal(langKey);
  }

 

  public hasWritePermission() {
    let roles = ["ROLE_CRA_W_ERM"];
    this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
  }

public async exportExcel(dataToExport?: any[]): Promise<void> {
  const exportData = dataToExport ?? this.processData();
  const columnConfig = [
    { key: 'aeRiskUniqueId', width: 15, header: 'AE Risk Assessment ID' },
    { key: 'aeRiskId', width: 25, header: 'Risk ID' },
    { key: 'auditableEntity', width: 25, header: 'Auditable Entity' },
    { key: 'auditableEntityUniqueId', width: 25, header: 'Auditable Entity ID' },
    { key: 'aeObjective', width: 25, header: 'AE Objective' },
    { key: 'aeActivity', width: 25, header: 'AE Activity' },
    { key: 'riskScenarioTitle', width: 25, header: 'Risk Scenario Title' },
    { key: 'riskDescription', width: 25, header: 'Risk Description Statement' },
    { key: 'rootCause', width: 25, header: 'Root Cause' },
    { key: 'riskType', width: 25, header: 'Risk Type' },
    { key: 'riskOwner', width: 25, header: 'Risk Owner' },
    { key: 'totalAverageInherentRating', width: 25, header: 'Inherent Risk Rating' },
    { key: 'totalAverageResidualRating', width: 25, header: 'Residual Risk Rating' },
    { key: 'status', width: 25, header: 'Status' },
  ];
  const createRiskConditions = (columnKey: string, riskLevels: string[], styleGetter: (risk: string) => any) => {
    return {
      columnKey,
      conditions: riskLevels.map(riskLevel => ({
        condition: (value: string) => value === riskLevel,
        style: styleGetter(riskLevel)
      }))
    };
  };
  const inherentRiskLevels = ['Extreme Risk', 'Significant Risk', 'Moderate Risk', 'Low Risk'];
  const residualRiskLevels = ['Active Management', 'Continuous Review', 'Periodic Monitoring', 'No Major Concern'];
  const options: ExcelExportOptions = {
    data: exportData,
    fileName: 'Inherent Heat Map.xlsx',
    worksheetName: 'Inherent Heat Map',
    title: 'Inherent Heat Map List',
    profileName: this.profileName,
    dateTime: this.dateTime,
    columns: columnConfig.map(({ key, width }) => ({ key, width })),
    headers: columnConfig.map(col => col.header),
    headerToKeyMap: columnConfig.reduce((acc, col) => {
      acc[col.header] = col.key;
      return acc;
    }, {} as Record<string, string>),
    dataMapper: (item) => columnConfig.map(col => item[col.key]),
    conditionalFormatting: [
      createRiskConditions('totalAverageInherentRating', inherentRiskLevels, 
        (risk) => this.excelExportService.getRiskStyle(risk)),
      createRiskConditions('totalAverageResidualRating', residualRiskLevels, 
        (risk) => this.excelExportService.getResidualRiskColorClass(risk))
    ]
  };
  
  await this.excelExportService.exportExcel(options);
}


  private processData(): any[] {
    return process(this.residualHeatMapList, {
      filter: this.filters,
      sort: this.sortDescriptor
    }).data;
  }

  public get headerImageUrl(): string {
    return this.excelExportService.headerImageUrl();
  }

}