import { Component, OnInit, ViewChild } from '@angular/core';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { ControlType } from '../models/master';
import { MasterManagementService } from '../service/master-management.service';
import { JwtTokenService } from 'src/app/services/jwt-token.service';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';

@Component({
  selector: 'grc-control-type-create',
  templateUrl: './control-type-create.component.html',
  styleUrls: ['./control-type-create.component.scss']
})
export class ControlTypeCreateComponent {

  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
  public controlTypeForm: UntypedFormGroup;
  public controlType: ControlType;
  public viewPage: boolean = false;
  public isParmsLoaded: boolean = false;
  public title: string = "admo.master.management.controlType.create";
  public routerSubscription: Subscription;
  public isDisabled = true;
  public btnDisable: boolean = false;
  public hasWriteAccess: boolean = false;
  public gridData: any[];
  public loading: boolean = true;
  public minGridHeight = "250px";
  public maxGridWidth: any;
  public skip = 0;
  public pageSize = 10;
  public customError: string;
  public showCustomError: boolean = false;
  public controlList;

  constructor(private fb: UntypedFormBuilder,
    private masterService: MasterManagementService,
    private ewsNotificationService: EwsNotificationService,
    private activatedRoute: ActivatedRoute,
    private router: Router) {
    /**read parametes from router**/
    this.routerSubscription = this.activatedRoute.queryParams.subscribe(params => {
      this.viewPage = params["viewPage"] ? JSON.parse(params["viewPage"]) : false;
      this.isParmsLoaded = true;
    });
  }
  ngOnInit(): void {
    this.createForm();
    this.getAllCtrlDetails();
    this.hasWritePermission();
    if (this.viewPage) {
      this.title = "admo.master.management.controlType.view";
      this.controlType = this.masterService.ControlType;
      this.masterService.getAllcontrolTypeHistory(this.controlType.controlTypeId).subscribe(
        res => {
          this.gridData = res.result;
        },
        err => {
          this.loading = false;
        },
        () => {
          this.loading = false;
          this.minGridHeight = "120px";
        }
      );
    }
  }


  public hasWritePermission() {
    let roles = ["ADMO_ROLE_CT_W_ERM"];
    this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
  }

  public createForm() {
    this.controlTypeForm = this.fb.group({
      controlTypeName: new UntypedFormControl(null, Validators.required),
      controlTypeDescription: new UntypedFormControl(null),
    });
  }

  public getAllCtrlDetails() {
    this.masterService.getAllcontrolType().subscribe(
      res => {
        // this.controlList = res.result.filter(res => res.activeFlag == 'Y');
        this.controlList = res.result;
        console.log('this.controlList', this.controlList)
      }
    );
  }

  public cancel() {
    this.router.navigate(["/side-navbar", "control-type-grid"]);
  }

  public createControlType() {
    if (this.controlTypeForm.valid) {
      this.controlType = this.controlTypeForm.value;
      this.btnDisable = true;
      this.masterService.createcontrolType(this.controlType).subscribe(
        (res) => {
          this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('admo.master.management.controlType.success'));
          this.btnDisable = false;
          this.router.navigate(["/side-navbar", "control-type-grid"]);
        },
        err => {
          this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('Error while creating Control Type'));
        },
        () => {
          this.router.navigate(["/side-navbar", "control-type-grid"]);
        }
      );
    }
    else {
      this.controlTypeForm.markAllAsTouched();
    }
  }

  public duplicateCheck(eve) {
    console.log('hi')
    if (this.controlList?.length > 0) {
      const userExists = this.controlList?.some((user: any) => user.controlTypeName == (eve.target?.value === undefined ? eve.value.controlTypeName : eve.target.value));
      if (userExists) {
        this.customError = this.ewsNotificationService.getLangVal('admo.master.management.controlType.exist');
        this.showCustomError = true;
      } else {
        this.showCustomError = false;
      }
    }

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

}
