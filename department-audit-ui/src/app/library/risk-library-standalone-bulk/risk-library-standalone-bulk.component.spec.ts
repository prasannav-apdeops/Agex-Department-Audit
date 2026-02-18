import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { RiskLibraryStandaloneBulkComponent } from './risk-library-standalone-bulk.component';

describe('RiskLibraryStandaloneBulkComponent', () => {
  let component: RiskLibraryStandaloneBulkComponent;
  let fixture: ComponentFixture<RiskLibraryStandaloneBulkComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ RiskLibraryStandaloneBulkComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RiskLibraryStandaloneBulkComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
