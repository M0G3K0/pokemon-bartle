import { TestBed } from '@angular/core/testing';
import { FeedbackCellComponent } from './feedback-cell.component';

describe('FeedbackCellComponent', () => {
	it('exposes near and direction without relying on color', () => {
		const fixture = TestBed.createComponent(FeedbackCellComponent);
		fixture.componentInstance.state = 'yellow';
		fixture.componentInstance.value = '220';
		fixture.componentInstance.label = '合計種族値';
		fixture.componentInstance.direction = 'up';
		fixture.detectChanges();
		expect(fixture.nativeElement.querySelector('pb-icon img').getAttribute('src')).toContain('arrow-up.svg');
		expect(fixture.nativeElement.textContent).not.toContain('△');
		expect(fixture.nativeElement.querySelector('.feedback').getAttribute('aria-label')).toContain('近い、正解はより大きい');
	});
});
