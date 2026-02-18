import { Component, OnInit, ViewChild } from '@angular/core';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { RiskDetail } from '../models/master';
import { MasterManagementService } from '../service/master-management.service';
import { JwtTokenService } from 'src/app/services/jwt-token.service';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';

@Component({
  selector: 'grc-risk-category-master-create',
  templateUrl: './risk-category-master-create.component.html',
  styleUrls: ['./risk-category-master-create.component.scss']
})
export class RiskCategoryMasterCreateComponent {

  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
  public riskCreationForm: UntypedFormGroup;
  public riskDetail: RiskDetail;
  public viewPage: boolean = false;
  public isParmsLoaded: boolean = false;
  public title: string = "admo.master.management.Risk.category.create";
  public routerSubscription: Subscription;
  public isDisabled = true;
  public btnDisable: boolean = false;
  public hasWriteAccess: boolean = false;
  public customError: string;
  public showCustomError: boolean = false;
  public gridData: any[];
  public RiskList: any[];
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
    this.getAllRiskDetails();
    if (this.viewPage) {
      this.title = "admo.master.management.Risk.category.view";
      this.riskDetail = this.masterService.RiskDetail;
      this.masterService.getAllRisksHistoryByID(this.riskDetail.riskCategoryId).subscribe(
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

  public getAllRiskDetails() {
    this.masterService.getAllRisks().subscribe(
      res => {
        //this.RiskList = res.result.filter(res => res.activeFlag == 'Y');
        this.RiskList = res.result;
        console.log('this.RiskList', this.RiskList)
      }
    );
  }

  public createForm() {
    this.riskCreationForm = this.fb.group({
      riskCategoryName: new UntypedFormControl(null, Validators.required),
      riskCategoryDescription: new UntypedFormControl(null),
    });
  }


  public cancel() {
    this.router.navigate(["/side-navbar", "risk-category-master-grid"]);
  }

  public createRisk() {
    if (this.riskCreationForm.valid && !this.showCustomError) {
      this.riskDetail = this.riskCreationForm.value;
      this.btnDisable = true;
      this.masterService.createRisk(this.riskDetail).subscribe(
        (res) => {
          this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('admo.master.management.Risk.category.success'));
          // this.viewPage = true;
          this.btnDisable = false;
          this.router.navigate(["/side-navbar", "risk-category-master-grid"]);
        },
        err => {
          this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('admo.master.management.Risk.category.error'));
        },
        () => {
          this.router.navigate(["/side-navbar", "risk-category-master-grid"]);
        }
      );
    }
    else {
      this.riskCreationForm.markAllAsTouched();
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
    if (this.RiskList?.length > 0) {
      const userExists = this.RiskList?.some((user: any) => user.riskCategoryName == (eve.target?.value === undefined ? eve.value.riskCategoryName : eve.target.value));
      if (userExists) {
        this.customError = this.ewsNotificationService.getLangVal('admo.master.management.Risk.category.exist');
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
