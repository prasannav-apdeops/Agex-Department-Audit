import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IntlModule } from '@progress/kendo-angular-intl';
import { AppRoutingModule } from '../app-routing.module';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import { HttpClient } from '@angular/common/http';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import { EwsCommonModule } from '../ews-common/ews-common.module';
import { CreateKriLuluComponent } from './create-kri-lulu/create-kri-lulu.component';
import { ViewKriLuluComponent } from './view-kri-lulu/view-kri-lulu.component';
import { MapKriLuluComponent } from './map-kri-lulu/map-kri-lulu.component';
import { OtherDetailsLuluComponent } from './map-kri-lulu/other-details-lulu/other-details-lulu.component';
import { MapCategoryLuluComponent } from './map-kri-lulu/map-category-lulu/map-category-lulu.component';
import { ThresholdDefinitionLuluComponent } from './map-kri-lulu/threshold-definition-lulu/threshold-definition-lulu.component';
import { MapKriToRiskLuluComponent } from './map-kri-lulu/map-kri-to-risk-lulu/map-kri-to-risk-lulu.component';
import { UpdateKriMetricsLuluComponent } from './update-kri-metrics-lulu/update-kri-metrics-lulu.component';
import { MapKriMetricsLuluComponent } from './map-kri-metrics-lulu/map-kri-metrics-lulu.component';
import { ViewKriGridLuluComponent } from './view-kri-grid-lulu/view-kri-grid-lulu.component';
import { JsonTranslateModule } from '../common/json-translate/json-translate.module';
import { KriReportComponent } from './kri-report/kri-report.component';
@NgModule({
  declarations: [CreateKriLuluComponent, ViewKriGridLuluComponent, MapKriMetricsLuluComponent,UpdateKriMetricsLuluComponent,ViewKriLuluComponent, MapKriLuluComponent, OtherDetailsLuluComponent, MapCategoryLuluComponent, ThresholdDefinitionLuluComponent, MapKriToRiskLuluComponent,KriReportComponent],
  imports: [
    CommonModule,
    EwsCommonModule,
    IntlModule, AppRoutingModule,
    
    JsonTranslateModule

  ]
})
export class KriLuluModule { }
