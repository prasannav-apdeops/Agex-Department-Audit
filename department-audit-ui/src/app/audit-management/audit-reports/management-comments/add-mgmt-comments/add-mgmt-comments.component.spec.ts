import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddMgmtCommentsComponent } from './add-mgmt-comments.component';

describe('AddMgmtCommentsComponent', () => {
  let component: AddMgmtCommentsComponent;
  let fixture: ComponentFixture<AddMgmtCommentsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AddMgmtCommentsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddMgmtCommentsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
