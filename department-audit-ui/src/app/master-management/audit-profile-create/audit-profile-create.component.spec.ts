import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AuditProfileCreateComponent } from './audit-profile-create.component';

describe('AuditProfileCreateComponent', () => {
  let component: AuditProfileCreateComponent;
  let fixture: ComponentFixture<AuditProfileCreateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AuditProfileCreateComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AuditProfileCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
