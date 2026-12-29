import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ButtonComponent } from '../button/button.component';
import { IconComponent } from '../icon/icon.component';
import { ModalComponent } from '../modal/modal.component';

@Component({
	selector: 'pb-new-problem',
	standalone: true,
	imports: [ButtonComponent, IconComponent, ModalComponent],
	template: `
		<button pb-button color="secondary" pattern="ghost" class="new-problem-action" type="button" data-track-name="new-problem" (click)="request()">
			<pb-icon name="restart" size="sm" aria-hidden="true"></pb-icon> 問題をかえる
		</button>
		<pb-modal [isOpen]="confirmOpen" title="問題をかえる" [showFooter]="true" (close)="cancel()">
			<p>今の問題の進行状況が消えます。別の問題にしますか？</p>
			<div footer class="confirmation-actions">
				<button pb-button type="button" color="secondary" (click)="cancel()" data-track-name="cancel-new-problem">やめる</button>
				<button pb-button type="button" color="primary" (click)="confirm()" data-track-name="confirm-new-problem">かえる</button>
			</div>
		</pb-modal>`,
	styleUrl: './new-problem.component.scss'
})
export class NewProblemComponent {
	@Input() hasProgress = false;
	@Output() resetRequested = new EventEmitter<void>();
	confirmOpen = false;
	request(): void {
		if (this.hasProgress) this.confirmOpen = true;
		else this.resetRequested.emit();
	}
	cancel(): void { this.confirmOpen = false; }
	confirm(): void {
		if (!this.confirmOpen) return;
		this.confirmOpen = false;
		this.resetRequested.emit();
	}
}
