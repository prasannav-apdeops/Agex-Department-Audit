import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { GridComponent } from '@progress/kendo-angular-grid';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { ChartService } from '../services/chart.service';
import { Router } from '@angular/router';
import { ExcelExportComponent } from '@progress/kendo-angular-excel-export';
import { saveAs } from '@progress/kendo-file-saver';
import { ChartComponent } from '@progress/kendo-angular-charts';
import { exportPDF } from '@progress/kendo-drawing';
import { FormGroup, UntypedFormBuilder, UntypedFormControl, Validators, } from '@angular/forms';
import html2canvas from 'html2canvas';
import { JwtTokenService } from 'src/app/services/jwt-token.service';


@Component({
  selector: 'ews-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit {
  @ViewChild(GridComponent) public gridComponent: GridComponent;
  @ViewChild('excelexport') public excelExport: ExcelExportComponent;
  public inherentListAdmo: any[];
  public residualListAdmo: any[];
  public exportBtn: any = [{ text: 'PDF', icon: 'pdf' }, { text: 'Excel', icon: 'excel' }];
  exportOptions: string[] = ["image", "svg", "pdf"];
  exportInherentOptions: string[] = ["image"];
  @ViewChild('chart')
  private chart: ChartComponent;
  public residualRisk: any;
  public countryDetails: any;
  public assetTypeValues: any;
  public createForm: FormGroup;
  public residualForm: FormGroup;
  public showLink: boolean = false;
  public residualLink: boolean = false;
  public disableDropDownResidual: boolean = false;
  public isInherent = false;
  public isResidual = false;
  //public assetDropdownDisable: boolean = true;
  public disableDropDown = false;
  public financialYearList: string[] = this.generateFinancialYearList(2000, 2035);
  public hasWriteAccess: boolean = false;
  public auditableEntityDetails: any;
  public riskTypeList: any[] = [];
  public riskClassificationList: any[] = [];
  public isLoading = false;
  public isLoadingResidual = false;
  @ViewChild("inherentMap") inherentMap: ElementRef;
  @ViewChild("residualMap") residualMap: ElementRef;

  constructor(private chartService: ChartService,
    private ewsNotificationService: EwsNotificationService, private router: Router, private fb: UntypedFormBuilder,) {
    this.hasWritePermission();
    this.loadCreateForm();
    this.getAllInherentData('On-Load');
    this.getAllResidualData('On-Load');

    this.auitableEntityGetAll();
    this.getAllRisk();
    this.getAllRiskClassification();
  }
  ngOnInit(): void {

  }

  loadCreateForm(): void {
    this.createForm = this.fb.group({
      financialYear: [null, Validators.required],
      auditableEntity: [null, Validators.required],
      riskType: [null, Validators.required],
      riskClassification: [null, Validators.required]
    });
    this.residualForm = this.fb.group({
      financialYear: [null, Validators.required],
      auditableEntity: [null, Validators.required],
      riskType: [null, Validators.required],
      riskClassification: [null, Validators.required]
    });
  }

  public generateFinancialYearList(startYear: number, endYear: number): string[] {
    const years = Array.from({ length: endYear - startYear + 1 }, (_, i) => (startYear + i).toString());
    return ['All', ...years];
  }

  public getAllRiskClassification() {
    this.chartService.getAllRisksClassification().subscribe(
      res => {
        this.riskClassificationList = [
          { riskClassificationName: 'All', activeFlag: 'Y' },
          ...res.result
        ];
      },
      err => {
        // this.loading = false;
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal(err.error.errorMsg));

      },
    );
  }


  public getAllRisk() {
    this.chartService.getAllRisks().subscribe(
      res => {
        this.riskTypeList = [
          { riskCategoryName: 'All', activeFlag: 'Y' },
          ...res.result
        ];
      },
      err => {
        // this.loading = false;
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal(err.error.errorMsg));

      },
    );
  }

  public auitableEntityGetAll(): void {
    this.chartService.getAllOrgMapping().subscribe({
      next: (response) => {
        this.auditableEntityDetails = [
          { auditableEntity: 'All' },
          ...(response.result || [])
        ];
      },
      error: (err) => {
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal(err.error.errorMsg));
      },
    });
  }



  public getAllInherentData(type: any) {
    this.isInherent = false;
    this.showLink = false;
    this.disableDropDown = false;
    this.isLoading = true;
    this.chartService.getInherentMapAdmo().subscribe(
      res => {
        this.processResponse(res, type);
      },
      err => {
        this.isInherent = false;
        this.isLoading = false;
        this.ewsNotificationService.showErrorNotification("No records found");
      }
    );
  }
  public getAllResidualData(type: any) {
    this.isLoadingResidual = true;
    this.isResidual = false;
    this.residualLink = false;
    this.disableDropDownResidual = false;
    this.residualListAdmo = [];
    this.chartService.getResidualMapAdmo().subscribe(
      res => {
        this.processResidualResponse(res, type);
      },
      err => {
        this.isInherent = false;
        this.isLoadingResidual = false;
        this.ewsNotificationService.showErrorNotification("No records found");
      }
    );
  }

  private processResponse(res: any, type: any) {
    this.inherentListAdmo = res?.result;
    const hasData = this.inherentListAdmo.length > 0;
    if (type === 'On-Load') {
      this.isInherent = hasData;
      this.isLoading = false;
    } else {
      this.isInherent = hasData;
      this.showLink = hasData;
      this.disableDropDown = hasData;
      this.isLoading = false;

    }
  }

  private processResidualResponse(res: any, type: any) {
    this.residualListAdmo = res?.result;
    const hasData = this.residualListAdmo.length > 0;
    if (type === 'On-Load') {
      this.isResidual = hasData;
      this.isLoadingResidual = false;
    } else {
      this.isResidual = hasData;
      this.isLoadingResidual = false;
      this.residualLink = hasData;
      this.disableDropDownResidual = hasData;
      this.isLoadingResidual = false;
    }
  }


  public riskTypeRest(): void {
    this.createForm.get('riskType')?.setValue(null);
  }

  public residualRiskReset(): void {
    this.residualForm.get('riskType')?.setValue(null);
  }



  public statusValueChange(): void {
    let formValue = this.createForm.value;
    let json = {
      financialYear: formValue.financialYear == 'All' ? null : formValue.financialYear,
      auditableEntity: formValue.auditableEntity == 'All' ? null : formValue.auditableEntity,
      riskType: formValue.riskType == 'All' ? null : formValue.riskType,
      riskClassification: formValue.riskClassification == 'All' ? null : formValue.riskClassification,
    }
    const allValuesNull = (obj: any) => {
      return Object.values(obj).every(value => value === null);
    };
    if (this.createForm.valid) {
      if (allValuesNull(json)) {
        this.getAllInherentData('On-Check');
      } else {
        this.inherentListAdmo = [];
        this.isLoading = true;
        this.chartService.filterInherentMapCountAdmo(json).subscribe(
          res => {
            this.inherentListAdmo = res.result;
            this.isInherent = this.inherentListAdmo.length > 0 ? true : false;
            this.showLink = this.inherentListAdmo.length > 0 ? true : false;
            this.disableDropDown = this.inherentListAdmo.length > 0 ? true : false;
            this.isLoading = false;
          },
          err => {
            this.isLoading = false;
          },
        );
      }
    }
  }


  public statusValueChangeResidual(): void {
    let formValue = this.residualForm.value;
    let json = {
      financialYear: formValue.financialYear == 'All' ? null : formValue.financialYear,
      auditableEntity: formValue.auditableEntity == 'All' ? null : formValue.auditableEntity,
      riskType: formValue.riskType == 'All' ? null : formValue.riskType,
      riskClassification: formValue.riskClassification == 'All' ? null : formValue.riskClassification,
    }
    const allValuesNull = (obj: any) => {
      return Object.values(obj).every(value => value === null);
    };
    if (this.residualForm.valid) {
      if (allValuesNull(json)) {
        this.getAllResidualData('On-Check');
      } else {
        this.residualListAdmo = [];
        this.isLoadingResidual = true;
        this.chartService.filterResidualMapCountAdmo(json).subscribe(
          res => {
            this.residualListAdmo = res.result;
            this.isResidual = this.residualListAdmo.length > 0 ? true : false;
            this.residualLink = this.residualListAdmo.length > 0 ? true : false;
            this.disableDropDownResidual = this.residualListAdmo.length > 0 ? true : false;
            this.isLoadingResidual = false;
          },
          err => {
            this.isLoadingResidual = this.isLoadingResidual = false;
            ;

          },
        );
      }
    }
  }

  public clearDisabled(type: any): void {
    if (type === 'Inherent') {
      if (this.createForm.valid) {
        this.getAllInherentData('On-Load');
        this.createForm.reset();
        this.disableDropDown = false;
        this.showLink = false;
        this.inherentListAdmo = [];
      } else {
        this.createForm.reset();
      }
    } else {
      if (this.residualForm.valid) {
        this.getAllResidualData('On-Load');
        this.residualForm.reset();
        this.disableDropDownResidual = false;
        this.residualLink = false;
        this.residualListAdmo = [];
      } else {
        this.residualForm.reset();
      }
    }

  }



  public getListWithFilter() {
    let formValue = this.createForm.value;
    this.router.navigate(["/side-navbar", "inherent-heatmap-list-admo"], {
      queryParams: {
        financialYear: formValue.financialYear == 'All' ? null : formValue.financialYear,
        auditableEntity: formValue.auditableEntity == 'All' ? null : formValue.auditableEntity,
        riskType: formValue.riskType == 'All' ? null : formValue.riskType,
        riskClassification: formValue.riskClassification == 'All' ? null : formValue.riskClassification,
      }
    })
  }

  public redirectInherentMap(likelihood: string, impactScore: string): void {
    let formValue = this.createForm.value;
    this.router.navigate(["/side-navbar", "inherent-heatmap-list-admo"], {
      queryParams: {
        financialYear: formValue.financialYear == 'All' ? null : formValue.financialYear,
        auditableEntity: formValue.auditableEntity == 'All' ? null : formValue.auditableEntity,
        riskType: formValue.riskType == 'All' ? null : formValue.riskType,
        riskClassification: formValue.riskClassification == 'All' ? null : formValue.riskClassification,
        likelihoodScore: likelihood,
        impactScore: impactScore,
      }
    });
  }

  public getListWithFilterResidual() {
    let formValue = this.residualForm.value;
    this.router.navigate(["/side-navbar", "residual-heatmap-list-admo"], {
      queryParams: {
        financialYear: formValue.financialYear == 'All' ? null : formValue.financialYear,
        auditableEntity: formValue.auditableEntity == 'All' ? null : formValue.auditableEntity,
        riskType: formValue.riskType == 'All' ? null : formValue.riskType,
        riskClassification: formValue.riskClassification == 'All' ? null : formValue.riskClassification,
      }
    })
  }

  public redirectResidualMap(riskValue: string, evaluationOfCurrentControls: string): void {
    let formValue = this.residualForm.value;
    this.router.navigate(["/side-navbar", "residual-heatmap-list-admo"], {
      queryParams: {
        financialYear: formValue.financialYear == 'All' ? null : formValue.financialYear,
        auditableEntity: formValue.auditableEntity == 'All' ? null : formValue.auditableEntity,
        riskType: formValue.riskType == 'All' ? null : formValue.riskType,
        riskClassification: formValue.riskClassification == 'All' ? null : formValue.riskClassification,
        evaluationOfCurrentControls: evaluationOfCurrentControls,
        riskValue: riskValue,
      }
    });
  }


  public viewAllInherantRiskList(data) {
    if (data == 'inherent') {
      this.router.navigate(["/side-navbar", "inherent-heatmap-list-admo"], {
        queryParams: {
          text1: 'inherent',
          text2: 'inherent'
        }
      })
    } else {
      this.router.navigate(["/side-navbar", "residual-heatmap-list-admo"], {
        queryParams: {
          text1: 'residual',
          text2: 'residual'
        }
      }

      );
    }
  }

  public viewAllInherantRisk() {
    this.createForm.reset();
    this.getAllInherentData('On-Load')
  }

  public viewAllResidualRisk() {
    this.residualForm.reset();
    this.getAllResidualData('On-Load');
  }

  public onExportItemClick(item) {
    if (item.text == 'PDF') {
      this.gridComponent.saveAsPDF();
    } else if (item.text == 'Excel') {
      this.gridComponent.saveAsExcel();
    }
  }



  exportChart(item): void {
    switch (item) {
      case "image": this.exportImage();
        break;
      case "pdf": this.exportPDF();
        break;
      case "svg": this.exportSVG();
        break;
      default: console.log("Default hangler");
        break;
    }
  }


  exportImage(): void {
    this.chart.exportImage().then((dataURI) => {
      saveAs(dataURI, 'Residual Risk.png');
    });
  }

  exportPDF(): void {
    const visual = this.chart.exportVisual();
    exportPDF(visual, {
      paperSize: "A4",
      landscape: true
    }).then((dataURI) => {
      saveAs(dataURI, 'Residual Risk.pdf');
    });
  }

  exportSVG(): void {
    this.chart.exportSVG().then((dataURI) => {
      saveAs(dataURI, 'Residual Risk.svg');
    });
  }

  downloadImage(type: any) {
    const element = type === 'Inherent' ? this.inherentMap.nativeElement : this.residualMap.nativeElement;
    const filename = type === 'Inherent' ? "Inherent Risk Heat Map.jpeg" : "Residual Risk Heat Map.jpeg";
    const yAxisTitle = document.querySelector('.y-axis-title') as HTMLElement;
    const xAxisMain = document.querySelector('.x-axis-main') as HTMLElement;
    yAxisTitle?.classList.add('hide-for-download');
    xAxisMain?.classList.add('hide-for-download');
    setTimeout(() => {
      this.captureAndDownload(element, filename);
      setTimeout(() => {
        yAxisTitle?.classList.remove('hide-for-download');
        xAxisMain?.classList.remove('hide-for-download');
      }, 100);
    }, 100);
  }
  private captureAndDownload(element: HTMLElement, filename: string) {
    html2canvas(element).then(canvas => {
      const link = document.createElement('a');
      link.href = canvas.toDataURL("image/jpeg");
      link.download = filename;
      link.click();
    });
  }

  public hasWritePermission(): void {
    let roles = ["ROLE_DASHBOARD_HEATMAP_WRITE"];
    this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
  }




}

