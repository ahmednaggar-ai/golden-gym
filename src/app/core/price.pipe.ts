import { Pipe, PipeTransform } from '@angular/core';
import { CURRENCY_LABEL } from './gym-data';

const formatter = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });

/** Formats a number as "4,500 ج.م". */
@Pipe({ name: 'price' })
export class PricePipe implements PipeTransform {
  transform(value: number): string {
    return `${formatter.format(value)} ${CURRENCY_LABEL}`;
  }
}
