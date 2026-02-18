import { Injectable } from '@angular/core';
import {HttpClient} from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class WelcomeService {

  constructor(private http:HttpClient) { }

  public welcome(){
    let response;
    let url='http://192.168.6.55:8280/remote/1/users/user';
    return this.http.get<any>(url).subscribe((res) => {
      response=res;
    }, (err) => {
      console.log('[WelcomeService][welcome]Error occured', err);
    },()=>{
      console.log("message "+response);
    });
  }

  public logout(){
    let response;
    let url='https://localhost:8243/oauth-token/revoke/1.0/oauth/revoke';
    return this.http.delete<any>(url).subscribe((res) => {
      response=res;
    }, (err) => {
      console.log('[WelcomeService][logout]Error occured', err);
    },()=>{
      console.log("message "+response);
    });
  }
}
