import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'duration', 
  standalone: true
})
export class DurationPipe implements PipeTransform {

  transform(value: string | number): string {
    const totalSeconds = Math.max(0, Math.floor(Number(value) || 0));
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    return [hours, minutes, seconds]
      .map((part) => String(part).padStart(2, '0'))
      .join(':');
  }

}
