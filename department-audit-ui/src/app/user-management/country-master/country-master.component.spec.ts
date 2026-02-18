import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { CountryMasterComponent } from './country-master.component';

describe('CountryMasterComponent', () => {
  let component: CountryMasterComponent;
  let fixture: ComponentFixture<CountryMasterComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ CountryMasterComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CountryMasterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
