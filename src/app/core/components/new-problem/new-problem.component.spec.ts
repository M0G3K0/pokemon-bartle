import { TestBed } from '@angular/core/testing';
import { NewProblemComponent } from './new-problem.component';

describe('NewProblemComponent', () => {
	it('labels the action with a decorative flag and an explicit verb', () => {
		const fixture = TestBed.createComponent(NewProblemComponent);
		fixture.detectChanges();
		const button = fixture.nativeElement.querySelector('.new-problem-action');
		expect(button.textContent.trim()).toBe('降参する');
		expect(button.querySelector('pb-icon').getAttribute('aria-hidden')).toBe('true');
		expect(button.querySelector('img').getAttribute('src')).toContain('flag.svg');
	});
	it('requires confirmation even without guesses', () => {
		const fixture = TestBed.createComponent(NewProblemComponent);
		const component = fixture.componentInstance;
		spyOn(component.surrenderRequested, 'emit');
		component.request();
		expect(component.confirmOpen).toBeTrue();
		expect(component.surrenderRequested.emit).not.toHaveBeenCalled();
		component.confirm();
		expect(component.surrenderRequested.emit).toHaveBeenCalledTimes(1);
	});
	it('keeps progress on cancellation and changes only after an explicit confirmation', () => {
		const fixture = TestBed.createComponent(NewProblemComponent);
		const component = fixture.componentInstance;
		spyOn(component.surrenderRequested, 'emit');
		component.request();
		expect(component.confirmOpen).toBeTrue();
		component.cancel(); component.confirm();
		expect(component.surrenderRequested.emit).not.toHaveBeenCalled();
		component.request(); component.confirm(); component.confirm();
		expect(component.surrenderRequested.emit).toHaveBeenCalledTimes(1);
	});
});
