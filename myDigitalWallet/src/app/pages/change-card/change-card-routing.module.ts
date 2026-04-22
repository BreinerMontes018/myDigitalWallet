import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { ChangeCardPage } from './change-card.page';

const routes: Routes = [
  {
    path: '',
    component: ChangeCardPage
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class ChangeCardPageRoutingModule {}
