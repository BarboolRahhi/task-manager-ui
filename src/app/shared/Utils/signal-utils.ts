import { Signal, Injector } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

export function debounceSignal<T>(
    source: Signal<T>,
    time: number = 300,
    injector?: Injector
) {
    const variable$ = toObservable(source, { injector }).pipe(
        debounceTime(time),
        distinctUntilChanged()
    );
    return toSignal(variable$, { injector });
}
