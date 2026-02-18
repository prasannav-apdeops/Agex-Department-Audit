import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { RiskLibraryStandaloneGridComponent } from './risk-library-standalone-grid.component';

describe('RiskLibraryStandaloneGridComponent', () => {
  let component: RiskLibraryStandaloneGridComponent;
  let fixture: ComponentFixture<RiskLibraryStandaloneGridComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ RiskLibraryStandaloneGridComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RiskLibraryStandaloneGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
