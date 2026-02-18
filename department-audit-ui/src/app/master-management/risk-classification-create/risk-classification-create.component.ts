import { Component, OnInit, ViewChild } from '@angular/core';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { RishClassification } from '../models/master';
import { MasterManagementService } from '../service/master-management.service';
import { JwtTokenService } from 'src/app/services/jwt-token.service';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';

@Component({
  selector: 'grc-risk-classification-create',
  templateUrl: './risk-classification-create.component.html',
  styleUrls: ['./risk-classification-create.component.scss']
})
export class RiskClassificationCreateComponent {


  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
  public riskClassificationForm: UntypedFormGroup;
  public riskClassification: RishClassification;
  public viewPage: boolean = false;
  public isParmsLoaded: boolean = false;
  public title: string = "admo.master.management.Risk.classification.create";
  public routerSubscription: Subscription;
  public isDisabled = true;
  public btnDisable: boolean = false;
  public hasWriteAccess: boolean = false;
  public customError: string;
  public showCustomError: boolean = false;
  public gridData: any[];
  public RiskClassificationList: any[];
  public loading: boolean = true;
  public minGridHeight = "250px";
  public maxGridWidth: any;
  public skip = 0;
  public pageSize = 10;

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
    this.getAllRiskClassification();
    if (this.viewPage) {
      this.title = "admo.master.management.Risk.classification.view";
      this.riskClassification = this.masterService.RiskClassification;
      this.masterService.getAllRisksHistoryByID(this.riskClassification.riskClassificationId).subscribe(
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

  public getAllRiskClassification() {
    this.masterService.getAllRiskClassification().subscribe(
      res => {
        //this.RiskList = res.result.filter(res => res.activeFlag == 'Y');
        this.RiskClassificationList = res.result;
        console.log('this.RiskClassificationList', this.RiskClassificationList)
      }
    );
  }

  public createForm() {
    this.riskClassificationForm = this.fb.group({
      riskClassificationName: new UntypedFormControl(null, Validators.required),
      riskClassificationDescription: new UntypedFormControl(null),
    });
  }


  public cancel() {
    this.router.navigate(["/side-navbar", "risk-classification-grid"]);
  }

  public createRiskClassification() {
    if (this.riskClassificationForm.valid && !this.showCustomError) {
      this.riskClassification = this.riskClassificationForm.value;
      this.btnDisable = true;
      this.masterService.createRiskClassification(this.riskClassification).subscribe(
        (res) => {
          this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('admo.master.management.Risk.Classification.success'));
          // this.viewPage = true;
          this.btnDisable = false;
          this.router.navigate(["/side-navbar", "risk-classification-grid"]);
        },
        err => {
          this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('admo.master.management.Risk.Classification.error'));
        },
        () => {
          this.router.navigate(["/side-navbar", "risk-classification-grid"]);
        }
      );
    }
    else {
      this.riskClassificationForm.markAllAsTouched();
    }
  }

  // public changeCheck(): void {
  //   let trimValue = this.riskCreationForm.get('riskCategoryName').value
  //   this.riskCreationForm.patchValue({
  //     riskCategoryName: trimValue.riskCategoryName?.trim()
  //   })
  //   this.duplicateCheck(this.riskCreationForm)
  // }

  public duplicateCheck(eve) {
    console.log('hi')
    if (this.RiskClassificationList?.length > 0) {
      const userExists = this.RiskClassificationList?.some((user: any) => user.riskClassificationName == (eve.target?.value === undefined ? eve.value.riskClassificationName : eve.target.value));
      if (userExists) {
        this.customError = this.ewsNotificationService.getLangVal('admo.master.management.Risk.Classification.exist');
        this.showCustomError = true;
        this.btnDisable = true;
      } else {
        this.showCustomError = false;
        this.btnDisable = false;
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
