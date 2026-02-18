import {
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Input,
  Output,
} from '@angular/core';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { AuditEngagementService } from '../services/audit-engagement.service';
import { JwtHelperService } from '@auth0/angular-jwt';

@Component({
  selector: 'grc-audit-engagement-planning-pou',
  templateUrl: './audit-engagement-planning-pou.component.html',
  styleUrls: ['./audit-engagement-planning-pou.component.scss'],
})
export class AuditEngagementPlanningPouComponent {
  @Input() iap: string = '';
  @Input() map: string = '';
  @Input() iap_from!: Date;
  @Input() iap_to!: Date;
  @Input() userGroup: string = '';
  engagementCollapsible: any = {};
  isShowApprove: boolean = false;
  approvalReason: string = '';
  status: string = '';
  currentPURecord: any = null;
  isDocument: boolean = false;
  isAuditee: boolean = false;
  isSubProcess: boolean = false;
  documnetSrNo: string = '';
  saveBtnEnable: boolean = true;
  cancelBtnEnable: boolean = true;
  saveBtnVisible: boolean = true;
  puIndex: number = 0;
  isSubmitEnable: boolean = false;
  enableExport: boolean = false;

  auditTeamData: any[] = [
    {
      auditorName: 'John Doe',
      email: 'john.doe@gmail.com',
      experience: '10 Years',
      skills: 'Risk Management, Internal Audit, Financial Auditing',
      designation: 'Engagement Lead',
      role: 'Maker',
      certifications: 'CPA, CISA',
    },
    {
      auditorName: 'Shamma',
      email: 'shamma@gmail.com',
      experience: '15 Years',
      skills: 'Risk Management, Internal Audit, Financial Auditing',
      designation: 'Engagement Lead',
      role: 'Maker',
      certifications: 'CIA',
    },
    {
      auditorName: 'Jane Smith',
      email: 'jane.smith@gmail.com',
      experience: '8 Years',
      skills: 'IT Audits, Cybersecurity, Data Analysis',
      designation: 'Engagement Manager',
      role: 'reviewedBy',
      certifications: 'CISM, CEH',
    },
    {
      auditorName: 'Raj Patel',
      email: 'raj.patel@gmail.com',
      experience: '12 Years',
      skills: 'Internal Audits, SOX Compliance, Risk Assessment',
      designation: 'Engagement Director',
      role: 'Admin',
      certifications: 'CIA',
    },
    {
      auditorName: 'Dev',
      email: 'dev@gmail.com',
      experience: '20 Years',
      skills: 'IA, ITA, Forensic, Cybersecurity, Risk Management',
      designation: 'Engagement Director',
      role: 'Approver',
      certifications: 'CPA, CISA',
    },
    {
      auditorName: 'Ananya Sharma',
      email: 'ananya.sharma@gmail.com',
      experience: '6 Years',
      skills: 'Forensic Auditing, Fraud Investigation',
      designation: 'Engagement Member',
      role: 'Viewer',
      certifications: 'CFE',
    },
    {
      auditorName: 'Benneta',
      email: 'benneta@gmail.com',
      experience: '5 Years',
      skills: 'Internal Audit',
      designation: 'Engagement Member',
      role: 'Maker',
      certifications: 'MBA',
    },
    {
      auditorName: 'Rashid',
      email: 'rashid@gmail.com',
      experience: '5 Years',
      skills: 'Internal Audit, ITA',
      designation: 'Engagement Member',
      role: 'Maker',
      certifications: 'CIA',
    },
    {
      auditorName: 'Shreya Patil',
      email: 'shreya.patil@gmail.com',
      experience: '4 Years',
      skills: 'Internal Audit, Forensic',
      designation: 'Engagement Member',
      role: 'Maker',
      certifications: 'CIA, CFA',
    },
    {
      auditorName: 'Sukumar',
      email: 'sukumar@gmail.com',
      experience: '3 Years',
      skills: 'IT Audits, Cybersecurity, Data Analysis',
      designation: 'Engagement Member',
      role: 'Maker',
      certifications: 'CISA',
    },
  ];
  
  preparedByList = [
    { name: 'Jane Doe', email: 'jane@gmail.com' },
    { name: 'Michael Lee', email: 'michael@gmail.com' },
    { name: 'Sarah Johnson', email: 'sarah@gmail.com' },
  ];

  reviewedByList = [
    { name: 'Jane Doe', email: 'jane@gmail.com' },
    { name: 'Michael Lee', email: 'michael@gmail.com' },
    { name: 'Sarah Johnson', email: 'sarah@gmail.com' },
  ];

  personnalAttendingList = [
    { name: 'Jane Doe', email: 'jane@gmail.com' },
    { name: 'Michael Lee', email: 'michael@gmail.com' },
    { name: 'Sarah Johnson', email: 'sarah@gmail.com' },
  ];

  processUnderStanding: any = {
    
    date: null,
    processName: '',
    scopeOfWork: '',
    personnalAttending: { name: '', email: '' },
    
    auditTeam: [...this.auditTeamData],
    subProcessManagement: [
      {
        subProcessName: '',
        itSystem: '',
        isAdd: true,
        subProcessUnderstanding: '',
        createdBy: '',
        createdAt: '',
      },
    ],
    createdBy: '',
    createdAt: '',
  };

  savedProcessUnderStanding: any = {
    preparedBy: { name: '', email: '' },
    reviewedBy: { name: '', email: '' },
    date: null,
    processName: '',
    scopeOfWork: '',
    personnalAttending: { name: '', email: '' },
    auditee: '',
    auditTeam: [...this.auditTeamData],
    subProcessManagement: [
      {
        subProcessName: '',
        itSystem: '',
        isAdd: true,
        subProcessUnderstanding: '',
        createdBy: '',
        createdAt: '',
      },
    ],
    createdBy: '',
    createdAt: '',
  };
  auditUserList: any;

  constructor(
    private ewsNotificationService: EwsNotificationService,
    private auditEngagementService: AuditEngagementService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
   
      // let usg =
    //   JSON.parse(sessionStorage.getItem('userDetails'))?.['userGroups'] || [];
    // if (usg.indexOf('Audit-Maker') >= 0) {
    //   this.userGroup = 'Maker';
    // } else if (usg.indexOf('Audit-reviewedBy') >= 0) {
    //   this.userGroup = 'reviewedBy';
    // } else if (usg.indexOf('Audit-Approver') >= 0) {
    //   this.userGroup = 'Approver';
    // }
       let helper = new JwtHelperService();
                    let token = sessionStorage.getItem('oauth-access-token');
                    const tokenPayload = helper.decodeToken(token);
                    let roles = tokenPayload.authorities;
                if(roles.includes('ROLE_RCM_W_APPROVER_ERM')){
                  this.userGroup = 'Approver';
                 } else{
                  this.userGroup = 'Maker';
                 }
    this.getPuData(this.iap);
this.getAuditList()
  }
  

  checkFormValidity(): void {
    this.isSubmitEnable = false;
    const fieldsToCheck = [
      this.processUnderStanding.preparedBy?.name,
      this.processUnderStanding.reviewedBy?.name,
      this.processUnderStanding.date,
      this.processUnderStanding.processName,
      this.processUnderStanding.scopeOfWork,
      this.processUnderStanding.personnalAttending?.name,
      this.processUnderStanding.auditee,
    ];
    const allFieldsFilled = fieldsToCheck.every((field) => !!field);
    const hasValidSubProcess = this.getValidSubProcesses().length > 0;
    if (this.status == 'isSaved' || this.status == '') {
      this.isSubmitEnable = allFieldsFilled && hasValidSubProcess;
    }
  }

  onApproval(val = '') {
    if (val == 'yes') {
      this.saveProcessUnderstanding('Approved', this.approvalReason);
      this.saveSubProcessManagement('Approved', this.approvalReason);
      this.isShowApprove = false;
    } else {
      this.isShowApprove = false;
    }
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

  onSubmit(sts: string) {
    if (sts === 'submit') {
      const isProcessValid = this.getValidSubProcesses();
      if (!isProcessValid) return;
      const validSubProcesses = this.getValidSubProcesses();
      if (validSubProcesses.length === 0) {
        this.ewsNotificationService.showErrorNotification(
          'Need at least one sub-process entry with all required fields filled.'
        );
        return;
      }
      this.saveProcessUnderstanding('In Review', '');
      this.saveSubProcessManagement('In Review', '');
    } else if (sts === 'Rejected') {
      this.saveProcessUnderstanding('Rejected', '');
      this.saveSubProcessManagement('Rejected', '');
    } else if (sts === 'Approved') {
      this.isShowApprove = true;
    }
  }

  onExportClick() {
    this.auditEngagementService.getPuPDF(this.iap).subscribe({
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

  onAddPuDetails(rowIndex) {
    if (rowIndex == 0 && this.puIndex == 0) {
      let editData = JSON.parse(
        JSON.stringify(this.processUnderStanding.subProcessManagement[0])
      );
      delete editData.isAdd;
      this.processUnderStanding.subProcessManagement.push(editData);
      this.resetSelectedPuDetails('subProcessManagement');
    } else {
      if (rowIndex > 0) {
        this.puIndex = rowIndex;
        this.processUnderStanding.subProcessManagement[0] = {
          isAdd: true,
          ...this.processUnderStanding.subProcessManagement[this.puIndex],
        };
      } else {
        let editData = JSON.parse(
          JSON.stringify(this.processUnderStanding.subProcessManagement[0])
        );
        delete editData.isAdd;
        this.processUnderStanding.subProcessManagement[this.puIndex] = editData;
        this.resetSelectedPuDetails('subProcessManagement');
        this.puIndex = rowIndex;
      }
    }
  }

  onCancel(sectionName: string): void {
    if (sectionName === 'Document Information Section') {
      this.processUnderStanding.preparedBy =
        this.savedProcessUnderStanding.preparedBy;
      this.processUnderStanding.reviewedBy =
        this.savedProcessUnderStanding.reviewedBy;
      this.processUnderStanding.date = this.savedProcessUnderStanding.date;
      this.processUnderStanding.processName =
        this.savedProcessUnderStanding.processName;
      this.processUnderStanding.scopeOfWork =
        this.savedProcessUnderStanding.scopeOfWork;
      this.processUnderStanding.personnalAttending =
        this.savedProcessUnderStanding.personnalAttending;
      this.checkFormValidity();
    }
    if (sectionName === 'Team Categorgization') {
      this.processUnderStanding.auditee =
        this.savedProcessUnderStanding.auditee;
      this.checkFormValidity();
    }
    if (sectionName === 'Sub-Process Management') {
      this.processUnderStanding.subProcessManagement =
        this.savedProcessUnderStanding.subProcessManagement.map((item) => ({
          ...item,
        }));
    }
  }

  resetSelectedPuDetails(tablularFieldName) {
    this.processUnderStanding[tablularFieldName][0] = {
      subProcessName: '',
      itSystem: '',
      isAdd: true,
      subProcessUnderstanding: '',
    };
  }

  onRemovePuDetails(rowIndex) {
    if (rowIndex == 0) {
    } else {
      this.processUnderStanding.subProcessManagement.splice(rowIndex, 1);
    }
    this.puIndex = 0;
  } 

  getPuData(individualAuditPlanId: string): void {
    this.auditEngagementService.getPuDocument(individualAuditPlanId).subscribe({
      next: (docRes) => {
        if (docRes) {
          const assignToBoth = (key: string, value: any) => {
            this.processUnderStanding[key] = value;
            this.savedProcessUnderStanding[key] = value;
          };
          
          assignToBoth('date', docRes.vDate ? new Date(docRes.vDate) : null);
          assignToBoth('processName', docRes.vProcessName || '');
          assignToBoth('scopeOfWork', docRes.vScopeOfWork || '');
          assignToBoth('vStatus', docRes.vStatus || '');
       
          assignToBoth('auditee', docRes.vAuditee || '');
          assignToBoth(
            'auditTeam',
            Array.isArray(docRes.vAuditTeam)
              ? [...docRes.vAuditTeam]
              : [...this.auditTeamData]
          );
          assignToBoth('createdBy', docRes.vCreatedBy || '');
          assignToBoth('createdAt', docRes.vCreatedAt || '');
          this.status = docRes.vStatus;
          this.documnetSrNo = docRes.nSrno;
          this.isDocument = true;
          this.isAuditee = !!(docRes.vAuditee && docRes.vAuditee.trim());
          this.checkFormValidity();

          this.auditEngagementService
            .getPuProcess(individualAuditPlanId)
            .subscribe({
              next: (procRes) => {
                const defaultRow = {
                  subProcessName: '',
                  itSystem: '',
                  isAdd: true,
                  subProcessUnderstanding: '',
                  createdBy: '',
                  createdAt: '',
                };
                const processList = Array.isArray(procRes)
                  ? procRes.map((item: any) => ({
                      subProcessName: item.vSubProcessName || '',
                      itSystem: item.vInformationTechnologySystem || '',
                      isAdd: false,
                      createdBy: item.vCreatedBy || '',
                      createdAt: item.vCreatedAt || '',
                      subProcessUnderstanding:
                        item.vUnderstandingDescription || '',
                    }))
                  : [];

                const fullSubProcessList = [defaultRow, ...processList];

                this.processUnderStanding.subProcessManagement =
                  fullSubProcessList.map((item) => ({ ...item }));
                this.savedProcessUnderStanding.subProcessManagement =
                  fullSubProcessList.map((item) => ({ ...item }));

                this.currentPURecord = procRes;
                this.isSubProcess = true;
                this.checkFormValidity();

                if (
                  this.userGroup === 'Maker' &&
                  ['In Review', 'Approved', 'Rejected'].includes(this.status)
                ) {
                  this.saveBtnVisible = false;
                }

                if (this.userGroup === 'Approver') {
                  this.saveBtnVisible = false;
                }
                if (this.status == 'Approved') {
                  this.enableExport = true;
                }
              },
              error: (err) => {
                console.error('Failed to fetch PU process data:', err);
              },
            });
        }
      },
      error: (err) => {
        console.error('Failed to fetch PU document data:', err);
      },
    });
  }

  getValidSubProcesses() {
    return this.processUnderStanding.subProcessManagement.filter((item) => {
      return (
        item.subProcessName?.trim() !== '' &&
        item.itSystem?.trim() !== '' &&
        item.subProcessUnderstanding?.trim() !== ''
      );
    });
  }

  onSaveDetails(sectionName: string): void {
    const { auditee } = this.processUnderStanding;
    debugger;
    if (sectionName === 'Document Information Section') {
      this.saveProcessUnderstanding('isSaved');
    } else if (sectionName === 'Team Categorgization') {
      if (!auditee) {
        this.ewsNotificationService.showErrorNotification(
          'Auditee must not be empty.'
        );
        return;
      }
      this.saveProcessUnderstanding('isSaved');
    }
    if (sectionName === 'Sub-Process Management') {
      this.saveSubProcessManagement('isSaved');
    }
  }

  saveProcessUnderstanding(
    vStatus: string = '',
    approvalComments: string = ''
  ): void {
    const userDetails = JSON.parse(sessionStorage.getItem('userDetails'));
    const currentUser = userDetails?.username || '';
    const {
      preparedBy,
      reviewedBy,
      date,
      processName,
      scopeOfWork,
      personnalAttending,
      auditee,
      auditTeam,
      subProcessManagement,
      createdAt,
      createdBy,
    } = this.processUnderStanding;

    if (
      
      !date ||
      !processName ||
      !scopeOfWork 
      // !auditee ||
      // !auditTeam.length ||
      // !subProcessManagement.length
    ) {
      this.ewsNotificationService.showErrorNotification(
        'Document Information Section cannot be blank.'
      );
      return;
    }
    if (vStatus === 'In Review' && (!auditee || auditee.trim() === '')) {
      this.ewsNotificationService.showErrorNotification('Auditee is required');
      return;
    }
    const puDocumentPayload: any = {
      vAuditPlanId: this.map,
      vIndividualAuditPlanId: this.iap,
      vPreparedBy: preparedBy?.name,
      vPreparedByEmail: preparedBy?.email,
      vReviewedBy: reviewedBy?.name,
      vReviewedByEmail: reviewedBy?.email,
      vDate: date,
      vProcessName: processName,
      vScopeOfWork: scopeOfWork,
      vPersonalAttendingWalkthrough: personnalAttending?.userId,
      vPersonalWalkthroughEmail: personnalAttending?.email,
      vAuditee: auditee?.userId,
      vAuditTeam: auditTeam,
      vStatus: vStatus,
      vApprovalComments: approvalComments || '',
      vCreatedBy: createdBy || '',
      vCreatedAt: createdAt || '',
    };
    if (this.documnetSrNo) {
      puDocumentPayload['nSrno'] = this.documnetSrNo;
    }
    if (this.userGroup == 'Maker') {
      puDocumentPayload['vCreatedBy'] = currentUser;
      puDocumentPayload['vCreatedAt'] = new Date();
    } else {
      puDocumentPayload['vModifiedBy'] = currentUser;
      puDocumentPayload['vModifiedAt'] = new Date();
    }
    this.auditEngagementService.savePuDocument(puDocumentPayload).subscribe({
      next: (res) => {
        this.ewsNotificationService.showNotification(
          'Process Understanding saved successfully'
        );
        this.documnetSrNo = res.nSrno;
        this.status = vStatus;
        if (res.vAuditee != null && res.vAuditee.trim() !== '') {
          this.isAuditee = true;
        } else {
          this.isDocument = true;
        }
        this.getPuData(this.iap);
      },
      error: () => {
        this.ewsNotificationService.showErrorNotification(
          'Failed to save Process Understanding'
        );
      },
    });
  }

  saveSubProcessManagement(
    vStatus: string = '',
    approvalComments: string = ''
  ): void {
    const userDetails = JSON.parse(sessionStorage.getItem('userDetails'));
    const currentUser = userDetails?.username || '';
    const validSubProcesses = this.getValidSubProcesses();
    if (validSubProcesses.length === 0) {
      this.ewsNotificationService.showErrorNotification(
        'Need at least one sub-process entry with all required fields filled.'
      );
      return;
    }
    const payload = validSubProcesses.map((item) => {
      const data: any = {
        vAuditPlanId: this.map,
        vIndividualAuditPlanId: this.iap,
        vDocumentsInfoSrno: this.documnetSrNo,
        vSubProcessName: item.subProcessName.trim(),
        vInformationTechnologySystem: item.itSystem.trim(),
        vUnderstandingDescription: item.subProcessUnderstanding.trim(),
        vCreatedBy: item.createdBy || '',
        vCreatedAt: item.createdAt || '',
      };
      if (this.userGroup == 'Maker') {
        data['vCreatedBy'] = currentUser;
        data['vCreatedAt'] = new Date();
      } else {
        data['vModifiedBy'] = currentUser;
        data['vModifiedAt'] = new Date();
      }
      return data;
    });
    this.auditEngagementService.savePuProcess(payload).subscribe({
      next: () => {
        this.ewsNotificationService.showNotification(
          'Sub Process Management saved successfully'
        );
        this.status = vStatus;
        this.getPuData(this.iap);
      },
      error: () => {
        this.ewsNotificationService.showErrorNotification(
          'Failed to save Sub Process Management'
        );
      },
    });
  }
   @Input() aeid:any=''

  getAuditList(){

    this.auditEngagementService.getAuditList(this.aeid).subscribe((res:any)=>{

      this.auditUserList=res.result

    })

  }
}
