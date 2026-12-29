import { TestBed } from '@angular/core/testing';
import { GameStorageService } from './game-storage.service';
import { AudioService } from './audio.service';

describe('GameStorageService', () => {
	it('isolates game keys and rejects malformed and old envelopes', () => {
		const store = TestBed.inject(GameStorageService);
		store.write('type', { count: 1 });
		store.write('pokemon', { count: 2 });
		const valid = (value: unknown) => value as { count: number };
		expect(store.read('type', valid)?.count).toBe(1);
		expect(store.read('pokemon', valid)?.count).toBe(2);
		localStorage.setItem('pokemon-bartle:type', '{');
		expect(store.read('type', valid)).toBeNull();
		localStorage.setItem('pokemon-bartle:type', JSON.stringify({ version: 0, data: {} }));
		expect(store.read('type', valid)).toBeNull();
	});
	it('continues when storage is unavailable', () => {
		const store = TestBed.inject(GameStorageService);
		spyOn(Storage.prototype, 'getItem').and.throwError('blocked');
		spyOn(Storage.prototype, 'setItem').and.throwError('blocked');
		expect(store.read('type', () => true)).toBeNull();
		expect(() => store.write('type', {})).not.toThrow();
		const audio = TestBed.inject(AudioService);
		expect(() => audio.setSoundEnabled(false)).not.toThrow();
	});
});
