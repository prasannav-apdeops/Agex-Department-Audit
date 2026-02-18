import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';

import { UserDetailsCreationComponent } from './user-details-creation.component';

describe('UserDetailsCreationComponent', () => {
  let component: UserDetailsCreationComponent;
  let fixture: ComponentFixture<UserDetailsCreationComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ UserDetailsCreationComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(UserDetailsCreationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
