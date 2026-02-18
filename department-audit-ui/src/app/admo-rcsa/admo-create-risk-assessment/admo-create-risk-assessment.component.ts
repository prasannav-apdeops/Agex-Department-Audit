import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { GridComponent, RowArgs, SelectableSettings } from '@progress/kendo-angular-grid';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';
import { CompositeFilterDescriptor, SortDescriptor, process } from '@progress/kendo-data-query';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { AdmoRCSAService } from '../admo-service/admo-rcsa.service';
import { ExcelExportOptions, ExportExcelService } from 'src/app/export-excel/export-excel.service';
import { DatePipe } from '@angular/common';
import { JwtTokenService } from 'src/app/services/jwt-token.service';

@Component({
  selector: 'grc-admo-create-risk-assessment',
  templateUrl: './admo-create-risk-assessment.component.html',
  styleUrls: ['./admo-create-risk-assessment.component.scss'],
  providers: [DatePipe]

})

export class AdmoCreateRiskAssessmentComponent implements OnInit {
  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
  @ViewChild(GridComponent) public gridComponent: GridComponent;
  public exportBtn: any = [{ text: 'PDF', icon: 'pdf' }, { text: 'Excel', icon: 'excel' }];
  public pageSize = 10;
  public skip = 0;
  public maxGridWidth: any;
  public minGridHeight = "100px";
  public loading: boolean = false;
  public filters: CompositeFilterDescriptor;
  public sortDescriptor: Array<SortDescriptor>;
  public selectableSettings: SelectableSettings;
  public rowSelection: any[] = [];
  public resumeAllDetails: any[] = [];
  public createRiskAssessmentForm: FormGroup;
  public startYear = 2000;
  public endYear = 2099;
  public auditableEntityDetails: any;
  public businessOwner: any;
  public iaManagerList: any;
  public approverList: any;
  public informationText = 'itrisk.management.risk.library.createrisk';
  public isAddDisablebtn = false;
  public disableDropDown: boolean = false;
  public riskAssessmentDetails: any;
  public confirmationDetails: any;
  public showDeleteConfirmationDialog = false;
  public activeDeactiveMessage: any;
  public dialogBoxTitle: string;
  public deleteLevelForm: FormGroup;
  public financialYearList: string[] = this.generateFinancialYearList(2000, 2035);
  public profileName: any = sessionStorage.getItem("username");
  public dateTime: any;
  public isExportDisable = true;
  public isWorkFlowLog = false;
  public passingWorkFlowDetails: any;
  public groupName: any = sessionStorage.getItem("userDetails");

  constructor(private ewsNotificationService: EwsNotificationService,
    private router: Router,
    private fb: FormBuilder,
    private datePipe: DatePipe,
    private exportExcelService: ExportExcelService,
    private admoRCSAService: AdmoRCSAService,
  ) { }

  ngOnInit(): void {
    // Initialization logic here
    this.setSelectableSettings();
    this.getScreenSize();
    this.auitableEntityGetAll();
    this.getAllUsers();
    this.loadCreateRiskAssessmentForm();
    this.getFindAllRiskAssessment();
    this.loadDeleteForm();
    this.hasWritePermission();
    this.createRiskAssessmentForm.get('financialYear')?.setValue((new Date()).getFullYear().toString());
    this.dateTime = this.datePipe.transform(Date.now(), 'dd-MM-yyyy HH:mm:ss');
    this.admoRCSAService.workFlowDetailsLog.subscribe((value) => {
      this.isWorkFlowLog = value;
    });
  }

  public hasWriteAccess: boolean = false;
  public hasWritePermission() {
    let roles = ["ADMO_ROLE_CRA_W_ERM"];
    this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
  }
  

  public auitableEntityGetAll(): void {
    this.admoRCSAService.auitableEntityGetAll().subscribe({
      next: (response) => {
        this.auditableEntityDetails = response.result;
      },
      error: (err) => {
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal(err.error.errorMsg));
      },
    });
  }
  public getFindAllRiskAssessment(): void {
    this.loading = true;
    this.admoRCSAService.findAllRiskAssessment().subscribe({
      next: (response) => {
        this.resumeAllDetails = this.processResumeData(response.result);
        this.loading = false;
        this.isExportDisable = this.resumeAllDetails.length === 0;
        console.log(this.isExportDisable);
      },
      error: (err) => {
        this.loading = false;
        this.isExportDisable = true;
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal(err.error.errorMsg));
      },
    });
  }

  processResumeData(resumeData: any[]): any[] {
    return resumeData
      .filter((element: any) => element.aeRiskSubmitFlag !== 'Y')
      .map((element: any) => ({
        ...element,
        isActiveSwitch: element.activeFlag === 'Y'
      }))
      .sort(this.exportExcelService.sortResumeData.bind(this.exportExcelService));
  }

  public getAllUsers(): void {
    this.admoRCSAService.getAllUsers().subscribe({
      next: (response) => {
        if (response.status === "Success") {
          let users = response.result;
          const activeUsers = this.transformAndFilterUsers(users);
          this.businessOwner = activeUsers;
          this.iaManagerList = activeUsers;
          this.approverList = activeUsers;
        }
      },
      error: (err) => {
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal(err.error.errorMsg));
      },
    });
  }
  private transformAndFilterUsers(users: any[]): any[] {
    return users
      .map(user => {
        user.accountActive = user.accountActive === 'Y';  // Transform accountActive
        user.userName = `${user.userFirstName} ${user.userLastName}`;  // Combine name
        return user;
      })
      .filter(user => user.accountActive);
    // Filter only active users

  }


  public loadCreateRiskAssessmentForm(): void {
    this.createRiskAssessmentForm = this.fb.group({
      financialYear: new FormControl(null, [Validators.required]),
      auditableEntityString: new FormControl(null),
      businessOwner: new FormControl(null, [Validators.required]),
      iaManager: new FormControl(null, [Validators.required]),
      approver: new FormControl(null, [Validators.required]),
      auditableEntityId: new FormControl(null),
      auditableEntity: new FormControl(null, [Validators.required]),
    });
  }

  generateFinancialYearList(startYear: number, endYear: number): string[] {
    return Array.from({ length: endYear - startYear + 1 }, (_, i) => (startYear + i).toString());
  }

  public auditEntityChange(entityID): void {
    let auditEntity = this.auditableEntityDetails.find((audit: any) => audit?.auditableEntity === entityID);
    this.createRiskAssessmentForm.patchValue({
      auditableEntityString: auditEntity?.auditableEntityString,
      auditableEntityId: auditEntity?.auditableEntityId,
    });
  }

  public isResumeAssessment: boolean = false;
  public onSelectedKeysChange(e): void {
    if (this.rowSelection.length > 0 && this.rowSelection.length < 2) {
      this.isResumeAssessment = true;
    } else {
      this.isResumeAssessment = false;
    }
  }

  // Add any additional methods or properties needed for your component
  public updateLang(langKey: any): void {
    return this.ewsNotificationService.getLangVal(langKey);
  }
  public rowSelectionKey(context: RowArgs): string {
    return context.dataItem;
  }
  public setSelectableSettings(): void {
    this.selectableSettings = {
      checkboxOnly: true,
      mode: 'single',
      enabled: true
    };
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


  public userValidate(type: any, value: any) {
    this.iaManagerList = this.iaManagerList.filter((user: any) => user.userId !== value.userId);
    this.approverList = this.approverList.filter((user: any) => user.userId !== value.userId);
    this.businessOwner = this.businessOwner.filter((user: any) => user.userId !== value.userId);
  }

  public addRiskAssessment(): void {
    if (this.createRiskAssessmentForm.valid) {
      if (this.informationText == 'itrisk.management.risk.library.createrisk') {
        this.isAddDisablebtn = true;
        this.disableDropDown = true;
        let json = {
          financialYear: this.createRiskAssessmentForm?.value?.financialYear.toString(),
          auditableEntity: this.createRiskAssessmentForm?.value?.auditableEntity,
          auditableEntityString: this.createRiskAssessmentForm?.value?.auditableEntityString,
          businessOwner: this.createRiskAssessmentForm?.value?.businessOwner?.userName,
          iaManager: this.createRiskAssessmentForm?.value?.iaManager?.userName,
          approver: this.createRiskAssessmentForm?.value?.approver?.userName,
          auditableEntityUniqueId: this.createRiskAssessmentForm?.value?.auditableEntityId,
          businessOwnerUserId: this.createRiskAssessmentForm?.value?.businessOwner?.userId,
          iaManagerUserId: this.createRiskAssessmentForm?.value?.iaManager?.userId,
          approverUserId: this.createRiskAssessmentForm?.value?.approver?.userId,
          totalAverageInherent: null,
          totalAverageResidual: null,
          totalAverageInherentRating: null,
          totalAverageResidualRating: null,
        }
        this.admoRCSAService.createRiskAssessmentControl(json).subscribe({
          next: (response) => {
            this.admoRCSAService.admoRiskAssessmentCreateDetails = response.result;
            this.riskAssessmentDetails = response.result;
            this.informationText = 'itrisk.management.risk.assessment.add.additional.information';
            this.isAddDisablebtn = false;
            this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('itrisk.management.risk.register.control.risk.add.risk'));
          },
          error: (err) => {
            this.ewsNotificationService.showErrorNotification(
              this.ewsNotificationService.getLangVal(err.error.errorMsg)
            );
            this.createRiskAssessmentForm.reset();
            this.isAddDisablebtn = false;
            this.disableDropDown = false;
            this.createRiskAssessmentForm.get('financialYear')?.setValue((new Date()).getFullYear().toString())
            this.getAllUsers();
          },
        });
      } else if (this.informationText == 'itrisk.management.risk.assessment.add.additional.information') {
        this.router.navigate(["/side-navbar", "admo-create-risk-summary"]);
      }
    }
    else {
      this.createRiskAssessmentForm.markAllAsTouched();
    }
  }

  formDisable(): void {
    this.createRiskAssessmentForm.disable();
  }

  public resumeDetails(): void {
    this.admoRCSAService.admoRiskAssessmentCreateDetails = this.rowSelection[0];
    this.router.navigate(["/side-navbar", "admo-create-risk-summary"], {
      queryParams: {
        resumeassessment: 'admo-resume-assessment',
      }
    })
  }

  public deleteRiskAssessment(): void {
    this.showDeleteConfirmationDialog = true;
    this.activeDeactiveMessage = 'admo.user.risk.assessment.delete'
    this.dialogBoxTitle = 'admo.master.management.delete'
  }


  public checkTrim(): void {
    this.getTrimmedLevelValue();
  }
  public loadDeleteForm(): void {
    this.deleteLevelForm = this.fb.group({
      remarks: ['', Validators.required],
    })
  }

  private getTrimmedLevelValue(): string {
    let levelValue = this.deleteLevelForm.get('remarks')?.value;
    if (typeof levelValue === 'string') {
      levelValue = levelValue.trim();
      this.deleteLevelForm.get('remarks')?.setValue(levelValue, { emitEvent: false });
    }
    return levelValue;
  }

  public isDeleteDisable = false;

  riskAssessmentDelete() {
    const deleteJson = {
      aeRiskAssessmentId: this.rowSelection[0]?.aeRiskAssessmentId,
      aeRiskUniqueId: this.rowSelection[0]?.aeRiskUniqueId,
      reason: this.deleteLevelForm.value.remarks
    };
    if (this.deleteLevelForm.valid) {
      this.loading = true;
      this.isDeleteDisable = true;
      const handleSuccess = (response: any, action: string) => {
        if (response.status === "Success") {
          this.getFindAllRiskAssessment();
          this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('admo.risk.assessment.delete.success'));
          this.resetForm();
        }
      };
      const handleError = (err: any) => {
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal(err.error.errorMsg));
        this.resetState();
      };
      this.admoRCSAService.deleteRiskAssessment(deleteJson).subscribe({
        next: (response) => handleSuccess(response, 'Deleted'),
        error: handleError
      });
    } else {
      this.deleteLevelForm.markAllAsTouched();
    }
  }

  private resetState() {
    this.isDeleteDisable = false;
    this.loading = false;
    this.isResumeAssessment = false;
  }

  cancelDelete() {
    this.showDeleteConfirmationDialog = false;
    this.getFindAllRiskAssessment();
    this.deleteLevelForm.reset();
    this.rowSelection = [];
    this.isResumeAssessment = false;
  }

  private resetForm() {
    this.resetState();
    this.deleteLevelForm.reset();
    this.showDeleteConfirmationDialog = false;
  }


  public onExportItemClick(item) {
    if (item.text == 'PDF') {
      this.gridComponent.saveAsPDF();
    } else if (item.text == 'Excel') {
      this.exportExcel();
    }
  }


  public async exportExcel(dataToExport?: any[]): Promise<void> {
    const exportData = dataToExport ?? this.processData();
    const options: ExcelExportOptions = {
      data: exportData,
      fileName: 'Resume Risk Assessment.xlsx',
      worksheetName: 'Resume Risk Assessment',
      title: 'Resume Risk Assessment List',
      profileName: this.profileName,
      dateTime: this.dateTime,
      columns: [
        { key: 'aeRiskUniqueId', width: 15 },
        { key: 'financialYear', width: 25 },
        { key: 'auditableEntityString,', width: 25 },
        { key: 'auditableEntity', width: 25 },
        { key: 'auditableEntityUniqueId', width: 25 },
        { key: 'businessOwner', width: 25 },
        { key: 'iaManager', width: 25 },
        { key: 'approver', width: 25 },
        { key: 'status', width: 25 },
      ],
      headers: ['AE Risk Assessment ID', 'Financial Year', 'Auditable Entity (AE) String', 'Auditable Entity', 'Auditable Entity ID',
        'Process Owner', 'IA Manager', 'Approver', 'Status'
      ],
      dataMapper: (item) => [item.aeRiskUniqueId, item.financialYear, item.auditableEntityString,
      item.aeRiskUniqueId, item.auditableEntityUniqueId,
      item.businessOwner, item.iaManager, item.approver,
      item.status
      ],
    };
    await this.exportExcelService.exportExcel(options);
  }

  private processData(): any[] {
    return process(this.resumeAllDetails, {
      filter: this.filters,
      sort: this.sortDescriptor
    }).data;
  }

  public get headerImageUrl(): string {
    return this.exportExcelService.headerImageUrl();
  }


  public showWorkFlow(dataItem): void {
    this.passingWorkFlowDetails = dataItem;
    this.isWorkFlowLog = true;
  }

}
