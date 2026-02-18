import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DraftReportComponent } from './draft-report.component';

describe('DraftReportComponent', () => {
  let component: DraftReportComponent;
  let fixture: ComponentFixture<DraftReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DraftReportComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DraftReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
