import { ChangeDetectorRef, Component, Input } from '@angular/core';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { AuditEngagementService } from '../services/audit-engagement.service';
import { JwtHelperService } from '@auth0/angular-jwt';

@Component({
  selector: 'grc-audit-engagement-planning-lor',
  templateUrl: './audit-engagement-planning-lor.component.html',
  styleUrls: ['./audit-engagement-planning-lor.component.scss'],
})
export class AuditEngagementPlanningLorComponent {
  @Input() iap: string = '';
  @Input() map: string = '';
  @Input() userGroup: string = '';
  @Input() iap_from!: Date;
  @Input() iap_to!: Date;
auditUserList:any=[]
  lorIndex: number = 0;
  lorHeader: any = [
    {
      displayName: 'Name of Document',
      fieldName: 'nameOfDocument',
      width: '100',
      fieldRenderType: 'textArea',
      isShow: true,
      hideFieldKey: 'isSaveLor',
    },
    {
      displayName: 'Notes',
      fieldName: 'notes',
      width: '100',
      fieldRenderType: 'textArea',
      isShow: true,
      hideFieldKey: 'isSaveLor',
    },
    {
      displayName: 'Responsible Person',
      fieldName: 'responsiblePerson',
      width: '100',
      isMulti: true,
      isShow: true,
      hideFieldKey: 'isSaveLor',
      pickListValues:this.auditUserList,
      fieldRenderType: 'selectField',
    },
    {
      displayName: 'Due Date',
      fieldName: 'dueDate',
      width: '80',
      fieldRenderType: 'date',
      isShow: true,
      pipeFormat: 'dd/MM/YYYY',
      hideFieldKey: 'isSaveLor',
    },
    {
      displayName: 'Link',
      fieldName: 'link',
      isShow: false,
      width: '80',
      fieldRenderType: '',
      className: 'k-link text-primary',
      style: { 'text-decoration': 'underline', cursor: 'pointer' },
      // action: 'docUpload',
      hideFieldKey: 'isSaveLorDoc',
    },
    {
      displayName: 'Link Submitted On',
      fieldName: 'linkSubmittedAt',
      isShow: false,
      width: '80',
      fieldRenderType: '',
      pipeFormat: 'dd/MM/YYYY, HH:mm',
      hideFieldKey: 'isSaveLorDoc',
    },
  ];
  
  lorDetails: any = [
    {
      nameOfDocument: '',
      notes: '',
      responsiblePerson: [],
      dueDate: null,
      link: '',
      linkSubmittedAt: null,
      isAdd: true,
      createdBy:'',
      createdAt:''
    },
  ];

  isShowDialog = false;

  sharedLinkVal: any = {
    link: '',
    linkSubmittedAt: null,
  };

  savedLorDetails: any = [
    {
      nameOfDocument: '',
      notes: '',
      responsiblePerson: [],
      dueDate: null,
      link: '',
      linkSubmittedAt: null,
      isAdd: true,
      createdBy:'',
      createdAt:''
    },
  ];
  isLinkSet: boolean = false;
  isLinkDateSet: boolean = false;
  isShowApprove: boolean = false;
  approvalReason: string = '';
  status: string = '';
  currentLorRecord: any = null;
  isLorData: boolean = false;
  checkerSubmit: boolean = false;
  isViewOnly: boolean = false;
  makeSubmitBtn: boolean = false;
  enableExport: boolean = false;
  constructor(
    private ewsNotificationService: EwsNotificationService,
    private auditEngagementService: AuditEngagementService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
   
    let helper = new JwtHelperService();
            let token = sessionStorage.getItem('oauth-access-token');
            const tokenPayload = helper.decodeToken(token);
            let roles = tokenPayload.authorities;
    if(roles.includes('ROLE_RCM_W_APPROVER_ERM')){
          this.userGroup = 'Approver';
         }
        else if(roles.includes('ROLE_RCM_W_CHECKER_ERM')){
          this.userGroup = 'Checker';
         } else if(roles.includes('ROLE_RCM_W_MAKER_ERM')){
          this.userGroup = 'Maker';
         }
          // if(roles.includes('ROLE_RCM_R_AUDITEE_ERM')){
          //     this.roleAuditee=true;
          //     this.selectedTabIndex=1;
          // }
    this.getLorData(this.iap);
    this.getAuditList()
  }

  onExportClick() {
    this.auditEngagementService.getLorPDF(this.iap).subscribe({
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

  onCancel() {
    this.lorDetails = this.savedLorDetails.map((item) => ({ ...item }));
  }

  onChangeLinkDateAt() {
    this.sharedLinkVal.linkSubmittedAt = new Date();
  }

  getLorCountWithLinks() {
    return this.lorDetails.filter((e) => e.link && e.linkSubmittedAt);
  }

  onSaveLorDetails(type = '', rowIndex = -1) {
    if (this.userGroup == 'Checker') {
      if (rowIndex !== -1) {
        this.lorIndex = rowIndex;
      }
      const lorIndex = this.lorIndex;
      const currentRow = this.lorDetails[lorIndex];
      const newLink = this.sharedLinkVal.link;
      const newLinkDate = new Date();

      if (currentRow.link && currentRow.link.trim() !== '') {
        const isConfirmed = window.confirm(
          'A link already exists. Do you want to replace it?'
        );
        if (!isConfirmed) {
          this.isShowDialog = false;
          this.sharedLinkVal = { link: '', linkSubmittedAt: null };
          return;
        }
      }
      this.lorDetails[lorIndex] = {
        ...currentRow,
        link: newLink,
        linkSubmittedAt: newLinkDate,
      };
      this.isShowDialog = false;

      if (type === 'save') {
        if (newLink && newLinkDate) {
          this.isLinkDateSet = true;
        }
      }
      this.sharedLinkVal = { link: '', linkSubmittedAt: null };
      const isAddLinkToAllData = this.lorDetails.every(
        (lorData) => lorData.link
      );
      if (type === 'save' && isAddLinkToAllData) {
        this.showAllLorHeader();
      } else {
        this.isShowDialog = type === 'docUpload';
      }
    }
  }

  get showLorHeader() {
    return this.lorHeader.filter((header: any) => header.isShow);
  }

  getResponsiblePersonNames(value: any): string {
    if (Array.isArray(value)) {
      return value
        .map(p => p?.name || '')
        .filter(name => !!name)
        .join(', ');
    } else if (value && typeof value === 'object') {
      return value.name || '';
    }
    return '';
  }

  showAllLorHeader() {
    if (this.userGroup == 'Checker' || this.userGroup == 'Approver') {
      this.lorHeader = this.lorHeader.map((header) => {
        header.isShow = true;
        return header;
      });
    }
  }

  onApproval(val = '') {
    if (val == 'yes') {
      this.saveLorDetails(this.approvalReason);
      this.isShowApprove = false;
    } else {
      this.isShowApprove = false;
    }
  }

  // onFieldChange(item: any, fieldName: string, value: any): void {
  //   item[fieldName] = value;
  //   this.makeSubmitBtn = this.getValidLors().length > 0;
  // }

  onAddLor(rowIndex) {
    if (rowIndex == 0 && this.lorIndex == 0) {
      let editData = JSON.parse(JSON.stringify(this.lorDetails[0]));
      delete editData.isAdd;
      if (editData.dueDate != null)
        editData.dueDate = new Date(editData.dueDate);
      this.lorDetails.push(editData);
      this.resetSelectedLor('lorDetails');
    } else {
      if (rowIndex > 0) {
        this.lorIndex = rowIndex;
        this.lorDetails[0] = {
          isAdd: true,
          ...this.lorDetails[this.lorIndex],
        };
      } else {
        let editData = JSON.parse(JSON.stringify(this.lorDetails[0]));
        delete editData.isAdd;
        if (editData.dueDate != null)
          editData.dueDate = new Date(editData.dueDate);

        this.lorDetails[this.lorIndex] = editData;
        this.resetSelectedLor('lorDetails');
        this.lorIndex = rowIndex;
      }
    }
  }

  onRemoveLor(removeIndex) {
    if (removeIndex == 0) {
      this.resetSelectedLor('lorDetails');
    } else {
      this.lorDetails.splice(removeIndex, 1);
    }
    this.resetSelectedLor('lorDetails');
    this.lorIndex = 0;
  }

  resetSelectedLor(key) {
    this[key][0] = {
      nameOfDocument: '',
      mileStone: '',
      notes: '',
      responsiblePerson: [],
      dueDate: null,
      link: null,
      linkSubmittedAt: null,
      isAdd: true,
    };
  }

  getLorData(individualAuditPlanId: string): void {
    this.auditEngagementService.getLor(individualAuditPlanId).subscribe({
      next: (res) => {
        if (res && Array.isArray(res)) {
          this.lorDetails = res.map((item: any) => {
            const names = item.vResponsiblePerson
              ? item.vResponsiblePerson.split(',')
              : [];
            const emails = item.vResponsiblePersonEmail
              ? item.vResponsiblePersonEmail.split(',')
              : [];

            const responsiblePerson = names.map((name: string, index: number) => ({
              name: name.trim(),
              userId:name.trim(),
              email: emails[index] ? emails[index].trim() : '',
            }));

            return {
              nameOfDocument: item.vNameOfDocument || '',
              notes: item.vNotes || '',
              responsiblePerson: responsiblePerson,
              dueDate: item.vDueDate ? new Date(item.vDueDate) : null,
              link: item.vLink || '',
              linkSubmittedAt: item.vLinkSubmittedOn
                ? new Date(item.vLinkSubmittedOn)
                : null,
              isAdd: false,
              createdBy: item.vCreatedBy,
              createdAt: item.vCreatedAt,
            };
          });
          this.savedLorDetails = res.map((item: any) => {
            const names = item.vResponsiblePerson
              ? item.vResponsiblePerson.split(',')
              : [];
            const emails = item.vResponsiblePersonEmail
              ? item.vResponsiblePersonEmail.split(',')
              : [];
            const responsiblePerson = names.map((name: string, index: number) => ({
              name: name.trim(),
              email: emails[index] ? emails[index].trim() : '',
            }));
            return {
              nameOfDocument: item.vNameOfDocument || '',
              notes: item.vNotes || '',
              responsiblePerson: responsiblePerson,
              dueDate: item.vDueDate ? new Date(item.vDueDate) : null,
              link: item.vLink || '',
              linkSubmittedAt: item.vLinkSubmittedOn
                ? new Date(item.vLinkSubmittedOn)
                : null,
              isAdd: false,
              createdBy: item.vCreatedBy,
              createdAt: item.vCreatedAt,
            };
          });
          const hasValidLink = this.lorDetails.some(
            (item) => item.link && item.linkSubmittedAt
          );
          this.isLinkSet = hasValidLink;
          this.isLinkDateSet = hasValidLink;
        }
        this.status = res.length > 0 ? res[0].vStatus : '';
        this.currentLorRecord = res;
        let formRec = {
          nameOfDocument: '',
          notes: '',
          responsiblePerson: [],
          dueDate: null,
          link: '',
          linkSubmittedAt: null,
          isAdd: true,
          createdBy: '',
          createdAt: '',
        };
        if (this.userGroup == 'Maker') {
          this.lorDetails.unshift(formRec);
          this.savedLorDetails.unshift(formRec);
        }
        this.isLorData = this.status == 'makerSubmitted';
        if (this.status == 'makerSubmitted') {
          this.checkerSubmit = true;
        }
        if (this.status == 'isSubmitted') {
          this.checkerSubmit = false;
          this.isLorData = true;
        }
        if (this.status == 'Approved') {
          this.enableExport = true;
          this.isLorData = true;
        }
        this.showAllLorHeader();
      },
      error: (err) => {
        console.error('Failed to fetch LOR data:', err);
        if (this.userGroup == 'Checker') {
          this.isLorData = true;
        }
      },
    });
  }

  getValidLors() {
    return this.lorDetails.filter((deliverable) => {
      return (
        deliverable.nameOfDocument != '' &&
        deliverable.notes != '' &&
        deliverable.responsiblePerson != null &&
        deliverable.dueDate != null
      );
    });
  }

  onApprovedClick() {
    if (this.userGroup == 'Approver') {
      this.isShowApprove = true;
    }
  }

  saveLorDetails(reviewComments: string = '') {
    let userDetails = JSON.parse(sessionStorage.getItem('userDetails'));
    let currentUser = userDetails.username;
    if (this.getValidLors().length == 0) {
      this.ewsNotificationService.showErrorNotification(
        'Need at least one requirement with all the required fields'
      );
      return;
    }
    let setStatus = '';
    if (this.userGroup === 'Maker') {
      setStatus = this.status === 'isSaved' ? 'makerSubmitted' : 'isSaved';
    } else if (this.userGroup === 'Checker') {
      setStatus = 'isSubmitted';
    } else if (this.userGroup === 'Approver') {
      setStatus = 'Approved';
    }
    if (this.getValidLors().length > 0) {
      const validItems = this.lorDetails.filter(
        (item) =>
          item.nameOfDocument?.trim() !== '' &&
          item.notes?.trim() !== '' &&
          item.dueDate !== null
      );
      if (setStatus === 'isSubmitted') {
        const missingLink = validItems.some(
          (item) => !item.link?.trim() || !item.linkSubmittedAt
        );
        if (missingLink) {
          this.ewsNotificationService.showErrorNotification(
            'Link and Link Submitted On are mandatory when submitting'
          );
          return;
        }
      }
      const payload = validItems.map((item) => {
        const responsiblePersonList = item.responsiblePerson || [];
        const names = responsiblePersonList.map((p: any) => p.userId).join(', ');
        const emails = responsiblePersonList.map((p: any) => p.email).join(',');
        const data: any = {
          vAuditPlanId: this.map,
          vIndividualAuditPlanId: this.iap,
          vNameOfDocument: item.nameOfDocument,
          vNotes: item.notes,
          vResponsiblePerson: names,
          vResponsiblePersonEmail: emails,
          vDueDate: item.dueDate ? new Date(item.dueDate) : null,
          vLink: item.link || '',
          vLinkSubmittedOn: item.linkSubmittedAt
            ? new Date(item.linkSubmittedAt)
            : null,
          vStatus: setStatus,
          vApprovalComments: reviewComments || '',
          vCreatedBy: item.createdBy || '',
          vCreatedAt: item.createdAt || '',
        };
        if(setStatus === 'Approved'){
          data['vApprovedBy'] = currentUser;
        }
        if (this.userGroup === 'Maker') {
          data['vCreatedBy'] = currentUser;
          data['vCreatedAt'] = new Date();
        } else {
          data['vModifiedBy'] = currentUser;
          data['vModifiedAt'] = new Date();
        }
        return data;
      });
      this.auditEngagementService.saveLorData(payload).subscribe({
        next: (res) => {
          this.ewsNotificationService.showNotification(
            'LOR saved successfully'
          );
          this.getLorData(this.iap);
          if (res && Array.isArray(res)) {
            this.status = res.length > 0 ? res[0].vStatus : '';
          }
          this.isLorData = this.status == 'makerSubmitted';
        },
        error: (err) => {
          console.error('Failed to save LOR:', err);
          this.ewsNotificationService.showErrorNotification(
            'Failed to save LOR'
          );
        },
      });
    }
  }
   @Input() aeid:any=''

  getAuditList(){

    this.auditEngagementService.getAuditList(this.aeid).subscribe((res:any)=>{

      this.auditUserList=res.result

    })

  }
}
