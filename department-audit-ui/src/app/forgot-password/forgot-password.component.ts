import { AnimationStyleMetadata } from '@angular/animations';
import { Component, OnInit } from '@angular/core';
import { UntypedFormBuilder, UntypedFormControl, UntypedFormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ConstantServiceService } from '../constant-service.service';
import { AuthService } from '../services/auth.service';
import { EwsNotificationService } from '../services/ews-notification.service';
import * as bcrypt from 'bcryptjs';
@Component({
  selector: 'ews-forgot-password',
  templateUrl: './forgot-password.component.html',
  styleUrls: ['./forgot-password.component.scss']
})
export class ForgotPasswordComponent implements OnInit {

  public passwordResetForm:UntypedFormGroup;
  public token:string;
  public passwordMisMatch:boolean=false;
  keypattern: any;

  constructor(private fb:UntypedFormBuilder,
              public router: Router,
              private authService:AuthService,
              private activatedRoute: ActivatedRoute,
              private constantservice:ConstantServiceService,
              private ewsNotificationService:EwsNotificationService) { 
                this.keypattern=window.atob(this.constantservice.d);
    this.activatedRoute.queryParams.subscribe(params => {
      this.token = params["token"];  
    });
  }

  ngOnInit(): void {
    this.createForm();

    this.passwordResetForm.valueChanges.subscribe(x => {
      this.passwordMisMatch=false;
    })
  }

  public createForm(){
    this.passwordResetForm = this.fb.group({
      newPassword: new UntypedFormControl('', Validators.required),
      confirmPassword: new UntypedFormControl('', Validators.required)
    });
  }

  get f() { return this.passwordResetForm.controls; }

  public changePassword(){

    let newPassword=this.passwordResetForm.get("newPassword")?.value;
    let confirmPassword=this.passwordResetForm.get("confirmPassword")?.value;
    if(newPassword!=confirmPassword){
      this.passwordMisMatch=true;
    }

    if(!this.passwordMisMatch){
      let passwordObj={ 
        "newEncryptedPassword": bcrypt.hashSync(this.passwordResetForm.get("newPassword")?.value, this.keypattern),
        "token": this.token
      }
      this.authService.forgotPassword(passwordObj)
                      .then(  res=>{
                              let data:any=res;
                              this.ewsNotificationService.showNotification(data.result);
                              this.router.navigate(["login"]);
                            })
                      .catch(err=>this.ewsNotificationService.showErrorNotification(err.error.errorMsg));
    }
  }
}