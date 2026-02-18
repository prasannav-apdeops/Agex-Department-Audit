import { Component, HostListener, OnInit, ViewChild } from '@angular/core';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { Kri } from '../../kri-lulu/models/risk-monitoring';
import { RiskMonitorService } from '../../kri-lulu/services/risk-monitor.service';
import { JwtTokenService } from 'src/app/services/jwt-token.service';


import { ExcelExportData, Workbook } from '@progress/kendo-angular-excel-export';
import { saveAs } from '@progress/kendo-file-saver';
import { CompositeFilterDescriptor, process, SortDescriptor } from '@progress/kendo-data-query';
import { DataBindingDirective, GridComponent } from '@progress/kendo-angular-grid';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';
import { RowArgs, SelectableSettings } from '@progress/kendo-angular-grid';
import { DatePipe } from '@angular/common';
import { AuditService } from '../services/audit.service';
import { AuditPlan } from '../models/audit-plan';
import { IndividualAuditPlan } from '../models/individual-ap';
import { MasterManagementService } from 'src/app/master-management/service/master-management.service';
import { dateRangeValidator } from '../validators/date-range-validator';

@Component({
  selector: 'grc-create-individual-ap',
  templateUrl: './create-individual-ap.component.html',
  styleUrls: ['./create-individual-ap.component.scss'],
  providers: [DatePipe]
})
export class CreateIndividualApComponent {
    @ViewChild(DataBindingDirective) dataBinding: DataBindingDirective;
    @ViewChild(GridComponent) public gridComponent: GridComponent;
    @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
    selectableSettings: SelectableSettings;
    public rowSelection: any[] = [];
    public gridData: IndividualAuditPlan[];
    public assignedRoleGridData: any;
    public gridColumns: string[] = [];
    public isAuditGridLoaded = false;
    public exportBtn: any = [{ text: 'PDF', icon: 'pdf' }, { text: 'Excel', icon: 'excel' }];
    public gridView: any[];
    public showDeleteConfirmationDialog: boolean = false;
    public showBatchDeleteConfirmationDialog: boolean = false;
    public kriIdToDelete: String;
    public auditIdToDelete: String;
    public auditIdActiveStatus: String;
    public kriNameToDelete: String;
    public kri: Kri;
    public iaPlan: IndividualAuditPlan;
    public audit: AuditPlan;
    public loading: boolean = true;
    public minGridHeight = "250px";
    public minGridHeight1 = "80px";
    public maxGridWidth: any;
    public skip = 0;
    public pageSize = 10;
    public autoId = 0;
    public hasWriteAccess: boolean = false;
    public filters: CompositeFilterDescriptor;
    public sortDescriptor: Array<SortDescriptor>;
    public showBtn: boolean = false;
    public showCreateBtn: boolean = true;
    public dialogBoxTitle: string = "master.common.take.deactivate";
    public deleteForm: UntypedFormGroup;
    public btnDisable: boolean = false;
    public profileName: any;
    public exportDisable = true;
    public today = new Date();
  
    public auditPlanSrNo: any;
    public maPlanId: any;
    public desc: any;

    public showSavebtn: boolean = false;
    public showEditbtn: boolean = false;
    public isEditable = false;

    public iACreationForm: UntypedFormGroup;
    public auditeeDDvalues: any[] = [];
    public reviewedByDDvalues: any[] = [];
    public remainVals: any;

    public confirmDialog = false;
    public mileStoneConfirmDialog = false;
    public iapId: any;

    fy: any = null; // fiscal year
    quarters: any = null; // allowed quarters (e.g., from backend)
    allowedMonths: number[] = [];

    public isChecked = false;
    public value: any = [];
    public auditeeStr: string = null;
    public enableAuditTM = false;

    isAuditMakerR: boolean = false;
    isAuditMakerW: boolean = false;

    isAuditCheckerR: boolean = false;
    isAuditCheckerW: boolean = false;
    public disSave: boolean = false;
    alreadySelectedGroup: any;
    fromSideMenu: boolean = null;


    constructor(private datePipe: DatePipe,private riskMonitorService: RiskMonitorService, 
      private auditService: AuditService,
      private ewsNotificationService: EwsNotificationService,
      private router: Router, private fb: UntypedFormBuilder,
       private masterManagementService: MasterManagementService) {
      this.createForm();
      this.gridData = [this.auditService.individualAuditPlan];
      this.remainVals = this.auditService.individualAuditPlan;
      if(this.remainVals.individualAuditPlanId) {
        this.auditService.isIapExist = true;
      } else {
        this.auditService.isIapExist = false;
      }
      this.exportDisable = this.gridData.length > 0 ? false : true;
      this.loading = false;
      this.getScreenSize();
      this.fromSideMenu = this.auditService.fromSideMenu;
    }
  
    ngOnInit(): void {
      if(this.remainVals.srNo) {
        this.getCovIAP(this.remainVals.srNo);
      } else {
        this.onEdit();
      }
      this.getAuditeeDD();
      this.getReviewedByDD();
      this.setSelectableSettings();
      this.gridView = this.gridData;
      this.profileName = sessionStorage.getItem("username");
      this.hasWritePermission();
      this.quarters = this.remainVals.financialPeriods;
      this.fy = this.remainVals.fy;
      this.fy = +this.fy; // change into number instead of string
      this.allowedMonths = this.getAllowedMonthsFromQuarters(this.quarters);
      this.getAssignedRoles(this.remainVals.srNo);
      this.enableRoles();
    }

    public enableRoles() {
      let mk_R = ["ROLE_RCM_R_MAKER_ERM"];
      let mk_W = ["ROLE_RCM_W_MAKER_ERM"];
      let ch_R = ["ROLE_RCM_R_APPROVER_ERM"];// Approver
      let ch_W = ["ROLE_RCM_W_APPROVER_ERM"];
      this.isAuditMakerR = new JwtTokenService().hasRoles(mk_R);
      this.isAuditMakerW = new JwtTokenService().hasRoles(mk_W);
      this.isAuditCheckerR = new JwtTokenService().hasRoles(ch_R);
      this.isAuditCheckerW = new JwtTokenService().hasRoles(ch_W);
    }

    redirectToIAP() {
      this.auditService.auditPlan.masterAuditPlanId = this.remainVals.masterAuditId;
      this.auditService.auditPlan.desc = this.remainVals.desc;
      this.auditService.auditPlan.srNo = this.remainVals.masterAuditPlanSrNo;
      this.router.navigate(["/side-navbar", "individual-audit-plan"], {});
    }

    backToIAPMenu() {
      this.router.navigate(["/side-navbar", "iap-list"], {});
    }

    getCovIAP(srNo) {
      this.auditService.getCoverageWithIAP(srNo).subscribe({
        next: res => {
            this.iaPlan = res.result;
            let strFrmAuditee = this.iaPlan.individualAuditee;
            let hasComma = strFrmAuditee.includes(",");
            if(hasComma) {
              let indAudObj: any = [];
              indAudObj = strFrmAuditee.split(",");
              this.iaPlan.individualAuditee = indAudObj;
              this.value = indAudObj;
            }
            this.setValuesToFields(this.iaPlan);
            this.enableAuditTM = true;
          },
          error: (err) => {
            console.error('Failed to load coverage:', err);
            this.enableAuditTM = false;
            this.ewsNotificationService.showErrorNotification("Failed to load coverage details");
          }
      })
    }

    getAssignedRoles(srNo) {
      if(srNo) {
        this.loading = true;
        this.alreadySelectedGroup=[]
        this.auditService.getAssignedRoles(srNo).subscribe({
          next: res => {
            this.alreadySelectedGroup=res?.result;
            const raw = res.result.filter(col => col.roleAssigned === 'Y');
            // // Step 1: Get unique roles as column names
            // const columns = raw.map(x => x.engagementRole);
            // // Step 2: Create a row with auditorNames placed under those roles
            // const rowData: any = {};
            // raw.forEach(item => {
            //   rowData[item.engagementRole] = item.auditorName;
            // });
            // // Final grid data and column names
            // this.gridColumns = columns;
            // this.assignedRoleGridData = [rowData];
            // Group auditors by engagementRole
            const grouped: { [role: string]: string[] } = {};
            raw.forEach(item => {
              if (!grouped[item.engagementRole]) {
                grouped[item.engagementRole] = [];
              }
              grouped[item.engagementRole].push(item.auditorName);
            });

            // Extract unique columns
            this.gridColumns = Object.keys(grouped);

            // Build a single row object
            const row: any = { };
            for (const role of this.gridColumns) {
              row[role] = grouped[role].join(', ');
            }

            this.assignedRoleGridData = [row];

            // this.assignedRoleGridData = [...this.assignedRoleGridData]
            this.isAuditGridLoaded = true;
            this.loading = false;
          },
          error: (err) => {
            console.error('Failed to load coverage:', err);
            // this.ewsNotificationService.showErrorNotification("Failed to load Assigned Roles details");
          }
        })
      }
    }

    getAllowedMonthsFromQuarters(qtrs: string): number[] {
      const quarterMap: { [key: string]: number[] } = {
        Q1: [3, 4, 5],   // Apr, May, Jun
        Q2: [6, 7, 8],   // Jul, Aug, Sep
        Q3: [9, 10, 11], // Oct, Nov, Dec
        Q4: [0, 1, 2],   // Jan, Feb, Mar (next calendar year)
      };

      const selectedQuarters = qtrs.split(',').map(q => q.trim());
      const result: number[] = [];

      selectedQuarters.forEach(q => {
        if (quarterMap[q]) {
          result.push(...quarterMap[q]);
        }
      });

      return result;
    }

    isDateDisabled = (date: Date): boolean => {
      const startFY = this.fy;
      const endFY = this.fy + 1;

      const isInFY =
        (date.getFullYear() === startFY && date.getMonth() >= 3) || // Apr–Dec 2025
        (date.getFullYear() === endFY && date.getMonth() <= 2);     // Jan–Mar 2026

      if (!isInFY) return true;

      const allowed = this.allowedMonths.includes(date.getMonth());
      return !allowed; // disable if not in allowed months
    };

    get firstAllowedDate(): Date | null {
      if (!this.allowedMonths || this.allowedMonths.length === 0) return null;

      // Find earliest allowed month
      const earliestMonth = Math.min(...this.allowedMonths);

      // If earliest month is in Q4 (Jan, Feb, Mar), it's in next calendar year
      const year = earliestMonth >= 0 && earliestMonth <= 2 ? this.fy + 1 : this.fy;

      return new Date(year, earliestMonth, 1);
    }

    public createForm() {
      this.iACreationForm = this.fb.group({
        srNo: new UntypedFormControl(null),
        fromDate: new UntypedFormControl(null, Validators.required),//[Validators.required, dateRangeValidator('fromDate', 'toDate')]),
        toDate: new UntypedFormControl(null, Validators.required),//[Validators.required, dateRangeValidator('fromDate', 'toDate')]),
        objective: new UntypedFormControl(null, Validators.required),
        scope: new UntypedFormControl(null, Validators.required),
        rationale: new UntypedFormControl(null),
        aeid: new UntypedFormControl(null, Validators.required),
        masterAuditPlanId: new UntypedFormControl(null, Validators.required),
        masterAuditPlanSrNo: new UntypedFormControl(null, Validators.required),
        active: new UntypedFormControl('Y', Validators.required),
        individualAuditee: new UntypedFormControl([], Validators.required),
        individualReviewer: new UntypedFormControl(null, Validators.required),
        individualAuditPlanId: new UntypedFormControl(null),
        fy: new UntypedFormControl(null, Validators.required),
        stageWiseBreakUpSrNo: new UntypedFormControl(null, Validators.required),
      },{
        validators: dateRangeValidator('fromDate', 'toDate')
      });
    }

  public setRemainingValues() {
    this.iACreationForm.controls['aeid'].setValue(this.remainVals.aeid);
    this.iACreationForm.controls['masterAuditPlanId'].setValue(this.remainVals.masterAuditId);
    this.iACreationForm.controls['masterAuditPlanSrNo'].setValue(this.remainVals.masterAuditPlanSrNo);
    this.iACreationForm.controls['fy'].setValue(this.remainVals.fy);
    this.iACreationForm.controls['stageWiseBreakUpSrNo'].setValue(this.remainVals.stageWiseBreakUp?.srNo);
  }

  public setValuesToFields(iaPlan: IndividualAuditPlan) {
    this.iACreationForm.controls['srNo'].setValue(iaPlan.srNo);
    this.iACreationForm.controls['fromDate'].setValue(new Date(iaPlan.fromDate));
    this.iACreationForm.controls['toDate'].setValue(new Date(iaPlan.toDate));
    this.iACreationForm.controls['objective'].setValue(iaPlan.objective);
    this.iACreationForm.controls['scope'].setValue(iaPlan.scope);
    this.iACreationForm.controls['rationale'].setValue(iaPlan.rationale);
    this.iACreationForm.controls['aeid'].setValue(iaPlan.aeid);
    this.iACreationForm.controls['masterAuditPlanId'].setValue(iaPlan.masterAuditPlanId);
    this.iACreationForm.controls['masterAuditPlanSrNo'].setValue(iaPlan.masterAuditPlanSrNo);
    this.iACreationForm.controls['active'].setValue(iaPlan.active);
    // this.iACreationForm.controls['individualAuditee'].setValue(this.auditeeChange());
    const auditees = iaPlan.individualAuditee ? 
    (typeof iaPlan.individualAuditee === 'string' ? iaPlan.individualAuditee.split(',') : iaPlan.individualAuditee) : [];
    this.iACreationForm.controls['individualAuditee'].setValue(auditees);
    this.iACreationForm.controls['individualReviewer'].setValue(iaPlan.individualReviewer);
    this.iACreationForm.controls['individualAuditPlanId'].setValue(iaPlan.individualAuditPlanId);
    this.iACreationForm.controls['fy'].setValue(iaPlan.fy);
    if(iaPlan.stageWiseBreakUpSrNo) {
      this.iACreationForm.controls['stageWiseBreakUpSrNo'].setValue(iaPlan.stageWiseBreakUpSrNo);
    } else if(iaPlan.stageWiseBreakUp?.srNo) {
      this.iACreationForm.controls['stageWiseBreakUpSrNo'].setValue(iaPlan.stageWiseBreakUp?.srNo);
    }
  }

  getAuditeeDD() {
    this.auditeeDDvalues=[]
     this.auditService.getAuditeeDD(this.remainVals['auditableString']).subscribe(
      res => {
        this.auditeeDDvalues = res.result;
      }
     )
  }

  getReviewedByDD() {
    this.auditService.getReviewBy().subscribe(
     res => {
       this.reviewedByDDvalues = res.result;
     }
    )
 }
  
    public getAllAudit(auditPlanSrNo: any, fy: any) {
      this.loading = true;
      this.gridData = [];
      this.auditService.getAllindividualAuditPlans(auditPlanSrNo, fy).subscribe(
        res => {
          this.gridData = res.result;//.filter(res => res.deleteFlag != 'D');
          this.gridData.forEach((element: any, index) => {
            // this.gridData[index].active = element.active === 'Y' ? true : false
          });
          this.loading = false;
          this.exportDisable = this.gridData.length > 0 ? false : true;
        },
        err => {
          //this.ewsNotificationService.showErrorNotification("Error while loading KRI data");
          this.loading = false;
        },
        () => {
          this.loading = false;
          this.minGridHeight = "120px";
        }
      );
    }
  
    public setSelectableSettings(): void {
      this.selectableSettings = {
        checkboxOnly: true,
        mode: 'multiple',
        enabled: true
      };
    }
    get headerImageUrl(): string {
      return 'assets/images/admo.png' + '?timestamp=' + Date.now();
    }
    public onSelectedKeysChange(e) {
      if (this.rowSelection.length > 0) {
        this.showCreateBtn = false;
        this.showBtn = true;
      } else {
        this.showBtn = false;
        this.showCreateBtn = true;
      }
    }
  
    public rowSelectionKey(context: RowArgs): string {
      return context.dataItem;
    }

  // auditeeChange(valFrmDD: any) {
  //   if (!valFrmDD || valFrmDD.length === 0) {
  //     this.isChecked = false;
  //   } else {
  //     this.isChecked = this.value.length === this.auditeeDDvalues.length;
  //   }
  //   let val = [];
  //   let valStr: any;
  //   if (valFrmDD.length > 0) {
  //     this.value.forEach((ele: any) => {
  //       val.push(ele)
  //       valStr = val.toString();
  //     });
  //     this.auditeeStr = valStr;
  //     this.iACreationForm.controls.individualAuditee.setValue(val);
  //   } else {
  //     this.iACreationForm.controls.individualAuditee.setValue([]);
  //   }
  //   this.setRemainingValues();
  // }
  auditeeChange(): void {
    const selected = this.iACreationForm.controls['individualAuditee'].value || [];
  
    this.value = selected;
    this.isChecked = selected.length === this.auditeeDDvalues.length;
  
    this.auditeeStr = selected.length ? selected.toString() : null;
  
    this.setRemainingValues(); // your custom method
  }
  

  public get isIndet() {
    // return this.value.length !== 0 && this.value.length !== this.auditeeDDvalues.length;
    const selectedLength = this.iACreationForm.controls['individualAuditee'].value?.length || 0;
    return selectedLength > 0 && selectedLength < this.auditeeDDvalues.length;
  }
  
  public get toggleAllText() {
    return this.isChecked ? 'Deselect All' : 'Select All';
  }
  public isItemSelected(item) {
    const selected = this.iACreationForm.controls['individualAuditee'].value || [];
    return selected.includes(item.userId);
    // let checked:boolean=false;
    // this.value.forEach((ele:any)=>{
    //   if(ele==item.auditeeName){
    //     checked=true;
    //   }
    // })
    // return checked;
  }
  
  public onClick() {
    // this.isChecked = !this.isChecked;
    // const selectedObjects: any = [];
    // this.auditeeDDvalues.forEach((ele:any)=> {selectedObjects.push(ele.auditeeName)});
    // this.value = this.isChecked ? selectedObjects.slice() : [];
    // let arrVal = [];
    // if(this.value.length == 0) {
    //   this.auditeeStr = null;
    // } else {
    //   this.value.forEach((ele:any)=>{
    //     arrVal.push(ele);
    //   });
    //   this.auditeeStr = arrVal.toString();
    // }
    this.isChecked = !this.isChecked;

    const allAuditees = this.auditeeDDvalues.map(x => x.userId);
    const newSelection = this.isChecked ? allAuditees : [];

    this.iACreationForm.controls['individualAuditee'].setValue(newSelection);
    this.value = newSelection;
    this.auditeeStr = newSelection.length ? newSelection.toString() : null;

    this.setRemainingValues();
  }
  
  onEdit(): void {
    this.setRemainingValues();
    this.disSave = false;
    this.isEditable = true;
    this.exportDisable = true;
  }

  onCancel(): void {
    this.isEditable = false;
    this.exportDisable = false;
  }

  formatDateToYYYYMMDD(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0'); // Months are 0-based
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  saveIAP() {
    this.disSave = true;
    // setting MasterAudit data to IA 
    this.setRemainingValues();
    if (this.iACreationForm.valid) {
      this.iaPlan = this.iACreationForm.value;
      if(this.iaPlan.individualAuditee.length) {
        this.iaPlan.individualAuditee = this.iaPlan.individualAuditee.toString();
      }

      let payload = this.iaPlan;
      let stageWiseBreakUpDummy = {
        srNo: payload.stageWiseBreakUpSrNo
      }
      delete payload.stageWiseBreakUpSrNo;
      payload.stageWiseBreakUp = stageWiseBreakUpDummy
      this.auditService.createIndividualAuditPlan(this.iaPlan).subscribe(
        (res) => {
          this.iaPlan = res.result;
          let strFrmAuditee = this.iaPlan.individualAuditee;
          let hasComma = strFrmAuditee.includes(",");
          if(hasComma) {
            let indAudObj: any = [];
            indAudObj = strFrmAuditee.split(",");
            this.iaPlan.individualAuditee = indAudObj;
            this.value = indAudObj;
          }
          this.setValuesToFields(this.iaPlan);
          this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('admo.master.audit.title.coverage.created.success.msg'));
          this.onCancel();
          this.enableAuditTM = true;
          this.disSave = false;
        },
        err => {
          this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('admo.master.audit.title.coverage.error.msg'));
          this.onEdit();
        },
        () => {
          // this.router.navigate(["/side-navbar", "kri"]);
        }
      );
    }
    else {
      this.iACreationForm.markAllAsTouched();
    }
  }

    openATdialog() {
      this.confirmDialog = true;
      this.auditService.individualAuditPlan = this.iaPlan;
    }

    public closeConfirmDialog() {
      this.confirmDialog = false;
      this.getAssignedRoles(this.iACreationForm.value.srNo);
    }
    
    public atCloseAndRedirection() {
      this.closeConfirmDialog();
    }

    openMilestone() {
      this.iapId = this.iaPlan?.individualAuditPlanId;
      this.mileStoneConfirmDialog = true;
      this.auditService.individualAuditPlan = this.iaPlan;
      this.auditService.individualAuditPlan.fy = this.remainVals.fy;
      this.auditService.individualAuditPlan.srNo = this.iACreationForm.value.srNo;
      this.auditService.individualAuditPlan.financialPeriod = this.remainVals.financialPeriods;
    }

    public closeMsConfirmDialog() {
      this.mileStoneConfirmDialog = false;
    }

    public closeAndRedirect() {
      this.closeMsConfirmDialog();
      this.redirectToIAP();
    }

    public createKri() {
      this.router.navigate(["/side-navbar", "create-master-audit-plan"]);
    }
  
    public editHandler(event) {
      this.auditService.auditPlan = event.dataItem;
      this.router.navigate(["/side-navbar", "create-individual-audit"], {
        // queryParams: {
        //   fy: event.dataItem.fy,
        //   srNo: event.dataItem.srNo,
        //   masterAuditPlanId: event.dataItem.masterAuditPlanId
        // }
      })
    }
  
    public mapToIndividualAp(auditPlan) {
      this.router.navigate(["/side-navbar", "create-individual-audit"]);
    }
  
    public viewHandler(auditPlan) {
      this.auditService.auditPlan = auditPlan;
      this.router.navigate(["/side-navbar", "view-audit-plan"], {
        queryParams: {
          mapPage: false,
          viewPage: true
        }
      })
    }
  
    public removeHandler(event) {
      if(event.active == true) {
        this.auditIdActiveStatus = 'Y';
      } else {
        this.auditIdActiveStatus = 'N';
      }
      this.audit = event;
      this.auditIdToDelete = event.srNo;
      //this.kriNameToDelete = event.kriName;
      this.showDeleteConfirmationDialog = true;
  
      if (event.active == true) {
        this.dialogBoxTitle = "master.common.take.deactivate";
      } else {
        this.dialogBoxTitle = "master.common.take.activate";
      }
      this.showDeleteConfirmationDialog = true;
      this.createDeleteForm();
    }
    public closeDeleteConfirmationDialog() {
      this.showDeleteConfirmationDialog = false;
    }
  
    public closeBatchDeleteConfirmationDialog() {
      this.showBatchDeleteConfirmationDialog = false;
    }
    public cancelDelete() {
      this.closeDeleteConfirmationDialog();
      this.getAllAudit(this.auditPlanSrNo, this.fy);
    }
  
    public DeleteKRI() {
      this.showBatchDeleteConfirmationDialog = true;
    }
  
    public createDeleteForm() {
      this.deleteForm = this.fb.group({
        remarks: new UntypedFormControl(null, Validators.required),
      });
    }
  
    /**changes the grid width based on screen size**/
    @HostListener('window:resize', ['$event'])
    public getScreenSize(_event?) {
      let width = window.innerWidth;
      this.maxGridWidth = width - 150 + "px";
      
    }
  
    public onFilter(inputValue: string): void {
      this.gridData = process(this.gridData, {
        filter: {
          logic: "or",
          filters: [
            {
              field: 'masterAuditPlanId',
              operator: 'contains',
              value: inputValue
            },
            {
              field: 'desc',
              operator: 'contains',
              value: inputValue
            },
            {
              field: 'status',
              operator: 'contains',
              value: inputValue
            }
            // {
            //   field: 'riskType',
            //   operator: 'contains',
            //   value: inputValue
            // }
          ],
        }
      }).data;
  
      this.dataBinding.skip = 0;
    }
  
    public hasWritePermission() {
      let roles = ["ROLE_CKRI_W_ERM"];
      this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
    }
  
    public sort: SortDescriptor[] = [{
      field: 'masterAuditPlanId',
      dir: 'desc'
    }];
  
    /**adds all pages data in exported excel**/
    public allData(): ExcelExportData {
      const result: ExcelExportData = {
        data: process(this.gridData, { filter: this.filters, sort: this.sortDescriptor }).data
      };
      return result;
    }
    public updateLang(langKey: any): void {
      return this.ewsNotificationService.getLangVal(langKey);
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
  
      /**method softdeletes Department from both backend and front end**/
      public removeKri() {
       
         let auditIDd = this.auditIdToDelete;
         let obj = {
           remarks: this.deleteForm.get('remarks').value
         }
        
        if (this.deleteForm.valid) {
          if (this.auditIdActiveStatus == "Y") {
            this.btnDisable = true;
            this.auditService.inactiveKRI(auditIDd, obj).subscribe(
              (res) => {
                this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('audit.Deactivated'));
                this.btnDisable = false;
                this.getAllAudit(this.auditPlanSrNo, this.fy);
              },
              (error) => {
                this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('audit.Deactivated.error'));
              },
              () => {
                this.closeDeleteConfirmationDialog()
              });
          } else {
            this.btnDisable = true;
            this.auditService.activeKRI(auditIDd, obj).subscribe(
              (res) => {
                this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('audit.Activated'));
                this.btnDisable = false;
                this.getAllAudit(this.auditPlanSrNo, this.fy);
              },
              (error) => {
                this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('audit.Activated.error'));
              },
              () => {
                this.closeDeleteConfirmationDialog()
              });
          }
        }
        else {
          this.deleteForm.markAllAsTouched();
        }
      }
  
      public onExportItemClick(item) {
        if (item.text == 'PDF') {
          this.gridComponent.saveAsPDF();
        } else if (item.text == 'Excel') {
          this.gridComponent.saveAsExcel();
        }
      }
      public onExcelExport(args: any): void {
        args.preventDefault();
        const workbook = args.workbook;
        const rows = workbook.sheets[0].rows;
        const newDate = Date.now()
        const datewithTime = this.datePipe.transform(newDate, 'dd-MM-yyyy HH:mm:ss', '+04:00');
        const profileAndDate = `Report Fetched By: ${this.profileName}\nReport Created On: ${datewithTime}`;
        rows.unshift({
          cells: [
            {
              value: 'Abu Dhabi Media Office',
              colSpan: 2,
              color: 'black',
              textAlign: 'left',
              fontSize: 18,
              bold: true,
            },
            {
              value: 'Master-Audit-Plan-List',
              colSpan: 1,
              color: 'black',
              textAlign: 'center',
              fontSize: 18,
              bold: true,
            }, {
              value: profileAndDate,
              colSpan: 3,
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
          saveAs(dataUrl, `Master-Audit-Plan-List.xlsx`);
        });
      }
  }