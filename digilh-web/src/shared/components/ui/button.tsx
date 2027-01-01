import { cva } from 'class-variance-authority';

import {
	Button as BaseButton,
	buttonVariants as baseButtonVariants
} from '@/shared/components/ui/shadcn/button';
import { cn } from '@/shared/utils/css';

const customButtonVariants = cva('', {
	variants: {
		variant: {
			'outline-primary':
				'border-primary text-primary hover:bg-primary hover:text-primary-foreground aria-expanded:bg-primary aria-expanded:text-primary-foreground shadow-xs',
			secondary:
				'bg-secondary text-secondary-foreground hover:bg-secondary/80 aria-expanded:bg-secondary aria-expanded:text-secondary-foreground'
		},
		size: {
			default:
				'h-9 gap-1.5 px-5 in-data-[slot=button-group]:rounded-md has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2',
			xl: 'h-11 gap-1.5 px-4 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2 lg:px-5'
		}
	}
});

type BaseButtonProps = React.ComponentProps<typeof BaseButton>;

export type ButtonVariant = BaseButtonProps['variant'] | 'outline-primary';
export type ButtonSize = BaseButtonProps['size'] | 'xl';

export type ButtonProps = Omit<BaseButtonProps, 'variant' | 'size'> & {
	variant?: ButtonVariant;
	size?: ButtonSize;
};

const isCustomVariantValue = (variant: ButtonVariant): variant is 'outline-primary' | 'secondary' =>
	variant === 'outline-primary' || variant === 'secondary';

const isCustomSizeValue = (size: ButtonSize): size is 'default' | 'xl' =>
	size === 'default' || size === 'xl';

export const buttonVariants = ({
	variant = 'default',
	size = 'default',
	className
}: {
	variant?: ButtonVariant;
	size?: ButtonSize;
	className?: string;
} = {}) => {
	const isCustomVariant = isCustomVariantValue(variant);
	const isCustomSize = isCustomSizeValue(size);

	return cn(
		baseButtonVariants({
			variant: isCustomVariant ? null : variant,
			size: isCustomSize ? null : size
		}),
		customButtonVariants({
			variant: isCustomVariant ? variant : undefined,
			size: isCustomSize ? size : undefined
		}),
		className
	);
};

export const Button = ({
	className,
	variant = 'default',
	size = 'default',
	...props
}: ButtonProps) => {
	const isCustomVariant = isCustomVariantValue(variant);
	const isCustomSize = isCustomSizeValue(size);

	return (
		<BaseButton
			className={cn(
				customButtonVariants({
					variant: isCustomVariant ? variant : undefined,
					size: isCustomSize ? size : undefined
				}),
				className
			)}
			size={isCustomSize ? null : size}
			variant={isCustomVariant ? null : variant}
			{...props}
		/>
	);
};
