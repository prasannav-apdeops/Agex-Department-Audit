import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AuditExecuteComponent } from './audit-execute.component';

describe('AuditExecuteComponent', () => {
  let component: AuditExecuteComponent;
  let fixture: ComponentFixture<AuditExecuteComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AuditExecuteComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AuditExecuteComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
