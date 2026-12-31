import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AudioService } from '../../services/audio.service';
import { GlobalHeaderComponent } from '../global-header/global-header.component';
import { IconButtonComponent } from '../icon-button/icon-button.component';
import { IconComponent } from '../icon/icon.component';
import { SwitchComponent } from '../switch/switch.component';
import { ChipComponent } from '../chip/chip.component';
import { GAME_BRAND, GAME_NAMES } from '../../game-brand';

@Component({
	selector: 'pb-game-header',
	standalone: true,
	imports: [RouterLink, RouterLinkActive, GlobalHeaderComponent, IconButtonComponent, IconComponent, SwitchComponent, ChipComponent],
	template: `
		<pb-global-header [title]="brand" variant="sticky" [compact]="true">
			<nav leading class="game-nav" aria-label="ゲーム切り替え">
				<button #menuButton type="button" class="back" aria-label="クイズ選択" title="クイズ選択" popovertarget="game-switcher" aria-controls="game-switcher"
					data-track-name="open-game-switcher" (click)="placeMenu(menuButton, menu)">
					<pb-icon name="quiz-menu" size="md" aria-hidden="true"></pb-icon>
				</button>
				<div #menu id="game-switcher" class="game-menu" popover="auto">
					<a class="home-link" routerLink="/" routerLinkActive="current" [routerLinkActiveOptions]="{ exact: true }" ariaCurrentWhenActive="page" (click)="menu.hidePopover()" data-track-name="switch-to-home">
						<pb-icon name="home" size="sm" aria-hidden="true"></pb-icon><span>ホーム</span>
					</a>
					<div class="menu-games">
						<a class="game-link" routerLink="/bartle" routerLinkActive="current" [routerLinkActiveOptions]="{ exact: true }" ariaCurrentWhenActive="page" (click)="menu.hidePopover()" data-track-name="switch-to-bartle">
							<span class="menu-art" aria-hidden="true"><pb-label-chip type="fire" [iconOnly]="true" size="s"></pb-label-chip><span>?</span></span>
							<span>{{ gameNames.type }}</span>
						</a>
						<a class="game-link" routerLink="/pokemon-guess" routerLinkActive="current" [routerLinkActiveOptions]="{ exact: true }" ariaCurrentWhenActive="page" (click)="menu.hidePopover()" data-track-name="switch-to-pokemon-guess">
							<span class="menu-art pokemon-menu-art" aria-hidden="true"><span class="menu-silhouette"><img src="https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/25.png" width="48" height="48" alt="" referrerpolicy="no-referrer"></span><span>?</span></span>
							<span>{{ gameNames.pokemon }}</span>
						</a>
					</div>
				</div>
			</nav>
			<div actions class="actions">
				@if (reference) {
					<pb-icon-button icon="reference" [label]="referenceLabel" [tooltip]="referenceTooltip" size="m" (action)="openReference.emit()"></pb-icon-button>
				}
				@if (!home) {
					<pb-icon-button icon="help-circle" label="Help" tooltip="How to Play" size="m" (action)="openHelp.emit()"></pb-icon-button>
					<pb-icon-button icon="settings" label="Settings" tooltip="Difficulty settings" size="m" (action)="openSettings.emit()"></pb-icon-button>
				}
				<div class="sound">
					<span>Sound</span>
					<pb-switch size="sm" [compact]="true" accessibleLabel="Sound" [attr.title]="audio.soundEnabled() ? 'Sound: ON' : 'Sound: OFF'" [checked]="audio.soundEnabled()" (checkedChange)="setSound($event)" data-track-name="toggle-sound"></pb-switch>
				</div>
			</div>
		</pb-global-header>`,
	styleUrl: './game-header.component.scss'
})
export class GameHeaderComponent {
	readonly brand = GAME_BRAND;
	readonly gameNames = GAME_NAMES;
	readonly audio = inject(AudioService);
	@Input() reference = false;
	@Input() referenceLabel = 'Reference';
	@Input() referenceTooltip = '履歴・相性表';
	@Input() home = false;
	@Output() openHelp = new EventEmitter<void>();
	@Output() openSettings = new EventEmitter<void>();
	@Output() openReference = new EventEmitter<void>();
	placeMenu(button: HTMLButtonElement, menu: HTMLElement): void {
		const rect = button.getBoundingClientRect();
		menu.style.setProperty('--pb-menu-top', rect.bottom + 'px');
		menu.style.setProperty('--pb-menu-left', rect.left + 'px');
	}
	setSound(enabled: boolean): void {
		this.audio.setSoundEnabled(enabled);
		if (!enabled) this.audio.stopWinSound();
	}
}
