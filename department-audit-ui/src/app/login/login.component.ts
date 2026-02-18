import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { UntypedFormControl, Validators, UntypedFormGroup, UntypedFormBuilder } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import * as bcrypt from 'bcryptjs';
import { JwtHelperService } from '@auth0/angular-jwt';
import { EwsNotificationService } from '../services/ews-notification.service';
import { ConstantServiceService } from '../constant-service.service'
import { UserGroupService } from '../user-management/services/user-group.service';
import { interval } from 'rxjs';
import { map, takeWhile } from 'rxjs/operators';
import { CnfgMenu } from '../user-management/models/cnfg-menu';

@Component({
  selector: 'ews-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit {

  password: any = 'password'
  private maxValue = 180;
  public countDown$: any;
  showConfirmationCode: boolean = false;
  public multifactorForm: UntypedFormGroup;
  @Output() success = new EventEmitter<boolean>();
  public accessMenuGridData:CnfgMenu[];
  public isLoginSuccess:boolean;
  public loginForm:UntypedFormGroup;
  public passwordResetForm:UntypedFormGroup;
  public user:User;
  public showForgotPassword:boolean=false;
  public passwordSentToEmail:boolean=false;
  keypattern: any;
  public btnDisable: boolean = false;
  public activeRolesMap: any = [];
  public landingPageDetails: any = [
    // { name: 'Dashboard', path: 'kri-dashboard' },
    // { name: 'View KRI', path: 'view-kri-grid-lulu' },
    // { name: 'Control Effectiveness Evaluation', path: 'control-effectiveness-risk-assessment-grid' },
    { name: 'User Details', path: 'user-details' },
    { name: 'Dashboard', path: 'admo-dashboard' },
    { name: 'Create Risk Assessments', path: 'admo-create-risk-assessment' },
    { name: 'Review Risk Assessments', path: 'admo-review-risk-assessment' },
    { name: 'Create Action Plan', path: 'admo-create-action-plan' },
  ];
  constructor(private fb:UntypedFormBuilder,
              public router: Router,
              public constantservice:ConstantServiceService,
              private authService:AuthService,
              private service: UserGroupService,
              private ewsNotificationService:EwsNotificationService) {
                this.keypattern=window.atob(this.constantservice.d);
    //this.authService.getToken();
  }

  ngOnInit(): void {
    this.loginForm = this.fb.group({
      userName: new UntypedFormControl('', Validators.required),
      password: new UntypedFormControl('', Validators.required)
    });
    this.multifactorForm = this.fb.group({
      otpValue: new UntypedFormControl('', Validators.required),
    })
    /**subscribe for form group value changes**/
    this.loginForm.valueChanges.subscribe(c=>{
      this.isLoginSuccess=true;
    });  
  }

  get f() { return this.loginForm.controls; }
  get pwdForm() { return this.passwordResetForm.controls; }
  get ccForm() { return this.multifactorForm.controls; }
  public login(): void {
    this.loginForm.markAllAsTouched();

    this.user=this.loginForm.value;
    /* const salt = bcrypt.genSaltSync(10);debugger 
    this.user.password = bcrypt.hashSync(this.user.password, "$2a$10$g6S5Ljco1ULYlrjW3oW9R.");*/
    this.user.password = bcrypt.hashSync(this.user.password, this.keypattern);
    console.log('this.user',this.user)        
    this.authenticateUser(this.user);
  }

  public clearForm(): void {
    this.loginForm.reset();
  }


  // authenticateUser(user){ 
  //   if(this.loginForm.valid){
  //     this.authService.authenticateUser(user); 
  //     //this.btnDisable = true      
  //     this.authService.authSuccessObservable.subscribe(res=>{
  //       this.isLoginSuccess=res;
  //       if(this.isLoginSuccess){
  //         //this.btnDisable = false 
  //         this.success.emit(res);
  //         const token = sessionStorage.getItem('oauth-access-token');
  //         let jwtHelperService= new JwtHelperService();
  //         const tokenPayload = jwtHelperService.decodeToken(token);
  //         // if(tokenPayload.forceChangePassword){
  //         //   this.router.navigate(["/reset-password"]);
  //         // }
  //        // else {
  //           if(this.showConfirmationCode == false){
  //               this.showConfirmationCode = true;
  //               this.service.OTPmail().subscribe((res: any) => {
  //                 this.setTimer();
  //               })
  //             }           
  //           // this.router.navigate(["/side-navbar",this.getLandingPagePath(tokenPayload.homePage)]);
  //         //}
  //       }
  //     });
  //   }
  // }

    authenticateUser(user){ 
    if(this.loginForm.valid){
      this.authService.authenticateUser(user);      
      this.authService.authSuccessObservable.subscribe(res=>{
        this.isLoginSuccess=res;
        console.log("<<<<<",this.isLoginSuccess)
        if(this.isLoginSuccess){
          this.success.emit(res);
          const token:any = sessionStorage.getItem('oauth-access-token');
          let jwtHelperService= new JwtHelperService();
          const tokenPayload = jwtHelperService.decodeToken(token);
          console.log('ssssdsds',tokenPayload)
          if(tokenPayload.forceChangePassword){
            //this.router.navigate(["/reset-password"]);
            this.router.navigate(["/side-navbar",this.getLandingPagePath(tokenPayload.homePage)]);
          }
          else{
            this.router.navigate(["/side-navbar",this.getLandingPagePath(tokenPayload.homePage)]);
          }
        this.loadUser();

        }
      });
    }
  }
  public allUsers: any;
  public loadUser(): void {
    this.authService.getAllUsers().subscribe(
      res => {
        this.allUsers = res.result;
        let userDetails = JSON.parse(sessionStorage.getItem("userDetails"));
        let filter = this.allUsers.find((x: any) => userDetails.username === x.userId);
        this.userLoginDetail(filter);
      });
  }

  userLoginDetails: any;
  public userLoginDetail(userDetails: any): void {
    this.authService.getUserViewValues(userDetails.userId).subscribe((response: any) => {
      this.userLoginDetails = response.result;
    sessionStorage.setItem('userLoginDetails',JSON.stringify(this.userLoginDetails))
      console.log('sss',this.userLoginDetails)
    });
    this.loadAccessMenuGridData();
  }

  public loadAccessMenuGridData(){
    this.authService.getAllMenuItems().subscribe(
      (res)=>{
        this.activeRolesMap = [];
        this.accessMenuGridData=res.result.map(menuItem=>{
          menuItem.hasReadAccess=false;
          menuItem.hasReadAccess=false;
          menuItem.access="";
          return menuItem;             
        });
         this.accessMenuGridData.forEach((element: any) => {
        this.activeRolesMap.push(element.roleName)
      });
      let combinedRoles: any = [];
      this.activeRolesMap.forEach(str => {
        combinedRoles = combinedRoles.concat(str.split(','));
      });
      this.authService.activeRoles.next(combinedRoles);
      sessionStorage.setItem('activeRoles',combinedRoles)
      },
      (error)=>{
        console.log(`[GroupCreationComponent][loadAccessMenuGridData] ${error}`);
      },
      ()=>{
      }
    );
  }

  checkOTP() {
    let otpValue = this.multifactorForm.get('otpValue')?.value
    let url = "/validate/otp/" + otpValue;
    this.service.validateOTPmail(url).subscribe((res: any) => {
      if (res) {
        const token:any = sessionStorage.getItem('oauth-access-token');
        let jwtHelperService = new JwtHelperService();
        const tokenPayload = jwtHelperService.decodeToken(token);
        // if (tokenPayload.forceChangePassword) {
        //   this.router.navigate(["/reset-password"]);
        // } 
        //else {
          sessionStorage.setItem("multifactor", "1")
          // this.showConfirmationCode=true;
          this.router.navigate(["/side-navbar", this.getLandingPagePath(tokenPayload.homePage)]);
       // }
      }
    }, err => {
      this.ewsNotificationService.showErrorNotification("Please Enter the Valid OTP")
    })
    // this.router.navigate(["/side-navbar",this.getLandingPagePath(tokenPayload.homePage)])
  }

  /**returns landing page path**/


  getLandingPagePath(landingPage){
    console.log('landingPage',landingPage)
    const finalLandingPage = this.landingPageDetails.find((name:any)  => landingPage === name.name);
    console.log('finalLandingPage',finalLandingPage)
    //return 'admo-dashboard';
    return finalLandingPage.path;
    // let landingPageMap = new Map([
    //   ["Workflow", "alert-inbox"],
    //   ["Notification", "alert-notification"],
    //   ["User","user-details"],
    //   ["Group","group-details"],
    //   ["Config","ldap-configuration"],
    //   ["DashBoard","group-details"],
    //   ["Operations","group-details"],
    //   ["Admin","group-details"],
    //   ["Customer 360 View","group-details"]
    // ]);
    // return landingPageMap.has(landingPage)?"create-risk-assessment-control":"create-risk-assessment-control";

  }

  public onForgotPasswordClick(){
    this.showForgotPassword=true;
    this.createPasswordResetForm();
  }

  public createPasswordResetForm(){
    this.passwordResetForm = this.fb.group({
      userId: new UntypedFormControl('', Validators.required)
    });
  }

  isButtonDisabled: boolean = false; 
 
  onInputChange(event: Event): void {
    const inputValue = (event.target as HTMLInputElement).value;
    const regex = /[^a-zA-Z0-9 ]/; // Regular expression to match special characters.
    this.isButtonDisabled = regex.test(inputValue);
  }

  public sendEmailToUser() {
    let userId = this.passwordResetForm.get("userId")?.value;
    this.authService.sendResetPasswordMail1(userId)
      .subscribe(res => {
        let data: any = res;
        this.ewsNotificationService.showNotification(data.result);
        this.router.navigate(["login"]);
      },
        err => {
          console.log(err);
          this.ewsNotificationService.showErrorNotification("Error while sending the password reset mail.");
        })
  }

  public goToLoginPage() {
    this.showForgotPassword = false;
  }
  showStatus() {
    if (this.password == 'password') {
      this.password = "text";
    } else {
      this.password = "password";
    }
  }

  public setTimer() {
    this.countDown$ = interval(1000).pipe(
      map(value => this.maxValue - value),
      takeWhile(x => x >= 0)
    );
  }
  sendOTP() {
    // this.maxValue

    this.service.OTPmail().subscribe((res: any) => {
      this.setTimer();
    })
  }
}

export class User {
  userName: string;
  password: string;
}


//without OTP

// import { ThrowStmt } from '@angular/compiler';
// import { Component, OnInit, Output, EventEmitter } from '@angular/core';
// import { FormControl, Validators, FormGroup, FormBuilder } from '@angular/forms';
// import { Router } from '@angular/router';
// import { AuthService } from '../services/auth.service';
// import * as bcrypt from 'bcryptjs';
// import { JwtHelperService } from '@auth0/angular-jwt';
// import { EwsNotificationService } from '../services/ews-notification.service';
// import {ConstantServiceService} from '../constant-service.service'

// @Component({
//   selector: 'ews-login',
//   templateUrl: './login.component.html',
//   styleUrls: ['./login.component.scss']
// })
// export class LoginComponent implements OnInit {

//   @Output() success = new EventEmitter<boolean>();

//   public isLoginSuccess:boolean;
//   public loginForm:FormGroup;
//   public passwordResetForm:FormGroup;
//   public user:User;
//   public showForgotPassword:boolean=false;
//   public passwordSentToEmail:boolean=false;
//   keypattern: any;
  

//   constructor(private fb:FormBuilder,
//               public router: Router,
//               public constantservice:ConstantServiceService,
//               private authService:AuthService,
//               private ewsNotificationService:EwsNotificationService) {
//                 this.keypattern=window.atob(this.constantservice.d);
//     //this.authService.getToken();
//   }

//   ngOnInit(): void {
//     this.loginForm = this.fb.group({
//       userName: new FormControl('', Validators.required),
//       password: new FormControl('', Validators.required)
//     });

//     /**subscribe for form group value changes**/
//     this.loginForm.valueChanges.subscribe(c=>{
//       this.isLoginSuccess=true;
//     });  
//   }

//   get f() { return this.loginForm.controls; }
//   get pwdForm() { return this.passwordResetForm.controls; }

//   public login(): void {
//     this.loginForm.markAllAsTouched();

//     this.user=this.loginForm.value;
//     /* const salt = bcrypt.genSaltSync(10);debugger 
//     this.user.password = bcrypt.hashSync(this.user.password, "$2a$10$g6S5Ljco1ULYlrjW3oW9R.");*/
//     this.user.password = bcrypt.hashSync(this.user.password, this.keypattern);        
//     this.authenticateUser(this.user);
//   }

//   public clearForm(): void {
//     this.loginForm.reset();
//   }


//   authenticateUser(user){ 
//     if(this.loginForm.valid){
//       this.authService.authenticateUser(user);      
//       this.authService.authSuccessObservable.subscribe(res=>{
//         this.isLoginSuccess=res;
//         if(this.isLoginSuccess){
//           this.success.emit(res);
//           const token = sessionStorage.getItem('oauth-access-token');
//           let jwtHelperService= new JwtHelperService();
//           const tokenPayload = jwtHelperService.decodeToken(token);
//           if(tokenPayload.forceChangePassword){
//             //this.router.navigate(["/reset-password"]);
//             this.router.navigate(["/side-navbar",this.getLandingPagePath(tokenPayload.homePage)]);
//           }
//           else{
//             this.router.navigate(["/side-navbar",this.getLandingPagePath(tokenPayload.homePage)]);
//           }
//         }
//       });
//     }
//   }

//   /**returns landing page path**/
//   getLandingPagePath(landingPage){
//     let landingPageMap = new Map([
//       ["Workflow", "alert-inbox"],
//       ["Notification", "alert-notification"],
//       ["User","user-details"],
//       ["Group","group-details"],
//       ["Config","ldap-configuration"],
//       ["DashBoard","group-details"],
//       ["Operations","group-details"],
//       ["Admin","group-details"],
//       ["Customer 360 View","group-details"]
//     ]);
//     return landingPageMap.has(landingPage)?"analytics":"analytics";
//   }

//   public onForgotPasswordClick(){
//     this.showForgotPassword=true;
//     this.createPasswordResetForm();
//   }

//   public createPasswordResetForm(){
//     this.passwordResetForm = this.fb.group({
//       userId: new FormControl('', Validators.required)
//     });
//   }

//   public sendEmailToUser(){
//     let userId=this.passwordResetForm.get("userId").value;
//     this.authService.sendResetPasswordMail(userId)
//         .then(res=>{
//             let data:any=res;
//             this.ewsNotificationService.showNotification(data.result);
//             this.router.navigate(["login"]);
//         })
//         .catch((err) => { 
//           console.log(err);
//           this.ewsNotificationService.showErrorNotification("Error while sending the password reset mail.");
//         });
//     /* .subscribe(
//       res=>{debugger;
//         this.passwordSentToEmail=true;
//       },
//       err=>{
//         this.passwordSentToEmail=false;
//       },
//       ()=>{

//       }
//     ); */
   
//   }

//   public goToLoginPage(){
//     this.showForgotPassword=false;
//   }
// }

// export class User{
//   userName:string;
//   password:string;
// }