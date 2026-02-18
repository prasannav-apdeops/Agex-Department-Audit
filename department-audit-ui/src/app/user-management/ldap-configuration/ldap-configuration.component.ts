import { Component, OnInit } from '@angular/core';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import {LadapService} from '../services/ladap.service';
import { LdapProperties } from '../models/ldap-properties';
import { EwsNotificationService } from 'src/app/services/ews-notification.service';

@Component({
  selector: 'ews-ldap-configuration',
  templateUrl: './ldap-configuration.component.html',
  styleUrls: ['./ldap-configuration.component.scss']
})
export class LdapConfigurationComponent implements OnInit {

  public ldapGridData:any[]=[];
  public ldapConfigForm: UntypedFormGroup;
  public ldapProperty:LdapProperties;
  public itemsList:LdapProperties[];
  public selectedSource:any;
  public authSource:LdapProperties;
  public selectedProperty:LdapProperties;
  public loading:boolean=true;

  public minGridHeight="250px";

  constructor(private fb: UntypedFormBuilder,
              private ldapService:LadapService,
              private ewsNotificationService:EwsNotificationService,
              private formBuilder: UntypedFormBuilder)
  { 
   /*  this.getAllPropertyDetails();
    this.getAllPropertyKeys(); */
    this.getAuthenticationSourceType();
  }

  ngOnInit(): void {
    this.createForm();
    this.ldapConfigForm.controls['resource'].valueChanges.subscribe(
      (selectedValue) => {
        console.log(selectedValue); 
        this.selectedSource=(selectedValue=="Database")?"db":"ldap"; 
        this.getAllPropertyDetails();
        this.getAllPropertyKeys();  
      }
    );
  }

  public getAuthenticationSourceType(){
    this.ldapService.getAuthenticationSourceType().subscribe(
      res=>{
        this.authSource=res.result[0];
        this.selectedSource=this.authSource.cnfgValue;
        let resource=this.selectedSource=="db"?"Database":"LDAP";
        this.ldapConfigForm.controls.resource.setValue(resource)
      }
    );
  }

  public getAllPropertyKeys(){
    this.ldapService.getAllProperties(this.selectedSource).subscribe(
      res=>{
        this.itemsList=res.result;
      },
      err=>{
        this.ewsNotificationService.showErrorNotification("Error while fetching property keys");
        console.log(`[LdapConfigurationComponent] ${err.error}`);
      },
      ()=>{

      }
    );
  }

  public createForm() {
    this.ldapConfigForm = this.fb.group({
      resource:new UntypedFormControl("LDAP"),
      cnfgKey: new UntypedFormControl(null,Validators.required),
      cnfgValue: new UntypedFormControl(null,Validators.required)
    });
  }

  /**getched all ldap configuration details**/
  public getAllPropertyDetails(){
    this.ldapService.getAllProperties(this.selectedSource).subscribe(
      res=>{
        this.loading=true;
        this.ldapGridData=res.result;
      },
      err=>{
        //this.ewsNotificationService.showErrorNotification("Error while loading Grid data");
        console.log(`[LdapConfigurationComponent] ${err}`);
        this.loading=false;
      },
      ()=>{
        this.loading=false;
        this.minGridHeight="120px";
      }
    );
  }

  /**save properties **/
  public addProperties(){
    this.selectedProperty.cnfgValue=this.ldapConfigForm.controls["cnfgValue"].value;
    this.ldapService.updateProperty(this.selectedProperty,this.selectedSource).subscribe(res=>{
      console.log("LDAP Property is added");
      this.ewsNotificationService.showNotification("Property is added");
      this.getAllPropertyDetails();
    },
    error=>{
      this.ewsNotificationService.showErrorNotification("Error while adding property");
      console.log(`Error while adding LDAP property ${error}`);
    },
    ()=>{
      this.ldapConfigForm.controls["cnfgKey"].reset();
      this.ldapConfigForm.controls["cnfgValue"].reset();
    });
  }

  /**cancel**/
  public cancel(){
    this.ldapConfigForm.reset();
    this.createForm();
  }

  /**updates property**/
  public property:LdapProperties;
  public editHandler({sender, rowIndex, dataItem}){
    this.closeEditor(sender);
    this.property=dataItem;

    this.formGroup = new UntypedFormGroup({
      'cnfgKey': new UntypedFormControl(dataItem.cnfgKey),
      'cnfgValue': new UntypedFormControl(dataItem.cnfgValue),
      'cnfgId': new UntypedFormControl(dataItem.cnfgId),
      'cnfgName': new UntypedFormControl(dataItem.cnfgName)
    });

    this.editedRowIndex = rowIndex;
    sender.editRow(rowIndex, this.formGroup);
  }

  private editedRowIndex: number;
  public formGroup: UntypedFormGroup;

  private closeEditor(grid, rowIndex = this.editedRowIndex) {
    grid.closeRow(rowIndex);
    this.editedRowIndex = undefined;
    this.formGroup = undefined;
  }

  public saveHandler({sender, rowIndex, formGroup, isNew}) {
    const property = formGroup.value;

      this.ldapService.updateProperty(property,this.selectedSource).subscribe(
        res=>{
          this.property.cnfgValue=formGroup.controls["cnfgValue"].value;
          this.ewsNotificationService.showNotification("Property value updated");
        },
        err=>{
          this.ewsNotificationService.showErrorNotification("Error while updating property");
          console.log(`[LDAPConfigurationComponent][saveHandler] ${err.error}`);
        },
        ()=>{
  
        }
      );  

    sender.closeRow(rowIndex);
  }

  /**removes property**/
  public removeHandler(event){

  }

  public onSelectedPropertyChange(property){

  }

  public saveSelectedResource(){
    let source=this.ldapConfigForm.controls["resource"].value;
    this.authSource.cnfgValue=source=="Database"?"db":"ldap";
    this.ldapService.saveAuthenticationSourceType([this.authSource]).subscribe(
      res=>{
        this.ewsNotificationService.showNotification("Source type has been updated");
      },
      err=>{
        this.ewsNotificationService.showErrorNotification("Erro while updating source type");
      }
    );
  }
}
