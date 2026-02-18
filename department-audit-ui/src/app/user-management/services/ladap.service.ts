import { HttpBackend, HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class LadapService {

  public baseUrl:string=environment.userManagementUrl;

  public newHttpClient:HttpClient;

  constructor(private http:HttpClient, private httpBackend: HttpBackend) {
    this.newHttpClient = new HttpClient(this.httpBackend);
  }

  /**fetch all ladap configuration details**/
  public getAllLdapCnfgDetails(){
    const url:string=`${this.baseUrl}/config/external/ldap`;
    return this.http.get<any>(url);
  }

  /**method adds ldap property**/
  public addLdapProperty(ldapProperty){
    let ldapProperties=[ldapProperty];
    const url:string=`${this.baseUrl}/config/external/ldap`;
    return this.http.post(url,ldapProperties);
  }

  /**method updates ldap property**/
  public updateProperty(ldapProperty,source){
    let ldapProperties=[ldapProperty];
    const url:string=`${this.baseUrl}/config/external/${source}`;
    return this.http.put(url,ldapProperties);
  }

  /**fetches all property keys based on source type**/
  public getAllProperties(source){
    const url:string=`${this.baseUrl}/config/external/${source}`;
    return this.http.get<any>(url);
  }

  public getAuthenticationSourceType(){
    const url:string=`${this.baseUrl}/config/auth/type`;
    return this.http.get<any>(url);
  }

  public saveAuthenticationSourceType(sourceType){
    const url:string=`${this.baseUrl}/config/auth/type`;
    return this.http.put<any>(url,sourceType);
  }

/*   public getDatabaseAllPropertyKeys(){
    let headers = new HttpHeaders()
      .set('Authorization', [`Bearer ${sessionStorage.getItem('oauth-access-token')}`]);
    const url:string=`http://192.168.6.55:9080/config/external/db`;
    return this.newHttpClient.get<any>("http://192.168.6.55:9080/config/external/db",{headers:headers});
  }*/

  /**data base update properties**/
 /*  public updateDatabaseProperty(ldapProperty){
    let ldapProperties=[ldapProperty];
    let headers = new HttpHeaders()
      .set('Authorization', [`Bearer ${sessionStorage.getItem('oauth-access-token')}`]);
    return this.newHttpClient.put("http://192.168.6.55:9080/config/external/db",ldapProperties,{headers:headers});
  } */ 

}
