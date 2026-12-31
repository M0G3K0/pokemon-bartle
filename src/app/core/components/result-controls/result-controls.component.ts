import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ButtonComponent } from '../button/button.component';

@Component({
	selector: 'pb-result-controls', standalone: true, imports: [ButtonComponent],
	template: `<button pb-button type="button" color="secondary" data-track-name="view-result" (click)="view.emit()">結果を見る</button><button pb-button type="button" color="primary" data-track-name="next-problem" (click)="next.emit()">次の問題へ</button>`,
	styles: [`:host { display: flex; gap: var(--pb-spacing-sm); } button { flex: 1; min-height: var(--pb-control-height); }`]
})
export class ResultControlsComponent {
	@Output() view = new EventEmitter<void>();
	@Output() next = new EventEmitter<void>();
}

@Component({ selector: 'pb-result-status', standalone: true, template: `<p role="status">{{ won ? 'WIN!' : 'GAME OVER' }}</p>`, styles: [`:host { display: flex; justify-content: flex-end; min-height: 32px; align-items: center; } p { font-family: var(--pb-font-display); font-size: var(--pb-font-size-body-sm); color: var(--pb-text-secondary); }`] })
export class ResultStatusComponent { @Input() won = false; }
