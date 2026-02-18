import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { LocationMasterComponent } from './location-master.component';

describe('LocationMasterComponent', () => {
  let component: LocationMasterComponent;
  let fixture: ComponentFixture<LocationMasterComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ LocationMasterComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(LocationMasterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
