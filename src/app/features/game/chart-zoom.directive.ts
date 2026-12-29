import { Directive, ElementRef, Input, OnDestroy, inject } from '@angular/core';

interface Point { x: number; y: number; }
interface Pinch { distance: number; scale: number; anchor: Point; }
const MIN_SCALE = 1;
const MAX_SCALE = 4;
const SCALE_EPSILON = 0.01;
const DOUBLE_TAP_SCALE = 2.5;
const PINCH_POINTERS = 2;
const MIDPOINT_DIVISOR = 2;
const WHEEL_PAGE_MODE = 2;
const WHEEL_LINE_PIXELS = 16;
const WHEEL_SENSITIVITY = 0.006;
const KEY_SCALE_STEP = 1.25;
const TAP_DISTANCE = 24;
const TAP_DELAY = 320;
const DRAG_THRESHOLD = 6;

/**
 * Zoom an overflow viewport independently of the page. One-finger scrolling
 * remains native; two-finger pinch, mouse wheel with Ctrl, double tap/click
 * and keyboard +/- provide alternatives.
 */
@Directive({ selector: '[pbChartZoom]', standalone: true })
export class ChartZoomDirective implements OnDestroy {
	private readonly element = inject(ElementRef<HTMLElement>).nativeElement;
	private readonly listeners = new AbortController();
	private scale = MIN_SCALE;
	private baseWidth = 0;
	private pinch: Pinch | null = null;
	private tapStart: Point | null = null;
	private lastTap: (Point & { time: number }) | null = null;
	private suppressClickUntil = 0;
	private drag: { id: number; point: Point; left: number; top: number; moved: boolean } | null = null;

	@Input('pbChartZoom') set open(value: boolean) { if (!value) this.reset(); }

	constructor() {
		const el = this.element;
		const signal = this.listeners.signal;
		el.addEventListener('wheel', this.onWheel, { passive: false, signal });
		el.addEventListener('touchstart', this.onTouchStart, { passive: true, signal });
		el.addEventListener('touchmove', this.onTouchMove, { passive: false, signal });
		el.addEventListener('touchend', this.onTouchEnd, { passive: false, signal });
		el.addEventListener('touchcancel', this.onTouchCancel, { signal });
		el.addEventListener('dblclick', this.onDoubleClick, { signal });
		el.addEventListener('pointerdown', this.onPointerDown, { signal });
		el.addEventListener('pointermove', this.onPointerMove, { signal });
		el.addEventListener('pointerup', this.onPointerEnd, { signal });
		el.addEventListener('pointercancel', this.onPointerEnd, { signal });
		el.addEventListener('click', this.onClickCapture, { capture: true, signal });
		el.addEventListener('keydown', this.onKey, { signal });
	}

	ngOnDestroy(): void { this.listeners.abort(); }

	reset(): void {
		this.scale = MIN_SCALE;
		this.baseWidth = 0;
		this.pinch = null;
		this.lastTap = null;
		this.tapStart = null;
		this.drag = null;
		this.element.classList.remove('zoomed', 'dragging');
		this.element.style.removeProperty('--pb-chart-content-width');
		this.element.scrollTo(0, 0);
	}

	private local(point: Point): Point {
		const rect = this.element.getBoundingClientRect();
		return { x: point.x - rect.left, y: point.y - rect.top };
	}

	private anchor(point: Point): Point {
		const local = this.local(point);
		return { x: (this.element.scrollLeft + local.x) / this.scale, y: (this.element.scrollTop + local.y) / this.scale };
	}

	private zoomTo(next: number, point: Point, anchor = this.anchor(point)): void {
		const scale = Math.max(MIN_SCALE, Math.min(MAX_SCALE, next));
		if (scale <= MIN_SCALE + SCALE_EPSILON) {
			this.scale = MIN_SCALE;
			this.baseWidth = 0;
			this.element.classList.remove('zoomed');
			this.element.style.removeProperty('--pb-chart-content-width');
			this.element.scrollTo(0, 0);
			return;
		}
		if (!this.baseWidth) this.baseWidth = this.element.clientWidth;
		if (!this.baseWidth) return;
		this.scale = scale;
		this.element.classList.add('zoomed');
		this.element.style.setProperty('--pb-chart-content-width', Math.round(this.baseWidth * scale) + 'px');
		const local = this.local(point);
		this.element.scrollTo(anchor.x * scale - local.x, anchor.y * scale - local.y);
	}

	private toggle(point: Point): void { this.zoomTo(this.scale > MIN_SCALE ? MIN_SCALE : DOUBLE_TAP_SCALE, point); }

	private viewportTouches(event: TouchEvent): Touch[] {
		// Each finger may start on a different table cell. targetTouches only
		// includes touches sharing that individual event target.
		return Array.from(event.touches).filter(touch => this.element.contains(touch.target as Node));
	}

	private midpoint(touches: Touch[]): Point {
		return { x: (touches[0].clientX + touches[1].clientX) / MIDPOINT_DIVISOR, y: (touches[0].clientY + touches[1].clientY) / MIDPOINT_DIVISOR };
	}

	private distance(touches: Touch[]): number {
		return Math.hypot(touches[1].clientX - touches[0].clientX, touches[1].clientY - touches[0].clientY);
	}

	private onTouchStart = (event: TouchEvent): void => {
		const touches = this.viewportTouches(event);
		if (touches.length >= PINCH_POINTERS) {
			const center = this.midpoint(touches);
			this.pinch = { distance: Math.max(1, this.distance(touches)), scale: this.scale, anchor: this.anchor(center) };
			this.tapStart = null;
			this.lastTap = null;
		} else if (touches.length === 1) {
			this.tapStart = { x: touches[0].clientX, y: touches[0].clientY };
		}
	};

	private onTouchMove = (event: TouchEvent): void => {
		const touches = this.viewportTouches(event);
		if (touches.length >= PINCH_POINTERS) {
			if (!this.pinch) {
				const center = this.midpoint(touches);
				this.pinch = { distance: Math.max(1, this.distance(touches)), scale: this.scale, anchor: this.anchor(center) };
			}
			if (event.cancelable) event.preventDefault();
			this.zoomTo(this.pinch.scale * this.distance(touches) / this.pinch.distance, this.midpoint(touches), this.pinch.anchor);
		} else if (this.tapStart && touches.length === 1 &&
			Math.hypot(touches[0].clientX - this.tapStart.x, touches[0].clientY - this.tapStart.y) > DRAG_THRESHOLD) {
			this.tapStart = null;
			this.lastTap = null;
		}
	};

	private onTouchEnd = (event: TouchEvent): void => {
		const touches = this.viewportTouches(event);
		if (this.pinch) {
			if (event.cancelable) event.preventDefault();
			this.suppressClickUntil = Date.now() + TAP_DELAY;
			if (touches.length < PINCH_POINTERS) this.pinch = null;
			this.tapStart = null;
			return;
		}
		if (!this.tapStart || touches.length || !event.changedTouches.length) return;
		const touch = event.changedTouches[0];
		const point = { x: touch.clientX, y: touch.clientY };
		this.tapStart = null;
		const now = Date.now();
		if (this.lastTap && now - this.lastTap.time < TAP_DELAY && Math.hypot(point.x - this.lastTap.x, point.y - this.lastTap.y) < TAP_DISTANCE) {
			if (event.cancelable) event.preventDefault();
			this.suppressClickUntil = now + TAP_DELAY;
			this.lastTap = null;
			this.toggle(point);
		} else {
			this.lastTap = { ...point, time: now };
		}
	};

	private onTouchCancel = (): void => { this.pinch = null; this.tapStart = null; this.lastTap = null; };

	private onWheel = (event: WheelEvent): void => {
		if (!event.ctrlKey && !event.metaKey) return;
		event.preventDefault();
		const delta = event.deltaY * (event.deltaMode === 1 ? WHEEL_LINE_PIXELS : event.deltaMode === WHEEL_PAGE_MODE ? this.element.clientHeight : 1);
		this.zoomTo(this.scale * Math.exp(-delta * WHEEL_SENSITIVITY), { x: event.clientX, y: event.clientY });
	};

	private onDoubleClick = (event: MouseEvent): void => {
		if (Date.now() < this.suppressClickUntil) return;
		event.preventDefault();
		this.toggle({ x: event.clientX, y: event.clientY });
	};

	private onKey = (event: KeyboardEvent): void => {
		if (event.target !== this.element) return;
		const rect = this.element.getBoundingClientRect();
		const point = { x: rect.left + rect.width / MIDPOINT_DIVISOR, y: rect.top + rect.height / MIDPOINT_DIVISOR };
		if (event.key === '+' || event.key === '=') this.zoomTo(this.scale * KEY_SCALE_STEP, point);
		else if (event.key === '-') this.zoomTo(this.scale / KEY_SCALE_STEP, point);
		else if (event.key === '0') this.reset();
		else return;
		event.preventDefault();
	};

	private onPointerDown = (event: PointerEvent): void => {
		if (event.pointerType !== 'mouse' || event.button !== 0 || this.scale === MIN_SCALE) return;
		this.drag = { id: event.pointerId, point: { x: event.clientX, y: event.clientY }, left: this.element.scrollLeft, top: this.element.scrollTop, moved: false };
	};

	private onPointerMove = (event: PointerEvent): void => {
		const drag = this.drag;
		if (!drag || event.pointerId !== drag.id) return;
		if (!(event.buttons & 1)) { this.onPointerEnd(event); return; }
		const dx = event.clientX - drag.point.x;
		const dy = event.clientY - drag.point.y;
		if (!drag.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
		if (!drag.moved) {
			drag.moved = true;
			this.element.setPointerCapture(drag.id);
			this.element.classList.add('dragging');
		}
		this.element.scrollTo(drag.left - dx, drag.top - dy);
		event.preventDefault();
	};

	private onPointerEnd = (event: PointerEvent): void => {
		const drag = this.drag;
		if (!drag || event.pointerId !== drag.id) return;
		if (this.element.hasPointerCapture(drag.id)) this.element.releasePointerCapture(drag.id);
		if (drag.moved) this.suppressClickUntil = Date.now() + TAP_DELAY;
		this.drag = null;
		this.element.classList.remove('dragging');
	};

	private onClickCapture = (event: MouseEvent): void => {
		if (Date.now() >= this.suppressClickUntil) return;
		event.preventDefault();
		event.stopImmediatePropagation();
	};
}
