import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ClipboardService {
	async copy(text: string): Promise<boolean> {
		if (navigator.clipboard) {
			try {
				await navigator.clipboard.writeText(text);
				return true;
			} catch {
				// This can fail in a non-secure context or embedded browser.
			}
		}
		const input = document.createElement('textarea');
		input.value = text;
		input.style.position = 'fixed';
		input.style.left = '-9999px';
		input.style.top = '0';
		const previous = document.activeElement;
		// An open modal makes everything outside it inert.
		const parent = document.querySelector('dialog[open]') ?? document.body;
		parent.append(input);
		try {
			input.focus({ preventScroll: true });
			input.select();
			return document.execCommand('copy');
		} catch {
			return false;
		} finally {
			input.remove();
			if (previous instanceof HTMLElement) previous.focus({ preventScroll: true });
		}
	}
}
