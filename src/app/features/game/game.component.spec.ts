import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GameComponent } from './game.component';
import { provideRouter } from '@angular/router';

describe('GameComponent', () => {
  let component: GameComponent;
  let fixture: ComponentFixture<GameComponent>;

  beforeEach(async () => {
    localStorage.removeItem('pokemon-bartle:type');
    await TestBed.configureTestingModule({
      imports: [GameComponent],
      providers: [provideRouter([])]
    })
    .compileComponents();
    
    fixture = TestBed.createComponent(GameComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('restores the target, history, difficulty and manual memo and retains them on unchanged apply', () => {
    component.target = ['fire'];
    component.selectType('water'); component.submitAction(); component.toggleChipState('grass');
    const history = component.history.filter(Boolean);
    fixture.destroy();
    const restored = TestBed.createComponent(GameComponent);
    restored.detectChanges();
    const game = restored.componentInstance;
    expect(game.target).toEqual(['fire']);
    expect(game.history.filter(Boolean)).toEqual(history);
    expect(game.chipStates['grass']).toBe('circle');
    game.tempDifficulty.set(game.difficulty()); game.applySettings();
    expect(game.history.filter(Boolean)).toEqual(history);
    expect(game.chipStates['grass']).toBe('circle');
    restored.destroy();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('keeps play controls before memo and places finished controls after memo', () => {
    const root = fixture.nativeElement as HTMLElement;
    const memo = root.querySelector('.memo-grid')!;
    expect(root.querySelector('.control-area')!.compareDocumentPosition(memo) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(root.querySelector('pb-result-controls')).toBeNull();
    component.surrender(); fixture.detectChanges();
    expect(root.querySelector('.control-area')).toBeNull();
    expect(memo.compareDocumentPosition(root.querySelector('pb-result-controls')!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('keeps the finished round and memo when the result is closed and reopened', () => {
    component.toggleChipState('fire');
    component.surrender();
    fixture.detectChanges();
    const target = [...component.target];
    component.resultOpen.set(false); fixture.detectChanges();
    expect(component.isGameOver()).toBeTrue();
    expect(component.chipStates['fire']).toBe('circle');
    component.toggleChipState('fire');
    expect(component.chipStates['fire']).toBe('circle');
    expect(fixture.nativeElement.querySelectorAll('button.memo-chip').length).toBe(0);
    expect(fixture.nativeElement.querySelectorAll('pb-label-chip.memo-chip').length).toBe(18);
    fixture.nativeElement.querySelector('pb-result-controls button').click(); fixture.detectChanges();
    expect(component.resultOpen()).toBeTrue();
    expect(component.target).toEqual(target);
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
    expect(fixture.nativeElement.querySelector('.reference-content pb-tabs')).toBeNull();
    expect(fixture.nativeElement.querySelector('.reference-content .history-section')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('.type-chart-table-embedded')).toBeNull();
    component.referenceOpen.set(false);
  });

  it('expands the reference chart independently of the surrounding dialog', () => {
    component.difficulty.set('pichu');
    component.referenceOpen.set(true);
    component.onHistoryTabChange('type-chart');
    fixture.detectChanges();
    const zoom = fixture.nativeElement.querySelector('.chart-scroll') as HTMLElement;
    expect(zoom.classList.contains('zoomed')).toBeFalse();
    zoom.dispatchEvent(new KeyboardEvent('keydown', { key: '+' }));
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.chart-scroll.zoomed')).toBeTruthy();
    expect(fixture.nativeElement.querySelectorAll('.type-chart-cell-embedded').length).toBe(324);
    component.onHistoryTabChange('history');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('.chart-scroll')).toBeNull();
    component.referenceOpen.set(false);
  });

  it('uses the shared result dialog and retains the share action', () => {
    component.gameResult.set('win');
    component.isGameOver.set(true);
    fixture.detectChanges();
    const result = fixture.nativeElement.querySelector('pb-result-modal');
    expect(result.querySelector('.result-title').textContent).toBe('YOU WIN!');
    expect(result.querySelector('.result-btn:nth-child(2)').textContent).toContain('Share Result');
    result.querySelector('.result-btn').click();
    expect(component.isGameOver()).toBeFalse();
  });
  it('surrenders, reveals the current answer, and restores it with the exact number of turns', () => {
    component.target = ['fire'];
    component.selectType('water'); component.submitAction();
    component.toggleChipState('grass');
    component.surrender();
    fixture.detectChanges();
    expect(component.gameResult()).toBe('surrender');
    expect(component.answeredTurns()).toBe(1);
    expect(fixture.nativeElement.querySelector('pb-result-modal .result-chips').textContent).toContain('ほのお');
    fixture.destroy();
    const restored = TestBed.createComponent(GameComponent);
    restored.detectChanges();
    expect(restored.componentInstance.gameResult()).toBe('surrender');
		expect(restored.componentInstance.resultOpen()).toBeFalse();
		restored.nativeElement.querySelector('pb-result-controls button').click(); restored.detectChanges();
		expect(restored.componentInstance.resultOpen()).toBeTrue();
    expect(restored.componentInstance.target).toEqual(['fire']);
    expect(restored.componentInstance.answeredTurns()).toBe(1);
    expect(restored.componentInstance.chipStates['grass']).toBe('circle');
    restored.destroy();
  });
});
