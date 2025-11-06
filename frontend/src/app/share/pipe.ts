import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
    name: 'ampmFormat',
    standalone: true
})
export class AmPmFormatPipe implements PipeTransform {

    transform(value: number | string): string {
        const timestamp = typeof value === 'string' ? parseInt(value, 10) : value;
        if (isNaN(timestamp)) return '';

        const date = new Date(timestamp);
        const hours = date.getHours();
        const minutes = date.getMinutes();

        const period = hours >= 12 ? 'PM' : 'AM';
        const hour12 = hours % 12 === 0 ? 12 : hours % 12;
        const minuteStr = minutes.toString().padStart(2, '0');

        return `${period} ${hour12}:${minuteStr}`;
    }
}