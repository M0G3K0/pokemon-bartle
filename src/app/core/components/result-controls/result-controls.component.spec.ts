import { TestBed } from '@angular/core/testing';
import { ResultControlsComponent } from './result-controls.component';

describe('ResultControlsComponent', () => {
	it('emits separate view and next actions', () => {
		const fixture = TestBed.createComponent(ResultControlsComponent);
		spyOn(fixture.componentInstance.view, 'emit');
		spyOn(fixture.componentInstance.next, 'emit');
		fixture.detectChanges();
		const buttons = fixture.nativeElement.querySelectorAll('button');
		expect(buttons[0].getAttribute('data-track-name')).toBe('view-result');
		expect(buttons[1].getAttribute('data-track-name')).toBe('next-problem');
		buttons[0].click();
		expect(fixture.componentInstance.view.emit).toHaveBeenCalled();
		expect(fixture.componentInstance.next.emit).not.toHaveBeenCalled();
		buttons[1].click();
		expect(fixture.componentInstance.next.emit).toHaveBeenCalled();
	});
});
