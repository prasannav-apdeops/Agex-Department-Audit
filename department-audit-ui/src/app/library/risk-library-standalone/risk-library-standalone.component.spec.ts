import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { RiskLibraryStandaloneComponent } from './risk-library-standalone.component';

describe('RiskLibraryStandaloneComponent', () => {
  let component: RiskLibraryStandaloneComponent;
  let fixture: ComponentFixture<RiskLibraryStandaloneComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ RiskLibraryStandaloneComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RiskLibraryStandaloneComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
