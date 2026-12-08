import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { mountComponent, MountedComponent } from '../../mount';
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

export function mount(
  el: HTMLElement,
  props: Record<string, any> = {}
): Promise<MountedComponent<Record<string, any>>> {
  return mountComponent(el, DialogComponent, DialogModule, props);
}
