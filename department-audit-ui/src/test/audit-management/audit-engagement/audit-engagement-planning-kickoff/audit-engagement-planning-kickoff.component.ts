import { ChangeDetectorRef, Component, Input, OnInit } from '@angular/core';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { AuditEngagementService } from '../services/audit-engagement.service';
import { JwtHelperService } from '@auth0/angular-jwt';

@Component({
  selector: 'grc-audit-engagement-planning-kickoff',
  templateUrl: './audit-engagement-planning-kickoff.component.html',
  styleUrls: ['./audit-engagement-planning-kickoff.component.scss'],
})
export class AuditEngagementPlanningKickoffComponent implements OnInit {
  @Input() iap: string = '';
  @Input() map: string = '';
  @Input() iap_from!: Date;
  @Input() iap_to!: Date;
  @Input() userGroup: string = '';
  isViewOnly: boolean = false;
  kickOffIndex: number = 0;
  currentUser: string = '';
  processTabIndex: number = 0;
  isShowApprove: boolean = false;
  disableApprovebtn: boolean = true;
  enableExport: boolean = false;
  approvalReason: string = '';
  initiateMeetingFormFields: any[] = [
    {
      label: 'Meeting Name',
      fieldRenderType: 'textField',
      fieldName: 'meetingName',
      isAdd: true,
      className: 'col-3',
    },
    {
      label: 'Meeting Date',
      fieldRenderType: 'dateField',
      isAdd: true,
      fieldName: 'meetingDate',
      className: 'col-3',
      pipeFormat: 'dd/MM/YYYY',
    },
    {
      label: 'Start Time',
      fieldRenderType: 'timerField',
      isAdd: true,
      fieldName: 'startTime',
      className: 'col-3',
      pipeFormat: 'HH:mm:ss',
    },
    {
      label: 'End Time',
      fieldRenderType: 'timerField',
      isAdd: true,
      fieldName: 'endTime',
      pipeFormat: 'HH:mm:ss',
      className: 'col-3',
    },
    {
      label: 'Location',
      fieldRenderType: 'textField',
      isAdd: true,
      fieldName: 'location',
      className: 'col-3',
    },
    {
      label: 'Reminder',
      fieldRenderType: 'textField',
      isAdd: true,
      fieldName: 'reminder',
      fieldType: 'number',
      className: 'col-3',
    },
    {
      label: 'Attendees',
      fieldRenderType: 'selectField',
      fieldName: 'attendees',
      isAdd: true,
      className: 'col-6',
      isMulti: true,
      pickListValues: [
        { name: '', email: '' },
        { name: 'John Doe - Engagement Lead - Rt360', email: 'john@gmail.com' },
        { name: 'Shamma - Engagement Lead - Rt360', email: 'shamma@gmail.com' },
        { name: 'Jane Smith - Engagement Manager - Rt360', email: 'jane@gmail.com' },
        { name: 'Raj Patel - Engagement Director - Rt360', email: 'raj@gmail.com' },
        { name: 'Dev - Engagement Director - Rt360', email: 'dev@gmail.com' },
      ]
    },
    {
      label: 'Agenda',
      fieldRenderType: 'textAreaField',
      isAdd: true,
      fieldName: 'agenda',
      className: 'col-6',
    },
    {
      label: 'Sharepoint Link',
      fieldRenderType: 'linkField',
      isAdd: true,
      isMulti: false,
      fieldName: 'attachment',
      className: 'col-6',
    },
  ];
  planAssignHeader: any = [
    {
      displayName: 'Action Plan',
      fieldName: 'actionPlan',
      width: '100',
      fieldRenderType: 'textArea',
    },
    {
      displayName: 'Assigned To',
      fieldName: 'assignedTo',
      width: '100',
      fieldRenderType: 'selectField',
      pickListValues: [{ name: '', email: '' }, { name: 'Jane Doe', email: 'deo@gmail.com' }, { name: 'Michael Lee', email: 'lee@gmail.com' }, { name: 'Sarah Johnson', email: 'sarah@gmail.com' },],
    },
    {
      displayName: 'Start Date',
      fieldName: 'startDate',
      pipeFormat: 'dd/MM/YYYY',
      width: '100',
      fieldRenderType: 'date',
    },
    {
      displayName: 'End Date',
      fieldName: 'endDate',
      pipeFormat: 'dd/MM/YYYY',
      width: '100',
      fieldRenderType: 'date',
    },
  ];
  status: string = '';
  initiateStatus: string = '';
  currentInitiateRecord: any = null;
  currentAttendeesRecord: any = null;
  currentActionPlanRecord: any = null;
  initiateMeetingsrno: number = null;
  saveInitiateEnabled: boolean = false;
  sendInitiateEnabled: boolean = false;
  saveBtnEnabled: boolean = false;
  sendBtnEnabled: boolean = false;
  sendMeetingEnabled: boolean = false;
  saveMeetingEnabled: boolean = false;
  readonlyMode: boolean = false;
  planAssignIndex: number = 0;
  momHeader: any = [
    {
      displayName: 'Name',
      fieldName: 'name',
      width: '25',
    },
    {
      displayName: 'Title',
      fieldName: 'title',
      width: '25',
    },
    {
      displayName: 'Department',
      fieldName: 'department',
      width: '30',
    },
    {
      displayName: 'Attendance',
      fieldName: 'isAttendance',
      width: '10',
      fieldRenderType: 'toggleField',
    },
  ];

  kickOffHeader: any = [
    {
      displayName: 'Milestone',
      fieldName: 'mileStone',
      width: '100',
      fieldRenderType: 'textArea',
    },
    {
      displayName: 'Audit Activities',
      fieldName: 'auditActivities',
      width: '100',
      fieldRenderType: 'textArea',
    },
    {
      displayName: 'From Date',
      fieldName: 'fromDate',
      width: '80',
      fieldRenderType: 'date',
    },
    {
      displayName: 'To Date',
      fieldName: 'toDate',
      width: '80',
      fieldRenderType: 'date',
    },
  ];

  savedMomDetails: any = {
    meeting: {
      meetingName: '',
      meetingDate: null,
      location: '',
      agenda: '',
      startTime: '',
      endTime: '',
      reminder: null,
      attendees: [],
      attachment: '',
      createdAt: '',
      createdBy: '',
    },
    kickOff: [
      {
        isAdd: true,
        mileStone: '',
        auditActivities: '',
        fromDate: null,
        toDate: null,
      },
    ],
    momOfMeeting: [
      {
        name: '',
        title: '',
        department: '',
        email: '',
        isAttendance: false,
        createdAt: '',
        createdBy: '',
      },
    ],
    meetingMinutes: '',
    meetingPlanAssign: [
      {
        actionPlan: '',
        assignedTo: { name: '', email: '' },
        startDate: null,
        endDate: null,
        isAdd: true,
        createdAt: '',
        createdBy: '',
      },
    ],
  };

  momDetails: any = {
    meeting: {
      meetingName: '',
      meetingDate: null,
      location: '',
      agenda: '',
      startTime: '',
      endTime: '',
      reminder: null,
      attendees: [],
      attachment: '',
      createdAt: '',
      createdBy: '',
    },
    kickOff: [
      {
        isAdd: true,
        mileStone: '',
        auditActivities: '',
        fromDate: null,
        toDate: null,
      },
    ],
    momOfMeeting: [
      {
        name: '',
        title: '',
        department: '',
        email: '',
        isAttendance: false,
        createdAt: '',
        createdBy: '',
      },
    ],
    meetingMinutes: '',
    meetingPlanAssign: [
      {
        actionPlan: '',
        assignedTo: { name: '', email: '' },
        startDate: null,
        endDate: null,
        isAdd: true,
        createdAt: '',
        createdBy: '',
      },
    ],
  };

  kickOffFields: any = {
    isAttendees: false,
    isMeetingMinutes: false,
    isActionPlan: false,
  };
  auditUserList: any=[];

  constructor(
    private ewsNotificationService: EwsNotificationService,
    private auditEngagementService: AuditEngagementService,
    private cdr: ChangeDetectorRef
  ) { }

  ngOnInit() {
    // let usg = JSON.parse(sessionStorage.getItem('userDetails'))['userGroups'];
    // if (usg.indexOf('Audit-Maker') >= 0) {
    //   this.userGroup = 'Maker';
    // } else if (usg.indexOf('Audit-Checker') >= 0) {
    //   this.userGroup = 'Checker';
    // } else if (usg.indexOf('Audit-Approver') >= 0) {
    //   this.userGroup = 'Approver';
    // }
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
    this.getInitialMeetingData(this.iap);
    this.getAuditList()
  }
   @Input() aeid:any=''

  getAuditList(){

    this.auditEngagementService.getAuditList(this.aeid).subscribe((res:any)=>{

      this.auditUserList=res.result

    })

  }

  getVisibleStatus() {
    if (this.status == 'sendMeeting') return 'In Review';
    if (this.status == 'Approved' || this.status == 'Rejected')
      return this.status;
    return '';
  }

  onExportClick() {
    this.auditEngagementService.getKickOffInitiatePDF(this.iap).subscribe({
      next: (resp) => {
        const blob = new Blob([resp], { type: 'application/pdf' });
        const url = window.URL.createObjectURL(blob);
        window.open(url);
        this.auditEngagementService.getKickOffMeetingPDF(this.iap).subscribe({
          next: (resp) => {
            const blob = new Blob([resp], { type: 'application/pdf' });
            const url = window.URL.createObjectURL(blob);
            window.open(url);
          },
          error: (err) => {
            console.error('Failed to download PDF:', err);
          },
        });
      },
      error: (err) => {
        console.error('Failed to download PDF:', err);
      },
    });

  }

  evaluateButtonStates(): void {
    if (this.initiateStatus == 'sendInitiate') {
      this.saveInitiateEnabled = false;
      this.sendInitiateEnabled = false;
    } else {
      if (this.status == 'Approved') {
        this.enableExport = true;
        this.saveInitiateEnabled = false;
        this.sendInitiateEnabled = false;
        this.saveMeetingEnabled = false;
        this.sendMeetingEnabled = false;
      }
      const allFields = this.initiateMeetingFormFields;
      let filledCount = 0;

      allFields.forEach((field) => {
        const value = this.momDetails.meeting[field.fieldName];
        let isFilled = false;
        if (field.fieldName === 'attendees') {
          isFilled = Array.isArray(value) && value.length > 0;
        } else if (field.fieldRenderType === 'selectField' || field.isMulti) {
          isFilled = Array.isArray(value) && value.length > 0;
        } else {
          isFilled = value !== null && value !== undefined && value !== '';
        }

        if (isFilled) {
          filledCount++;
        }
      });

      this.saveInitiateEnabled = filledCount > 0;
      this.sendInitiateEnabled = filledCount === allFields.length;
      this.cdr.detectChanges();
    }
  }

  onFieldChange(fieldName: string): void {
    this.evaluateButtonStates();
  }

  onAttendeesChange(selectedAttendees: any[]) {
    this.evaluateButtonStates();
    if (!Array.isArray(selectedAttendees)) return;
    this.momDetails.momOfMeeting = selectedAttendees.map(attendee => ({
      actionPlan: '',
      assignedTo: attendee.name || ' ',
      assignedToEmail: attendee.email || ' ',
      startDate: null,
      endDate: null,
      isAdd: true,
    }));
  }

  checkFormStatus(): void {
    let isAnyFieldFilled = false;
    let areAllRequiredFieldsFilled = true;

    const meetingMinutes = this.momDetails.meetingMinutes;
    if (meetingMinutes && meetingMinutes.trim() !== '') {
      isAnyFieldFilled = true;
    } else {
      areAllRequiredFieldsFilled = false;
    }

    for (const item of this.momDetails.momOfMeeting) {
      for (const header of this.MomHeaderFilter) {
        const value = item[header.fieldName];
        if (header.fieldRenderType) {
          if (value !== null && value !== undefined && value !== '') {
            isAnyFieldFilled = true;
          } else {
            areAllRequiredFieldsFilled = false;
          }
        }
      }
    }
    for (const item of this.momDetails.meetingPlanAssign) {
      for (const header of this.planAssignHeader) {
        const value = item[header.fieldName];
        if (header.fieldRenderType) {
          if (value !== null && value !== undefined && value !== '') {
            isAnyFieldFilled = true;
          } else {
            areAllRequiredFieldsFilled = false;
          }
        }
      }
    }
    this.saveMeetingEnabled = isAnyFieldFilled;
    this.sendMeetingEnabled = areAllRequiredFieldsFilled;
    this.cdr.detectChanges();
  }

  ngOnChanges() { }

  onTabSelect(event, indexName) {
    this.processTabIndex = event.index;
    if (event.index == 1) {
      this.getMinuteOfMeeting(this.iap);
    }
    this.cdr.detectChanges();
  }

  get MomHeaderFilter() {
    return this.momHeader.filter((header) => {
      if (header.fieldName === 'isAttendance') {
        if (this.userGroup === 'Maker') {
          const allowedStatuses = ['', 'savedMeeting', 'Rejected'];
          if (allowedStatuses.includes(this.status)) {
            return false;
          }
        }
      }

      return (
        !header.fieldHideKey ||
        (header.fieldHideKey && !this.kickOffFields[header.fieldHideKey])
      );
    });
  }

  onAddKickOff(rowIndex: number): void {
    if (rowIndex === 0 && this.kickOffIndex === 0) {
      const committedData = { ...this.momDetails.kickOff[0] };
      delete committedData.isAdd;
      this.momDetails.kickOff.push(committedData);
      this.resetSelectedKickOff('kickOff');
    } else if (rowIndex === 0 && this.kickOffIndex > 0) {
      const updatedData = { ...this.momDetails.kickOff[0] };
      delete updatedData.isAdd;
      this.momDetails.kickOff[this.kickOffIndex] = updatedData;
      this.resetSelectedKickOff('kickOff');
      this.kickOffIndex = 0;
    } else {
      this.kickOffIndex = rowIndex;
      this.momDetails.kickOff[0] = {
        isAdd: true,
        ...this.momDetails.kickOff[this.kickOffIndex],
      };
    }
  }

  resetSelectedKickOff(key: string) {
    this.momDetails[key][0] = {
      mileStone: '',
      auditActivities: '',
      fromDate: null,
      toDate: null,
      isAdd: true,
    };
  }

  onRemoveKickOff(removeIndex) {
    if (removeIndex == 0) {
      this.resetSelectedKickOff('kickOff');
    } else {
      this.momDetails.kickOff.splice(removeIndex, 1);
    }
    this.resetSelectedKickOff('kickOff');
    this.kickOffIndex = 0;
  }

  onAddPlanAssign(rowIndex: number) {
    if (rowIndex === 0 && this.planAssignIndex === 0) {
      const editData = JSON.parse(JSON.stringify(this.momDetails.meetingPlanAssign[0]));
      delete editData.isAdd;
      if (editData.startDate) editData.startDate = new Date(editData.startDate);
      if (editData.endDate) editData.endDate = new Date(editData.endDate);
      this.momDetails.meetingPlanAssign.push(editData);
      this.resetSelectedPlanAssign('meetingPlanAssign');
    } else {
      if (rowIndex > 0) {
        this.planAssignIndex = rowIndex;
        this.momDetails.meetingPlanAssign[0] = {
          isAdd: true,
          ...this.momDetails.meetingPlanAssign[this.planAssignIndex],
        };
      } else {
        const editData = JSON.parse(JSON.stringify(this.momDetails.meetingPlanAssign[0]));
        delete editData.isAdd;
        if (editData.startDate) editData.startDate = new Date(editData.startDate);
        if (editData.endDate) editData.endDate = new Date(editData.endDate);
        this.momDetails.meetingPlanAssign[this.planAssignIndex] = editData;
        this.resetSelectedPlanAssign('meetingPlanAssign');
        this.planAssignIndex = rowIndex;
      }
    }
  }

  setDateVal(event: any, fieldName: string) {
    this.momDetails.kickOff[0] = event;
    this.checkFormStatus();
  }

  onRemovePlanAssign(removeIndex) {
    if (removeIndex == 0) {
      this.resetSelectedPlanAssign('meetingPlanAssign');
    } else {
      this.momDetails.meetingPlanAssign.splice(removeIndex, 1);
    }
    this.resetSelectedPlanAssign('meetingPlanAssign');
    this.planAssignIndex = 0;
  }

  resetSelectedPlanAssign(key: string) {
    this.momDetails[key][0] = {
      actionPlan: '',
      assignedTo: { name: '', email: '' },
      startDate: null,
      endDate: null,
      isAdd: true,
    };
  }

  getValidPlanAssignments() {
    return this.momDetails.meetingPlanAssign.filter((plan) => {
      return (
        plan.actionPlan &&
        plan.actionPlan.trim() !== '' &&
        plan.assignedTo &&
        typeof plan.assignedTo === 'object' &&
        (plan.assignedTo.name||plan.assignedTo.userId) &&
        plan.assignedTo.email &&
        plan.startDate &&
        plan.endDate
      );
    });
  }

  onCancel(): void {
    if (this.processTabIndex === 0) {
      this.momDetails.meeting = { ...this.savedMomDetails.meeting };
    }
    if (this.processTabIndex === 1) {
      this.momDetails.momOfMeeting = this.savedMomDetails.momOfMeeting.map(
        (obj) => ({ ...obj })
      );
      this.momDetails.meetingMinutes = this.savedMomDetails.meetingMinutes || ' ';
      const clonedPlans = this.savedMomDetails.meetingPlanAssign
        .filter((plan: any) => !plan.isAdd)
        .map((plan: any) => ({
          actionPlan: plan.actionPlan || '',
          assignedTo: {
            name: plan.assignedTo || '',
            email: plan.assignedToEmail || '',
          },
          startDate: plan.startDate ? new Date(plan.startDate) : null,
          endDate: plan.endDate ? new Date(plan.endDate) : null,
          isAdd: false,
        }));

      const emptyRow = {
        actionPlan: '',
        assignedTo: '',
        startDate: null,
        endDate: null,
        isAdd: true,
      };

      this.momDetails.meetingPlanAssign = [emptyRow, ...clonedPlans];
    }
  }

  getNamesList(attendees: any[]): string {
    if (!Array.isArray(attendees)) return '';
    return attendees.map(a => a.name).join(', ');
  }

  getInitialMeetingData(individualAuditPlanId: string): void {
    this.auditEngagementService
      .getAllKickOffMeeting(individualAuditPlanId)
      .subscribe(
        (res) => {
          if (res) {
            this.momDetails = {
              meeting: {
                meetingName: res.vMeetingName || '',
                meetingDate: res.vMeetingDate
                  ? new Date(res.vMeetingDate)
                  : null,
                location: res.vLocation || '',
                agenda: res.vAgenda || '',
                startTime: res.vStartTime ? new Date(res.vStartTime) : null,
                endTime: res.vEndTime ? new Date(res.vEndTime) : null,
                reminder: res.vReminder ? parseInt(res.vReminder) : null,
                attendees: res.vAttendees || [],
                attachment: res.vSharepointLink || '',
                createdAt: res.vCreatedAt || '',
                createdBy: res.vCreatedBy || '',
              },
              meetingPlanAssign: [
                {
                  actionPlan: '',
                  assignedTo: { name: '', email: '' },
                  startDate: null,
                  endDate: null,
                  isAdd: true,
                  createdAt: '',
                  createdBy: '',
                },
              ],
              momOfMeeting: [],
            };
            this.savedMomDetails = {
              meeting: {
                meetingName: res.vMeetingName || '',
                meetingDate: res.vMeetingDate
                  ? new Date(res.vMeetingDate)
                  : null,
                location: res.vLocation || '',
                agenda: res.vAgenda || '',
                startTime: res.vStartTime ? new Date(res.vStartTime) : null,
                endTime: res.vEndTime ? new Date(res.vEndTime) : null,
                reminder: res.vReminder ? parseInt(res.vReminder) : null,
                attendees: res.vAttendees || [],
                attachment: res.vSharepointLink || '',
                createdAt: res.vCreatedAt || '',
                createdBy: res.vCreatedBy || '',
              },
              meetingPlanAssign: [
                {
                  actionPlan: '',
                  assignedTo: { name: '', email: '' },
                  startDate: null,
                  endDate: null,
                  isAdd: true,
                  createdAt: '',
                  createdBy: '',
                },
              ],
              momOfMeeting: [],
            };

            this.status = res.vStatus || '';
            this.iap = res.vIndividualAuditPlanId || this.iap;
            this.map = res.vAuditPlanId || this.map;
            this.initiateMeetingsrno = res.nSrno;
            this.currentInitiateRecord = res;
            this.getMinuteOfMeeting(this.iap);
            if (this.status == 'sendInitiate') {
              this.readonlyMode = true;
              this.saveInitiateEnabled = false;
              this.sendInitiateEnabled = false;
              this.processTabIndex = 1;
              this.initiateStatus = 'sendInitiate';
            }
            this.evaluateButtonStates();
          }
        },
        (err) => {
          if (err.status !== 404) {
            this.ewsNotificationService.showErrorNotification(
              'Failed to fetch initial meeting data'
            );
          }
        }
      );
  }

  getMinuteOfMeeting(individualAuditPlanId: string): void {
    this.auditEngagementService
      .getKickOffAttendees(this.initiateMeetingsrno)
      .subscribe(
        (attendeesRes) => {
          if (attendeesRes && Array.isArray(attendeesRes)) {
            this.kickOffFields.isAttendees = true;
            this.momDetails.meeting.attendees = attendeesRes.map((attendee) => ({
              name: attendee.vName || '',
              userId: attendee.vName || '',
              email: attendee.vEmail || '',
            }));
            this.evaluateButtonStates();
            this.momDetails.momOfMeeting = attendeesRes.map((attendee) => ({
              name: attendee.vName || '',
              title: attendee.vTitle || '',
              department: attendee.vDepartment || '',
              email: attendee.vEmail || '',
              isAttendance: attendee.vAttendance ?? false,
              createdBy: attendee.vCreatedBy || '',
              createdAt: attendee.vCreatedAt || '',
            }));
            this.savedMomDetails.meeting.attendees = attendeesRes.map((attendee) => ({
              name: attendee.vName || '',
              email: attendee.vEmail || '',
            }));
            this.savedMomDetails.momOfMeeting = attendeesRes.map(
              (attendee) => ({
                name: attendee.vName || '',
                title: attendee.vTitle || '',
                department: attendee.vDepartment || '',
                email: attendee.vEmail || '',
                isAttendance: attendee.vAttendance ?? false,
                createdBy: attendee.vCreatedBy || '',
                createdAt: attendee.vCreatedAt || '',
              })
            );
           this.currentAttendeesRecord = attendeesRes[0]?.vStatus;
          }
        },
        (err) => {
          if (err.status !== 404) {
            // this.ewsNotificationService.showErrorNotification(
            //   'Failed to fetch Attendees'
            // );
          }
        }
      );
    this.auditEngagementService.getActionPlan(individualAuditPlanId).subscribe(
      (actionPlans) => {
        if (actionPlans && Array.isArray(actionPlans)) {
          const clonedPlans = actionPlans.map((plan) => ({
            actionPlan: plan.vActionPlan || '',
            assignedTo: {
              name: plan.vAssignedTo || '',
              userId:plan.vAssignedTo || '',
              email: plan.vAssignedToEmail || '',
            },
            startDate: plan.vStartDate ? new Date(plan.vStartDate) : null,
            endDate: plan.vEndDate ? new Date(plan.vEndDate) : null,
            isAdd: false,
            createdBy: plan.vCreatedBy || '',
            createdAt: plan.vCreatedAt || '',
          }));

          const emptyRow = {
            actionPlan: '',
            assignedTo: { name: '', email: '' },
            startDate: null,
            endDate: null,
            isAdd: true,
          };
          this.momDetails.meetingPlanAssign = [emptyRow, ...clonedPlans];
          this.momDetails.meetingMinutes =
            actionPlans[0]?.vMeetingMinutes || '';
          this.savedMomDetails.meetingPlanAssign = [emptyRow, ...clonedPlans];

          this.savedMomDetails.meetingMinutes =
            actionPlans[0]?.vMeetingMinutes || '';
          this.status = actionPlans[0]?.vStatus || this.status;
          if (this.status == 'sendMeeting') {
            this.kickOffFields.isMeetingMinutes = true;
            this.kickOffFields.isActionPlan = true;
          }
          this.currentActionPlanRecord = actionPlans;
        }
        if (this.status == 'sendMeeting') {
          this.readonlyMode = true;
          this.saveMeetingEnabled = false;
          this.sendMeetingEnabled = false;
          this.saveInitiateEnabled = false;
          this.sendInitiateEnabled = false;
          this.disableApprovebtn = false;
        }
        if (this.status == 'Approved') {
          this.disableApprovebtn = true;
          this.readonlyMode = true;
          this.saveMeetingEnabled = false;
          this.sendMeetingEnabled = false;
          this.saveInitiateEnabled = false;
          this.sendInitiateEnabled = false;
          this.kickOffFields.isMeetingMinutes = true;
          this.kickOffFields.isActionPlan = true;
        }
        this.cdr.detectChanges();
      },
      (err) => {
        if (err.status !== 404) {
          this.ewsNotificationService.showErrorNotification(
            'Failed to fetch Action Plan'
          );
        }
        if (err.status == 404) {
          this.momDetails.meetingMinutes = '';
        }
      }
    );
  }

  onApprovedClick() {
    this.isShowApprove = true;
  }

  onRejectClick() {
    this.saveMinutesOfMeeting('Rejected');
    this.saveInitiateKickOff('Rejected');
  }

  onApproval(val = '') {
    if (val == 'yes') {
      this.saveMinutesOfMeeting('Approved');
      this.saveInitiateKickOff('Approved', this.approvalReason);
      this.isShowApprove = false;
    } else {
      this.isShowApprove = false;
    }
  }

  saveInitiateKickOff(vStatus: string = '', reviewComments: string = '') {
    let userDetails = JSON.parse(sessionStorage.getItem('userDetails'));
    let currentUser = userDetails?.username || '';
    const {
      meetingName,
      meetingDate,
      location,
      agenda,
      startTime,
      endTime,
      reminder,
      attendees,
      attachment,
      createdAt,
      createdBy
    } = this.momDetails.meeting;

    if (
      !meetingName ||
      meetingName.trim() === '' ||
      !meetingDate ||
      !location ||
      location.trim() === '' ||
      !agenda ||
      agenda.trim() === '' ||
      !startTime ||
      !endTime ||
      !reminder ||
      !attendees.length ||
      !attachment ||
      attachment.trim() === ''
    ) {
      this.ewsNotificationService.showErrorNotification(
        `Initiate Kick-Off fields cannot be blank`
      );
      return;
    }

    let data: any = {
      vAuditPlanId: this.map,
      vIndividualAuditPlanId: this.iap,
      vMeetingName: meetingName,
      vMeetingDate: meetingDate,
      vStartTime: startTime,
      vEndTime: endTime,
      vLocation: location,
      vReminder: reminder,
      vStatus: vStatus,
      vAgenda: agenda,
      vSharepointLink: attachment,
      vReviewComments: reviewComments || '',
      vCreatedBy: createdBy || '',
      vCreatedAt: createdAt || '',
    };
    if (this.userGroup == 'Maker') {
      data['nSrno'] = this.initiateMeetingsrno;
      data['vCreatedBy'] = currentUser;
      data['vCreatedAt'] = new Date();
    } else {
      data['nSrno'] = this.initiateMeetingsrno;
      data['vModifiedBy'] = currentUser;
      data['vModifiedAt'] = new Date();
    }

    this.auditEngagementService.saveKickOffMeeting(data).subscribe(
      (res) => {
        this.initiateMeetingsrno = res.nSrno;
        this.status = res.status;

        this.savedMomDetails = {
          meeting: {
            meetingName: res.vMeetingName || '',
            meetingDate: res.vMeetingDate ? new Date(res.vMeetingDate) : null,
            location: res.vLocation || '',
            agenda: res.vAgenda || '',
            startTime: res.vStartTime ? new Date(res.vStartTime) : null,
            endTime: res.vEndTime ? new Date(res.vEndTime) : null,
            reminder: res.vReminder ? parseInt(res.vReminder) : null,
            attendees: res.vAttendees || [],
            attachment: res.vSharepointLink || '',
            createdAt: res.vCreatedAt || '',
            createdBy: res.vCreatedBy || '',
          },
          meetingPlanAssign: [
            {
              actionPlan: '',
              assignedTo: '',
              startDate: null,
              endDate: null,
              isAdd: true,
              createdAt: '',
              createdBy: '',
            },
          ],
          momOfMeeting: [],
        };

        if (attendees && attendees.length > 0) {
          const attendeePayload = attendees.map((attendee) => {
            const attendeesData: any = {
              vAuditPlanId: this.map,
              vIndividualAuditPlanId: this.iap,
              vInitiateMeetingSrno: this.initiateMeetingsrno,
              vName: attendee.userId,
              vTitle: '',
              vDepartment: '',
              vAttendance: true,
              vEmail: attendee.email,
              vStatus: vStatus,
              vCreatedBy: createdBy || '',
              vCreatedAt: createdAt || '',
            };
            if (vStatus == 'Approved' || vStatus == 'Rejected') {
              attendeesData['vModifiedBy'] = currentUser;
              attendeesData['vModifiedAt'] = new Date();
            } else {
              attendeesData['vCreatedBy'] = currentUser;
              attendeesData['vCreatedAt'] = new Date();
            }
            return attendeesData;
          });

          this.auditEngagementService
            .saveKickOffMomAttendees(attendeePayload)
            .subscribe(
              (attendeesRes) => {
                this.savedMomDetails.meeting.attendees = attendeesRes.map(
                  (attendee) => attendee.vName
                );
                this.savedMomDetails.momOfMeeting = attendeesRes.map(
                  (attendee) => ({
                    name: attendee.vName || '',
                    title: attendee.vTitle || '',
                    department: attendee.vDepartment || '',
                    email: attendee.vEmail || '',
                    isAttendance: attendee.vAttendance ?? false,
                    createdAt: attendee.vCreatedAt || '',
                    createdBy: attendee.vCreatedBy || '',
                  })
                );
                this.status = vStatus;
                this.initiateStatus = vStatus;
                if (this.status === 'savedInitiate') {
                  this.ewsNotificationService.showNotification(
                    'Kick-off Meeting saved successfully'
                  );
                }
                if (this.status === 'sendInitiate') {
                  this.readonlyMode = true;
                  this.ewsNotificationService.showNotification(
                    'Kick-off Meeting sent successfully'
                  );
                }
                this.evaluateButtonStates();
                this.cdr.detectChanges();
              },
              (err) => {
                this.ewsNotificationService.showErrorNotification(
                  'Failed to save attendees'
                );
              }
            );
        }
      },
      () => {
        this.ewsNotificationService.showErrorNotification(
          'Failed to save Kick-off Meeting'
        );
      }
    );
  }

  saveMinutesOfMeeting(vStatus: string = '') {
    if (!this.momDetails.meetingMinutes || this.momDetails.meetingMinutes.trim() === '') {
      this.ewsNotificationService.showErrorNotification(
        `Minutes-Of-Meeting - Meeting Minutes cannot be blank`
      );
      return;
    }
    if (this.initiateStatus !== 'sendInitiate') {
      this.ewsNotificationService.showErrorNotification(
        `Please save and Send Initiate Meeting data`
      );
      // return;
    }
    const validPlans = this.getValidPlanAssignments();
    if (validPlans.length === 0) {
      this.ewsNotificationService.showErrorNotification(
        `Please add at least one valid Action Plan Assignment`
      );
      return;
    }
    for (const attendee of this.momDetails.momOfMeeting) {
      const { name } = attendee;
      if (!name || name.trim() === '') {
        this.ewsNotificationService.showErrorNotification(
          `Minutes-Of-Meeting - Attendee field Name cannot be blank`
        );
        return;
      }
    }
    const userDetails = JSON.parse(sessionStorage.getItem('userDetails'));
    const currentUser = userDetails?.username || '';
    const attendeePayload = this.momDetails.momOfMeeting.map((attendee: any) => {
      const base = {
        vAuditPlanId: this.map,
        vIndividualAuditPlanId: this.iap,
        vInitiateMeetingSrno: this.initiateMeetingsrno,
        vName: attendee.name,
        vTitle: attendee.title,
        vDepartment: attendee.department,
        vAttendance: attendee.isAttendance,
        vEmail: attendee.email,
        vStatus:vStatus,
        vCreatedBy: attendee.createdBy || '',
        vCreatedAt: attendee.createdAt || '',
      };
      const isStatusFinal = vStatus === 'Approved' || vStatus === 'Rejected';
      const meta = isStatusFinal
        ? { vModifiedBy: currentUser, vModifiedAt: new Date() }
        : { vCreatedBy: currentUser, vCreatedAt: new Date() };
      return { ...base, ...meta };
    });
    this.auditEngagementService.saveKickOffMomAttendees(attendeePayload).subscribe({
      next: () => {
        const actionPlanPayload = this.momDetails.meetingPlanAssign
          .filter((plan: any) => {
            return (
              plan.actionPlan &&
              plan.actionPlan.trim() !== '' &&
              plan.assignedTo &&
              typeof plan.assignedTo === 'object' &&
            (plan.assignedTo.name||plan.assignedTo.userId) &&
              plan.assignedTo.email 
            );
          })
          .map((plan: any) => {
            const base = {
              vAuditPlanId: this.map,
              vIndividualAuditPlanId: this.iap,
              vInitiateKickOffSrno: this.initiateMeetingsrno,
              vActionPlan: plan.actionPlan,
              vAssignedTo: plan.assignedTo.userId,
              vAssignedToEmail: plan.assignedTo.email,
              vStartDate: plan.startDate ? new Date(plan.startDate).toISOString() : null,
              vEndDate: plan.endDate ? new Date(plan.endDate).toISOString() : null,
              vMeetingMinutes: this.momDetails.meetingMinutes || '',
              vStatus: vStatus,
              vCreatedBy: plan.createdBy || '',
              vCreatedAt: plan.createdAt || '',
            };
            const isStatusFinal = vStatus === 'Approved' || vStatus === 'Rejected';
            const meta = isStatusFinal
              ? { vModifiedBy: currentUser, vModifiedAt: new Date() }
              : { vCreatedBy: currentUser, vCreatedAt: new Date() };
            return { ...base, ...meta };
          });
          console.log("actionPlanPayload",actionPlanPayload);
          
        this.auditEngagementService.saveActionPlan(actionPlanPayload).subscribe({
          next: () => {
            this.status = vStatus;
            if (this.status === 'savedMeeting') {
              this.ewsNotificationService.showNotification(
                'Kick-off Meeting saved successfully'
              );
            }
            if (this.status === 'sendMeeting') {
              this.saveMeetingEnabled = false;
              this.sendMeetingEnabled = false;
              this.ewsNotificationService.showNotification(
                'Kick-off Meeting sent successfully'
              );
              this.kickOffFields.isAttendees = true;
              this.kickOffFields.isMeetingMinutes = true;
              this.kickOffFields.isActionPlan = true;
              this.cdr.detectChanges();
            }
            if (this.status === 'Approved' || this.status === 'Rejected') {
              this.ewsNotificationService.showNotification(
                `Kick-off ${this.status} successfully`
              );
            }
            this.getMinuteOfMeeting(this.iap);
          },
          error: (error) => {
            this.ewsNotificationService.showErrorNotification(
              'Failed to save Minutes Of Meeting'
            );
            console.error('Save action plan error:', error);
          },
        });
      },
      error: (error) => {
        this.ewsNotificationService.showErrorNotification(
          'Failed to save Minutes-Of-Meeting'
        );
        console.error('Save attendees error:', error);
      },
    });
  }

}
