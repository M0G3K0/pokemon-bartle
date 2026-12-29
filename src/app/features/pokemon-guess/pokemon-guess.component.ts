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
import data from './pokemon-candidate.json';
import { GAME_LIMITS, Pokemon, choosePokemon, effectivenessHints, judgeGuess, startGame, submitGuess } from './pokemon-guess';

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
	imports: [ButtonComponent, CardComponent, ChipComponent, GameHeaderComponent, DifficultySettingsComponent, ModalComponent, ResultModalComponent, FeedbackCellComponent, EffectivenessRowComponent, SearchComboboxComponent],
	templateUrl: './pokemon-guess.component.html', styleUrl: './pokemon-guess.component.scss'
})
export class PokemonGuessComponent implements OnDestroy {
	private readonly engine = inject(GameEngineService);
	private readonly audio = inject(AudioService);
	readonly pool = data as Pokemon[];
	readonly limit = signal<typeof GAME_LIMITS[number]>(GAME_LIMITS[0]);
	readonly state = signal(startGame(choosePokemon(this.pool), this.limit(), Date.now()));
	readonly query = signal('');
	readonly chosenForm = signal<number | null>(null);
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
	readonly selection = computed(() => {
		const selected = this.chosenForm();
		if (selected !== null && this.matches().some(item => item.id === selected)) return selected;
		if (this.exactSpeciesForms().length) return null;
		return this.matches().length === 1 ? this.matches()[0].id : null;
	});
	readonly judge = judgeGuess;
	readonly displayName = displayPokemonName;
	markSpriteMissing(id: number): void {
		this.missingSprites.update(ids => new Set([...ids, id]));
	}

	ngOnDestroy(): void { this.audio.stopWinSound(); }
	label(type: PokemonType | undefined): string { return type ? labels[type] : 'なし'; }
	updateQuery(value: string): void {
		this.chosenForm.set(null);
		this.query.set(value);
	}
	chooseForm(id: number): void {
		const option = this.formOptions().find(item => item.id === id);
		const pokemon = option && this.pool.find(item => item.id === id);
		if (!pokemon) return;
		this.query.set(displayPokemonName(pokemon.name));
		this.chosenForm.set(pokemon.id);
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
		this.state.set(startGame(choosePokemon(this.pool), this.limit(), Date.now()));
		this.updateQuery('');
		this.announcement.set('新しい問題を始めました');
		this.focus('search');
	}
	submit(): void {
		const selected = this.matches().find(item => item.id === this.selection());
		if (!selected) return;
		this.state.update(state => submitGuess(state, selected, Date.now()));
		this.updateQuery('');
		const state = this.state();
		if (state.status === 'playing') {
			this.announcement.set(`${selected.name}は不正解。残り${state.limit - state.guesses.length}回`);
			this.focus('search');
		} else {
			if (state.status === 'won') this.audio.playWinSound();
			this.announcement.set('');
		}
	}
	private focus(id: string): void { setTimeout(() => document.getElementById(id)?.focus()); }
}
