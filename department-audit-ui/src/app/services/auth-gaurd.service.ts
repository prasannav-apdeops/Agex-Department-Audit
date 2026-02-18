import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { JwtHelperService } from "@auth0/angular-jwt";

@Injectable({
  providedIn: 'root'
})
export class AuthGaurdService implements CanActivate{

  constructor(public router: Router) { }

  public helper = new JwtHelperService();

  canActivate(route: ActivatedRouteSnapshot):boolean {
    const expectedRoles = route.data.expectedRoles;
    const token = sessionStorage.getItem('oauth-access-token');  
    const tokenPayload = this.helper.decodeToken(token);
    return this.hasAccess(tokenPayload.authorities,expectedRoles);
  }

  public hasAccess(authorities:Array<string>,expectedRoles:Array<string>){
    let hasRole:boolean=true;
    expectedRoles.forEach(role => {
      if(authorities.indexOf(role)<0){
        hasRole=false;
      }
    });
    return hasRole;
  }
}
