import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReportFindingsComponent } from './report-findings.component';

describe('ReportFindingsComponent', () => {
  let component: ReportFindingsComponent;
  let fixture: ComponentFixture<ReportFindingsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ReportFindingsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReportFindingsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
