import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { GameHeaderComponent } from './game-header.component';
import { AudioService } from '../../services/audio.service';

describe('GameHeaderComponent', () => {
	it('shares sound state and provides a labelled return link', () => {
		TestBed.configureTestingModule({ imports: [GameHeaderComponent], providers: [provideRouter([])] });
		const fixture = TestBed.createComponent(GameHeaderComponent);
		const audio = TestBed.inject(AudioService);
		const previous = audio.soundEnabled();
		fixture.detectChanges();
		expect(fixture.nativeElement.querySelector('a[aria-label="クイズ選択に戻る"]')).toBeTruthy();
		fixture.nativeElement.querySelector('button.sound').click();
		expect(audio.soundEnabled()).toBe(!previous);
		audio.setSoundEnabled(previous);
	});
});
