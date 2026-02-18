import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MasterApFYMapComponent } from './master-ap-fy-map.component';

describe('MasterApFYMapComponent', () => {
  let component: MasterApFYMapComponent;
  let fixture: ComponentFixture<MasterApFYMapComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MasterApFYMapComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MasterApFYMapComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
