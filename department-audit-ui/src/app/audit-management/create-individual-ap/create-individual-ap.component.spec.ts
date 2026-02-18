import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CreateIndividualApComponent } from './create-individual-ap.component';

describe('CreateIndividualApComponent', () => {
  let component: CreateIndividualApComponent;
  let fixture: ComponentFixture<CreateIndividualApComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CreateIndividualApComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CreateIndividualApComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
