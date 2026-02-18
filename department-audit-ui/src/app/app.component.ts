import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { DEFAULT_INTERRUPTSOURCES, Idle } from '@ng-idle/core';
import { Keepalive } from '@ng-idle/keepalive';
import { AuthService } from './services/auth.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent {
  title = 'ews-ui';
  public showLoginPage:boolean=true;

  authSucess(event){
    this.showLoginPage=!event;
  }

  /**implementation of system idel timout**/
  //idleState = 'Not started.';
  timedOut = false;
  lastPing?: Date = null;
  showIdleTimeOutDialog:boolean=false;
  countDownTime:number;
  idleState:string;

  constructor(private idle: Idle,
              private keepalive: Keepalive,
              private router:Router,
              private authService:AuthService) {
    //reset the idle state if the user logged in successfully
    this.authService.authSuccessObservable.subscribe(res=>{
      if(res.respCode==200)
        this.reset();
    });

    const IDLE_TIME:number=300;
    const TIME_OUT_TIME:number=60;

    // sets an idle timeout in seconds.
    idle.setIdle(IDLE_TIME);
    // sets a timeout period, after time out period, the user will be considered timed out.
    idle.setTimeout(TIME_OUT_TIME);
    // sets the default interrupts, in this case, things like clicks, scrolls, touches to the document
    idle.setInterrupts(DEFAULT_INTERRUPTSOURCES);

	  idle.onInterrupt.subscribe(()=>{
      this.showIdleTimeOutDialog=false;
      /* if(localStorage.getItem('ngIdle.crm.stay')=='true'){
		    console.log("EWS stay");
        this.reset();
        localStorage.removeItem("ngIdle.crm.stay")
      } */
    });

    idle.onIdleEnd.subscribe(() => this.idleState = 'No longer idle.');

    idle.onTimeout.subscribe(() => {
      this.timedOut = true;
      this.authService.logout();
      this.showIdleTimeOutDialog=false;
    });

    idle.onIdleStart.subscribe(() => {
      if(this.authService.isUserLoggedIn){
        /* if(this.getIdleTimeFromLocalStorage()!=null && (this.getIdleTimeFromLocalStorage()-(TIME_OUT_TIME*1000))>Date.now()){
          this.reset(); 
        }else{
          this.showIdleTimeOutDialog=true;
          this.idle.clearInterrupts();  
        } */
        this.showIdleTimeOutDialog=true;
        this.idle.clearInterrupts();
      }else{
        this.reset();
      }
    });
    
    idle.onTimeoutWarning.subscribe((countdown) =>{
      this.countDownTime=countdown;
    });

    // sets the ping interval to 15 seconds
    keepalive.interval(15);

    keepalive.onPing.subscribe(() => this.lastPing = new Date());

    this.reset();
  }

  reset() {
	  this.idle.clearInterrupts();
    this.idle.stop();
    this.idle.setInterrupts(DEFAULT_INTERRUPTSOURCES);
    this.idle.watch();
    this.timedOut = false;
  }

  onDialogButtonClick(action){
    if(action=="logout"){
      this.reset();
      this.authService.logout();
    }else if(action=="stay"){
      this.reset();
    }
	  //localStorage.setItem('ngIdle.ews.stay',"true");
    this.showIdleTimeOutDialog=false;
  }
  
  getIdleTimeFromLocalStorage(){
    return parseInt(localStorage.getItem('ng2Idle.main.expiry'));
  }
}
