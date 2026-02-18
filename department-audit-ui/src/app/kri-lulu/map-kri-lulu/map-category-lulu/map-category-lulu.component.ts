import { Component, Input, OnInit } from '@angular/core';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { MapBusinessService } from '../../services/map-business.service';
import { Router } from '@angular/router';
import { MapCategory } from '../../models/kri';
import { JwtTokenService } from '../../../services/jwt-token.service';
import { RiskAssessmentControlService } from 'src/app/risk-assessment-control-effectiveness/service/risk-assessment.control.service';

@Component({
  selector: 'grc-map-category-lulu',
  templateUrl: './map-category-lulu.component.html',
  styleUrls: ['./map-category-lulu.component.scss']
})
export class MapCategoryLuluComponent implements OnInit {

  @Input() kriId: any;
  @Input() kriUniqueId: any;
  public mapForm: UntypedFormGroup;
  public dropDownValues: any;
  public viewPage: boolean = false;
  public showBtn: boolean = false;
  public riskCategoryValues: any;
  public riskSubCategoryList: any;
  public DepartMentValues: any;
  public organizationList: any;
  public riskOwner: any;
  public mapCategory: MapCategory;
  public btnDisable: boolean = false;
  public hasWriteAccess: boolean = false;

  constructor(private fb: UntypedFormBuilder,
    private mapBusinessService: MapBusinessService, private riskAssessmentService: RiskAssessmentControlService,
    private ewsNotificationService: EwsNotificationService, private router: Router) { }

  ngOnInit(): void {
    this.createForm();
    this.hasWritePermission();
    this.loadDropdown();
    this.loadDeptDropdown();
    this.getMapCategory();
    this.loadOrganizationDetail();
  }

  public getMapCategory() {
    let val = Number(this.kriId)
    this.mapBusinessService.getMapCategoryByKri(this.kriId).subscribe(
      res => {
        this.mapCategory = res.result;
        if (res.result) {
          this.viewPage = true;
        } else {
          this.viewPage = false;
        }
      });
  }

  public loadDeptDropdown(): void {
    this.mapBusinessService.getDeptDDvalues().subscribe(
      res => {
        this.DepartMentValues = res.result.filter(res => res.activeFlag == 'Y');
      });
  }

  public loadOrganizationDetail(): void {
    this.riskAssessmentService.getAllOrganizations().subscribe((response: any) => {
      // let json = {
      //   organizationId: "All",
      //   organizationName: "All"
      // }
      this.organizationList = response.result.filter((res: any) => res.activeFlag == 'Y');
      // this.organizationList.push(json)
    })
  };

  public loadDropdown(): void {
    this.mapBusinessService.getMapDDvalues().subscribe(
      res => {
        this.dropDownValues = res.result;
        this.riskCategoryValues = this.dropDownValues.categoryAndSubcategory;
        this.riskOwner = this.dropDownValues.riskOwner;
      });
  }

  public categoryList(data: any, frmOnChngeCat: boolean): void {
    this.riskSubCategoryList = [];
    if(frmOnChngeCat) {
      this.mapForm.controls.riskSubCategory.setValue(null);
    }
    let riskSubCategory = this.riskCategoryValues.find((categoryValue: any) =>
      categoryValue.riskCategory == data)
    return this.riskSubCategoryList = riskSubCategory.riskSubCategory;
  }

  public createForm() {
    this.mapForm = this.fb.group({
      riskCategory: new UntypedFormControl('', Validators.required),
      riskSubCategory: new UntypedFormControl('', Validators.required),
      organization: new UntypedFormControl('', Validators.required),
      department: new UntypedFormControl('', Validators.required),
      owner: new UntypedFormControl('', Validators.required),
    });
  }

  onCanceBtnClick() {
    this.router.navigate(["/side-navbar", "kri"]);
  }

  public saveMapCategory(val) {
    if (this.mapForm.valid) {
      this.mapCategory = this.mapForm.value;
      this.mapCategory.kriId = this.kriId;
      this.mapCategory.kriUniqueId = this.kriUniqueId;
      if (val == 'save') {
        this.btnDisable = true;
        this.mapBusinessService.createMapCategory(this.mapCategory).subscribe(
          res => {
            this.ewsNotificationService.showNotification("Map Category Created");
            this.btnDisable = false;
            this.getMapCategory()
          },
          err => {
          },
          () => {
            this.viewPage = true;
            this.showBtn = true;
          }
        );
      } else {
        this.btnDisable = true;
        this.mapBusinessService.updateMapCategory(this.mapCategory, this.kriId).subscribe(
          res => {
            this.ewsNotificationService.showNotification("Map Category  updated");
            this.btnDisable = false;
            this.getMapCategory()
          },
          err => {
          },
          () => {
            this.viewPage = true;
          }
        );
      }

    } else {
      this.mapForm.markAllAsTouched();
    }
  }
  public editMapbusiness() {
    this.viewPage = false;
    this.showBtn = true;
    this.setValuesToFields(this.mapCategory)
  }

  public setValuesToFields(mapCategory: MapCategory): void {
    let emtArr: any = [];
    this.mapForm.controls['riskCategory'].setValue(mapCategory.riskCategory);
    emtArr = this.categoryList(mapCategory.riskCategory, false);
    this.mapForm.controls['riskSubCategory'].setValue(mapCategory.riskSubCategory);
    this.mapForm.controls['department'].setValue(mapCategory.department);
    this.mapForm.controls['owner'].setValue(mapCategory.owner);
    this.mapForm.controls['organization'].setValue(mapCategory.organization);
  }
  public hasWritePermission() {
    let roles = ["ROLE_CKRI_R_ERM"];
    this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
  }
  
}
