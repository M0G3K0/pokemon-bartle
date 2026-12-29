import { TestBed } from '@angular/core/testing';
import { NewProblemComponent } from './new-problem.component';

describe('NewProblemComponent', () => {
	it('changes a pristine problem immediately', () => {
		const fixture = TestBed.createComponent(NewProblemComponent);
		const component = fixture.componentInstance;
		spyOn(component.resetRequested, 'emit');
		component.request();
		expect(component.confirmOpen).toBeFalse();
		expect(component.resetRequested.emit).toHaveBeenCalledTimes(1);
	});
	it('keeps progress on cancellation and changes only after an explicit confirmation', () => {
		const fixture = TestBed.createComponent(NewProblemComponent);
		const component = fixture.componentInstance;
		component.hasProgress = true;
		spyOn(component.resetRequested, 'emit');
		component.request();
		expect(component.confirmOpen).toBeTrue();
		component.cancel(); component.confirm();
		expect(component.resetRequested.emit).not.toHaveBeenCalled();
		component.request(); component.confirm(); component.confirm();
		expect(component.resetRequested.emit).toHaveBeenCalledTimes(1);
	});
});
