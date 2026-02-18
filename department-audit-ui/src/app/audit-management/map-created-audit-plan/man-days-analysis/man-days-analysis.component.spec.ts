import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ManDaysAnalysisComponent } from './man-days-analysis.component';

describe('ManDaysAnalysisComponent', () => {
  let component: ManDaysAnalysisComponent;
  let fixture: ComponentFixture<ManDaysAnalysisComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ManDaysAnalysisComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ManDaysAnalysisComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
