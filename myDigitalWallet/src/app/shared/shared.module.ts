import { NgModule, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { FormsModule } from '@angular/forms';
import { PickerModule } from '@ctrl/ngx-emoji-mart';

import { CardComponent } from './components/card/card.component';
import { QuickActionsComponent } from './components/quick-actions/quick-actions.component';
import { TransactionListComponent } from './components/transaction-list/transaction-list.component';
import { TransactionItemComponent } from './components/transaction-item/transaction-item.component';
import { ProfileModalComponent } from './components/profile-modal/profile-modal.component';
import { PaymentSimulatorComponent } from './components/payment-simulator/payment-simulator.component';
import { SkeletonLoadingComponent } from './components/skeleton-loading/skeleton-loading.component';
import { CustomInputComponent } from './components/custom-input/custom-input.component';
import { BalanceDisplayComponent } from './components/balance-display/balance-display.component';
import { CalendarComponent } from './components/calendar/calendar.component';

@NgModule({
  declarations: [
    CardComponent,
    QuickActionsComponent,
    TransactionListComponent,
    TransactionItemComponent,
    ProfileModalComponent,
    PaymentSimulatorComponent,
    SkeletonLoadingComponent,
    CustomInputComponent,
    BalanceDisplayComponent,
    CalendarComponent
  ],
  imports: [
    CommonModule,
    IonicModule,
    FormsModule,
    PickerModule
  ],
  exports: [
    CardComponent,
    QuickActionsComponent,
    TransactionListComponent,
    TransactionItemComponent,
    ProfileModalComponent,
    PaymentSimulatorComponent,
    SkeletonLoadingComponent,
    CustomInputComponent,
    BalanceDisplayComponent,
    CalendarComponent
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA] // 🔥 ESTA LÍNEA ARREGLA TODO
})
export class SharedModule {}