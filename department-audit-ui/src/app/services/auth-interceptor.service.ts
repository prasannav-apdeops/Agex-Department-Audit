import { Injectable,Injector } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpErrorResponse } from '@angular/common/http';
import { AuthService } from './auth.service';
import { catchError, tap, switchMap} from 'rxjs/operators';
import { empty, Observable, Subject, throwError } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthInterceptorService implements HttpInterceptor{

  authService=this.injector.get(AuthService);
  response;
  isTokenLoaded=false;
  access_token;

  constructor(private injector: Injector) {

   }

  intercept(request: HttpRequest<any>, next: HttpHandler) {

    let wso2_access_token=sessionStorage.getItem('wso2-access-token');
    let oauth_access_token=sessionStorage.getItem('oauth-access-token');

    if(this.isWso2TokenAboutToExpire()){
      this.authService.getWso2AccessTokenByRefreshToken();
    }

    if(this.isOauthTokenAboutToExpire()){
      this.authService.getOauthTokenByRefreshToken();
    }

/*     this.authService.getToken().then((res) => {
      this.response=res;
      console.log("[interception]token "+this.response.access_token);
      this.access_token=this.response.access_token;
      this.isTokenLoaded=true;
      authToken="Bearer "+this.access_token;
      console.log("[]authToken:"+authToken);
    }); */

    //authToken="Bearer eyJ4NXQiOiJNell4TW1Ga09HWXdNV0kwWldObU5EY3hOR1l3WW1NNFpUQTNNV0kyTkRBelpHUXpOR00wWkdSbE5qSmtPREZrWkRSaU9URmtNV0ZoTXpVMlpHVmxOZyIsImtpZCI6Ik16WXhNbUZrT0dZd01XSTBaV05tTkRjeE5HWXdZbU00WlRBM01XSTJOREF6WkdRek5HTTBaR1JsTmpKa09ERmtaRFJpT1RGa01XRmhNelUyWkdWbE5nX1JTMjU2IiwiYWxnIjoiUlMyNTYifQ.eyJzdWIiOiJhZG1pbiIsImF1ZCI6ImhFdXlzeFc3V3B3VW1mUUNTcHo1S282aDNwa2EiLCJuYmYiOjE2MDA4Mjc4NzMsImF6cCI6ImhFdXlzeFc3V3B3VW1mUUNTcHo1S282aDNwa2EiLCJzY29wZSI6ImRlZmF1bHQiLCJpc3MiOiJodHRwczpcL1wvbG9jYWxob3N0Ojk0NDNcL29hdXRoMlwvdG9rZW4iLCJleHAiOjE2MDA4MzE0NzMsImlhdCI6MTYwMDgyNzg3MywianRpIjoiYWJjZWYzZDMtMDQ1OC00MWVkLTkyMTQtMmU3NDZkMmEyODgyIn0.Z7Xt13ltXMgZkvk70gXrhHBiJSNfzhCOdviiTGVLHgrbpKAlqaf4Jar1U-gmnAuL37dY7MX84xbNNrn0H7C4I67ifajD0QkF36C1pxPMZMHdIVKhodykhjbdlZETyOsBDmz4qw9y08HMItWkJJYkjrsrRVngtn0dUSqgHeHCExBFaEIhek37RKmIQpXZKnw_KZIME9miVGPbUFwG6iGJbqN692iMd7sHQC5o4FskgEgSEXi6xVeaSU5zjgYWOFlLFHVL1RKPO7XdOr8sIJoLt8S6948OTGSMR7qflMl8p-wm_NU8YV6kUs1pmWDeWvV29RFw2eQHmtmlP-CveCCeYg";
    // request = request.clone({
    //   setHeaders: {
    //     Authorization: [`Bearer ${wso2_access_token}`],
    //     custom:[`Bearer ${oauth_access_token}`]
    //   }
    // });
    if (request.url.indexOf('localhost') > -1) {
  request = request.clone({
    headers: request.headers
      .delete('Authorization')
      .delete('custom')
  });
} else {
  request = request.clone({
    setHeaders: {
      Authorization: `Bearer ${wso2_access_token}`,
      custom: `Bearer ${oauth_access_token}`,
    },
  });
}
    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {
        if (error.status === 401) {
          // 401 error so we are unauthorized

          // refresh the access token
          return this.refreshAccessToken()
            .pipe(
              switchMap(() => {
                request = this.addAuthHeader(request);
                return next.handle(request);
              }),
              catchError((err: any) => {
                console.log(err);
                this.authService.logout();
                return empty();
              })
            )
        }

        return throwError(error);
      }))
  }

  isWso2TokenAboutToExpire(){
    let tokenDate=parseInt(sessionStorage.getItem("wso2-token-time"));
    let date=new Date();
    let currentDate:number=date.getTime();
    let expires_in=parseInt(sessionStorage.getItem("wso2-token-expires-in"));
    console.log("[isWso2TokenAboutToExpire] "+(currentDate-tokenDate)/1000);
    return (currentDate-tokenDate)/1000>(expires_in-60);
  }

  isOauthTokenAboutToExpire(){
    let tokenDate=parseInt(sessionStorage.getItem("oauth-token-time"));
    let date=new Date();
    let currentDate:number=date.getTime();
    let expires_in=parseInt(sessionStorage.getItem("oauth-token-expires-in"));
    console.log("[isOauthTokenAboutToExpire] "+(currentDate-tokenDate)/1000);
    console.log("[isOauthTokenAboutToExpire] "+((currentDate-tokenDate)/1000>(expires_in-60)));
    return (currentDate-tokenDate)/1000>(expires_in-60);
  }

  refreshingAccessToken: boolean;
  accessTokenRefreshed: Subject<any> = new Subject();

  refreshAccessToken() {
    if (this.refreshingAccessToken) {
      return new Observable(observer => {
        this.accessTokenRefreshed.subscribe(() => {
          // this code will run when the access token has been refreshed
          observer.next();
          observer.complete();
        })
      })
    } else {
      this.refreshingAccessToken = true;
      // we want to call a method in the auth service to send a request to refresh the access token
      return this.authService.getOauthTokenByRefreshToken().pipe(
        tap(() => {
          console.log("Oauth Access Token Refreshed!");
          this.refreshingAccessToken = false;
          this.accessTokenRefreshed.next();
        })
      )
    }
  }

  public addAuthHeader(request: HttpRequest<any>){
    let wso2_access_token=sessionStorage.getItem('wso2-access-token');
    let oauth_access_token=sessionStorage.getItem('oauth-access-token');
    return request.clone({
      setHeaders: {
        Authorization: [`Bearer ${wso2_access_token}`],
        custom:[`Bearer ${oauth_access_token}`]
      }
    })
  }

}
