import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdmoApprovalDashbordComponent } from './admo-approval-dashbord.component';

describe('AdmoApprovalDashbordComponent', () => {
  let component: AdmoApprovalDashbordComponent;
  let fixture: ComponentFixture<AdmoApprovalDashbordComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AdmoApprovalDashbordComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdmoApprovalDashbordComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
