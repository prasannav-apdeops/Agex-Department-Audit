import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OrganizationMappingComponent } from './organization-mapping.component';

describe('OrganizationMappingComponent', () => {
  let component: OrganizationMappingComponent;
  let fixture: ComponentFixture<OrganizationMappingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ OrganizationMappingComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OrganizationMappingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
