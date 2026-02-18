import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DetailedAuditScopeComponent } from './detailed-audit-scope.component';

describe('DetailedAuditScopeComponent', () => {
  let component: DetailedAuditScopeComponent;
  let fixture: ComponentFixture<DetailedAuditScopeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DetailedAuditScopeComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DetailedAuditScopeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
