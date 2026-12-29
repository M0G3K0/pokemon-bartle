import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GameComponent } from './game.component';
import { provideRouter } from '@angular/router';

describe('GameComponent', () => {
  let component: GameComponent;
  let fixture: ComponentFixture<GameComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GameComponent],
      providers: [provideRouter([])]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(GameComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('keeps the same turn limits for standard and master difficulties', () => {
    component.difficulty.set('arcanine');
    expect(component.maxTurns()).toBe(10);
    component.difficulty.set('garchomp');
    expect(component.maxTurns()).toBe(6);
  });

  it('keeps manual memo visible independently of the reference tab', () => {
    component.referenceOpen.set(true);
    component.onHistoryTabChange('type-chart');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('.memo-chip').length).toBe(18);
    expect(fixture.nativeElement.querySelector('.type-chart-locked')).toBeTruthy();
    component.referenceOpen.set(false);
  });
});
