import { Component, OnDestroy, computed, inject, signal } from '@angular/core';
import { ButtonComponent } from '../../core/components/button/button.component';
import { CardComponent } from '../../core/components/card/card.component';
import { ChipComponent } from '../../core/components/chip/chip.component';
import { GameHeaderComponent } from '../../core/components/game-header/game-header.component';
import { DifficultySettingsComponent } from '../../core/components/difficulty-settings/difficulty-settings.component';
import { AudioService } from '../../core/services/audio.service';
import { ModalComponent } from '../../core/components/modal/modal.component';
import { ResultModalComponent } from '../../core/components/result-modal/result-modal.component';
import { FeedbackCellComponent } from '../../core/components/feedback-cell/feedback-cell.component';
import { EffectivenessRowComponent } from '../../core/components/effectiveness-row/effectiveness-row.component';
import { SearchComboboxComponent } from '../../core/components/search-combobox/search-combobox.component';
import { GameEngineService, PokemonType } from '../../core/services/game-engine.service';
import { ClipboardService } from '../../core/services/clipboard.service';
import { GameStorageService } from '../../core/services/game-storage.service';
import { ToastComponent } from '../../core/components/toast/toast.component';
import { GameCreditsComponent } from '../../core/components/game-credits/game-credits.component';
import { CalloutComponent } from '../../core/components/callout/callout.component';
import { GAME_BRAND, GAME_NAMES, GAME_ROUTES, GAME_SHARE_ORIGIN } from '../../core/game-brand';
import data from './pokemon-candidate.json';
import { Colour, GAME_LIMITS, GameState, Pokemon, choosePokemon, effectivenessHints, judgeGuess, startGame, submitGuess } from './pokemon-guess';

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
	imports: [ButtonComponent, CardComponent, ChipComponent, GameHeaderComponent, DifficultySettingsComponent, ModalComponent, ResultModalComponent, FeedbackCellComponent, EffectivenessRowComponent, SearchComboboxComponent, ToastComponent, GameCreditsComponent, CalloutComponent],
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
	readonly helpExamples = [
		{
			guess: 'poochyena', answer: 'nickit', title: '単タイプの例',
			explanations: [
				{ label: '世代', text: '3に対して正解は8。2以上違うので灰色、↑は正解の世代が後であることを示します。' },
				{ label: '合計', text: '220に対して正解は245。合計種族値の差が50以内なので黄色、↑は正解の値が大きいという意味です。' },
				{ label: 'タイプ1', text: 'どちらも「あく」なので緑色。' },
				{ label: 'タイプ2', text: 'どちらも単タイプ（なし）なので緑色。' },
				{ label: '段階', text: 'どちらも進化前の段階1なので緑色。進化しないポケモンも段階1です。' }
			]
		},
		{
			guess: 'flygon', answer: 'garchomp', title: '複合タイプの例',
			explanations: [
				{ label: '世代', text: '3に対して正解は4。差が1なので黄色。' },
				{ label: '合計', text: '520に対して正解は600。差が50より大きいので灰色。' },
				{ label: 'タイプ1', text: 'じめんは正解のタイプ2にあるので黄色。' },
				{ label: 'タイプ2', text: 'ドラゴンは正解のタイプ1にあるので黄色。タイプの順番まで一致したときだけ緑色です。' },
				{ label: '段階', text: 'どちらも2回進化した段階3なので緑色。段階の差が1なら黄色です。' }
			]
		}
	].flatMap(example => {
		const guess = this.pool.find(item => item.slug === example.guess);
		const answer = this.pool.find(item => item.slug === example.answer);
		return guess && answer ? [{ ...example, guess, answer, result: judgeGuess(answer, guess) }] : [];
	});
	readonly limit = signal<typeof GAME_LIMITS[number]>(GAME_LIMITS[0]);
	readonly state = signal(this.initialState());
	readonly query = signal('');
	readonly composing = signal(false);
	readonly settingsOpen = signal(false);
	readonly helpOpen = signal(false);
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
		return this.pool.filter(item => !used.has(item.id) && pokemonNames(item).includes(query));
	});
	readonly exactSpeciesForms = computed(() => {
		const query = normalizeName(this.query());
		if (!query) return [];
		const forms = this.pool.filter(item => normalizeName(item.baseName) === query);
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
		const state = restored ?? startGame(choosePokemon(this.pool), this.limit(), Date.now());
		this.limit.set(state.limit);
		this.save(state);
		return state;
	}
	private restore(value: unknown): GameState | null {
		if (!value || typeof value !== 'object') return null;
		const data = value as Record<string, unknown>;
		if ((data['limit'] !== GAME_LIMITS[0] && data['limit'] !== GAME_LIMITS[1]) || !Array.isArray(data['guesses']) || typeof data['startedAt'] !== 'number' || !Number.isFinite(data['startedAt']) || data['startedAt'] < 0 || (data['finishedAt'] !== null && (typeof data['finishedAt'] !== 'number' || !Number.isFinite(data['finishedAt']) || data['finishedAt'] < data['startedAt']))) return null;
		const answer = this.pool.find(item => item.id === data['answerId']);
		if (!answer) return null;
		let state = startGame(answer, data['limit'], data['startedAt'] as number);
		for (const id of data['guesses']) {
			const guess = this.pool.find(item => item.id === id);
			if (!guess || state.status !== 'playing' || state.guesses.some(item => item.id === id)) return null;
			state = submitGuess(state, guess, data['finishedAt'] as number ?? state.startedAt);
		}
		if (state.status !== data['status'] || (state.status === 'playing') !== (data['finishedAt'] === null)) return null;
		return state;
	}
	private save(state: GameState): void {
		this.storage.write('pokemon', { answerId: state.answer.id, guesses: state.guesses.map(item => item.id), limit: state.limit, status: state.status, startedAt: state.startedAt, finishedAt: state.finishedAt });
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
		const pokemon = option && this.pool.find(item => item.id === id);
		if (pokemon) this.submitPokemon(pokemon);
	}
	openSettings(): void { this.pendingLimit.set(this.limit()); this.settingsOpen.set(true); }
	applySettings(): void {
		const changed = this.limit() !== this.pendingLimit();
		this.limit.set(this.pendingLimit());
		this.settingsOpen.set(false);
		if (changed) this.next();
	}
	next(): void {
		this.audio.stopWinSound();
		this.toastMessage.set(null);
		this.state.set(startGame(choosePokemon(this.pool), this.limit(), Date.now()));
		this.save(this.state());
		this.updateQuery('');
		this.announcement.set('新しい問題を始めました');
		this.focus('search');
	}
	getShareText(): string {
		const state = this.state();
		const status = state.status === 'won' ? `Win! ${state.guesses.length}/${state.limit}` : `Lose... X/${state.limit}`;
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
