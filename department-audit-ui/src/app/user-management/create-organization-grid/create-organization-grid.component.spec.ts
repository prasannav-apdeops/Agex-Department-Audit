import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { CreateOrganizationGridComponent } from './create-organization-grid.component';

describe('CreateOrganizationGridComponent', () => {
  let component: CreateOrganizationGridComponent;
  let fixture: ComponentFixture<CreateOrganizationGridComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ CreateOrganizationGridComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CreateOrganizationGridComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
