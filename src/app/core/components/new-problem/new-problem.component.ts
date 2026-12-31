import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ButtonComponent } from '../button/button.component';
import { IconComponent } from '../icon/icon.component';
import { ModalComponent } from '../modal/modal.component';

@Component({
	selector: 'pb-new-problem',
	standalone: true,
	imports: [ButtonComponent, IconComponent, ModalComponent],
	template: `
		<button pb-button color="secondary" pattern="ghost" class="new-problem-action" type="button" data-track-name="new-problem" [attr.disabled]="disabled ? '' : null" (click)="request()">
			<pb-icon name="flag" size="sm" aria-hidden="true"></pb-icon> 降参する
		</button>
		<pb-modal [isOpen]="confirmOpen" title="降参" [showFooter]="true" (close)="cancel()">
			<p>降参して正解を見ますか？</p>
			<div footer class="confirmation-actions">
				<button pb-button type="button" color="secondary" (click)="cancel()" data-track-name="cancel-new-problem">やめる</button>
				<button pb-button type="button" color="primary" (click)="confirm()" data-track-name="confirm-new-problem">降参する</button>
			</div>
		</pb-modal>`,
	styleUrl: './new-problem.component.scss'
})
export class NewProblemComponent {
	@Input() disabled = false;
	@Output() surrenderRequested = new EventEmitter<void>();
	confirmOpen = false;
	request(): void {
		if (!this.disabled) this.confirmOpen = true;
	}
	cancel(): void { this.confirmOpen = false; }
	confirm(): void {
		if (!this.confirmOpen) return;
		this.confirmOpen = false;
		this.surrenderRequested.emit();
	}
}
