import { TestBed } from '@angular/core/testing';
import { ClipboardService } from './clipboard.service';

describe('ClipboardService', () => {
	it('copies using the modern clipboard API when available', async () => {
		const clipboard = TestBed.inject(ClipboardService);
		if (!navigator.clipboard) return;
		const write = spyOn(navigator.clipboard, 'writeText').and.returnValue(Promise.resolve());
		expect(await clipboard.copy('Pokémon Bartle')).toBeTrue();
		expect(write).toHaveBeenCalledWith('Pokémon Bartle');
	});
});
