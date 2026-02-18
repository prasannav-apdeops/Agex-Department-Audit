import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { OrganizationGridComponent } from './organization-grid.component';

describe('OrganizationGridComponent', () => {
  let component: OrganizationGridComponent;
  let fixture: ComponentFixture<OrganizationGridComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ OrganizationGridComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(OrganizationGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
