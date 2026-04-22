import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-transaction-item',
  templateUrl: './transaction-item.component.html',
  styleUrls: ['./transaction-item.component.scss'],
  standalone: false
})
export class TransactionItemComponent {

  @Input() transaction: any;
  @Output() emojiSelected = new EventEmitter<{ transactionId: string; emoji: string }>();

  pressTimer: any;
  showPicker = false;


startPress() {
  this.clearTimer();

  this.pressTimer = setTimeout(() => {
    console.log('LONG PRESS DETECTADO');
    this.showPicker = true;
  }, 2000);
}

endPress() {
  this.clearTimer();
}

clearTimer() {
  if (this.pressTimer) {
    clearTimeout(this.pressTimer);
    this.pressTimer = null;
  }
}

  onEmojiClick(event: any) {
    const nativeEmoji = event?.emoji?.native;

    if (!nativeEmoji) return;

    this.showPicker = false;

    this.emojiSelected.emit({
      transactionId: this.transaction.id,
      emoji: nativeEmoji
    });
  }

  closePicker() {
    this.showPicker = false;
  }

  formatTime(createdAt: any): string {
    let date: Date;

    if (createdAt?.seconds) {
      date = new Date(createdAt.seconds * 1000);
    } else {
      date = new Date(createdAt);
    }

    return date.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}