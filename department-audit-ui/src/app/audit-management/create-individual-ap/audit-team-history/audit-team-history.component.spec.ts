import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AuditTeamHistoryComponent } from './audit-team-history.component';

describe('AuditTeamHistoryComponent', () => {
  let component: AuditTeamHistoryComponent;
  let fixture: ComponentFixture<AuditTeamHistoryComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AuditTeamHistoryComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AuditTeamHistoryComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
