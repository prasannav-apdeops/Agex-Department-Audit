import { Component, OnInit, ViewChild } from '@angular/core';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { OrganizationMapping } from '../models/master';
import { MasterManagementService } from '../service/master-management.service';
import { JwtTokenService } from 'src/app/services/jwt-token.service';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';

@Component({
  selector: 'grc-organization-mapping-create',
  templateUrl: './organization-mapping-create.component.html',
  styleUrls: ['./organization-mapping-create.component.scss']
})
export class OrganizationMappingCreateComponent {
  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
  public orgMappingForm: UntypedFormGroup;
  public organizationMapping: OrganizationMapping;
  public viewPage: boolean = false;
  public isParmsLoaded: boolean = false;
  public title: string = "admo.master.management.Organizationmapping.create";
  public routerSubscription: Subscription;
  public isDisabled = true;
  public btnDisable: boolean = false;
  public hasWriteAccess: boolean = false;
  public dropDownDetails;
  public orgMasterDGLevelList;
  public dGOfficeLevelList;
  public sectionLevelList;
  public sectorLevelList;
  public departmentLevelList;
  public unitLevelList;
  public orgDetails;
  public auditableEntityStringVal;
  public orgArray = [];

  public gridData: any[];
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
    this.loadDropDown();
    this.getAllOrg();
    this.hasWritePermission();
    if (this.viewPage) {
      this.title = "admo.master.management.Organizationmapping.view";
      this.organizationMapping = this.masterService.OrganizationMapping;
      console.log('this.organizationMapping', this.organizationMapping)
      this.masterService.getAllOrgMappingHistory(this.organizationMapping.orgMappingId).subscribe(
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
    let roles = ["ADMO_ROLE_ORGM_W_ERM"];
    this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
  }

  public createForm() {
    this.orgMappingForm = this.fb.group({
      dgLevel: new UntypedFormControl(null, Validators.required),
      dgOfficeLevel: new UntypedFormControl(null),
      sectorLevel: new UntypedFormControl(null),
      deptLevel: new UntypedFormControl(null),
      sectionLevel: new UntypedFormControl(null),
      unitLevel: new UntypedFormControl(null),
    });
  }


  public cancel() {
    this.router.navigate(["/side-navbar", "organization-mapping-grid"]);
  }

  public createMapping() {
    if (this.orgMappingForm.valid) {
      this.organizationMapping = this.orgMappingForm.value;
      this.btnDisable = true;
      let val = this.organizationMapping.dgLevel + '-' + this.organizationMapping.dgOfficeLevel + '-' +
        this.organizationMapping.sectorLevel + '-' + this.organizationMapping.deptLevel + '-' + this.organizationMapping.sectionLevel + '-' +
        this.organizationMapping.unitLevel;
      let newVal = val.replace(/-null/g, "");
      let final = newVal.replace(/\s*,\s*/g, "-");
      const delimiter = '-';
      let final1 = final.split(delimiter).pop();
      const exists = this.newArr.includes(final1);
      if (exists == false) {
        this.masterService.createOrgMapping(this.organizationMapping).subscribe(
          (res) => {
            this.ewsNotificationService.showNotification(this.ewsNotificationService.getLangVal('admo.master.management.Organizationmapping.success'));
            // this.viewPage = true;
            this.btnDisable = false;
            this.router.navigate(["/side-navbar", "organization-mapping-grid"]);
          },
          err => {
            this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('admo.master.management.Organizationmapping.error'));
          },
          () => {
            this.router.navigate(["/side-navbar", "organization-mapping-grid"]);
          }
        );
      } else {
        this.ewsNotificationService.showErrorNotification(this.ewsNotificationService.getLangVal('admo.master.management.Organizationmapping.duplicate'));
        this.btnDisable = false;
      }

    }
    else {
      this.orgMappingForm.markAllAsTouched();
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

  public loadDropDown(): void {
    this.masterService.getAllDropDown().subscribe((response: any) => {
      this.dropDownDetails = response.result;
      this.orgMasterDGLevelList = this.dropDownDetails.orgMasterDGLevel;
      this.dGOfficeLevelList = this.dropDownDetails.dGOfficeLevel;
      this.sectorLevelList = this.dropDownDetails.sectorLevel;
      this.departmentLevelList = this.dropDownDetails.departmentLevel;
      this.sectionLevelList = this.dropDownDetails.sectionLevel
      this.unitLevelList = this.dropDownDetails.unitLevel

      console.log('dropDownDetails', this.dropDownDetails)

    })
  }
  public newArr = [];
  public getAllOrg(): void {
    this.masterService.getAllOrgMapping().subscribe((response: any) => {
      this.orgDetails = response.result;
      this.orgDetails.forEach((val) => {
        this.newArr.push(val.auditableEntity)
        //this.newArr.push(val.auditableEntityString.replace(/\s*-\s*/g, '-'));
      })
      console.log('this.newArr', this.newArr)
    })
  }
}
