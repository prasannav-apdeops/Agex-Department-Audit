import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ManagementCommentsComponent } from './management-comments.component';

describe('ManagementCommentsComponent', () => {
  let component: ManagementCommentsComponent;
  let fixture: ComponentFixture<ManagementCommentsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ManagementCommentsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ManagementCommentsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
