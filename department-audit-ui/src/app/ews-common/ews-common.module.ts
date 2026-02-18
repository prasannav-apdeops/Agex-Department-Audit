import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { LayoutModule, TabStripModule } from '@progress/kendo-angular-layout';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { ButtonsModule } from '@progress/kendo-angular-buttons';
import { MenuModule } from '@progress/kendo-angular-menu';
import { GridModule ,ExcelModule ,PDFModule } from '@progress/kendo-angular-grid';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

import { NavigationModule } from '@progress/kendo-angular-navigation';
import { InputsModule } from '@progress/kendo-angular-inputs';
import { DropDownsModule } from '@progress/kendo-angular-dropdowns';
import { LabelModule } from '@progress/kendo-angular-label';
import { DialogsModule } from '@progress/kendo-angular-dialog';
import { NotificationModule } from '@progress/kendo-angular-notification';
import { UploadModule } from '@progress/kendo-angular-upload';
import { CommonModule } from '@angular/common';
import { DateInputsModule } from '@progress/kendo-angular-dateinputs';
import { TooltipModule } from '@progress/kendo-angular-tooltip';
import { PopupModule } from '@progress/kendo-angular-popup';
import { ListViewModule } from '@progress/kendo-angular-listview';
import { IndicatorsModule } from '@progress/kendo-angular-indicators';
import { PDFExportModule } from '@progress/kendo-angular-pdf-export';
import { ChartsModule } from '@progress/kendo-angular-charts';
// import { IndicatorsModule } from '@progress/kendo-angular-indicators';
/* import '@progress/kendo-angular-intl/locales/en-IN/all'; */


@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    BrowserModule,
    LayoutModule,
    BrowserAnimationsModule,
    ButtonsModule,
    MenuModule,
    GridModule,
    HttpClientModule,
    FormsModule,
    ReactiveFormsModule,
    NavigationModule,
    InputsModule,
    DropDownsModule,
    LabelModule,
    DialogsModule,
    NotificationModule,
    UploadModule,
    ExcelModule,
    PDFModule,
    DateInputsModule,
    TooltipModule,
    PopupModule,
    ListViewModule,
    IndicatorsModule,
    PDFExportModule,
    ChartsModule
    //IndicatorsModule
  ],
  exports: [
    CommonModule,
    BrowserModule,
    LayoutModule,
    BrowserAnimationsModule,
    ButtonsModule,
    MenuModule,
    GridModule,
    HttpClientModule,
    FormsModule,
    ReactiveFormsModule,
    NavigationModule,
    InputsModule,
    DropDownsModule,
    LabelModule,
    DialogsModule,
    NotificationModule,
    UploadModule,
    ExcelModule,
    PDFModule,
    DateInputsModule,
    TooltipModule,
    PopupModule,
    ListViewModule,
    IndicatorsModule,
    PDFExportModule,
    ChartsModule,
    TabStripModule
    //IndicatorsModule
  ]
})
export class EwsCommonModule { }
