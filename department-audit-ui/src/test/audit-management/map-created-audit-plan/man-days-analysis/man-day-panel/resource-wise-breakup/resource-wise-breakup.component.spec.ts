import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ResourceWiseBreakupComponent } from './resource-wise-breakup.component';

describe('ResourceWiseBreakupComponent', () => {
  let component: ResourceWiseBreakupComponent;
  let fixture: ComponentFixture<ResourceWiseBreakupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ResourceWiseBreakupComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ResourceWiseBreakupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
