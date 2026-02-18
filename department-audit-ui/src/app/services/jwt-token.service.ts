import { Injectable } from '@angular/core';
import { JwtHelperService } from '@auth0/angular-jwt';

@Injectable({
  providedIn: 'root'
})
export class JwtTokenService {

  public tokenPayload;

  constructor() {
    const token = sessionStorage.getItem('oauth-access-token');
    let jwtHelperService= new JwtHelperService();
    this.tokenPayload = jwtHelperService.decodeToken(token);
  }

  /**returns true if the user has specified roles**/
  public hasRoles(roles){
    let userRoles=this.tokenPayload.authorities;
    let hasRole:boolean=false;
    for (let i = 0; i < roles.length; i++) {
      if(userRoles.indexOf(roles[i])>=0){
        hasRole=true;
      }else{
        hasRole=false;
        break;
      }
    }
    return hasRole;
  }

  getPayLoad(){
    let token = sessionStorage.getItem('oauth-access-token');
    let jwtHelperService= new JwtHelperService();
    this.tokenPayload = jwtHelperService.decodeToken(token);
    return this.tokenPayload;
  }
}
