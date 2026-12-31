import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ChartZoomDirective } from './chart-zoom.directive';

@Component({
	standalone: true,
	imports: [ChartZoomDirective],
	template: '<div [pbChartZoom]="open()" style="width:200px;height:200px;overflow:auto" tabindex="0"><div style="width:var(--pb-chart-content-width,100%);height:var(--pb-chart-content-width,100%)"></div></div>'
})
class TestViewport { open = signal(true); }

describe('ChartZoomDirective', () => {
	it('zooms by keyboard and Ctrl-wheel and resets when the viewport closes', () => {
		const fixture = TestBed.createComponent(TestViewport);
		fixture.detectChanges();
		const viewport = fixture.nativeElement.querySelector('div') as HTMLElement;
		const initial = viewport.clientWidth;
		viewport.dispatchEvent(new KeyboardEvent('keydown', { key: '+' }));
		expect(viewport.classList.contains('zoomed')).toBeTrue();
		expect(parseFloat(viewport.style.getPropertyValue('--pb-chart-content-width'))).toBeGreaterThan(initial);
		const previous = parseFloat(viewport.style.getPropertyValue('--pb-chart-content-width'));
		viewport.dispatchEvent(new WheelEvent('wheel', { deltaY: -100, ctrlKey: true, cancelable: true }));
		expect(parseFloat(viewport.style.getPropertyValue('--pb-chart-content-width'))).toBeGreaterThan(previous);
		fixture.componentInstance.open.set(false);
		fixture.detectChanges();
		expect(viewport.classList.contains('zoomed')).toBeFalse();
		expect(viewport.style.getPropertyValue('--pb-chart-content-width')).toBe('');
		fixture.destroy();
	});

	it('recognizes a pinch whose fingers start on separate descendants', () => {
		const fixture = TestBed.createComponent(TestViewport);
		fixture.detectChanges();
		const viewport = fixture.nativeElement.querySelector('div') as HTMLElement;
		const child = viewport.firstElementChild!;
		const touch = (identifier: number, x: number, target: EventTarget) => new Touch({ identifier, target, clientX: x, clientY: 50 });
		const first = touch(1, 40, viewport);
		const second = touch(2, 60, child);
		viewport.dispatchEvent(new TouchEvent('touchstart', { touches: [first, second], targetTouches: [first], bubbles: true }));
		const moved = [touch(1, 20, viewport), touch(2, 80, child)];
		viewport.dispatchEvent(new TouchEvent('touchmove', { touches: moved, targetTouches: [moved[0]], bubbles: true, cancelable: true }));
		expect(viewport.classList.contains('zoomed')).toBeTrue();
		fixture.destroy();
	});
});
