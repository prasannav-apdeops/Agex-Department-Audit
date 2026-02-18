import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { ExcelExportData, Workbook } from '@progress/kendo-angular-excel-export';
import { GridComponent, RowArgs, SelectableSettings } from '@progress/kendo-angular-grid';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';
import { CompositeFilterDescriptor, SortDescriptor, process } from '@progress/kendo-data-query';
import { saveAs } from '@progress/kendo-file-saver';
import { JwtTokenService } from 'src/app/services/jwt-token.service';
import { CreateRiskAssessmentControlDetails } from '../model/risk-assessment-control';
import { RiskAssessmentControlService } from '../service/risk-assessment.control.service'
import { Router } from '@angular/router';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { DatePipe } from '@angular/common';
@Component({
  selector: 'grc-create-risk-assessment',
  templateUrl: './create-risk-assessment.component.html',
  styleUrls: ['./create-risk-assessment.component.scss'],
  providers: [DatePipe]
})
export class CreateRiskAssessmentComponent implements OnInit {
  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
  @ViewChild(GridComponent) public gridComponent: GridComponent;

  public selectableSettings: SelectableSettings;
  public viewPage: boolean = false;
  public maxGridWidth: any;
  public minGridHeight = "100px";
  public rowSelection: any[] = [];
  public pageSize = 10;
  public loading: boolean = false;
  public filters: CompositeFilterDescriptor;
  public sortDescriptor: Array<SortDescriptor>;
  public skip = 0;
  public isResumeAssessment = false;
  public resumeAllDetails: any = [];
  public exportBtn: any = [{ text: 'PDF', icon: 'pdf' }, { text: 'Excel', icon: 'excel' }];
  public hasWriteAccess: boolean = false;
  public createRiskAssessmentForm: UntypedFormGroup;
  public createAssessmentDetails: CreateRiskAssessmentControlDetails;
  public organizationList: any;
  public departmentList: any;
  public financialYearList: any;
  public financialPeriodList: any;
  public riskOwnerList: any;
  public riskCategoryList: any;
  public riskSubCategoryList: any;
  public informationText = 'itrisk.management.risk.library.createrisk';
  public disableDropDown: boolean = false
  public deleteForm: UntypedFormGroup;
  public riskIdforDelete: any;
  public showDeleteConfirmationDialog: boolean = false;
  public IdforDelete

  public isRiskID = false;
  public profileName: any;
  public today = new Date();
  constructor(private fb: UntypedFormBuilder, private riskAssessmentService: RiskAssessmentControlService,
    private router: Router,
    private datePipe: DatePipe,
    private ewsNotificationService: EwsNotificationService,

  ) { }

  ngOnInit(): void {
    this.initilzation();
  }




  public initilzation(): void {
    this.profileName = sessionStorage.getItem("username");
    this.getScreenSize();
    this.hasWritePermission();
    this.loadOrganizationDetail();
    this.loadCreateRiskAssessmentForm();
    this.loadGetAllMaster();
    this.loadGetAllDepartment();
    this.loadResumeRiskAssessment();
    this.setSelectableSettings();
    this.allData = this.allData.bind(this);
  }

  public loadCreateRiskAssessmentForm(): void {
    this.createRiskAssessmentForm = this.fb.group({
      financialYear: new UntypedFormControl(null, [Validators.required]),
      financialPeriod: new UntypedFormControl(null, [Validators.required]),
      organization: new UntypedFormControl(null, [Validators.required]),
      department: new UntypedFormControl(null, [Validators.required]),
      riskOwner: new UntypedFormControl(null, [Validators.required]),
      riskCategory: new UntypedFormControl(null, [Validators.required]),
      riskSubCategory: new UntypedFormControl(null, [Validators.required]),
      riskOpportunityDesc: new UntypedFormControl(null, [Validators.required]),
      riskItem: new UntypedFormControl(null, [Validators.required]),
    });
  }
  public loadOrganizationDetail(): void {
    this.riskAssessmentService.getAllOrganizations().subscribe((response: any) => {
      this.organizationList = response.result.filter((res: any) => res.activeFlag == 'Y');
    })
  };

  public loadGetAllMaster(): void {
    this.riskAssessmentService.getAllMaster().subscribe((response: any) => {
      this.financialPeriodList = response.result.financialPeriod;
      this.riskCategoryList = response.result.categoryAndSubcategory;
      this.riskOwnerList = response.result.riskOwner;
      this.financialYearList = response.result.financialYear;
    })
  };

  public loadGetAllDepartment(): void {
    this.riskAssessmentService.getAllDepartment().subscribe((response: any) => {
      this.departmentList = response.result.filter((res: any) => res.activeFlag == 'Y');
    })
  };



  public loadResumeRiskAssessment(): void {
    this.loading = true;
    this.riskAssessmentService.allResumeRiskAssessment().subscribe((response: any) => {
      this.resumeAllDetails = response.result.filter((flag: any) => {
        return (flag.analysisClassificationFlag !== 'Y' || flag.containmentFlag !== 'Y' ||
          flag.quantificationFlag !== 'Y' || flag.approvalInitStatus == "Rejected")
      });
      this.resumeAllDetails.forEach((ele: any, index: any) => {
        this.resumeAllDetails[index].itriskId = ele.itriskId.toString()
      })
      this.loading = false;
    }, error => {
      this.loading = false;
    })
  };

  public categoryList(data: any): void {
    this.createRiskAssessmentForm.controls['riskSubCategory'].reset();
    this.riskSubCategoryList = [];
    let riskSubCategory = this.riskCategoryList.find((categoryValue: any) =>
      categoryValue.riskCategory == data)
    this.riskSubCategoryList = riskSubCategory.riskSubCategory;
  }

  public riskAssessmentDetails: any;
  public isAddDisablebtn = false;
  public createRiskAssessment(): void {
    if (this.createRiskAssessmentForm.valid) {
      if (this.informationText == 'itrisk.management.risk.library.createrisk') {
        this.isAddDisablebtn = true;
        this.disableDropDown = true;
        this.riskAssessmentService.createRiskAssessmentControl(this.createRiskAssessmentForm.value).subscribe((res: any) => {
          this.riskAssessmentService.riskControlInformation = res.result;
          this.riskAssessmentDetails = res.result;
          console.log('ris', res.result)
          this.informationText = 'itrisk.management.risk.assessment.add.additional.information';
          this.isRiskID = true;
          this.isAddDisablebtn = false;
          this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('itrisk.management.risk.register.control.risk.add.risk'));
        }, err => {
          this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('itrisk.management.risk.register.control.risk.add.risk.error'));
        });
      } else if (this.informationText == 'itrisk.management.risk.assessment.add.additional.information') {
        this.router.navigate(["/side-navbar", "risk-assessment-control"]);
      }
    }
    else {
      this.createRiskAssessmentForm.markAllAsTouched();
    }
  }


  public onSelectedKeysChange(e): void {
    if (this.rowSelection.length > 0 && this.rowSelection.length < 2) {
      this.isResumeAssessment = true;
    } else {
      this.isResumeAssessment = false;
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
      mode: 'single',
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
    if (this.rowSelection.length > 0) {
      this.rowSelection.forEach(id => {
        let risk = this.resumeAllDetails.find((p: any) => p.itriskId === id.itriskId);
        if (risk) {
          this.selectedRows.push(risk);
        }
      });
      if (item.text == 'PDF') {
        this.resumeAllDetails = this.selectedRows;
        this.gridComponent.saveAsPDF();
        this.loadResumeRiskAssessment()
      } else if (item.text == 'Excel') {
        this.resumeAllDetails = this.selectedRows;
        this.gridComponent.saveAsExcel();
        this.loadResumeRiskAssessment()
      }
    }
    else {
      if (item.text == 'PDF') {
        this.gridComponent.saveAsPDF();
      } else if (item.text == 'Excel') {
        this.gridComponent.saveAsExcel();
      }
    }
  }
  public updateLang(langKey: any): void {
    return this.ewsNotificationService.getLangVal(langKey);
  }
  public onExcelExport(args: any): void {
    args.preventDefault();
    const workbook = args.workbook;
    const rows = workbook.sheets[0].rows;
    rows.forEach((row) => {
      if (row.type === 'data') {
        row.cells.forEach((cell) => {
          switch (cell.value) {
            case "Low": cell.background = '#00b050';
              cell.value = "Low";
              break;
            case "Medium": cell.background = '#FFFF00';
              cell.value = "Medium";
              break;
            case "Medium High": cell.background = '#FFC000';
              cell.value = "Medium High";
              break;
            case "High": cell.background = '#FF0000';
              cell.value = "High";
              break;
          }
        });
      }
    });
    const newDate = Date.now()
    const datewithTime = this.datePipe.transform(newDate, 'dd-MM-yyyy HH:mm:ss', '+04:00');
    const profileAndDate = `Report Fetched By: ${this.profileName}\nReport Created On: ${datewithTime}`;
    rows.unshift({
      cells: [
        // Spanned header cell
        {
          value: 'Abu Dhabi Media Office',
          colSpan: 2,
          color: 'black',
          textAlign: 'left',
          fontSize: 18,
          bold: true,
        },
        {
          value: 'Resume Risk Assessment List',
          colSpan: 3,
          color: 'black',
          textAlign: 'center',
          fontSize: 18,
          bold: true,
        }, {
          value: profileAndDate,
          colSpan: 4,
          color: 'black',
          textAlign: 'right',
          fontSize: 16,
          bold: true,
          wrap: true,
        },
      ],
      height: 50,
    });
    workbook.sheets[0].rows = [...workbook.sheets[0].rows,];
    new Workbook(workbook).toDataURL().then((dataUrl: string) => {
      saveAs(dataUrl, `Resume Risk Assessment list.xlsx`);
    });
  }
  public allData(): ExcelExportData {
    const result: ExcelExportData = {
      data: process(this.resumeAllDetails, { filter: this.filters, sort: this.sortDescriptor }).data
    };
    return result;
  }

  get headerImageUrl(): string {
    return 'assets/images/lulu.png' + '?timestamp=' + Date.now();
  }
  public hasWritePermission() {
    let roles = ["ROLE_CRA_W_ERM"];
    this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
  }
  public resumeDetails(): void {
    this.riskAssessmentService.riskControlInformation = this.rowSelection[0];
    this.router.navigate(["/side-navbar", "risk-assessment-control"], {
      queryParams: {
        resumeassessment: 'ResumeControl'
      }
    })
  }

  public removeHandler(data) {
    this.createAssessmentDetails = data;
    console.log("ss", data)
    this.riskIdforDelete = this.createAssessmentDetails.itriskId;
    this.showDeleteConfirmationDialog = true;
    this.createDeleteForm();
  }
  public closeDeleteConfirmationDialog() {
    this.showDeleteConfirmationDialog = false;
  }

  public createDeleteForm() {
    this.deleteForm = this.fb.group({
      remarks: new UntypedFormControl(null, Validators.required),
    });
  }

  public cancelDelete() {
    this.closeDeleteConfirmationDialog();
    this.loadResumeRiskAssessment();
  }

  public removeRisk() {
    const deptObj = {
      //itriskId: this.riskIdforDelete,
      itriskId: parseInt(this.riskIdforDelete),
      //remarks: this.deleteForm.get('remarks').value
    };
    if (this.deleteForm.valid) {
      this.riskAssessmentService.deleteRiskAssessment(deptObj).subscribe(
        (res) => {
          this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('itrisk.assessment.delete.success'));
          this.loadResumeRiskAssessment();
        },
        (error) => {
          this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('itrisk.assessment.delete.unsuccess'));
        },
        () => {
          this.closeDeleteConfirmationDialog()
        });

    }
    // else {
    //   this.deleteForm.markAllAsTouched();
    // }
  }
}
