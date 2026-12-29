import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { GameHeaderComponent } from './game-header.component';
import { AudioService } from '../../services/audio.service';

describe('GameHeaderComponent', () => {
	it('shares sound state and provides a labelled game switcher', () => {
		TestBed.configureTestingModule({ imports: [GameHeaderComponent], providers: [provideRouter([])] });
		const fixture = TestBed.createComponent(GameHeaderComponent);
		const audio = TestBed.inject(AudioService);
		const previous = audio.soundEnabled();
		fixture.detectChanges();
		expect(fixture.nativeElement.querySelector('button[aria-label="クイズ選択"]')).toBeTruthy();
		expect(fixture.nativeElement.querySelector('button[aria-label="クイズ選択"] img').getAttribute('alt')).toBe('quiz-menu');
		expect(fixture.nativeElement.querySelectorAll('.game-menu a').length).toBe(3);
		expect(fixture.nativeElement.querySelector('.sound span').textContent).toBe('Sound');
		expect(fixture.nativeElement.querySelector('pb-global-header').getAttribute('title')).toBeNull();
		expect(fixture.nativeElement.querySelector('pb-icon-button[aria-label="Help"]').getAttribute('title')).toBe('How to Play');
		fixture.nativeElement.querySelector('pb-switch[role="switch"]').click();
		expect(audio.soundEnabled()).toBe(!previous);
		audio.setSoundEnabled(previous);
	});
});
