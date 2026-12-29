import { TestBed } from '@angular/core/testing';
import { EffectivenessRowComponent } from './effectiveness-row.component';

describe('EffectivenessRowComponent', () => {
	it('shows its multiplier', () => {
		const fixture = TestBed.createComponent(EffectivenessRowComponent);
		fixture.componentInstance.multiplier = 0.5;
		fixture.detectChanges();
		expect(fixture.nativeElement.textContent).toContain('×0.5');
	});
});
