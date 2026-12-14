import type React from 'react';
import { useId } from 'react';

import { Field, FieldDescription, FieldError, FieldLabel } from '@/components/ui/shadcn/field';
import { Input } from '@/components/ui/shadcn/input';

export interface InputFieldProps extends React.ComponentProps<typeof Input> {
	label?: React.ReactNode;
	description?: React.ReactNode;
	error?: string;
}

export const InputField: React.FC<InputFieldProps> = ({
	label,
	description,
	error,
	id: idProp,
	className,
	...props
}) => {
	const generatedId = useId();
	const id = idProp || generatedId;

	return (
		<Field data-invalid={!!error}>
			{label && <FieldLabel htmlFor={id}>{label}</FieldLabel>}
			<Input id={id} className={className} {...props} />
			{description && <FieldDescription>{description}</FieldDescription>}
			{error && <FieldError>{error}</FieldError>}
		</Field>
	);
};
