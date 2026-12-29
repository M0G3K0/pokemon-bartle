import { TestBed } from '@angular/core/testing';
import { GameCreditsComponent } from './game-credits.component';

describe('GameCreditsComponent', () => {
	it('includes the shared rights statement and sprite source', () => {
		const fixture = TestBed.createComponent(GameCreditsComponent);
		fixture.detectChanges();
		expect(fixture.nativeElement.textContent).toContain('Pokémon Game Sound Library');
		expect(fixture.nativeElement.textContent).toContain('PokéAPI Sprites');
		expect(fixture.nativeElement.textContent).toContain('ファンサイト');
		fixture.destroy();
	});
});
