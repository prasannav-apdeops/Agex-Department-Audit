import { Component, ComponentRef, EventEmitter, HostListener, Input, Output, SimpleChanges, ViewChild } from '@angular/core';
import { DialogCloseResult, DialogRef, DialogService } from '@progress/kendo-angular-dialog';
import { RcmService } from '../../audit-execute/audit-management-basic/service/rcm-service.service';
import { ApprovalRejectCommonComponent } from '../../audit-execute/audit-management-basic/approval-reject-common/approval-reject-common.component';
import { GridComponent, RowArgs } from '@progress/kendo-angular-grid';
import { JwtHelperService } from '@auth0/angular-jwt';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { AuditReportService } from '../service/audit-report.service';
import { Router } from '@angular/router';
import { ReportApprovalRejectCommonComponent } from '../report-approval-reject-common/report-approval-reject-common.component';
import { catchError, switchMap, tap } from 'rxjs/operators';
import { from, of } from 'rxjs';
import { ExcelExportData, Workbook } from '@progress/kendo-angular-excel-export';
import { saveAs } from '@progress/kendo-file-saver';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';
import { DatePipe } from '@angular/common';
import { UserGroupService } from 'src/app/user-management/services/user-group.service';
import { FormArray, FormBuilder, FormControl, FormGroup, UntypedFormControl } from '@angular/forms';
import { AuditService } from '../../services/audit.service';

@Component({
  selector: 'grc-closing-meeting',
  templateUrl: './closing-meeting.component.html',
  styleUrls: ['./closing-meeting.component.scss'],
  providers: [DatePipe]
})
export class ClosingMeetingComponent {

    @ViewChild(GridComponent) public gridComponent: GridComponent;
    @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
    @Input() risk_dtl_grid_label_show: any;
    @Input() roleChecker: boolean = false
    gridData: any = [];
    displayData: any = [];
    @Input() rcmId: any;
    @Input() individualAuditPlanSrno: any;
    @Input() auditData: any;
    mySelection: any = []
    @Input() currentStep: any;
    @Output() statusCheck=new EventEmitter<any>();
    
    disabled:boolean=false;
    disabledIAMangrBtn:boolean = true;
   
    pathurl: any = { 0: 'fs', 1: 'dr', 2: 'cm', 3: 'mgt', 4: 'fr' };
    current_status:any='';
    @Input() aeId: any;
    @Input() roleApprover: any;
    maxGridWidth: string;
    roleAuditee: boolean;
    obs_approve: boolean;
    roleMaker: boolean;
  
    public current_tab_status: any = null;
    public loading: boolean = true;
  
    public exportBtn: any = [{ text: 'PDF', icon: 'pdf' }, { text: 'Excel', icon: 'excel' }];
    public exportDisable = true;
    public profileName: any;
    meetingForm!: FormGroup;
    reminderOptions = ['1 day', '2 hours', '30 minutes'];
    attendeeOptions = ['John Doe', 'Khalid', 'Sara', 'Fatima'];

    public auditeeDDvalues: any[] = [];
    public isChecked = false;
    public value: any = [];
    public auditeeStr: string = null;

    isEditable = false;
    showConvine = false;
    
    showMOM = true;
    disableMOM = false;
    showEditMeeting = true;

    isConvineFilled = false;
    isMOMFilled = false;

    showMomDialog: boolean = false;
    public minDate: Date = new Date();

    // momParticipants: any[] = [];
    momParticipants = [];
    public minGridHeight = "250px";
    public minGridHeight1 = "80px";

    isMomEditable: boolean = false;
    momText: string = '';

    constructor(private datePipe: DatePipe, private dialogService: DialogService, private userGroupService: UserGroupService, public service: RcmService, public auditReportService: AuditReportService, public notification:EwsNotificationService,
        private router: Router, private fb: FormBuilder, private auditService: AuditService
      ) {
      }
    
    async ngOnInit() {
      this.getAuditeeDD();
      this.createMeetingForm();
      this.loading = true;
      this.profileName = sessionStorage.getItem("username");
      console.log(this.auditData)
      await this.getAllTabStatus();  // ensures it completes first
        
      this.getScreenSize();
      this.checkAuditee();
    }

    createMeetingForm() {
      this.meetingForm = this.fb.group({
        individualAuditPlanSrno: [null],
        meetingName: [null],
        meetingDate: [null],
        startTime: [null],
        endTime: [null],
        reminder: [null],
        attendees: new UntypedFormControl([]),
        agenda: [null],
        sharePointLink: [null],
        momMinutes: [''],
        // FormArray for points
        points: this.fb.array([])
      });
    }

    get pointsForm(): FormArray {
      return this.meetingForm.get('points') as FormArray;
    }

    editForm() {
      this.isEditable = true;
      this.showConvine = true;
      this.showEditMeeting = false;
      this.disableMOM = true;
    }

    onCancelForm() {
      this.isEditable = false;
      this.showConvine = false;
      this.showEditMeeting = true;
      this.disableMOM = false;
    }

    onSaveConvine() {

      this.loading = true;
      const payload = { ...this.meetingForm.value };

      // Convert attendees array to comma-separated string
      payload.attendees = (payload.attendees || []).toString();
      payload.individualAuditPlanSrno = this.individualAuditPlanSrno;

      // MOM text safely included
      payload.momMinutes = payload.momMinutes ?? this.momText ?? '';

      this.auditReportService.saveMOM(payload).subscribe({
        next: (res: any) => {
          this.notification.showNotification("Details Saved Successfully");

          // After save, reload the data from backend
          this.loadGrid();

          // Disable edit mode after successful save
          this.isEditable = false;
          this.showConvine = false;
          this.showEditMeeting = true;
          this.disableMOM = false;
        },
        error: (err) => {
          console.error('Error while saving meeting details:', err);
          this.notification.showErrorNotification("Error while saving data");
        },
        complete: () => {
          this.loading = false;
        }
      });
    }

    getAllTabStatus() {
      this.auditReportService.getAllTabStatus(this.individualAuditPlanSrno).pipe(
        tap((res: any) => {
          // Update current tab status
          if (res?.closingMeeting?.status) {
            this.current_tab_status = res.closingMeeting.status;
          }
        }),
        switchMap(() => from(this.loadGrid())), // convert async loadGrid() to Observable
        catchError(err => {
          console.error('Error in fetching tab status or loading grid', err);
          return of(null); // prevent stream from breaking
        })
      ).subscribe();
    }

    async loadGrid() {
      this.auditReportService.getMeetingDetails(this.individualAuditPlanSrno).subscribe({
          next: (res: any) => {
          this.loading = false;

          // Case 1: No data yet — create a new empty form
          if (!res?.result) {
            console.warn('No meeting data found — initializing blank form');
            this.createMeetingForm();
          } 
          // Case 2: Data exists — patch it into the existing form
          else {
            let strFrmAuditee = res?.result?.attendees;
            let hasComma = strFrmAuditee.includes(",");
            if(hasComma) {
              let indAudObj: any = [];
              indAudObj = strFrmAuditee.split(",");
              // this.iaPlan.individualAuditee = indAudObj;
              this.value = indAudObj;
            }
            this.createMeetingForm();
            this.setPatches(res.result);
          }

          this.getFormFilledStatus();
        },
        error: (err) => {
          console.error('Error while loading meeting data', err);
          this.loading = false;
          this.createMeetingForm(); // fallback to blank
          this.getFormFilledStatus();
        },
        complete: () => {
          this.loading = false;
        }
      });
    }

    setPatches(res) {
      this.meetingForm.controls['meetingName'].setValue(res.meetingName);
      this.meetingForm.controls['meetingDate'].setValue(new Date(res.meetingDate));
      // this.meetingForm.controls['startTime'].setValue(new Date(res.startTime));
      // this.meetingForm.controls['endTime'].setValue(new Date(res.endTime));
      // 🔹 Handle Start Time (either ISO or time string)
      if (res.startTime) {
        const startTimeValue = this.parseTimeValue(res.startTime);
        this.meetingForm.controls['startTime'].setValue(startTimeValue);
      }

      // 🔹 Handle End Time (either ISO or time string)
      if (res.endTime) {
        const endTimeValue = this.parseTimeValue(res.endTime);
        this.meetingForm.controls['endTime'].setValue(endTimeValue);
      }
      this.meetingForm.controls['agenda'].setValue(res.agenda);
      this.meetingForm.controls['sharePointLink'].setValue(res.sharePointLink);
      if (res.reminder) {
        this.meetingForm.controls['reminder'].setValue(+res.reminder || 0);
      } 
      if(res.momMinutes) {
        this.meetingForm.controls['momMinutes'].setValue(res.momMinutes || '');
        this.momText = res.momMinutes;
      } else {
        this.meetingForm.controls['momMinutes'].setValue('');
      }
      
      const auditees = res.attendees ? 
      (typeof res.attendees === 'string' ? res.attendees.split(',') : res.attendees) : [];
      this.meetingForm.controls['attendees'].setValue(auditees);

      if(res.individualAuditPlanSrno) {
        this.meetingForm.controls['individualAuditPlanSrno'].setValue(res.individualAuditPlanSrno);
      } else {
        this.meetingForm.controls['individualAuditPlanSrno'].setValue(null);
      }

      // Ensure points FormArray exists
      let ptsArr = this.meetingForm.get('points') as FormArray;
      if (!ptsArr) {
        this.meetingForm.setControl('points', this.fb.array([]));
        ptsArr = this.meetingForm.get('points') as FormArray;
      }

      // Now safe to clear
      ptsArr.clear();

      const pts = res.points || [];

      if (pts.length > 0) {
        ptsArr.push(
          this.fb.group({
            id: pts[0].id,
            pointText: pts[0].pointText,
            closingMeeting: null
          })
        );
      } else {
        // add empty record for typing
        ptsArr.push(
          this.fb.group({
            id: null,
            pointText: null,
            closingMeeting: null
          })
        );
      }
    }

    parseTimeValue(value: string): Date | null {
      if (!value) return null;

      // Case 1: ISO string or already Date object
      const parsed = new Date(value);
      if (!isNaN(parsed.getTime())) {
        return parsed;
      }

      // Case 2: Simple time string like "11:30 AM"
      const today = new Date();
      const [time, modifier] = value.split(' ');
      if (!time || !modifier) return null;

      let [hours, minutes] = time.split(':').map(Number);
      if (modifier === 'PM' && hours < 12) hours += 12;
      if (modifier === 'AM' && hours === 12) hours = 0;

      const result = new Date(today);
      result.setHours(hours, minutes, 0, 0);
      return result;
    }

    convertTimeStringToDate(timeStr: string): Date | null {
      if (!timeStr) return null;
      const today = new Date();
      const [time, modifier] = timeStr.split(' ');
      if (!time || !modifier) return null;

      let [hours, minutes] = time.split(':').map(Number);
      if (modifier === 'PM' && hours < 12) hours += 12;
      if (modifier === 'AM' && hours === 12) hours = 0;

      const result = new Date(today);
      result.setHours(hours, minutes, 0, 0);
      return result;
    }

    getFormFilledStatus() {
      this.meetingForm.valueChanges.subscribe(() => {
        this.checkConvineFilled();
        this.checkMOMFilled();
      });
    }

    checkConvineFilled() {
      const form = this.meetingForm.value;
      this.isConvineFilled =
        !!form.meetingName &&
        !!form.meetingDate &&
        !!form.startTime &&
        !!form.endTime &&
        form.attendees?.length > 0 &&
        !!form.agenda &&
        !!form.sharePointLink &&
        !!form.points;
    }

    checkMOMFilled() {
      const form = this.meetingForm.value;
      this.isMOMFilled = this.isConvineFilled && !!form.momMinutes;
    }

    getAuditeeDD() {
      this.auditeeDDvalues=[];
      let auditableString = this.auditData[0].auditableString;
        this.auditService.getAuditeeDD(auditableString).subscribe(
          res => {
            this.auditeeDDvalues = res.result;
          }
        )
    }

  auditeeChange(): void {
    const selected = this.meetingForm.controls['attendees'].value || [];
  
    this.value = selected;
    this.isChecked = selected.length === this.auditeeDDvalues.length;
  
    this.auditeeStr = selected.length ? selected.toString() : null;
  
    // this.setRemainingValues(); // your custom method
  }
  

  public get isIndet() {
    // return this.value.length !== 0 && this.value.length !== this.auditeeDDvalues.length;
    const selectedLength = this.meetingForm.controls['attendees'].value?.length || 0;
    return selectedLength > 0 && selectedLength < this.auditeeDDvalues.length;
  }
  
  public get toggleAllText() {
    return this.isChecked ? 'Deselect All' : 'Select All';
  }
  public isItemSelected(item) {
    const selected = this.meetingForm.controls['attendees'].value || [];
    return selected.includes(item.userId);
  }
  
  public onClick() {
    this.isChecked = !this.isChecked;

    const allAuditees = this.auditeeDDvalues.map(x => x.userId);
    const newSelection = this.isChecked ? allAuditees : [];

    this.meetingForm.controls['attendees'].setValue(newSelection);
    this.value = newSelection;
    this.auditeeStr = newSelection.length ? newSelection.toString() : null;

    // this.setRemainingValues();
  }

  openMom(): void {
    this.loading = true;
    this.showMomDialog = true;
    let attendeesCtrlVal: any = this.meetingForm.get('attendees')?.value || [];
    this.momParticipants = attendeesCtrlVal.map((u: any) => ({
      name: u
    }));
    this.loading = false;
  }

  closeMom(): void {
    this.showMomDialog = false;
  }

  editMom(): void {
    this.isMomEditable = true;
  }

  saveMom(): void {
    this.isMomEditable = false;
    const momCtrl = this.meetingForm.get('momMinutes');

    if (momCtrl) {
      momCtrl.setValue(this.momText ?? ''); // default to empty string if null
    } else {
      console.warn('MOM control not found in meetingForm');
      this.meetingForm.addControl('momMinutes', new UntypedFormControl(this.momText ?? ''));
    }
    this.onSaveConvine();

  }

  cancelMomEdit(): void {
    this.isMomEditable = false;
  }

  checkAuditee(){
    let helper = new JwtHelperService();
    let token = sessionStorage.getItem('oauth-access-token');
    const tokenPayload = helper.decodeToken(token);
    let roles = tokenPayload.authorities;
    if(roles.includes('ROLE_RCM_R_AUDITEE_ERM')){
      this.roleAuditee=true;
    }
    if(roles.includes("ROLE_RCM_W_MAKER_ERM")){
      this.roleMaker=true;
    }
  }
  
    @HostListener('window:resize', ['$event'])
    public getScreenSize(_event?) {
      let width = window.innerWidth;
      // if (this.currentStep > 3) {
        this.maxGridWidth = width - 110 + "px";
      // } else {
        // this.maxGridWidth = width + "px";
      // }
    }

    submit_review(path) {
      let notification_msg = '';
      let idsToSend: any;
      let tabToBeUpdate: any
      if(path == 'submit') {
        notification_msg = 'The review was submitted successfully';
        idsToSend = { "individualAuditPlanSrno": this.individualAuditPlanSrno};
        tabToBeUpdate = 'SUBMITTED_FOR_AUDITEE_REVIEW';
      } 
      else if(path == 'accept') {
        path = 'submit';
        notification_msg = 'The request has been accepted successfully';
        idsToSend={'individualAuditPlanSrno': this.individualAuditPlanSrno};
        tabToBeUpdate = 'COMPLETED';
      } 
      else if(path == 'decline') {
        notification_msg = 'The request has been declined successfully';
        idsToSend={
              'individualAuditPlanSrno': this.individualAuditPlanSrno,
              'comment': {
                'comment': 'test'
              }
            };
        tabToBeUpdate = 'DECLINED';
      }
      
      let url = `api/rcm/closing-meeting/${path}`
      this.auditReportService.submitClosingMeeting(url, idsToSend).subscribe((res: any) => {
        if(res && res['status']){
          this.notification.showNotification(notification_msg);
          // this.disabled = true;
          this.statusCheck.emit('reload');
          this.current_tab_status = tabToBeUpdate;
        }
      },err=>{
        console.log(err);
        this.notification.showErrorNotification(err.error.errorMsg);
      })
    }
  
    public acceptDraft(title) {
      const dialogRef: DialogRef = this.dialogService.open({
        title: title,
        content: ReportApprovalRejectCommonComponent,
        width: "40%"
      })
      const info = dialogRef.content.instance as ReportApprovalRejectCommonComponent;
      info.label = title == 'Reject' ? 'Are you sure you want to Reject with the Reports' : 'Are you sure you want to Approve with the Reports';
      info.riskId = this.individualAuditPlanSrno;
      info.title = title == 'Reject' ? 'Reject' : 'Approve';
      info.fromMaker=this.roleMaker?true:false;
      info.tab = this.pathurl[this.currentStep];
      dialogRef.result.subscribe({
        next: (result: any) => {
          if (result && result.action === 'Success') {
            this.statusCheck.emit({
              action: 'reload',
              status: result.status
            });
            this.current_tab_status = result.status;
          }

          if (result instanceof DialogCloseResult) {
            console.log("Dialog closed");
          }
        },
        error: (err) => {
          console.error('Dialog error:', err);
        },
        complete: () => {
          // optional
        }
      });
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
