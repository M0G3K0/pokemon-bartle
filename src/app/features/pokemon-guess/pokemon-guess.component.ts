import { Component, OnDestroy, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonComponent } from '../../core/components/button/button.component';
import { CardComponent } from '../../core/components/card/card.component';
import { ChipComponent } from '../../core/components/chip/chip.component';
import { GlobalHeaderComponent } from '../../core/components/global-header/global-header.component';
import { IconComponent } from '../../core/components/icon/icon.component';
import { IconButtonComponent } from '../../core/components/icon-button/icon-button.component';
import { ModalComponent } from '../../core/components/modal/modal.component';
import { FeedbackCellComponent } from '../../core/components/feedback-cell/feedback-cell.component';
import { EffectivenessRowComponent } from '../../core/components/effectiveness-row/effectiveness-row.component';
import { FormFieldComponent } from '../../core/components/form-field/form-field.component';
import { ALL_TYPES, GameEngineService, PokemonType } from '../../core/services/game-engine.service';
import data from './pokemon-candidate.json';
import { GAME_LIMITS, Pokemon, choosePokemon, effectivenessHints, judgeGuess, startGame, submitGuess } from './pokemon-guess';

const SECOND_MS = 1000;
const MINUTE_SECONDS = 60;
const TIME_DIGITS = 2;
const QUADRUPLE = 4;
const DOUBLE = 2;
const HALF = 0.5;
const QUARTER = 0.25;
const KANA_OFFSET = 0x60;
function normalizeName(value: string): string {
	return value.trim().normalize('NFKC').toLocaleLowerCase().replace(/[\u3041-\u3096]/g, char => String.fromCharCode(char.charCodeAt(0) + KANA_OFFSET));
}
const labels: Record<PokemonType, string> = {
	normal: 'ノーマル', fire: 'ほのお', water: 'みず', electric: 'でんき', grass: 'くさ', ice: 'こおり',
	fighting: 'かくとう', poison: 'どく', ground: 'じめん', flying: 'ひこう', psychic: 'エスパー', bug: 'むし',
	rock: 'いわ', ghost: 'ゴースト', dragon: 'ドラゴン', dark: 'あく', steel: 'はがね', fairy: 'フェアリー'
};

@Component({
	selector: 'pb-pokemon-guess', standalone: true,
	imports: [RouterLink, ButtonComponent, CardComponent, ChipComponent, GlobalHeaderComponent, IconComponent, IconButtonComponent, ModalComponent, FeedbackCellComponent, EffectivenessRowComponent, FormFieldComponent],
	templateUrl: './pokemon-guess.component.html', styleUrl: './pokemon-guess.component.scss'
})
export class PokemonGuessComponent implements OnDestroy {
	private readonly engine = inject(GameEngineService);
	readonly pool = data as Pokemon[];
	readonly limit = signal<typeof GAME_LIMITS[number]>(GAME_LIMITS[1]);
	readonly state = signal(startGame(choosePokemon(this.pool), this.limit(), Date.now()));
	readonly query = signal('');
	readonly selection = signal<number | null>(null);
	readonly settingsOpen = signal(false);
	readonly helpOpen = signal(false);
	readonly pendingLimit = signal<typeof GAME_LIMITS[number]>(GAME_LIMITS[1]);
	readonly announcement = signal('');
	readonly clock = signal(Date.now());
	private readonly timer = setInterval(() => this.clock.set(Date.now()), SECOND_MS);
	readonly groups = computed(() => effectivenessHints(this.state().answer, this.engine));
	readonly multipliers = [QUADRUPLE, DOUBLE, HALF, QUARTER, 0];
	readonly types = ALL_TYPES;
	readonly matches = computed(() => {
		const query = normalizeName(this.query());
		if (!query) return [];
		const used = new Set(this.state().guesses.map(item => item.id));
		return this.pool.filter(item => !used.has(item.id) && normalizeName(item.name).includes(query));
	});
	readonly elapsed = computed(() => {
		const state = this.state();
		const seconds = Math.max(0, Math.floor(((state.finishedAt ?? this.clock()) - state.startedAt) / SECOND_MS));
		return `${Math.floor(seconds / MINUTE_SECONDS)}:${String(seconds % MINUTE_SECONDS).padStart(TIME_DIGITS, '0')}`;
	});
	readonly judge = judgeGuess;

	ngOnDestroy(): void { clearInterval(this.timer); }
	label(type: PokemonType | undefined): string { return type ? labels[type] : 'なし'; }
	updateQuery(value: string): void { this.query.set(value); this.selection.set(null); }
	select(value: string): void { this.selection.set(value ? Number(value) : null); }
	openSettings(): void { this.pendingLimit.set(this.limit()); this.settingsOpen.set(true); }
	applySettings(): void {
		const changed = this.limit() !== this.pendingLimit();
		this.limit.set(this.pendingLimit());
		this.settingsOpen.set(false);
		if (changed) this.next();
	}
	next(): void {
		this.state.set(startGame(choosePokemon(this.pool), this.limit(), Date.now()));
		this.query.set(''); this.selection.set(null); this.clock.set(Date.now());
		this.announcement.set('新しい問題を始めました');
		this.focus('search');
	}
	submit(): void {
		const selected = this.matches().find(item => item.id === this.selection());
		if (!selected) return;
		this.state.update(state => submitGuess(state, selected, Date.now()));
		this.query.set(''); this.selection.set(null);
		const state = this.state();
		if (state.status === 'playing') {
			this.announcement.set(`${selected.name}は不正解。残り${state.limit - state.guesses.length}回`);
			this.focus('search');
		} else {
			this.announcement.set('');
			this.focus('result-title');
		}
	}
	private focus(id: string): void { setTimeout(() => document.getElementById(id)?.focus()); }
}
