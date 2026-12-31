import { Component, OnDestroy, computed, inject, signal } from '@angular/core';
import { ButtonComponent } from '../../core/components/button/button.component';
import { CardComponent } from '../../core/components/card/card.component';
import { ChipComponent } from '../../core/components/chip/chip.component';
import { GameHeaderComponent } from '../../core/components/game-header/game-header.component';
import { DifficultySettingsComponent } from '../../core/components/difficulty-settings/difficulty-settings.component';
import { NewProblemComponent } from '../../core/components/new-problem/new-problem.component';
import { AudioService } from '../../core/services/audio.service';
import { ModalComponent } from '../../core/components/modal/modal.component';
import { ResultModalComponent } from '../../core/components/result-modal/result-modal.component';
import { ResultControlsComponent, ResultStatusComponent } from '../../core/components/result-controls/result-controls.component';
import { FeedbackCellComponent } from '../../core/components/feedback-cell/feedback-cell.component';
import { EffectivenessRowComponent } from '../../core/components/effectiveness-row/effectiveness-row.component';
import { SearchComboboxComponent } from '../../core/components/search-combobox/search-combobox.component';
import { GameEngineService, PokemonType } from '../../core/services/game-engine.service';
import { ClipboardService } from '../../core/services/clipboard.service';
import { GameStorageService } from '../../core/services/game-storage.service';
import { ToastComponent } from '../../core/components/toast/toast.component';
import { GameCreditsComponent } from '../../core/components/game-credits/game-credits.component';
import { CalloutComponent } from '../../core/components/callout/callout.component';
import { TypeChartComponent } from '../../core/components/type-chart/type-chart.component';
import { GAME_BRAND, GAME_NAMES, GAME_ROUTES, GAME_SHARE_ORIGIN } from '../../core/game-brand';
import data from './pokemon-candidate.json';
import { Colour, GAME_LIMITS, GameState, Pokemon, choosePokemon, effectivenessHints, judgeGuess, playablePokemon, startGame, submitGuess, surrenderGame } from './pokemon-guess';

const QUADRUPLE = 4;
const DOUBLE = 2;
const HALF = 0.5;
const QUARTER = 0.25;
const KANA_OFFSET = 0x60;
function normalizeName(value: string): string {
	return value.trim().normalize('NFKC').toLocaleLowerCase().replace(/[\u3041-\u3096]/g, char => String.fromCharCode(char.charCodeAt(0) + KANA_OFFSET)).replace(/[\s()・]/g, '');
}

export function displayPokemonName(name: string): string {
	const regional = name.match(/^(.+?)（(アローラ|ガラル|ヒスイ|パルデア)のすがた(?:・(.+))?）$/);
	if (regional) {
		const [, base, region, form] = regional;
		return region + base + (form ? '（' + form + '）' : '');
	}
	return name.replace(/のすがた(?=[）・])/g, '');
}

function formLabel(pokemon: Pokemon): string {
	const suffix = pokemon.name.slice(pokemon.baseName.length).replace(/^（|）$/g, '');
	return suffix.replace(/(?:のすがた|スタイル|フォルム|タイプ)$/g, '') || '通常';
}

function pokemonNames(pokemon: Pokemon): string[] {
	const compact = displayPokemonName(pokemon.name);
	const label = formLabel(pokemon);
	const aliases = [pokemon.name, compact];
	if (pokemon.name !== pokemon.baseName) {
		aliases.push(pokemon.baseName + label, compact.replace(/(?:スタイル|フォルム|タイプ|のすがた)）?$/g, ''));
		if (label.endsWith(pokemon.baseName)) aliases.push(label, pokemon.baseName + label.slice(0, -pokemon.baseName.length));
	} else {
		aliases.push(pokemon.baseName + '通常');
	}
	return aliases.map(normalizeName);
}
const labels: Record<PokemonType, string> = {
	normal: 'ノーマル', fire: 'ほのお', water: 'みず', electric: 'でんき', grass: 'くさ', ice: 'こおり',
	fighting: 'かくとう', poison: 'どく', ground: 'じめん', flying: 'ひこう', psychic: 'エスパー', bug: 'むし',
	rock: 'いわ', ghost: 'ゴースト', dragon: 'ドラゴン', dark: 'あく', steel: 'はがね', fairy: 'フェアリー'
};

@Component({
	selector: 'pb-pokemon-guess', standalone: true,
	imports: [ResultControlsComponent, ResultStatusComponent, ButtonComponent, CardComponent, ChipComponent, GameHeaderComponent, DifficultySettingsComponent, NewProblemComponent, ModalComponent, ResultModalComponent, FeedbackCellComponent, EffectivenessRowComponent, SearchComboboxComponent, ToastComponent, GameCreditsComponent, CalloutComponent, TypeChartComponent],
	templateUrl: './pokemon-guess.component.html', styleUrl: './pokemon-guess.component.scss'
})
export class PokemonGuessComponent implements OnDestroy {
	private readonly engine = inject(GameEngineService);
	private readonly audio = inject(AudioService);
	private readonly clipboard = inject(ClipboardService);
	private readonly storage = inject(GameStorageService);
	readonly toastMessage = signal<string | null>(null);
	readonly toastType = signal<'success' | 'error'>('success');
	readonly pool = data as Pokemon[];
	readonly newGamePool = playablePokemon(this.pool);
	private readonly legacyRules = signal(false);
	private readonly candidates = computed(() => this.legacyRules() ? this.pool : this.newGamePool);
	readonly helpAnswer = this.pool.find(item => item.slug === 'flygon');
	readonly helpGroups = this.helpAnswer ? effectivenessHints(this.helpAnswer, this.engine) : null;
	readonly helpExamples = ['garchomp', 'trapinch', 'noivern'].flatMap(slug => {
		const guess = this.pool.find(item => item.slug === slug);
		const answer = this.helpAnswer;
		return guess && answer ? [{ guess, answer, result: judgeGuess(answer, guess) }] : [];
	});
	readonly limit = signal<typeof GAME_LIMITS[number]>(GAME_LIMITS[0]);
	readonly state = signal(this.initialState());
	readonly resultOpen = signal(this.state().status !== 'playing');
	closeResult(): void {
		this.resultOpen.set(false);
		this.audio.stopWinSound();
		setTimeout(() => document.querySelector<HTMLButtonElement>('pb-result-controls button')?.focus());
	}
	readonly query = signal('');
	readonly composing = signal(false);
	readonly settingsOpen = signal(false);
	readonly helpOpen = signal(false);
	readonly referenceOpen = signal(false);
	readonly typeLabels = labels;
	readonly missingSprites = signal<ReadonlySet<number>>(new Set<number>());
	readonly pendingLimit = signal<typeof GAME_LIMITS[number]>(GAME_LIMITS[0]);
	readonly difficultyOptions = [
		{ id: String(GAME_LIMITS[1]), title: 'ピチュー級', description: '10 Turns.' },
		{ id: String(GAME_LIMITS[0]), title: 'ウインディ級', description: '6 Turns.' }
	];
	selectDifficulty(value: string): void {
		const option = GAME_LIMITS.find(item => String(item) === value);
		if (option !== undefined) this.pendingLimit.set(option);
	}
	readonly announcement = signal('');
	readonly groups = computed(() => effectivenessHints(this.state().answer, this.engine));
	readonly multipliers = [QUADRUPLE, DOUBLE, HALF, QUARTER, 0];
	readonly emptySlots = computed(() => Array.from({ length: Math.max(0, this.state().limit - this.state().guesses.length) }, (_, index) => index));
	readonly matches = computed(() => {
		const query = normalizeName(this.query());
		if (!query) return [];
		const used = new Set(this.state().guesses.map(item => item.id));
		return this.candidates().filter(item => !used.has(item.id) && pokemonNames(item).includes(query));
	});
	readonly exactSpeciesForms = computed(() => {
		const query = normalizeName(this.query());
		if (!query) return [];
		const forms = this.candidates().filter(item => normalizeName(item.baseName) === query);
		return forms.length > 1 ? forms : [];
	});
	readonly formOptions = computed(() => {
		const used = new Set(this.state().guesses.map(item => item.id));
		return this.exactSpeciesForms().filter(item => !used.has(item.id)).map(item => ({
			id: item.id,
			name: formLabel(item),
			accessibleLabel: item.name,
			spriteUrl: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/' + item.pokemonId + '.png'
		}));
	});
	readonly answerOptions = computed(() => {
		if (this.exactSpeciesForms().length) return this.formOptions();
		return this.matches().map(item => ({
			id: item.id,
			name: displayPokemonName(item.name),
			accessibleLabel: item.name,
			spriteUrl: 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/' + item.pokemonId + '.png'
		}));
	});
	readonly selection = computed(() => {
		if (this.exactSpeciesForms().length) {
			// A plain, unqualified name answers the ordinary form when one exists.
			// Species whose every form has a qualifier still require a form choice.
			const ordinary = this.matches().find(item => item.name === item.baseName);
			return ordinary?.id ?? null;
		}
		return this.matches().length === 1 ? this.matches()[0].id : null;
	});
	readonly judge = judgeGuess;
	readonly displayName = displayPokemonName;
	private initialState(): GameState {
		const restored = this.storage.read('pokemon', value => this.restore(value));
		const state = restored ?? startGame(choosePokemon(this.newGamePool), this.limit(), Date.now());
		this.limit.set(state.limit);
		this.save(state);
		return state;
	}
	private restore(value: unknown): GameState | null {
		if (!value || typeof value !== 'object') return null;
		const data = value as Record<string, unknown>;
		if ((data['limit'] !== GAME_LIMITS[0] && data['limit'] !== GAME_LIMITS[1]) || !Array.isArray(data['guesses']) || typeof data['startedAt'] !== 'number' || !Number.isFinite(data['startedAt']) || data['startedAt'] < 0 || (data['finishedAt'] !== null && (typeof data['finishedAt'] !== 'number' || !Number.isFinite(data['finishedAt']) || data['finishedAt'] < data['startedAt']))) return null;
		// All pre-policy rounds retain their original catalogue until the next game.
		// This avoids both invalidating saved answers and revealing a removed answer
		// by admitting only that one excluded form back into the suggestions.
		const legacy = data['candidatePolicy'] !== 'standard-form-v1';
		const candidates = legacy ? this.pool : this.newGamePool;
		const answer = candidates.find(item => item.id === data['answerId']);
		if (!answer) return null;
		let state = startGame(answer, data['limit'], data['startedAt'] as number);
		for (const id of data['guesses']) {
			const guess = candidates.find(item => item.id === id);
			if (!guess || state.status !== 'playing' || state.guesses.some(item => item.id === id)) return null;
			state = submitGuess(state, guess, data['finishedAt'] as number ?? state.startedAt);
		}
		if (data['status'] === 'surrendered' && state.status === 'playing' && typeof data['finishedAt'] === 'number') {
			state = surrenderGame(state, data['finishedAt']);
		}
		if (state.status !== data['status'] || (state.status === 'playing') !== (data['finishedAt'] === null)) return null;
		this.legacyRules.set(legacy);
		return state;
	}
	private save(state: GameState): void {
		this.storage.write('pokemon', { answerId: state.answer.id, guesses: state.guesses.map(item => item.id), limit: state.limit, status: state.status, startedAt: state.startedAt, finishedAt: state.finishedAt, candidatePolicy: this.legacyRules() ? 'legacy' : 'standard-form-v1' });
	}
	markSpriteMissing(id: number): void {
		this.missingSprites.update(ids => new Set([...ids, id]));
	}

	ngOnDestroy(): void { this.audio.stopWinSound(); }
	label(type: PokemonType | undefined): string { return type ? labels[type] : 'なし'; }
	updateQuery(value: string): void {
		this.query.set(value);
	}
	chooseAnswer(id: number): void {
		const option = this.answerOptions().find(item => item.id === id);
		const pokemon = option && this.candidates().find(item => item.id === id);
		if (pokemon) this.submitPokemon(pokemon);
	}
	openSettings(): void { this.pendingLimit.set(this.limit()); this.settingsOpen.set(true); }
	applySettings(): void {
		const changed = this.limit() !== this.pendingLimit();
		this.limit.set(this.pendingLimit());
		this.settingsOpen.set(false);
		if (changed) this.next();
	}
	next(excludeCurrent = false): void {
		this.audio.stopWinSound();
		this.toastMessage.set(null);
		this.legacyRules.set(false);
		const pool = excludeCurrent ? this.newGamePool.filter(item => item.id !== this.state().answer.id) : this.newGamePool;
		this.state.set(startGame(choosePokemon(pool), this.limit(), Date.now()));
		this.resultOpen.set(false);
		this.save(this.state());
		this.updateQuery('');
		this.announcement.set('新しい問題を始めました');
		this.focus('search');
	}
	surrender(): void {
		if (this.state().status !== 'playing') return;
		this.state.update(state => surrenderGame(state, Date.now()));
		this.resultOpen.set(true);
		this.save(this.state());
		this.updateQuery('');
		this.announcement.set('');
	}
	getShareText(): string {
		const state = this.state();
		const status = state.status === 'won' ? `Win! ${state.guesses.length}/${state.limit}` : state.status === 'surrendered' ? `Give up... ${state.guesses.length}/${state.limit}` : `Lose... X/${state.limit}`;
		const symbols: Record<Colour, string> = { green: '🟩', yellow: '🟨', gray: '⬜' };
		const rows = state.guesses.map(guess => {
			const result = judgeGuess(state.answer, guess);
			return [result.generation.colour, result.bst.colour, ...result.types, result.stage.colour].map(colour => symbols[colour]).join('');
		});
		return [GAME_BRAND + ' / ' + GAME_NAMES.pokemon, status + '　' + displayPokemonName(state.answer.name), ...rows, GAME_SHARE_ORIGIN + GAME_ROUTES.pokemon].join('\n');
	}
	async shareResult(): Promise<void> {
		if (this.state().status === 'playing') return;
		const copied = await this.clipboard.copy(this.getShareText());
		this.toastType.set(copied ? 'success' : 'error');
		this.toastMessage.set(copied ? '🎉 コピーしました！' : 'コピーに失敗しました');
	}
	submit(): void {
		if (this.composing()) return;
		const selected = this.matches().find(item => item.id === this.selection());
		if (!selected) return;
		this.submitPokemon(selected);
	}
	private submitPokemon(selected: Pokemon): void {
		if (this.state().status !== 'playing' || this.state().guesses.some(item => item.id === selected.id)) return;
		this.state.update(state => submitGuess(state, selected, Date.now()));
		this.save(this.state());
		this.updateQuery('');
		const state = this.state();
		if (state.status === 'playing') {
			this.announcement.set(`${selected.name}は不正解。残り${state.limit - state.guesses.length}回`);
			this.revealLatestAnswer();
			this.focus('search');
		} else {
			this.resultOpen.set(true);
			if (state.status === 'won') this.audio.playWinSound();
			this.announcement.set('');
		}
	}
	private revealLatestAnswer(): void {
		setTimeout(() => {
			const history = document.querySelector<HTMLElement>('pb-pokemon-guess .history');
			const rows = history?.querySelectorAll('.guess-row');
			const row = rows?.length ? rows[rows.length - 1] : null;
			if (!history || !row) return;
			const footer = document.querySelector<HTMLElement>('pb-pokemon-guess .answer');
			const header = document.querySelector<HTMLElement>('pb-pokemon-guess pb-game-header');
			if (!footer || !header) return;
			const bounds = row.getBoundingClientRect();
			const viewportBottom = Math.min(window.visualViewport?.height ?? window.innerHeight, footer.getBoundingClientRect().top);
			const viewportTop = header.getBoundingClientRect().bottom;
			if (bounds.bottom > viewportBottom) window.scrollBy(0, bounds.bottom - viewportBottom);
			else if (bounds.top < viewportTop) window.scrollBy(0, bounds.top - viewportTop);
		});
	}
	private focus(id: string): void { setTimeout(() => document.getElementById(id)?.focus({ preventScroll: true })); }
}
