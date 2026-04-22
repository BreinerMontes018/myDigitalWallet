import { Component, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-calendar',
  templateUrl: './calendar.component.html',
  styleUrls: ['./calendar.component.scss'],
  standalone: false
})
export class CalendarComponent {

  selectedDate: string = '';

  @Output() dateChange = new EventEmitter<string>();

  onDateChange(event: any) {
    this.selectedDate = event.detail.value;
    this.dateChange.emit(this.selectedDate);
  }
}