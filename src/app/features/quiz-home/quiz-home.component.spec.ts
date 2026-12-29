import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { QuizHomeComponent } from './quiz-home.component';

describe('QuizHomeComponent', () => {
	it('offers both games', () => {
		TestBed.configureTestingModule({ imports: [QuizHomeComponent], providers: [provideRouter([])] });
		const fixture = TestBed.createComponent(QuizHomeComponent);
		fixture.detectChanges();
		expect(fixture.nativeElement.textContent).toContain('Pokémon Bartle');
		expect(fixture.nativeElement.textContent).toContain('タイプを当てる');
		expect(fixture.nativeElement.textContent).toContain('ポケモンを当てる');
		expect(fixture.nativeElement.textContent).toContain('TypeGuess');
		expect(fixture.nativeElement.textContent).toContain('PokéGuess');
		expect(fixture.nativeElement.querySelectorAll('a.choice-link').length).toBe(2);
		expect(fixture.nativeElement.querySelector('a.choice-link button')).toBeNull();
	});
	it('shows touch feedback and clears a cancelled press', () => {
		TestBed.configureTestingModule({ imports: [QuizHomeComponent], providers: [provideRouter([])] });
		const fixture = TestBed.createComponent(QuizHomeComponent);
		fixture.detectChanges();
		const link = fixture.nativeElement.querySelector('a.choice-link') as HTMLAnchorElement;
		link.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch' }));
		fixture.detectChanges();
		expect(link.classList.contains('pressed')).toBeTrue();
		link.dispatchEvent(new PointerEvent('pointercancel', { pointerType: 'touch' }));
		fixture.detectChanges();
		expect(link.classList.contains('pressed')).toBeFalse();
		link.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'mouse' }));
		fixture.detectChanges();
		expect(link.classList.contains('pressed')).toBeFalse();
	});
	it('keeps the feedback visible briefly before navigating on a quick touch', fakeAsync(() => {
		TestBed.configureTestingModule({ imports: [QuizHomeComponent], providers: [provideRouter([])] });
		const fixture = TestBed.createComponent(QuizHomeComponent);
		const component = fixture.componentInstance;
		const navigate = spyOn(TestBed.inject(Router), 'navigateByUrl').and.resolveTo(true);
		spyOn(performance, 'now').and.returnValue(0);
		component.beginPress(new PointerEvent('pointerdown', { pointerType: 'touch' }), 'bartle');
		component.releasePress();
		component.leavePress();
		component.openGame(new MouseEvent('click', { button: 0, cancelable: true }), 'bartle');
		expect(component.pressedGame()).toBe('bartle');
		tick(79);
		expect(navigate).not.toHaveBeenCalled();
		tick(1);
		expect(navigate).toHaveBeenCalledOnceWith('/bartle');
		fixture.destroy();
	}));
});
