import {
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
} from '@angular/core';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { AuditEngagementService } from '../services/audit-engagement.service';
@Component({
  selector: 'grc-audit-engagement-planning-memorandum',
  templateUrl: './audit-engagement-planning-memorandum.component.html',
  styleUrls: ['./audit-engagement-planning-memorandum.component.scss'],
})
export class AuditEngagementPlanningMemorandumComponent implements OnInit {
  @Input() iap: string = '';
  @Input() map: string = '';
  @Input() iap_from!: Date;
  @Input() iap_to!: Date;
  @Input() coverageDetails:any;
  @Input() userGroup: string = '';
  @Output() planningStatusChanged = new EventEmitter<void>();
  isViewOnly: boolean = false;
  enableExport: boolean = false;
  currentUser: string = '';
  data: any = {};
  savedData: any = {};
  savedDelivarables: any[] = [];
  deliverableData: any[] = [];
  deliverableIndex: number = 0;
  constructor(
    private ewsNotificationService: EwsNotificationService,
    private auditEngagementService: AuditEngagementService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    let userDetails = JSON.parse(sessionStorage.getItem('userDetails'));
    this.currentUser = userDetails.username;
    this.data = {
      nSrno: null,
      vIndividualAuditPlanId: this.iap,
      vAuditPlanId: this.map,
      vAuditApproach: '',
      V_KEY_MILESTORE_DELIVERABLES: [],
      vDraftReport: '',
      vProjectResourceTiming: '',
      vStatus: 'In Progress',
      vCheckerRemarks: null,
      vReviewComments: null,
      vCheckerStatus: null,
      vApproverStatus: null,
      vCreatedBy: this.currentUser,
      vCreatedAt: new Date(),
      vModifiedBy: null,
      vModifiedAt: null,
      vCheckBy: null,
      vReviewedBy: null,
      vCheckDate: null,
      vReviewedDate: null,
    };
    this.deliverableData = [
      {
        nSrno: null,
        mipPlanningMemorandumSrno: this.data.nSrno,
        vAuditPlanId: this.map,
        vIndividualAuditPlanId: this.iap,
        vMilestone: '',
        vAuditActivities: '',
        vFromDate: null,
        vToDate: null,
        isAdd: true,
        vCreatedBy: this.currentUser,
        vCreatedAt: new Date(),
        vModifiedBy: null,
        vModifiedAt: null,
      },
    ];
    this.computeVisibility();
    this.getPlanningMemorandumData();
  }

  toggleCollapse(event: MouseEvent): void {
    const icon = event.currentTarget as HTMLElement;
    const card = icon.closest('kendo-card');
    const content = card?.querySelector('.content');

    if (content?.classList.contains('show')) {
      content.classList.remove('show');
      icon.classList.remove('k-i-arrow-chevron-up');
      icon.classList.add('k-i-arrow-chevron-down');
    } else {
      content?.classList.add('show');
      icon.classList.remove('k-i-arrow-chevron-down');
      icon.classList.add('k-i-arrow-chevron-up');
    }
  }

  onExportClick() {
    this.auditEngagementService.getPDF(this.iap).subscribe({
      next: (resp) => {
        const blob = new Blob([resp], { type: 'application/pdf' });
        const url = window.URL.createObjectURL(blob);
        window.open(url);
      },
      error: (err) => {
        console.error('Failed to download PDF:', err);
      },
    });
  }

  getValidDeliverables() {
    return this.deliverableData.filter((deliverable) => {
      return (
        deliverable.vMilestone &&
        deliverable.vMilestone != '' &&
        deliverable.vAuditActivities &&
        deliverable.vAuditActivities != '' &&
        deliverable.vFromDate &&
        deliverable.vFromDate != null &&
        deliverable.vToDate &&
        deliverable.vToDate != null
      );
    });
  }

  computeVisibility() {
    if (this.data.vStatus != 'In Progress') {
      this.isViewOnly = true;
    }
    if (
      this.data.vStatus == 'In Progress' &&
      (this.userGroup == 'Checker' || this.userGroup == 'Approver')
    ) {
      this.isViewOnly = true;
    }
    if (this.data.vStatus == 'Approved') {
      this.enableExport = true;
      this.planningStatusChanged.emit(this.data.vStatus);
    }
  }

  onCancel(sectionName) {
    if (sectionName == 'Audit Approach') {
      this.data.vAuditApproach = this.savedData.vAuditApproach;
    }
    if (sectionName == 'Draft Report') {
      this.data.vDraftReport = this.savedData.vDraftReport;
    }
    if (sectionName == 'Project Resource & Timing') {
      this.data.vProjectResourceTiming = this.savedData.vProjectResourceTiming;
    }
    if (sectionName == 'Key Milestones and Deliverables') {
      this.deliverableData = this.savedDelivarables.map((item) => ({
        ...item,
      }));
    }
  }

  getPlanningMemorandumData() {
    this.auditEngagementService.getAllPlanningMemorandum(this.iap).subscribe(
      (res) => {
        if (res) {
          this.data = { ...this.data, ...res };
          this.savedData = { ...this.savedData, ...res };
          this.auditEngagementService.getKeyMilestones(this.iap).subscribe(
            (milestones) => {
              if (milestones && milestones.length) {
                const clonedMilestones = milestones.map((item) => ({
                  ...item,
                  vFromDate: item.vFromDate ? new Date(item.vFromDate) : null,
                  vToDate: item.vToDate ? new Date(item.vToDate) : null,
                  isAdd: false,
                }));
                const emptyRow = {
                  mipPlanningMemorandumSrno: this.data.nSrno,
                  vAuditPlanId: this.map,
                  vIndividualAuditPlanId: this.iap,
                  vMilestone: '',
                  vAuditActivities: '',
                  vFromDate: null,
                  vToDate: null,
                  isAdd: true,
                };
                this.deliverableData = [emptyRow, ...clonedMilestones];
                this.savedDelivarables = [
                  { ...emptyRow },
                  ...clonedMilestones.map((item) => ({ ...item })),
                ];
              }
            },
            (err) => {
              if (err.status == 404) {
                this.deliverableData = [
                  {
                    mipPlanningMemorandumSrno: this.data.nSrno,
                    vAuditPlanId: this.map,
                    vIndividualAuditPlanId: this.iap,
                    vMilestone: '',
                    vAuditActivities: '',
                    vFromDate: null,
                    vToDate: null,
                    isAdd: true,
                    vCreatedBy: null,
                    vCreatedAt: null,
                    vModifiedBy: null,
                    vModifiedAt: null,
                  },
                ];
              } else {
                this.ewsNotificationService.showErrorNotification(
                  'Failed to fetch key milestones'
                );
              }
            }
          );
          this.computeVisibility();
        }
      },
      (err) => {
        if (err.status != 404) {
          this.ewsNotificationService.showErrorNotification(
            'Failed to fetch planning memorandum data'
          );
        }
      }
    );
  }

  onSubmission(status, checkerStatus, approverStatus) {
    if (this.validateForm('Status Update')) {
      this.data.vStatus = status;
      this.data.vCheckerStatus = checkerStatus;
      this.data.vApproverStatus = approverStatus;
      this.onSaveDetails('Status Update', ' ');
    }
  }

  validateForm(sectionName) {
    let errorMessage = '';
    /*validation*/
    if (this.data.vAuditApproach == '') {
      errorMessage = `Audit approach is blank`;
    } else if (this.data.vDraftReport == '') {
      errorMessage = `Draft report is blank`;
    } else if (this.data.vProjectResourceTiming == '') {
      errorMessage = `Project resource and Timing is blank`;
    } else if (
      (this.data.vCheckerRemarks == null || this.data.vCheckerRemarks == '') &&
      this.userGroup == 'Checker'
    ) {
      errorMessage = `Checker Remarks is blank`;
    } else if (
      (this.data.vReviewComments == null || this.data.vReviewComments == '') &&
      this.userGroup == 'Approver'
    ) {
      errorMessage = `Approver Remarks is blank`;
    } else if (
      this.getValidDeliverables().length == 0 &&
      sectionName == 'Status Update'
    ) {
      errorMessage = `Should be one valid row in Deliverables `;
    }
    if (errorMessage == '') return true;
    else {
      this.ewsNotificationService.showErrorNotification(errorMessage);
      return false;
    }
  }

  onSaveDetails(sectionName, keyName) {
    if (keyName == 'deliverableData' || keyName == 'Status Update') {
      let deliverableData = this.getValidDeliverables();
      if (deliverableData.length == 0) {
        this.ewsNotificationService.showErrorNotification(
          `Please have atleast one valid ${sectionName}`
        );
        return;
      }
    } else if (
      this.data[keyName] == '' ||
      (this.data[keyName] == null && sectionName !== 'Status Update')
    ) {
      this.ewsNotificationService.showErrorNotification(
        `${sectionName} cannot be blank`
      );
      return;
    }
    if (this.data.nSrno && this.data.nSrno != '') {
      this.data.vModifiedBy = this.currentUser;
      this.data.vModifiedAt = new Date();
    } else {
    }
    if (this.userGroup == 'Checker' && this.data.vCheckBy == null) {
      this.data.vCheckBy = this.currentUser;
      this.data.vCheckDate = new Date();
    }
    if (this.userGroup == 'Approver' && this.data.vReviewedBy == null) {
      this.data.vReviewedBy = this.currentUser;
      this.data.vReviewedDate = new Date();
    }
    this.auditEngagementService.savePlanningMemorandum(this.data).subscribe(
      (res) => {
        this.data = { ...this.data, ...res };
        this.computeVisibility();
        const msDeliverables = this.getValidDeliverables().map((element) => {
          const base = {
            ...element,
            mipPlanningMemorandumSrno: res.nSrno,
          };
          const isExisting = element.nSrno != null;
          const auditFields = isExisting
            ? {
              vModifiedBy: this.currentUser,
              vModifiedAt: new Date(),
            }
            : {};
          return { ...base, ...auditFields };
        });
        if (msDeliverables.length) {
          this.auditEngagementService
            .savePlanningMemorandumMileStones(msDeliverables)
            .subscribe(
              (res) => {
                this.ewsNotificationService.showNotification(
                  `${sectionName} saved successfully`
                );

                if (res && res.length) {
                  const processedRes = res.map((item) => ({
                    ...item,
                    vFromDate: item.vFromDate ? new Date(item.vFromDate) : null,
                    vToDate: item.vToDate ? new Date(item.vToDate) : null,
                    isAdd: false,
                  }));
                  const emptyRow = {
                    mipPlanningMemorandumSrno: this.data.nSrno,
                    vAuditPlanId: this.map,
                    vIndividualAuditPlanId: this.iap,
                    vMilestone: '',
                    vAuditActivities: '',
                    vFromDate: null,
                    vToDate: null,
                    isAdd: true,
                  };
                  this.deliverableData = [emptyRow, ...processedRes];
                  this.savedDelivarables = [
                    { ...emptyRow },
                    ...processedRes.map((r) => ({ ...r })),
                  ];
                }
              },
              (err) => {
                this.ewsNotificationService.showErrorNotification(
                  `error saving ${sectionName}`
                );
              }
            );
        } else {
          if (sectionName == 'Status Update') {
            this.ewsNotificationService.showNotification(
              'All data saved successfully'
            );
          } else {
            this.ewsNotificationService.showNotification(
              `${sectionName} saved successfully`
            );
          }
        }
      },
      (err) => {
        if (sectionName == 'Status Update') {
          this.ewsNotificationService.showErrorNotification(
            'error saving all data'
          );
        } else {
          this.ewsNotificationService.showErrorNotification(
            `error saving ${sectionName}`
          );
        }
      }
    );
  }

  onAddDeliverable(rowIndex: number): void {
    if (rowIndex === 0 && this.deliverableIndex === 0) {
      const committedData = { ...this.deliverableData[0] };
      delete committedData.isAdd;
      this.deliverableData.push(committedData);
      this.resetDeliverableRow();
    } else if (rowIndex === 0 && this.deliverableIndex > 0) {
      const updatedData = { ...this.deliverableData[0] };
      delete updatedData.isAdd;
      this.deliverableData[this.deliverableIndex] = updatedData;
      this.resetDeliverableRow();
      this.deliverableIndex = 0;
    } else {
      this.deliverableIndex = rowIndex;
      this.deliverableData[0] = {
        isAdd: true,
        ...this.deliverableData[this.deliverableIndex],
      };
    }
  }

  onRemoveDeliverable(removeIndex: number): void {
    if (removeIndex === 0) {
      this.resetDeliverableRow();
    } else {
      this.deliverableData.splice(removeIndex, 1);
    }
    this.deliverableIndex = 0;
  }

  resetDeliverableRow(): void {
    this.deliverableData[0] = {
      mipPlanningMemorandumSrno: this.data.nSrno,
      vAuditPlanId: this.map,
      vIndividualAuditPlanId: this.iap,
      vMilestone: '',
      vAuditActivities: '',
      vFromDate: null,
      vToDate: null,
      isAdd: true,
    };
  }
}
