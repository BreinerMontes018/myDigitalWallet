import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-custom-input',
  templateUrl: './custom-input.component.html',
  styleUrls: ['./custom-input.component.scss'],
  standalone: false
})
export class CustomInputComponent {

  @Input() value: any = '';
  @Output() valueChange = new EventEmitter<any>();

  @Input() label: string = '';
  @Input() type: string = 'text';
  @Input() placeholder: string = '';
  @Input() icon: string = '';

  showPassword = false;

  onInputChange(event: any) {
    this.value = event;
    this.valueChange.emit(event);
  }

  togglePassword() {
    this.showPassword = !this.showPassword;
  }
}