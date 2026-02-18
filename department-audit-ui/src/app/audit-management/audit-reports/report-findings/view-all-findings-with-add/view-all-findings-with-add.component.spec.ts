import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ViewAllFindingsWithAddComponent } from './view-all-findings-with-add.component';

describe('ViewAllFindingsWithAddComponent', () => {
  let component: ViewAllFindingsWithAddComponent;
  let fixture: ComponentFixture<ViewAllFindingsWithAddComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ViewAllFindingsWithAddComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ViewAllFindingsWithAddComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
