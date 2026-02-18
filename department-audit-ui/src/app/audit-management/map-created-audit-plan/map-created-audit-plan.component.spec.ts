import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MapCreatedAuditPlanComponent } from './map-created-audit-plan.component';

describe('MapCreatedAuditPlanComponent', () => {
  let component: MapCreatedAuditPlanComponent;
  let fixture: ComponentFixture<MapCreatedAuditPlanComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MapCreatedAuditPlanComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MapCreatedAuditPlanComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
