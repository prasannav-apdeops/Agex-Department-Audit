import { Component, OnInit, ViewChild, HostListener } from '@angular/core';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { Organization, Subsidiary, Deletesubsidiry } from '../models/Organization';
import { OrganizationService } from '../services/organization.service';
import { TooltipDirective } from '@progress/kendo-angular-tooltip';
import { JwtTokenService } from 'src/app/services/jwt-token.service';

@Component({
  selector: 'grc-create-organization',
  templateUrl: './create-organization.component.html',
  styleUrls: ['./create-organization.component.scss']
})
export class CreateOrganizationComponent implements OnInit {
  @ViewChild(TooltipDirective) public tooltipDir: TooltipDirective;
  public orgCreateForm: UntypedFormGroup;
  public formGroup: UntypedFormGroup;
  public organization: Organization;
  public subsidiary: Subsidiary;
  public title: string = "Create Organization ";
  public gridData: any[] = [];
  public editable: boolean = false;
  public viewPage: boolean = false;
  public isParmsLoaded: boolean = false;
  public routerSubscription: Subscription;
  public organizationId: any;
  public organizationName: any;
  public maxGridWidth: any;
  public getsubsidiaryId: any
  public minGridHeight = "250px";
  public pageSize = 10;
  private editedRowIndex: number;
  public OrgList: any;
  public customError: string;
  public showCustomError: boolean = false;
  public customErrorSub: string;
  public showCustomErrorSub: boolean = false;
  public hasWriteAccess: boolean = false;

  public subsidiaryBlock: boolean = false;
  public showSubsideryBtn: boolean = false;

  constructor(private fb: UntypedFormBuilder,
    private orgService: OrganizationService,
    private ewsNotificationService: EwsNotificationService,
    private activatedRoute: ActivatedRoute,
    private router: Router) {
    this.routerSubscription = this.activatedRoute.queryParams.subscribe(params => {
      this.editable = params["editable"] ? JSON.parse(params["editable"]) : false;
      this.viewPage = params["viewPage"] ? JSON.parse(params["viewPage"]) : false;
      this.isParmsLoaded = true;
    });
  }

  ngOnInit(): void {
    this.getScreenSize();
    this.createForm();
    this.getAllOrganization();
    this.hasWritePermission();
    if (this.editable || this.viewPage) {
      this.showSubsideryBtn = true;
      this.organization = this.orgService.organization;
      this.organizationId = this.organization.organizationId;
      this.organizationName = this.organization.organizationName;
      this.setValuesToFields(this.organization);
      this.getSubsideryDetails(this.organizationId);
    }
  }

  public getAllOrganization() {
    this.orgService.getAllOrganizations().subscribe(
      res => {
        this.OrgList = res.result.filter(res => res.deleteFlag != 'D');
      }
    );
  }

  public duplicateCheck(eve) {
    const userExists = this.OrgList.some(user => user.organizationName == eve.target.value && user.activeFlag != 'N');
    if (userExists) {
      this.showCustomError = true;
      this.customError = "Organization Already exists";
    } else {
      this.showCustomError = false;
    }
  }


  public duplicateCheckSub(eve) {
    const SubExists = this.gridData.some(user => user.subsidiaryName == eve.target.value && user.activeFlag != 'N');
    if (SubExists) {
      this.showCustomErrorSub = true;
    } else {
      this.showCustomErrorSub = false;
    }
  }

  public getSubsideryDetails(organizationId) {
    this.orgService.getSubsidiaryById(organizationId).subscribe(
      res => {
        this.gridData = res.result;
        if (this.gridData.length) {
          this.subsidiaryBlock = true;
        }
      }
    );
  }

  public createForm() {
    this.orgCreateForm = this.fb.group({
      organizationName: new UntypedFormControl(null, Validators.required),
      addressOne: new UntypedFormControl(null, Validators.required),
      addressTwo: new UntypedFormControl(null),
      addressThree: new UntypedFormControl(null),
      orgCity: new UntypedFormControl(null, Validators.required),
      orgState: new UntypedFormControl(null, Validators.required),
      orgCountry: new UntypedFormControl(null, Validators.required),
      orgZipCode: new UntypedFormControl(null, Validators.required),
    });
  }

  public setValuesToFields(organization: Organization) {
    this.orgCreateForm.controls['organizationName'].setValue(organization.organizationName);
    this.orgCreateForm.controls['addressOne'].setValue(organization.addressOne);
    this.orgCreateForm.controls['addressTwo'].setValue(organization.addressTwo);
    this.orgCreateForm.controls['addressThree'].setValue(organization.addressThree);
    this.orgCreateForm.controls['orgCity'].setValue(organization.orgCity);
    this.orgCreateForm.controls['orgState'].setValue(organization.orgState);
    this.orgCreateForm.controls['orgCountry'].setValue(organization.orgCountry);
    this.orgCreateForm.controls['orgZipCode'].setValue(organization.orgZipCode);
  }

  public editControl() {
    this.editable = true;
    this.viewPage = false;
    this.title = "Edit Organization";
  }

  public cancel() {
    this.router.navigate(["/side-navbar", "organization-grid"]);
  }

  public viewGrid() {
    this.router.navigate(["/side-navbar", "organization-grid"]);
  }

  public createOrganization(val) {
    if (this.orgCreateForm.valid) {
      this.organization = this.orgCreateForm.value;
      if (val == 'save') {
        this.orgService.createOrganization(this.organization).subscribe(
          (res: any) => {
            this.organizationId = res.result.organizationId;
            this.organizationName = res.result.organizationName;
            this.viewPage = true;
            this.showSubsideryBtn = true;
            this.ewsNotificationService.showNotification("Organization is Created");
          },
          err => {
            this.ewsNotificationService.showErrorNotification("Error while creating Organization");
          },
          () => {

          }
        );
      } else {
        this.organization.organizationId = this.organizationId;
        this.orgService.updateOrganization(this.organization).subscribe(
          (res: any) => {
            this.router.navigate(["/side-navbar", "organization-grid"]);
            this.ewsNotificationService.showNotification("Organization is Updated");
          },
          err => {
            this.ewsNotificationService.showErrorNotification("Error while updating Organization");
          },
          () => {

          }
        );
      }
    }
    else {
      this.orgCreateForm.markAllAsTouched();
    }
  }

  createFormGroup = dataItem => new UntypedFormGroup({
    'subsidiaryName': new UntypedFormControl(dataItem.subsidiaryName, Validators.required),
    'addressOne': new UntypedFormControl(dataItem.addressOne, Validators.required),
    'addressTwo': new UntypedFormControl(dataItem.addressTwo),
    'addressThree': new UntypedFormControl(dataItem.addressThree),
    'subsidiaryCity': new UntypedFormControl(dataItem.subsidiaryCity, Validators.required),
    'subsidiaryState': new UntypedFormControl(dataItem.subsidiaryState, Validators.required),
    'subsidiaryCountry': new UntypedFormControl(dataItem.subsidiaryCountry, Validators.required),
    'subsidiaryZipCode': new UntypedFormControl(dataItem.subsidiaryZipCode, Validators.required),
  });

  public addHandler({ sender }) {
    this.closeEditor(sender);
    this.formGroup = this.createFormGroup({
      'subsidiaryName': '',
      'addressOne': '',
      'addressTwo': '',
      'addressThree': '',
      'subsidiaryCity': '',
      'subsidiaryState': '',
      'subsidiaryCountry': '',
      'subsidiaryZipCode': '',
    });
    sender.addRow(this.formGroup);
  }

  private closeEditor(grid, rowIndex = this.editedRowIndex) {
    grid.closeRow(rowIndex);
    this.editedRowIndex = undefined;
    this.formGroup = undefined;
  }
  public cancelHandler({ sender, rowIndex }) {
    this.closeEditor(sender, rowIndex);
  }

  public editHandler({ sender, rowIndex, dataItem }) {
    this.getsubsidiaryId = dataItem.subsidiaryId;
    this.closeEditor(sender);
    this.formGroup = this.createFormGroup(dataItem);
    this.editedRowIndex = rowIndex;
    sender.editRow(rowIndex, this.formGroup);
  }

  public updateSubsidery() {
    let result = this.gridData.filter(x => !x.subsidiaryId);
    let SubsidiaryObj = result.map((eve) => {
      let conf: Subsidiary = new Subsidiary();
      conf.subsidiaryName = eve.subsidiaryName;
      conf.addressOne = eve.addressOne;
      conf.addressTwo = eve.addressTwo;
      conf.addressThree = eve.addressThree;
      conf.subsidiaryCity = eve.subsidiaryCity;
      conf.subsidiaryState = eve.subsidiaryState;
      conf.subsidiaryCountry = eve.subsidiaryCountry;
      conf.subsidiaryCountry = eve.subsidiaryCountry;
      conf.subsidiaryZipCode = eve.subsidiaryZipCode;
      conf.organizationId = this.organizationId;
      conf.organizationName = this.organizationName;
      return conf;
    });
    this.orgService.createSubsidiarylist(SubsidiaryObj).subscribe(
      res => {
        this.ewsNotificationService.showNotification("Saved/Updated Successfully");
      },
      err => {
        this.ewsNotificationService.showErrorNotification("Error while Saving/Updating");
      }
    );
  }



  public saveHandler({ sender, rowIndex, formGroup, isNew }): void {
    const item = formGroup.value;
    if (isNew) {
      //this.gridData.push(item);
      let conf: Subsidiary = new Subsidiary();
      conf.subsidiaryName = item.subsidiaryName;
      conf.addressOne = item.addressOne;
      conf.addressTwo = item.addressTwo;
      conf.addressThree = item.addressThree;
      conf.subsidiaryCity = item.subsidiaryCity;
      conf.subsidiaryState = item.subsidiaryState;
      conf.subsidiaryCountry = item.subsidiaryCountry;
      conf.subsidiaryCountry = item.subsidiaryCountry;
      conf.subsidiaryZipCode = item.subsidiaryZipCode;
      conf.organizationId = this.organizationId;
      conf.organizationName = this.organizationName;
      this.orgService.createSubsidiary(conf).subscribe(
        res => {
          this.ewsNotificationService.showNotification("Saved/Updated Successfully");
          this.getSubsideryDetails(this.organizationId)
        },
        err => {
          this.ewsNotificationService.showErrorNotification("Error while Saving/Updating");
        }
      );
    }
    else {
      let conf: Subsidiary = new Subsidiary();
      conf.subsidiaryName = item.subsidiaryName;
      conf.addressOne = item.addressOne;
      conf.addressTwo = item.addressTwo;
      conf.addressThree = item.addressThree;
      conf.subsidiaryCity = item.subsidiaryCity;
      conf.subsidiaryState = item.subsidiaryState;
      conf.subsidiaryCountry = item.subsidiaryCountry;
      conf.subsidiaryCountry = item.subsidiaryCountry;
      conf.subsidiaryZipCode = item.subsidiaryZipCode;
      conf.organizationId = this.organizationId;
      conf.organizationName = this.organizationName;
      conf.subsidiaryId = this.getsubsidiaryId;
      let newConfObj = conf;
      this.orgService.updateSubsidiary(newConfObj).subscribe(
        res => {
          this.ewsNotificationService.showNotification("Updated Successfully");
        },
        err => {
          this.ewsNotificationService.showErrorNotification("Error while Updating");
        }
      );
      this.gridData[rowIndex] = item;
    }
    sender.closeRow(rowIndex);
  }

  public removeHandler({ rowIndex, dataItem }): void {
    let deletesubsidiry: Deletesubsidiry = new Deletesubsidiry();
    deletesubsidiry.subsidiaryId = dataItem.subsidiaryId;
    let formValue = deletesubsidiry
    this.orgService.deleteSubsidiary(formValue).subscribe(
      res => {
        this.ewsNotificationService.showNotification("Deactivated Successfully");
      },
      err => {
        this.ewsNotificationService.showErrorNotification("Error while Deleting");
      },
      () => {
        this.getSubsideryDetails(this.organizationId);
      }
    );
    this.gridData.splice(rowIndex, 1);
  }


  public showSubsidery() {
    this.subsidiaryBlock = true;
  }


  /**changes the grid width based on screen size**/
  @HostListener('window:resize', ['$event'])
  public getScreenSize(event?) {
    let width = window.innerWidth;
    this.maxGridWidth = width - 130 + "px";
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

  public hasWritePermission() {
    let roles = ["ROLE_ORGANIZATION_WRITE"];
    this.hasWriteAccess = new JwtTokenService().hasRoles(roles);
  }

  public listCountry: Array<{ name: string; code: string }> = [
    { "name": "Afghanistan", "code": "AF" },
    { "name": "land Islands", "code": "AX" },
    { "name": "Albania", "code": "AL" },
    { "name": "Algeria", "code": "DZ" },
    { "name": "American Samoa", "code": "AS" },
    { "name": "AndorrA", "code": "AD" },
    { "name": "Angola", "code": "AO" },
    { "name": "Anguilla", "code": "AI" },
    { "name": "Antarctica", "code": "AQ" },
    { "name": "Antigua and Barbuda", "code": "AG" },
    { "name": "Argentina", "code": "AR" },
    { "name": "Armenia", "code": "AM" },
    { "name": "Aruba", "code": "AW" },
    { "name": "Australia", "code": "AU" },
    { "name": "Austria", "code": "AT" },
    { "name": "Azerbaijan", "code": "AZ" },
    { "name": "Bahamas", "code": "BS" },
    { "name": "Bahrain", "code": "BH" },
    { "name": "Bangladesh", "code": "BD" },
    { "name": "Barbados", "code": "BB" },
    { "name": "Belarus", "code": "BY" },
    { "name": "Belgium", "code": "BE" },
    { "name": "Belize", "code": "BZ" },
    { "name": "Benin", "code": "BJ" },
    { "name": "Bermuda", "code": "BM" },
    { "name": "Bhutan", "code": "BT" },
    { "name": "Bolivia", "code": "BO" },
    { "name": "Bosnia and Herzegovina", "code": "BA" },
    { "name": "Botswana", "code": "BW" },
    { "name": "Bouvet Island", "code": "BV" },
    { "name": "Brazil", "code": "BR" },
    { "name": "British Indian Ocean Territory", "code": "IO" },
    { "name": "Brunei Darussalam", "code": "BN" },
    { "name": "Bulgaria", "code": "BG" },
    { "name": "Burkina Faso", "code": "BF" },
    { "name": "Burundi", "code": "BI" },
    { "name": "Cambodia", "code": "KH" },
    { "name": "Cameroon", "code": "CM" },
    { "name": "Canada", "code": "CA" },
    { "name": "Cape Verde", "code": "CV" },
    { "name": "Cayman Islands", "code": "KY" },
    { "name": "Central African Republic", "code": "CF" },
    { "name": "Chad", "code": "TD" },
    { "name": "Chile", "code": "CL" },
    { "name": "China", "code": "CN" },
    { "name": "Christmas Island", "code": "CX" },
    { "name": "Cocos (Keeling) Islands", "code": "CC" },
    { "name": "Colombia", "code": "CO" },
    { "name": "Comoros", "code": "KM" },
    { "name": "Congo", "code": "CG" },
    { "name": "Congo, The Democratic Republic of the", "code": "CD" },
    { "name": "Cook Islands", "code": "CK" },
    { "name": "Costa Rica", "code": "CR" },
    { "name": "Cote D\"Ivoire", "code": "CI" },
    { "name": "Croatia", "code": "HR" },
    { "name": "Cuba", "code": "CU" },
    { "name": "Cyprus", "code": "CY" },
    { "name": "Czech Republic", "code": "CZ" },
    { "name": "Denmark", "code": "DK" },
    { "name": "Djibouti", "code": "DJ" },
    { "name": "Dominica", "code": "DM" },
    { "name": "Dominican Republic", "code": "DO" },
    { "name": "Ecuador", "code": "EC" },
    { "name": "Egypt", "code": "EG" },
    { "name": "El Salvador", "code": "SV" },
    { "name": "Equatorial Guinea", "code": "GQ" },
    { "name": "Eritrea", "code": "ER" },
    { "name": "Estonia", "code": "EE" },
    { "name": "Ethiopia", "code": "ET" },
    { "name": "Falkland Islands (Malvinas)", "code": "FK" },
    { "name": "Faroe Islands", "code": "FO" },
    { "name": "Fiji", "code": "FJ" },
    { "name": "Finland", "code": "FI" },
    { "name": "France", "code": "FR" },
    { "name": "French Guiana", "code": "GF" },
    { "name": "French Polynesia", "code": "PF" },
    { "name": "French Southern Territories", "code": "TF" },
    { "name": "Gabon", "code": "GA" },
    { "name": "Gambia", "code": "GM" },
    { "name": "Georgia", "code": "GE" },
    { "name": "Germany", "code": "DE" },
    { "name": "Ghana", "code": "GH" },
    { "name": "Gibraltar", "code": "GI" },
    { "name": "Greece", "code": "GR" },
    { "name": "Greenland", "code": "GL" },
    { "name": "Grenada", "code": "GD" },
    { "name": "Guadeloupe", "code": "GP" },
    { "name": "Guam", "code": "GU" },
    { "name": "Guatemala", "code": "GT" },
    { "name": "Guernsey", "code": "GG" },
    { "name": "Guinea", "code": "GN" },
    { "name": "Guinea-Bissau", "code": "GW" },
    { "name": "Guyana", "code": "GY" },
    { "name": "Haiti", "code": "HT" },
    { "name": "Heard Island and Mcdonald Islands", "code": "HM" },
    { "name": "Holy See (Vatican City State)", "code": "VA" },
    { "name": "Honduras", "code": "HN" },
    { "name": "Hong Kong", "code": "HK" },
    { "name": "Hungary", "code": "HU" },
    { "name": "Iceland", "code": "IS" },
    { "name": "India", "code": "IN" },
    { "name": "Indonesia", "code": "ID" },
    { "name": "Iran, Islamic Republic Of", "code": "IR" },
    { "name": "Iraq", "code": "IQ" },
    { "name": "Ireland", "code": "IE" },
    { "name": "Isle of Man", "code": "IM" },
    { "name": "Israel", "code": "IL" },
    { "name": "Italy", "code": "IT" },
    { "name": "Jamaica", "code": "JM" },
    { "name": "Japan", "code": "JP" },
    { "name": "Jersey", "code": "JE" },
    { "name": "Jordan", "code": "JO" },
    { "name": "Kazakhstan", "code": "KZ" },
    { "name": "Kenya", "code": "KE" },
    { "name": "Kiribati", "code": "KI" },
    { "name": "Korea, Democratic People\"S Republic of", "code": "KP" },
    { "name": "Korea, Republic of", "code": "KR" },
    { "name": "Kuwait", "code": "KW" },
    { "name": "Kyrgyzstan", "code": "KG" },
    { "name": "Lao People\"S Democratic Republic", "code": "LA" },
    { "name": "Latvia", "code": "LV" },
    { "name": "Lebanon", "code": "LB" },
    { "name": "Lesotho", "code": "LS" },
    { "name": "Liberia", "code": "LR" },
    { "name": "Libyan Arab Jamahiriya", "code": "LY" },
    { "name": "Liechtenstein", "code": "LI" },
    { "name": "Lithuania", "code": "LT" },
    { "name": "Luxembourg", "code": "LU" },
    { "name": "Macao", "code": "MO" },
    { "name": "Macedonia, The Former Yugoslav Republic of", "code": "MK" },
    { "name": "Madagascar", "code": "MG" },
    { "name": "Malawi", "code": "MW" },
    { "name": "Malaysia", "code": "MY" },
    { "name": "Maldives", "code": "MV" },
    { "name": "Mali", "code": "ML" },
    { "name": "Malta", "code": "MT" },
    { "name": "Marshall Islands", "code": "MH" },
    { "name": "Martinique", "code": "MQ" },
    { "name": "Mauritania", "code": "MR" },
    { "name": "Mauritius", "code": "MU" },
    { "name": "Mayotte", "code": "YT" },
    { "name": "Mexico", "code": "MX" },
    { "name": "Micronesia, Federated States of", "code": "FM" },
    { "name": "Moldova, Republic of", "code": "MD" },
    { "name": "Monaco", "code": "MC" },
    { "name": "Mongolia", "code": "MN" },
    { "name": "Montenegro", "code": "ME" },
    { "name": "Montserrat", "code": "MS" },
    { "name": "Morocco", "code": "MA" },
    { "name": "Mozambique", "code": "MZ" },
    { "name": "Myanmar", "code": "MM" },
    { "name": "Namibia", "code": "NA" },
    { "name": "Nauru", "code": "NR" },
    { "name": "Nepal", "code": "NP" },
    { "name": "Netherlands", "code": "NL" },
    { "name": "Netherlands Antilles", "code": "AN" },
    { "name": "New Caledonia", "code": "NC" },
    { "name": "New Zealand", "code": "NZ" },
    { "name": "Nicaragua", "code": "NI" },
    { "name": "Niger", "code": "NE" },
    { "name": "Nigeria", "code": "NG" },
    { "name": "Niue", "code": "NU" },
    { "name": "Norfolk Island", "code": "NF" },
    { "name": "Northern Mariana Islands", "code": "MP" },
    { "name": "Norway", "code": "NO" },
    { "name": "Oman", "code": "OM" },
    { "name": "Pakistan", "code": "PK" },
    { "name": "Palau", "code": "PW" },
    { "name": "Palestinian Territory, Occupied", "code": "PS" },
    { "name": "Panama", "code": "PA" },
    { "name": "Papua New Guinea", "code": "PG" },
    { "name": "Paraguay", "code": "PY" },
    { "name": "Peru", "code": "PE" },
    { "name": "Philippines", "code": "PH" },
    { "name": "Pitcairn", "code": "PN" },
    { "name": "Poland", "code": "PL" },
    { "name": "Portugal", "code": "PT" },
    { "name": "Puerto Rico", "code": "PR" },
    { "name": "Qatar", "code": "QA" },
    { "name": "Reunion", "code": "RE" },
    { "name": "Romania", "code": "RO" },
    { "name": "Russian Federation", "code": "RU" },
    { "name": "RWANDA", "code": "RW" },
    { "name": "Saint Helena", "code": "SH" },
    { "name": "Saint Kitts and Nevis", "code": "KN" },
    { "name": "Saint Lucia", "code": "LC" },
    { "name": "Saint Pierre and Miquelon", "code": "PM" },
    { "name": "Saint Vincent and the Grenadines", "code": "VC" },
    { "name": "Samoa", "code": "WS" },
    { "name": "San Marino", "code": "SM" },
    { "name": "Sao Tome and Principe", "code": "ST" },
    { "name": "Saudi Arabia", "code": "SA" },
    { "name": "Senegal", "code": "SN" },
    { "name": "Serbia", "code": "RS" },
    { "name": "Seychelles", "code": "SC" },
    { "name": "Sierra Leone", "code": "SL" },
    { "name": "Singapore", "code": "SG" },
    { "name": "Slovakia", "code": "SK" },
    { "name": "Slovenia", "code": "SI" },
    { "name": "Solomon Islands", "code": "SB" },
    { "name": "Somalia", "code": "SO" },
    { "name": "South Africa", "code": "ZA" },
    { "name": "South Georgia and the South Sandwich Islands", "code": "GS" },
    { "name": "Spain", "code": "ES" },
    { "name": "Sri Lanka", "code": "LK" },
    { "name": "Sudan", "code": "SD" },
    { "name": "Suriname", "code": "SR" },
    { "name": "Svalbard and Jan Mayen", "code": "SJ" },
    { "name": "Swaziland", "code": "SZ" },
    { "name": "Sweden", "code": "SE" },
    { "name": "Switzerland", "code": "CH" },
    { "name": "Syrian Arab Republic", "code": "SY" },
    { "name": "Taiwan, Province of China", "code": "TW" },
    { "name": "Tajikistan", "code": "TJ" },
    { "name": "Tanzania, United Republic of", "code": "TZ" },
    { "name": "Thailand", "code": "TH" },
    { "name": "Timor-Leste", "code": "TL" },
    { "name": "Togo", "code": "TG" },
    { "name": "Tokelau", "code": "TK" },
    { "name": "Tonga", "code": "TO" },
    { "name": "Trinidad and Tobago", "code": "TT" },
    { "name": "Tunisia", "code": "TN" },
    { "name": "Turkey", "code": "TR" },
    { "name": "Turkmenistan", "code": "TM" },
    { "name": "Turks and Caicos Islands", "code": "TC" },
    { "name": "Tuvalu", "code": "TV" },
    { "name": "Uganda", "code": "UG" },
    { "name": "Ukraine", "code": "UA" },
    { "name": "United Arab Emirates", "code": "AE" },
    { "name": "United Kingdom", "code": "GB" },
    { "name": "United States", "code": "US" },
    { "name": "United States Minor Outlying Islands", "code": "UM" },
    { "name": "Uruguay", "code": "UY" },
    { "name": "Uzbekistan", "code": "UZ" },
    { "name": "Vanuatu", "code": "VU" },
    { "name": "Venezuela", "code": "VE" },
    { "name": "Viet Nam", "code": "VN" },
    { "name": "Virgin Islands, British", "code": "VG" },
    { "name": "Virgin Islands, U.S.", "code": "VI" },
    { "name": "Wallis and Futuna", "code": "WF" },
    { "name": "Western Sahara", "code": "EH" },
    { "name": "Yemen", "code": "YE" },
    { "name": "Zambia", "code": "ZM" },
    { "name": "Zimbabwe", "code": "ZW" }
  ];

}
