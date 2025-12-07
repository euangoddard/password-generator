import { FormControl, FormGroup } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';

export function form<T extends object>(initialValue: T) {
  const controls: any = {};
  for (const [key, value] of Object.entries(initialValue)) {
    controls[key] = new FormControl(value, { nonNullable: true });
  }
  const group = new FormGroup(controls);
  
  const value = toSignal(group.valueChanges, { initialValue });
  
  return {
    value,
    controls: controls as { [K in keyof T]: FormControl<T[K]> },
    patchValue: (v: Partial<T>) => group.patchValue(v),
    group, // Expose group if needed
  };
}
