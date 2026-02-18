import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { LocationMasterGridComponent } from './location-master-grid.component';

describe('LocationMasterGridComponent', () => {
  let component: LocationMasterGridComponent;
  let fixture: ComponentFixture<LocationMasterGridComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ LocationMasterGridComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(LocationMasterGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
