import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AuditPgmComponent } from './audit-pgm.component';

describe('AuditPgmComponent', () => {
  let component: AuditPgmComponent;
  let fixture: ComponentFixture<AuditPgmComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AuditPgmComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AuditPgmComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
