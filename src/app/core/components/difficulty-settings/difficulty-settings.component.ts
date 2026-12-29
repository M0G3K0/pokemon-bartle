import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ButtonComponent } from '../button/button.component';
import { ModalComponent } from '../modal/modal.component';

export interface DifficultyOption { id: string; title: string; description: string; }

@Component({
	selector: 'pb-difficulty-settings',
	standalone: true,
	imports: [ButtonComponent, ModalComponent],
	template: `
		<pb-modal [isOpen]="isOpen" title="Settings" [showFooter]="true" (close)="cancel()">
			<div class="modal-content">
				@if (confirmation) {
					<p role="status">現在の問題の回答とメモが消えます。新しい問題を始めますか？</p>
					<button pb-button type="button" color="secondary" (click)="confirmation = null">戻る</button>
					<button pb-button type="button" color="primary" (click)="confirm()">新しい問題を始める</button>
				} @else {
				<h3 class="settings-section-title">Difficulty</h3>
				<div class="settings-options" role="group" aria-label="Difficulty">
					@for (option of options; track option.id) {
						<button type="button" class="difficulty-card" [class.selected]="selectedId === option.id"
							[attr.aria-pressed]="selectedId === option.id" [attr.data-track-name]="'select-difficulty-' + option.id" (click)="optionSelected.emit(option.id)">
							<div><div class="difficulty-title">{{ option.title }}</div><div class="difficulty-desc">{{ option.description }}</div></div>
						</button>
					}
				</div>
				<button pb-button type="button" color="secondary" pattern="outline" data-track-name="new-problem" (click)="request('reset')">新しい問題</button>
				}
			</div>
			<div footer class="modal-footer">
				<button pb-button type="button" color="secondary" pattern="filled" data-track-name="cancel-settings" (click)="cancel()">Cancel</button>
				@if (!confirmation) { <button pb-button type="button" color="primary" pattern="filled" data-track-name="apply-settings" (click)="request('apply')">Apply</button> }
			</div>
		</pb-modal>`,
	styleUrl: './difficulty-settings.component.scss'
})
export class DifficultySettingsComponent {
	@Input() isOpen = false;
	@Input({ required: true }) options: readonly DifficultyOption[] = [];
	@Input({ required: true }) selectedId = '';
	@Input() currentId = '';
	@Input() hasProgress = false;
	@Output() optionSelected = new EventEmitter<string>();
	@Output() cancelled = new EventEmitter<void>();
	@Output() applied = new EventEmitter<void>();
	@Output() resetRequested = new EventEmitter<void>();
	confirmation: 'apply' | 'reset' | null = null;
	cancel(): void { this.confirmation = null; this.cancelled.emit(); }
	request(action: 'apply' | 'reset'): void {
		if (this.hasProgress && (action === 'reset' || this.selectedId !== this.currentId)) this.confirmation = action;
		else this.execute(action);
	}
	confirm(): void { if (this.confirmation) this.execute(this.confirmation); this.confirmation = null; }
	private execute(action: 'apply' | 'reset'): void {
		this.confirmation = null;
		if (action === 'apply') this.applied.emit(); else this.resetRequested.emit();
	}
}
