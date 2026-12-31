import { Component, Input, signal } from '@angular/core';
import { ALL_TYPES, PokemonType, TYPE_CHART } from '../../services/game-engine.service';
import { ChipComponent } from '../chip/chip.component';
import { IconComponent } from '../icon/icon.component';
import { ChartZoomDirective } from './chart-zoom.directive';

let chartInstanceCount = 0;

@Component({
  selector: 'pb-type-chart',
  standalone: true,
  imports: [ChipComponent, IconComponent, ChartZoomDirective],
  templateUrl: './type-chart.component.html',
  styleUrl: './type-chart.component.scss',
  host: { '[class.standalone-reference]': 'standaloneReference' }
})
export class TypeChartComponent {
  @Input({ required: true }) typeLabels!: Record<PokemonType, string>;
  @Input() open = false;
  @Input() standaloneReference = false;

  readonly types = ALL_TYPES;
  readonly instructionsId = 'chart-zoom-instructions-' + ++chartInstanceCount;
  readonly highlightedRow = signal<string | null>(null);
  readonly highlightedCol = signal<string | null>(null);

  // Short labels for type chart (1-2 chars)
  typeShortLabels: Record<PokemonType, string> = {
    normal: 'ノ', fire: '炎', water: '水', electric: '電', grass: '草', ice: '氷',
    fighting: '闘', poison: '毒', ground: '地', flying: '飛', psychic: '超', bug: '虫',
    rock: '岩', ghost: '霊', dragon: '竜', dark: '悪', steel: '鋼', fairy: '妖'
  };

  getTypeEffectiveness(attackType: PokemonType, defenseType: PokemonType): number {
    return TYPE_CHART[attackType][defenseType];
  }

  // Type Chart cell hover/tap handlers
  onCellEnter(row: string, col: string) {
    this.highlightedRow.set(row);
    this.highlightedCol.set(col);
  }

  onCellLeave() {
    this.highlightedRow.set(null);
    this.highlightedCol.set(null);
  }

  onCellTap(row: string, col: string) {
    // Toggle highlight on tap (for mobile)
    if (this.highlightedRow() === row && this.highlightedCol() === col) {
      this.highlightedRow.set(null);
      this.highlightedCol.set(null);
    } else {
      this.highlightedRow.set(row);
      this.highlightedCol.set(col);
    }
  }
}
