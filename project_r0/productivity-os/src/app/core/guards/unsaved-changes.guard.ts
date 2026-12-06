import { CanDeactivateFn } from '@angular/router';

export interface HasUnsavedChanges {
  hasUnsavedChanges(): boolean;
}

export const unsavedChangesGuard: CanDeactivateFn<HasUnsavedChanges> = (component) => {
  if (!component) {
    return true;
  }

  return !component.hasUnsavedChanges() || confirm('You have unsaved changes. Leave anyway?');
};
