import { Component, OnInit } from '@angular/core';
import { OrganizationService } from '../services/organization.service';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { UntypedFormBuilder, UntypedFormGroup } from '@angular/forms';

@Component({
  selector: 'grc-remainder-itrisk-management',
  templateUrl: './remainder-itrisk-management.component.html',
  styleUrls: ['./remainder-itrisk-management.component.scss']
})
export class RemainderITRiskManagementComponent implements OnInit {
  public isDueDate = false;
  public isOverDue = false;
  public maxNumber = 30;
  public minNumber = 1;
  public remainderPolicy: UntypedFormGroup;
  public remainderOverDue: UntypedFormGroup;
  public maxlength = 2;
  public playerName: any;
  public isDisable = true;
  public isDisableOver = true;
  public remainderDueDay3 = true;
  public remainderDueDay2 = true;
  public remainderOverDueDay3 = true;
  public remainderOverDueDay2 = true;
  constructor(private orgService: OrganizationService,
    private ewsNotificationService: EwsNotificationService, private fb: UntypedFormBuilder) { }

  ngOnInit(): void {
    this.initilization();
  }


  public initilization(): void {
    this.loadFormDueDate();
    this.loadFormOverDueDate();
  }

  public loadFormDueDate(): void {
    this.remainderPolicy = this.fb.group({
      remainderDay1: [null],
      remainderDay2: [null],
      remainderDay3: [null]
    });
  }

  public loadFormOverDueDate(): void {
    this.remainderOverDue = this.fb.group({
      remainderDay1: [null],
      remainderDay2: [null],
      remainderDay3: [null]
    });
  }

 

 
  public remainderValueChange(event: any): void {
    let remainderDueDays = this.remainderPolicy.value;
    if(event=='1'){
      if (remainderDueDays.remainderDay1 == null) {
        this.remainderPolicy.controls['remainderDay2'].reset();
        this.remainderPolicy.controls['remainderDay3'].reset();
        this.isDisable = true;
        this.remainderDueDay2 = true;
        this.remainderDueDay3 = true;
      }else{
        this.remainderDueDay2 = false;
      }
    }
    if (event == '2') {
      if (parseInt(remainderDueDays.remainderDay2) < parseInt(remainderDueDays.remainderDay1)) {
        this.remainderDueDay3 = false;
      }
      else {
        this.remainderDueDay3 = true;
        this.remainderPolicy.controls['remainderDay3'].reset();
        this.isDisable = true;
      }
    } if (event == '3') {
      if (remainderDueDays.remainderDay3 == null) {
        this.isDisable = true;
      } else if (parseInt(remainderDueDays.remainderDay3) < parseInt(remainderDueDays.remainderDay2)) {
        this.isDisable = false;
      }else{
        this.isDisable = true;
      }
    }
  }
 
  public remainderValueChangeOver(event: any): void {
    let remainderDueDays = this.remainderOverDue.value;
    if(event=='1'){
      if (remainderDueDays.remainderDay1 == null) {
        this.remainderOverDue.controls['remainderDay2'].reset();
        this.remainderOverDue.controls['remainderDay3'].reset();
        this.isDisableOver = true;
        this.remainderOverDueDay3 = true;
        this.remainderOverDueDay2 = true;
      }else{
        this.remainderOverDueDay2 = false;
      }
    }
    if (event == '2') {
      if (parseInt(remainderDueDays.remainderDay2) > parseInt(remainderDueDays.remainderDay1)) {
        this.remainderOverDueDay3 = false;
      }
      else {
        this.remainderOverDueDay3 = true;
        this.isDisableOver = true;
        this.remainderOverDue.controls['remainderDay3'].reset();
      }
    } if (event == '3') {
      if (remainderDueDays.remainderDay3 == null) {
        this.isDisableOver = true;
      } else if (parseInt(remainderDueDays.remainderDay3) > parseInt(remainderDueDays.remainderDay2)) {
        this.isDisableOver = false;
      }else{
        this.isDisableOver = true;
      }
    }
  }

 
 
  public remainderDueChange(checked: boolean): void {
    if (checked) {
      this.remainderDueDate(checked);
    } else {
      // this.remainderDueDate(checked);
      this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('remainder.notification.due.date.off'));
      this.remainderPolicy.reset();
      this.isDisable = true;
    }
  }
  public remainderDueDate(checked: boolean): void {
    const json = {
      schedulerEnabled: checked ? 'Y' : 'N',
      before_Due_Date1: parseInt(this.remainderPolicy.value.remainderDay1),
      before_Due_Date2: parseInt(this.remainderPolicy.value.remainderDay2),
      before_Due_Date3: parseInt(this.remainderPolicy.value.remainderDay3)
    }

    this.orgService.dueDateITRisk(json).subscribe((response: any) => {
      this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('remainder.notification.due.date.on'));
    }, (error) => {
      console.log("error", error)
    })
  }


  public remainderOverDueChange(checked: boolean): void {
    if (checked) {
      this.remainderOverDueDate(checked);
    } else {
      this.remainderOverDue.reset();
      this.isDisableOver = true;
    }
  }
  remainderOverDueDate(checked: boolean): void {
    const json = {
      schedulerEnabled: checked ? 'Y' : 'N',
      overdue_Date1: parseInt(this.remainderOverDue.value.remainderDay1),
      overdue_Date2: parseInt(this.remainderOverDue.value.remainderDay2),
      overdue_Date3: parseInt(this.remainderOverDue.value.remainderDay3),
    }
    this.orgService.overDueDateITRisk(json).subscribe((response: any) => {
      this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('remainder.notification.due.date.on'));
    }, (error) => {
      console.log("error", error)
    })
  }
}
