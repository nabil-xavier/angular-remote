import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { DialogComponent } from './dialog.component';

export { DialogComponent } from './dialog.component';

@NgModule({
  declarations: [DialogComponent],
  imports: [BrowserModule, CommonModule],
  exports: [DialogComponent],
})
export class DialogModule {
  ngDoBootstrap(): void {}
}
