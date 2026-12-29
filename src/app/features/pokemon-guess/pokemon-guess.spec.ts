import data from './pokemon-candidate.json';
import { GameEngineService } from '../../core/services/game-engine.service';
import { choosePokemon, effectivenessHints, judgeGuess, Pokemon, startGame, submitGuess } from './pokemon-guess';

const pokemon = data as Pokemon[];
function named(name: string): Pokemon {
	const result = pokemon.find(item => item.name === name);
	if (!result) throw new Error(`Missing Pokemon: ${name}`);
	return result;
}

describe('Pokemon guess game', () => {
	it('checks the approved data invariants', () => {
		expect(pokemon.length).toBe(1186);
		expect(new Set(pokemon.map(item => item.id)).size).toBe(pokemon.length);
		expect(new Set(pokemon.map(item => item.name)).size).toBe(pokemon.length);
		for (const item of pokemon) {
			expect(item.stats.length).toBe(6);
			expect(item.stats.reduce((a, b) => a + b, 0)).toBe(item.bst);
			expect(item.generation).toBeGreaterThanOrEqual(1);
			expect(item.generation).toBeLessThanOrEqual(9);
			expect(item.stage).toBeGreaterThanOrEqual(1);
			expect(item.stage).toBeLessThanOrEqual(3);
		}
	});
	it('compares values, ordered types, and identity', () => {
		const result = judgeGuess(named('クスネ'), named('ポチエナ'));
		expect(result.correct).toBeFalse();
		expect(result.generation).toEqual({ colour: 'gray', direction: 'up' });
		expect(result.bst).toEqual({ colour: 'yellow', direction: 'up' });
		expect(result.types).toEqual(['green', 'green']);
		expect(result.stage.colour).toBe('green');
		expect(judgeGuess(named('クスネ'), named('クスネ')).correct).toBeTrue();
		expect(judgeGuess(named('ガブリアス'), named('フライゴン')).types).toEqual(['yellow', 'yellow']);
		const collision = judgeGuess(named('サワムラー'), named('エビワラー'));
		expect(collision.correct).toBeFalse();
		expect([collision.generation.colour, collision.bst.colour, ...collision.types, collision.stage.colour]).toEqual(['green', 'green', 'green', 'green', 'green']);
		const regional = judgeGuess(named('ロコン'), named('ロコン（アローラのすがた）'));
		expect(regional.generation).toEqual({ colour: 'gray', direction: 'down' });
		expect(regional.types).toEqual(['gray', 'green']);
	});
	it('handles numeric boundaries', () => {
		const answer = named('クスネ');
		for (const [difference, colour] of [[0, 'green'], [1, 'yellow'], [50, 'yellow'], [51, 'gray']] as const) {
			expect(judgeGuess(answer, { ...answer, bst: answer.bst - difference }).bst.colour).toBe(colour);
		}
		for (const [difference, colour] of [[0, 'green'], [1, 'yellow'], [2, 'gray']] as const) {
			const result = judgeGuess(answer, { ...answer, generation: answer.generation + difference, stage: answer.stage + difference });
			expect(result.generation.colour).toBe(colour);
			expect(result.stage.colour).toBe(colour);
		}
	});
	it('reuses the existing effectiveness chart', () => {
		const engine = new GameEngineService();
		expect(effectivenessHints(named('リザードン'), engine)).toEqual({ 4: ['rock'], 2: ['water', 'electric'], 0.5: ['fire', 'fighting', 'steel', 'fairy'], 0.25: ['grass', 'bug'], 0: ['ground'] });
		expect(effectivenessHints(named('クスネ'), engine)).toEqual({ 4: [], 2: ['fighting', 'bug', 'fairy'], 0.5: ['ghost', 'dark'], 0.25: [], 0: ['psychic'] });
	});
	it('prevents duplicate and finished submissions and prioritizes a final correct guess', () => {
		const answer = named('クスネ');
		for (const limit of [6, 10] as const) {
			let state = startGame(answer, limit, 100);
			for (const guess of pokemon.filter(item => item.id !== answer.id).slice(0, limit - 1)) state = submitGuess(state, guess, 200);
			expect(submitGuess(state, state.guesses[0], 200)).toBe(state);
			const won = submitGuess(state, answer, 300);
			expect(won.status).toBe('won');
			expect(won.finishedAt).toBe(300);
			expect(submitGuess(won, pokemon[100], 400)).toBe(won);
			const lost = submitGuess(state, pokemon.filter(item => item.id !== answer.id)[limit - 1], 300);
			expect(lost.status).toBe('lost');
			expect(startGame(answer, limit, 400).guesses).toEqual([]);
		}
	});
	it('selects from the complete pool using the supplied random source', () => {
		expect(choosePokemon(pokemon, () => 0)).toBe(pokemon[0]);
		expect(choosePokemon(pokemon, () => 0.999999)).toBe(pokemon[pokemon.length - 1]);
		expect(() => choosePokemon([], () => 0)).toThrowError(RangeError);
		expect(() => choosePokemon(pokemon, () => 1)).toThrowError(RangeError);
	});
});
