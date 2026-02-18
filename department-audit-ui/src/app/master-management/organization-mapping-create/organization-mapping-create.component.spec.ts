import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OrganizationMappingCreateComponent } from './organization-mapping-create.component';

describe('OrganizationMappingCreateComponent', () => {
  let component: OrganizationMappingCreateComponent;
  let fixture: ComponentFixture<OrganizationMappingCreateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ OrganizationMappingCreateComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OrganizationMappingCreateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
