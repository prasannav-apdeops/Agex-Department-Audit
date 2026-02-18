import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';

// export function dateRangeValidator(fromKey: string, toKey: string): ValidatorFn {
//   return (group: AbstractControl): { [key: string]: any } | null => {
//     const from = group.get(fromKey)?.value;
//     const to = group.get(toKey)?.value;

//     if (from && to && new Date(from) > new Date(to)) {
//       return { dateRangeInvalid: true };
//     }

//     return null;
//   };
// }
export function dateRangeValidator(fromKey: string, toKey: string): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const fromCtrl = group.get(fromKey);
    const toCtrl = group.get(toKey);

    const fromDate = fromCtrl?.value;
    const toDate = toCtrl?.value;

    if (!fromCtrl || !toCtrl) return null;

    // Reset any old errors
    if (fromCtrl.errors?.['dateRange']) {
      const { dateRange, ...otherErrors } = fromCtrl.errors;
      fromCtrl.setErrors(Object.keys(otherErrors).length ? otherErrors : null);
    }

    if (fromDate && toDate && new Date(fromDate) > new Date(toDate)) {
      fromCtrl.setErrors({ ...(fromCtrl.errors || {}), dateRange: true });
    }

    return null;
  };
}
