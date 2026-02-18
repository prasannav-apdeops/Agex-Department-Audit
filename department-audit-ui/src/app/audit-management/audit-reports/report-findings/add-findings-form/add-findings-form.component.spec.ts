import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddFindingsFormComponent } from './add-findings-form.component';

describe('AddFindingsFormComponent', () => {
  let component: AddFindingsFormComponent;
  let fixture: ComponentFixture<AddFindingsFormComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AddFindingsFormComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddFindingsFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
