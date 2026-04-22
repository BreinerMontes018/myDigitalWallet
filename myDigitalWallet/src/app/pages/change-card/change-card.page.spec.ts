import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ChangeCardPage } from './change-card.page';

describe('ChangeCardPage', () => {
  let component: ChangeCardPage;
  let fixture: ComponentFixture<ChangeCardPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(ChangeCardPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
