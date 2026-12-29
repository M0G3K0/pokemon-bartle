import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { QuizHomeComponent } from './quiz-home.component';

describe('QuizHomeComponent', () => {
	it('offers both games', () => {
		TestBed.configureTestingModule({ imports: [QuizHomeComponent], providers: [provideRouter([])] });
		const fixture = TestBed.createComponent(QuizHomeComponent);
		fixture.detectChanges();
		expect(fixture.nativeElement.textContent).toContain('ポケモンバートル');
		expect(fixture.nativeElement.textContent).toContain('ポケモン推理');
	});
});
