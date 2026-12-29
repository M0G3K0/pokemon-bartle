import { TestBed } from '@angular/core/testing';
import { GameEngineService } from './game-engine.service';

describe('GameEngineService', () => {
	let service: GameEngineService;

	beforeEach(() => {
		TestBed.configureTestingModule({});
		service = TestBed.inject(GameEngineService);
	});

	it('should be created', () => {
		expect(service).toBeTruthy();
	});

	it('preserves the single and dual type boundaries of the random pool', () => {
		const random = spyOn(Math, 'random');
		random.and.returnValue(17.5 / 171);
		expect(service.generateTarget()).toEqual(['fairy']);
		random.and.returnValue(18.5 / 171);
		expect(service.generateTarget()).toEqual(['normal', 'fire']);
		random.and.returnValue(170.5 / 171);
		expect(service.generateTarget()).toEqual(['steel', 'fairy']);
	});

	it('excludes the previous problem even when the random sample repeats', () => {
		const service = TestBed.inject(GameEngineService);
		spyOn(Math, 'random').and.returnValue(0);
		expect(service.generateTarget(true, ['normal'])).toEqual(['fire']);
		expect(service.generateTarget(false, ['normal'])).toEqual(['fire']);
	});

	it('preserves the critical multiplier boundary', () => {
		expect(service.getEffectivenessLabel(2)).toBe('effective');
		expect(service.getEffectivenessLabel(4)).toBe('critical');
	});
});
