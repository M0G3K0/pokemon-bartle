import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AudioService } from '../../services/audio.service';
import { GlobalHeaderComponent } from '../global-header/global-header.component';
import { IconButtonComponent } from '../icon-button/icon-button.component';
import { IconComponent } from '../icon/icon.component';
import { SwitchComponent } from '../switch/switch.component';

@Component({
	selector: 'pb-game-header',
	standalone: true,
	imports: [RouterLink, GlobalHeaderComponent, IconButtonComponent, IconComponent, SwitchComponent],
	template: `
		<pb-global-header title="Pokémon Bartle" variant="sticky" [compact]="true">
			<a leading routerLink="/" class="back" aria-label="クイズ選択" title="クイズ選択" [attr.aria-current]="home ? 'page' : null" data-track-name="back-to-quiz-home">
				<pb-icon name="quiz-menu" size="sm" aria-hidden="true"></pb-icon>
			</a>
			<div actions class="actions">
				@if (reference) {
					<pb-icon-button icon="reference" label="Reference" tooltip="履歴・相性表" size="s" (action)="openReference.emit()"></pb-icon-button>
				}
				<div class="sound">
					<span [style.opacity]="audio.soundEnabled() ? '1' : '0.5'">Sound</span>
					<pb-switch size="sm" [compact]="true" accessibleLabel="Sound" [attr.title]="audio.soundEnabled() ? 'Sound: ON' : 'Sound: OFF'" [checked]="audio.soundEnabled()" (checkedChange)="setSound($event)" data-track-name="toggle-sound"></pb-switch>
				</div>
				@if (!home) {
					<pb-icon-button icon="help-circle" label="Help" tooltip="How to Play" size="s" (action)="openHelp.emit()"></pb-icon-button>
					<pb-icon-button icon="settings" label="Settings" tooltip="Difficulty settings" size="s" (action)="openSettings.emit()"></pb-icon-button>
				}
			</div>
		</pb-global-header>`,
	styleUrl: './game-header.component.scss'
})
export class GameHeaderComponent {
	readonly audio = inject(AudioService);
	@Input() reference = false;
	@Input() home = false;
	@Output() openHelp = new EventEmitter<void>();
	@Output() openSettings = new EventEmitter<void>();
	@Output() openReference = new EventEmitter<void>();
	setSound(enabled: boolean): void {
		this.audio.setSoundEnabled(enabled);
		if (!enabled) this.audio.stopWinSound();
	}
}
