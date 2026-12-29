import { Injectable } from '@angular/core';

/** Stores independent game snapshots. Storage can be unavailable in private or restricted contexts. */
@Injectable({ providedIn: 'root' })
export class GameStorageService {
	private readonly version = 1;
	read<T>(game: 'type' | 'pokemon', validate: (value: unknown) => T | null): T | null {
		try {
			const raw = localStorage.getItem(`pokemon-bartle:${game}`);
			if (!raw) return null;
			const envelope: unknown = JSON.parse(raw);
			if (!envelope || typeof envelope !== 'object' || !('version' in envelope) || envelope.version !== this.version || !('data' in envelope)) return null;
			return validate(envelope.data);
		} catch { return null; }
	}
	write(game: 'type' | 'pokemon', data: unknown): void {
		try { localStorage.setItem(`pokemon-bartle:${game}`, JSON.stringify({ version: this.version, data })); }
		catch { /* Continue playing when storage is unavailable. */ }
	}
}
