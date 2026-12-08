import 'zone.js';
import './styles.css';
import {
  ApplicationRef,
  ComponentFactoryResolver,
  EventEmitter,
  InjectionToken,
  NgModuleRef,
  NgZone,
  Type,
} from '@angular/core';
import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';
import { Subscription } from 'rxjs';
import { AppModule } from './app/app.module';

export const HOST_PROPS = new InjectionToken<Record<string, any>>('HOST_PROPS');

export function mount(
  el: HTMLElement,
  props: Record<string, any> = {}
): Promise<NgModuleRef<AppModule>> {
  const root = document.createElement('app-root');
  el.appendChild(root);
  return platformBrowserDynamic([
    { provide: HOST_PROPS, useValue: props },
  ]).bootstrapModule(AppModule);
}

export interface MountedComponent<P = Record<string, unknown>> {
  update: (nextProps: P) => void;
  destroy: () => void;
}

export async function mountComponent<T extends Record<string, any>, M>(
  el: HTMLElement,
  component: Type<T>,
  moduleClass: Type<M>,
  props: Record<string, any> = {}
): Promise<MountedComponent<Record<string, any>>> {
  const moduleRef = await platformBrowserDynamic().bootstrapModule(moduleClass);
  const appRef = moduleRef.injector.get(ApplicationRef);
  const resolver = moduleRef.injector.get(ComponentFactoryResolver);
  const ngZone = moduleRef.injector.get(NgZone);

  const factory = resolver.resolveComponentFactory(component);
  const hostEl = document.createElement(factory.selector);
  el.appendChild(hostEl);

  const componentRef = factory.create(moduleRef.injector, [], hostEl);
  appRef.attachView(componentRef.hostView);

  let currentProps: Record<string, any> = { ...props };
  const subs: Subscription[] = [];

  // Bind @Output() EventEmitters to on<EventName> callbacks
  for (const key of Object.keys(componentRef.instance)) {
    const val = componentRef.instance[key];
    if (val instanceof EventEmitter) {
      const handlerName = `on${key.charAt(0).toUpperCase()}${key.slice(1)}`;
      subs.push(
        val.subscribe((event: unknown) => {
          const fn = currentProps[handlerName];
          if (typeof fn === 'function') {
            fn(event);
          }
        })
      );
    }
  }

  const applyProps = (next: Record<string, any>): void => {
    currentProps = { ...currentProps, ...next };
    ngZone.run(() => {
      for (const [key, value] of Object.entries(next)) {
        if (!key.startsWith('on') && value !== undefined) {
          (componentRef.instance as Record<string, any>)[key] = value;
        }
      }
      componentRef.changeDetectorRef.detectChanges();
    });
  };

  applyProps(props);

  return {
    update: applyProps,
    destroy: () => {
      subs.forEach((s) => s.unsubscribe());
      appRef.detachView(componentRef.hostView);
      componentRef.destroy();
      moduleRef.destroy();
    },
  };
}
