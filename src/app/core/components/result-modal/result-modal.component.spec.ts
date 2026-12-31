import { TestBed } from '@angular/core/testing';
import { ResultModalComponent } from './result-modal.component';

describe('ResultModalComponent', () => {
	it('shows the same result actions and optional share action', () => {
		const fixture = TestBed.createComponent(ResultModalComponent);
		fixture.componentRef.setInput('won', true);
		fixture.componentRef.setInput('shareEnabled', true);
		fixture.detectChanges();
		expect(fixture.nativeElement.querySelector('.result-title').textContent).toBe('YOU WIN!');
		expect(fixture.nativeElement.querySelector('.result-close').getAttribute('data-track-name')).toBe('close-result');
		expect(fixture.nativeElement.querySelectorAll('.result-btn').length).toBe(2);
		fixture.componentRef.setInput('won', false);
		fixture.componentRef.setInput('shareEnabled', false);
		fixture.detectChanges();
		expect(fixture.nativeElement.querySelector('.result-title').textContent).toBe('GAME OVER');
		expect(fixture.nativeElement.querySelectorAll('.result-btn').length).toBe(1);
	});
});
