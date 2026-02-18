import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { CountryMasterGridComponent } from './country-master-grid.component';

describe('CountryMasterGridComponent', () => {
  let component: CountryMasterGridComponent;
  let fixture: ComponentFixture<CountryMasterGridComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ CountryMasterGridComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CountryMasterGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
