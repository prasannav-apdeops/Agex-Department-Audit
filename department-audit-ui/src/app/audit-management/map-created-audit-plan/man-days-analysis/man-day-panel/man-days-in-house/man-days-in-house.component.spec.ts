import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ManDaysInHouseComponent } from './man-days-in-house.component';

describe('ManDaysInHouseComponent', () => {
  let component: ManDaysInHouseComponent;
  let fixture: ComponentFixture<ManDaysInHouseComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ManDaysInHouseComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ManDaysInHouseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
