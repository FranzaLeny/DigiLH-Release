import type { FieldValues, UseFormReset } from 'react-hook-form';

/**
 * Mengosongkan seluruh field form tanpa mempertahankan atau mengisi nilai default.
 */
export const resetFormEmpty = <TFieldValues extends FieldValues>(
	reset: UseFormReset<TFieldValues>
): void => {
	reset({} as TFieldValues, { keepDefaultValues: false });
};
