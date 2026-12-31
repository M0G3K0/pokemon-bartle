import { ALL_TYPES, GameEngineService, PokemonType } from '../../core/services/game-engine.service';

export interface Pokemon {
	id: number;
	pokemonId: number;
	speciesId: number;
	slug: string;
	name: string;
	baseName: string;
	generation: number;
	types: PokemonType[];
	stats: number[];
	bst: number;
	stage: number;
	battleOnly: boolean;
}

export type Colour = 'green' | 'yellow' | 'gray';
export type Direction = 'up' | 'down' | null;
const BST_TOLERANCE = 50;
const SHORT_GAME_LIMIT = 6;
const LONG_GAME_LIMIT = 10;
export const GAME_LIMITS = [SHORT_GAME_LIMIT, LONG_GAME_LIMIT] as const;
type GameLimit = typeof GAME_LIMITS[number];
export interface NumberHint { colour: Colour; direction: Direction }
export interface GuessResult {
	correct: boolean;
	generation: NumberHint;
	bst: NumberHint;
	types: [Colour, Colour];
	stage: NumberHint;
}

function numberHint(guess: number, answer: number, tolerance: number): NumberHint {
	const difference = answer - guess;
	return {
		colour: difference === 0 ? 'green' : Math.abs(difference) <= tolerance ? 'yellow' : 'gray',
		direction: difference === 0 ? null : difference > 0 ? 'up' : 'down'
	};
}

function typeHint(guess: PokemonType | undefined, answer: PokemonType | undefined, other: PokemonType | undefined): Colour {
	if (guess === answer) return 'green';
	if (guess !== undefined && guess === other) return 'yellow';
	return 'gray';
}

export function judgeGuess(answer: Pokemon, guess: Pokemon): GuessResult {
	return {
		correct: answer.id === guess.id,
		generation: numberHint(guess.generation, answer.generation, 1),
		bst: numberHint(guess.bst, answer.bst, BST_TOLERANCE),
		types: [typeHint(guess.types[0], answer.types[0], answer.types[1]), typeHint(guess.types[1], answer.types[1], answer.types[0])],
		stage: numberHint(guess.stage, answer.stage, 1)
	};
}

export function effectivenessHints(answer: Pokemon, engine: GameEngineService): Record<number, PokemonType[]> {
	const groups: Record<number, PokemonType[]> = { 4: [], 2: [], 0.5: [], 0.25: [], 0: [] };
	for (const type of ALL_TYPES) {
		const multiplier = engine.calculateEffectiveness(type, answer.types);
		if (multiplier !== 1) groups[multiplier].push(type);
	}
	return groups;
}

export interface GameState {
	answer: Pokemon;
	limit: GameLimit;
	guesses: Pokemon[];
	status: 'playing' | 'won' | 'lost' | 'surrendered';
	startedAt: number;
	finishedAt: number | null;
}

// Keep the source catalogue intact; only the game candidate policy changes.
// Each listed species uses its ordinary representative ID and unqualified name.
const CASTFORM = 351;
const ARCEUS = 493;
const AEGISLASH = 681;
const ZYGARDE = 718;
const WISHIWASHI = 746;
const SILVALLY = 773;
const PALAFIN = 964;
const REPRESENTATIVE_BY_SPECIES = new Map([
	[CASTFORM, 'castform'],
	[ARCEUS, 'arceus-normal'],
	[AEGISLASH, 'aegislash-shield'],
	[ZYGARDE, 'zygarde-50'],
	[WISHIWASHI, 'wishiwashi-solo'],
	[SILVALLY, 'silvally-normal'],
	[PALAFIN, 'palafin-zero']
]);
const EXCLUDED_SLUGS = new Set(['pikachu-starter', 'eevee-starter']);

export function playablePokemon(catalogue: readonly Pokemon[]): Pokemon[] {
	return catalogue.flatMap(pokemon => {
		if (EXCLUDED_SLUGS.has(pokemon.slug)) return [];
		const representative = REPRESENTATIVE_BY_SPECIES.get(pokemon.speciesId);
		if (representative === undefined) return [pokemon];
		return pokemon.slug === representative ? [{ ...pokemon, name: pokemon.baseName }] : [];
	});
}

export function surrenderGame(state: GameState, now: number): GameState {
	return state.status === 'playing' ? { ...state, status: 'surrendered', finishedAt: now } : state;
}

export function choosePokemon(pool: readonly Pokemon[], random: () => number = Math.random): Pokemon {
	const value = random();
	if (pool.length === 0 || value < 0 || value >= 1 || !Number.isFinite(value)) {
		throw new RangeError('A non-empty pool and a random value in [0, 1) are required');
	}
	return pool[Math.floor(value * pool.length)];
}

export function startGame(answer: Pokemon, limit: GameLimit, now: number): GameState {
	return { answer, limit, guesses: [], status: 'playing', startedAt: now, finishedAt: null };
}

export function submitGuess(state: GameState, guess: Pokemon, now: number): GameState {
	if (state.status !== 'playing' || state.guesses.some(previous => previous.id === guess.id)) return state;
	const guesses = [...state.guesses, guess];
	const status = guess.id === state.answer.id ? 'won' : guesses.length >= state.limit ? 'lost' : 'playing';
	return { ...state, guesses, status, finishedAt: status === 'playing' ? null : now };
}
