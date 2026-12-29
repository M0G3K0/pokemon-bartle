import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { QuizHomeComponent } from './quiz-home.component';

describe('QuizHomeComponent', () => {
	it('offers both games', () => {
		TestBed.configureTestingModule({ imports: [QuizHomeComponent], providers: [provideRouter([])] });
		const fixture = TestBed.createComponent(QuizHomeComponent);
		fixture.detectChanges();
		expect(fixture.nativeElement.textContent).toContain('Pokémon Bartle');
		expect(fixture.nativeElement.textContent).toContain('タイプを当てる');
		expect(fixture.nativeElement.textContent).toContain('ポケモンを当てる');
		expect(fixture.nativeElement.querySelectorAll('a.choice-link').length).toBe(2);
		expect(fixture.nativeElement.querySelector('a.choice-link button')).toBeNull();
	});
});
