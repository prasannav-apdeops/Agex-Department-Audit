import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpBackend, HttpResponse } from '@angular/common/http';
import { BehaviorSubject, Observable, Subject } from 'rxjs';
import { switchMap, tap } from 'rxjs/operators';
import { observe } from '@progress/kendo-angular-grid/dist/es2015/utils';
import { Router } from '@angular/router';

import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  public newHttpClient: HttpClient;
  public baseUrl: string = environment.baseUrl;
  public isAuthSuccess: boolean = false;
  public authSuccessSubject: Subject<any> = new Subject();
  public authSuccessObservable = this.authSuccessSubject.asObservable();
  public isUserLoggedIn: boolean = false;
  public baseUrlforManagement = environment.userManagementUrl;
  public activeRoles = new BehaviorSubject<any>(null);
  constructor(private httpBackend: HttpBackend, private router: Router,
    private http: HttpClient) {
    this.newHttpClient = new HttpClient(this.httpBackend);
  }

  public getToken() {
    let url = `${this.baseUrl}/token`;
    //let body="grant_type=password&username=admin&password=admin";
    let body = "grant_type=client_credentials";
    let headers = new HttpHeaders({
      'Content-Type': 'application/x-www-form-urlencoded',
      'Authorization': `Basic ${environment.wso2Basic}`
    });
    return this.newHttpClient.post(url, body, {
      headers: headers,
      observe: 'response'
    }).subscribe(
      (res) => {
        let obj = JSON.parse(JSON.stringify(res.body));
        this.setSession(obj.expires_in, obj.access_token, obj.refresh_token);
        var date = new Date();
        sessionStorage.setItem("wso2-token-time", date.getTime().toString());
      }
    );
  }


  getAccessToken() {
    return sessionStorage.getItem('wso2-access-token');
  }

  getRefreshToken() {
    return sessionStorage.getItem('wso2-refresh-token');
  }

  getUserId() {
    return sessionStorage.getItem('user-id');
  }

  setAccessToken(accessToken: string) {
    sessionStorage.setItem('wso2-access-token', accessToken)
  }

  private setSession(expires_in: string, accessToken: string, refreshToken: string) {
    sessionStorage.setItem('wso2-token-expires-in', expires_in);
    sessionStorage.setItem('wso2-access-token', accessToken);
    sessionStorage.setItem('wso2-refresh-token', refreshToken);
  }

  public storeOauthTokenDetails(username: string, accessToken: string, refreshToken: string, expires_in: string) {
    sessionStorage.setItem('username', username);
    sessionStorage.setItem('oauth-access-token', accessToken);
    sessionStorage.setItem('oauth-refresh-token', refreshToken);
    sessionStorage.setItem('oauth-token-expires-in', expires_in);
  }

  private removeSession() {
    sessionStorage.removeItem('wso2-token-expires-in');
    sessionStorage.removeItem('wso2-access-token');
    sessionStorage.removeItem('wso2-refresh-token');

    sessionStorage.removeItem('oauth-token-expires-in');
    sessionStorage.removeItem('oauth-access-token');
    sessionStorage.removeItem('oauth-refresh-token');
  }

  /**athenticate user**/
  authenticateUser(user) {
    let url = `${this.baseUrl}/token`;
    //let body="grant_type=password&username=admin&password=admin";
    let body = "grant_type=client_credentials";
    let headers = new HttpHeaders({
      'Content-Type': 'application/x-www-form-urlencoded',
      'Authorization': `Basic ${environment.wso2Basic}`
    });
    this.newHttpClient.post(url, body, {
      headers: headers,
      observe: 'response'
    }).subscribe(
      (res) => {
        let obj = JSON.parse(JSON.stringify(res.body));
        this.setSession(obj.expires_in, obj.access_token, obj.refresh_token);
        var date = new Date();
        sessionStorage.setItem("wso2-token-time", date.getTime().toString());
      },
      (err) => {

      },
      () => {
        this.getOatuhToken(user);
      }
    );
  }

  /**fetch oauth token using user name and password**/
  getOatuhToken(user) {
    let headers = new HttpHeaders()
      .set('Authorization', [`Bearer ${sessionStorage.getItem('wso2-access-token')}`,
        'Basic YmN0YmZzaTpiY3RiZnNpQDEyMw=='])
      .set('Content-Type', 'application/x-www-form-urlencoded');
    let url = `${environment.oauthUrl}/oauth/token`;
    this.newHttpClient.post(url, { "grant_type": "password", "username": user.userName, "password": user.password }, {
      headers: headers,
      params: { "grant_type": "password", "username": user.userName, "password": user.password },
      observe: 'response'
    }).subscribe(
      (res) => {
        this.isAuthSuccess = true;
        let obj = JSON.parse(JSON.stringify(res.body));
        this.storeOauthTokenDetails(obj.username, obj.access_token, obj.refresh_token, obj.expires_in);
        var date = new Date();
        sessionStorage.setItem("oauth-token-time", date.getTime().toString());
        const userDetails: any = {
          username: obj.username,
          department: obj.department,
          email: obj.email,
          userGroups: obj.userGroups,
        }
        sessionStorage.setItem('userDetails', JSON.stringify(userDetails));
        this.isUserLoggedIn = true;
      },
      (error) => {
        this.isAuthSuccess = false;
        this.authSuccessSubject.next(this.isAuthSuccess);
      },
      () => {
        this.authSuccessSubject.next(this.isAuthSuccess);
      }
    );
  }

  /**get wso2 token using refresh token**/
  getWso2AccessTokenByRefreshToken() {
    let url = `${this.baseUrl}/token`;
    let body = `grant_type=refresh_token&refresh_token=${sessionStorage.getItem('wso2-refresh-token')}`;
    let headers = new HttpHeaders({
      'Content-Type': 'application/x-www-form-urlencoded',
      'Authorization': `Basic ${environment.wso2Basic}`
    });
    return this.newHttpClient.post(url, body, {
      headers: headers,
      observe: 'response'
    }).subscribe(
      (res) => {
        let obj = JSON.parse(JSON.stringify(res.body));
        this.setSession(obj.expires_in, obj.access_token, obj.refresh_token);
        var date = new Date();
        sessionStorage.setItem("wso2-token-time", date.getTime().toString());
      }
    );
  }

  /**get oauth token using refresh token**/
  getOauthTokenByRefreshToken() {
    let headers = new HttpHeaders()
      .set('Authorization', [`Bearer ${sessionStorage.getItem('wso2-access-token')}`,
        'Basic YmN0YmZzaTpiY3RiZnNpQDEyMw=='])
      .set('Content-Type', 'application/x-www-form-urlencoded');
    let body = `grant_type=refresh_token&refresh_token=${sessionStorage.getItem('oauth-refresh-token')}`;
    let url = `${environment.oauthUrl}/oauth/token`;
    return this.newHttpClient.post(url, body, {
      headers: headers,
      observe: 'response'
    }).pipe(
      tap((res) => {
        let obj = JSON.parse(JSON.stringify(res.body));
        this.storeOauthTokenDetails(obj.username, obj.access_token, obj.refresh_token, obj.expires_in);
        var date = new Date();
        sessionStorage.setItem("oauth-token-time", date.getTime().toString());
      })
    );
  }

  /**logout the user**/
  public logout() {
    this.revokeOauthToken();
  }

  /**method revokes the Wso2 token**/
  public revokeWso2Token() {
    let headers = new HttpHeaders().set('Authorization', ['Basic YmN0YmZzaTpiY3RiZnNpQDEyMw=='])
      .set('Content-Type', 'application/x-www-form-urlencoded');
    let body = `token=${sessionStorage.getItem('wso2-refresh-token')}`;
    let url = `${this.baseUrl}/revoke`;
    return this.newHttpClient.post(url, body, {
      headers: headers,
      observe: 'response'
    }).subscribe(
      (res) => {
        this.router.navigate(['/login']);
        this.isUserLoggedIn = false;
      },
      (error) => {

      },
      () => {
        this.removeSession();
      }
    );
  }

  /**method revokes the oauth token**/
  public revokeOauthToken() {
    let headers = new HttpHeaders().set('Authorization', [`Bearer ${sessionStorage.getItem('wso2-access-token')}`,
      'Basic YmN0YmZzaTpiY3RiZnNpQDEyMw=='])
      .set('auth_token', `Bearer ${sessionStorage.getItem('oauth-access-token')}`);
    let url = `${environment.oauthUrl}/oauth/token`;
    return this.newHttpClient.delete(url, { headers: headers }).subscribe(
      (res) => {
        console.log("oauth token revoked successfully");
        sessionStorage.removeItem('activeRoles');
        sessionStorage.removeItem('userLoginDetails');
        sessionStorage.removeItem('username');
        sessionStorage.removeItem('userDetails');
      },
      (error) => {

      },
      () => {
        this.revokeWso2Token();
      });
  }

  public sendResetPasswordMail1(userId: string): Observable<any> {
    return this.getWso2AccessToken2().pipe(
      switchMap((wso2tokenObj:any) => {
        this.setSession(wso2tokenObj.expires_in, wso2tokenObj.access_token, wso2tokenObj.refresh_token);
        const header = new HttpHeaders().set('Authorization', `Bearer ${sessionStorage.getItem('wso2-access-token')}`);
        return this.newHttpClient.post(`${environment.forgotPasswordUrl}/${userId}`, { userId }, { headers: header });
      })
    );
  }
 
  public getWso2AccessToken2(): Observable<any> {
    const url = `${this.baseUrl}/token`;
    const body = "grant_type=client_credentials";
    const headers = new HttpHeaders({
      'Content-Type': 'application/x-www-form-urlencoded',
      'Authorization': `Basic ${environment.wso2Basic}`
    });
    return this.newHttpClient.post(url, body, { headers });
  }
  
  public async sendResetPasswordMail(userId): Promise<any> {
    let wso2tokenObj: any = await this.getWso2AccessToken();
    this.setSession(wso2tokenObj.expires_in, wso2tokenObj.access_token, wso2tokenObj.refresh_token);
    let header = new HttpHeaders()
      .set('Authorization', [`Bearer ${sessionStorage.getItem('wso2-access-token')}`]);
    /* return this.newHttpClient.post(`${userManagementUrl}/forgotPassword/${userId}`,{userId},{headers:header}).toPromise(); */
    return this.newHttpClient.post(`${environment.forgotPasswordUrl}/${userId}`, { userId }, { headers: header }).toPromise();
  }

  public async changePassword(passwordObj) {
    /* let wso2tokenObj:any=await this.getWso2AccessToken();
    this.setSession(wso2tokenObj.expires_in, wso2tokenObj.access_token, wso2tokenObj.refresh_token); */
    let header = new HttpHeaders()
      .set('Authorization', [`Bearer ${sessionStorage.getItem('wso2-access-token')}`,
        'Basic YmN0YmZzaTpiY3RiZnNpQDEyMw=='])
      .set('custom', [`Bearer ${sessionStorage.getItem('oauth-access-token')}`]);
    return this.newHttpClient.post(`${environment.userManagementUrl}/users/user/changePassword`, passwordObj, { headers: header }).toPromise();
  }

  public async forgotPassword(passwordObj) {
    let wso2tokenObj: any = await this.getWso2AccessToken();
    this.setSession(wso2tokenObj.expires_in, wso2tokenObj.access_token, wso2tokenObj.refresh_token);
    let header = new HttpHeaders()
      .set('Authorization', [`Bearer ${sessionStorage.getItem('wso2-access-token')}`]);
    return this.newHttpClient.post(`${environment.baseUrl}/test-user-mgmt/1/resetPassword/`, passwordObj, { headers: header }).toPromise();
  }
  

  public getWso2AccessToken() {
    let url = `${this.baseUrl}/token`;
    //let body="grant_type=password&username=admin&password=admin";
    let body = "grant_type=client_credentials";
    let headers = new HttpHeaders({
      'Content-Type': 'application/x-www-form-urlencoded',
      'Authorization': `Basic ${environment.wso2Basic}`
    });
    return this.newHttpClient.post(url, body, {
      headers: headers
    }).toPromise();
  }
  public getAllUsers(): Observable<any> {
    const url: string = `${this.baseUrlforManagement}/users/user/view`;
    return this.http.get<any>(url);
  }
  public getUserViewValues(id): Observable<any> {
    const url: string = `${this.baseUrlforManagement}/users/user/${id}/view`;
    return this.http.get<any>(url);
  }
  public getAllMenuItems() {
    const url: string = `${this.baseUrlforManagement}/menus/menu`;
    return this.http.get<any>(url);
  }
}
