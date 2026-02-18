import { Component, OnInit } from '@angular/core';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { EwsNotificationService } from '../services/ews-notification.service';
import * as bcrypt from 'bcryptjs';
import {ConstantServiceService} from '../constant-service.service'
@Component({
  selector: 'ews-reset-password',
  templateUrl: './reset-password.component.html',
  styleUrls: ['./reset-password.component.scss']
})
export class ResetPasswordComponent implements OnInit {

  public passwordResetForm:UntypedFormGroup;
  public ischangePasswordSuccess:boolean=true;
  keypattern: any;

  constructor(private fb:UntypedFormBuilder,public router: Router,
              private authService:AuthService,
              private constantservice:ConstantServiceService,
              private ewsNotificationService:EwsNotificationService) { 
                this.keypattern=window.atob(this.constantservice.d);
              }

  ngOnInit(): void {
    this.createForm();
  }

  public createForm(){
    this.passwordResetForm = this.fb.group({
      oldPassword: new UntypedFormControl('', Validators.required),
      newPassword: new UntypedFormControl('', Validators.required),
      confirmPassword: new UntypedFormControl('', Validators.required),
    });
  }
  
  get f() { return this.passwordResetForm.controls; }

  public changePassword(){
    let newPassword=this.passwordResetForm.get("newPassword").value;
    let confirmPassword=this.passwordResetForm.get("confirmPassword").value;
    //exit if new password and confirm password does not match
    if(newPassword!=confirmPassword){
      this.ischangePasswordSuccess=false;
      return 0;
    }

    let passwordObj={
      "newEncryptedPassword": this.passwordResetForm.get("newPassword").value,
      "oldEncryptedPassword": this.passwordResetForm.get("oldPassword").value
    } 
    // passwordObj.oldEncryptedPassword = bcrypt.hashSync(this.passwordResetForm.get("oldPassword").value, this.keypattern); 
    // passwordObj.newEncryptedPassword = bcrypt.hashSync(this.passwordResetForm.get("newPassword").value, this.keypattern); 
    this.authService.changePassword(passwordObj)
                    .then(  res=>{
                            this.ewsNotificationService.showNotification("Password has been updated");
                            this.ischangePasswordSuccess=true;
                            this.authService.logout();
                          })
                    .catch(err=>this.ewsNotificationService.showErrorNotification(err.error.errorMsg));
  }
}