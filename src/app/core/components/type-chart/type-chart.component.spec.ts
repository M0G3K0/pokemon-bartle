import { TestBed } from '@angular/core/testing';
import { ALL_TYPES, PokemonType } from '../../services/game-engine.service';
import { TypeChartComponent } from './type-chart.component';

describe('TypeChartComponent', () => {
  it('renders the 18-by-18 chart with shared interaction and accessible axes', () => {
    const fixture = TestBed.createComponent(TypeChartComponent);
    fixture.componentRef.setInput('typeLabels', Object.fromEntries(ALL_TYPES.map(type => [type, type])) as Record<PokemonType, string>);
    fixture.componentRef.setInput('open', true);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelectorAll('thead th[scope="col"]').length).toBe(18);
    expect(element.querySelectorAll('tbody th[scope="row"]').length).toBe(18);
    expect(element.querySelectorAll('tbody td').length).toBe(324);
    const cell = element.querySelector('tr[data-type="fire"] td[data-col="grass"]') as HTMLElement;
    expect(cell.getAttribute('data-effectiveness')).toBe('2');
    cell.click();
    fixture.detectChanges();
    expect(cell.classList.contains('active-cell')).toBeTrue();
    cell.click();
    fixture.detectChanges();
    expect(cell.classList.contains('active-cell')).toBeFalse();
    fixture.destroy();
  });
});
