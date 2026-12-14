'use client';

import { GlobeIcon } from 'lucide-react';
import { createContext, useContext } from 'react';
import {
	default as BasePhoneInput,
	type Country,
	type FlagProps,
	getCountryCallingCode,
	type Props,
	type Value
} from 'react-phone-number-input';
import flags from 'react-phone-number-input/flags';

import {
	Combobox,
	ComboboxContent,
	ComboboxEmpty,
	ComboboxInput,
	ComboboxItem,
	ComboboxList,
	ComboboxSeparator,
	ComboboxTrigger,
	ComboboxValue
} from '@/shared/components/ui/shadcn/combobox';
import type { Input } from '@/shared/components/ui/shadcn/input';
import { cn } from '@/shared/utils/css';
import { Button } from './shadcn/button';
import { InputGroup, InputGroupInput } from './shadcn/input-group';

type PhoneInputSize = 'sm' | 'default' | 'lg';

const PhoneInputContext = createContext<{
	variant: PhoneInputSize;
	popupClassName?: string;
	scrollAreaClassName?: string;
	defaultCountrySearch?: string;
	defaultContrySearch?: string;
	isLoading?: boolean;
}>({ variant: 'default', popupClassName: undefined, scrollAreaClassName: undefined });

type PhoneInputProps = Omit<React.ComponentProps<'input'>, 'onChange' | 'value' | 'ref'> &
	Omit<
		Props<typeof BasePhoneInput>,
		'onChange' | 'variant' | 'popupClassName' | 'scrollAreaClassName'
	> & {
		onChange?: (value: Value) => void;
		variant?: PhoneInputSize;
		popupClassName?: string;
		defaultCountrySearch?: string;
		defaultContrySearch?: string;
		isLoading?: boolean;
	};

const PhoneInput = ({
	className,
	variant,
	popupClassName,
	defaultCountrySearch,
	defaultContrySearch,
	onChange,
	value,
	isLoading,
	...props
}: PhoneInputProps) => {
	const phoneInputSize = variant || 'default';
	const effectiveCountrySearch = defaultCountrySearch ?? defaultContrySearch;
	return (
		<PhoneInputContext.Provider
			value={{
				variant: phoneInputSize,
				popupClassName,
				defaultCountrySearch: effectiveCountrySearch,
				defaultContrySearch: effectiveCountrySearch,
				isLoading
			}}
		>
			<BasePhoneInput
				containerComponent={InputGroup}
				countrySelectComponent={CountrySelect}
				flagComponent={FlagComponent}
				inputComponent={InputComponent}
				onChange={(value) => onChange?.(value || ('' as Value))}
				smartCaret={false}
				value={value || undefined}
				{...props}
			/>
		</PhoneInputContext.Provider>
	);
};

const InputComponent = ({ className, ...props }: React.ComponentProps<typeof Input>) => {
	return <InputGroupInput className={cn(className)} {...props} />;
};

type CountryEntry = { label: string; value: Country | undefined };

type CountrySelectProps = {
	disabled?: boolean;
	value: Country;
	options: CountryEntry[];
	onChange: (country: Country) => void;
};

const CountrySelect = ({
	disabled,
	value: selectedCountry,
	options: countryList,
	onChange
}: CountrySelectProps) => {
	const { variant, popupClassName, defaultCountrySearch, defaultContrySearch, isLoading } =
		useContext(PhoneInputContext);
	const filteredCountries = countryList.filter((i) => i.value && i.label);

	return (
		<Combobox
			defaultInputValue={defaultCountrySearch ?? defaultContrySearch}
			disabled={disabled || isLoading}
			items={filteredCountries}
			limit={4}
			onValueChange={(country: Country | null) => {
				if (country) {
					onChange(country);
				}
			}}
			value={selectedCountry || ''}
		>
			<ComboboxTrigger
				isLoading={isLoading}
				render={
					<Button
						className={cn(
							'order-first flex items-center gap-2 rounded-e-none text-sm shadow-none group-data-[disabled=true]/input-group:opacity-50'
						)}
						data-align='inline-start'
						data-slot='input-group-addon'
						disabled={disabled || isLoading}
						size={variant}
						type='button'
						variant='ghost'
					>
						<span className='sr-only'>
							<ComboboxValue />
						</span>
						<FlagComponent country={selectedCountry} countryName={selectedCountry} />
					</Button>
				}
			/>
			<ComboboxContent className={cn('w-xs *:data-[slot=input-group]:bg-transparent', popupClassName)}>
				<ComboboxInput
					className='border-input focus-visible:border-border rounded-none border-0 px-0 py-2.5 shadow-none ring-0! outline-none! focus-visible:ring-0 focus-visible:ring-offset-0'
					placeholder='Cari negara'
					showClear
					showTrigger={false}
				/>
				<ComboboxSeparator />
				<ComboboxEmpty className='px-4 py-2.5 text-sm'>Negara tidak ditemukan.</ComboboxEmpty>
				<ComboboxList>
					{(item) => (
						<ComboboxItem className='flex items-center gap-2' key={item.value} value={item.value}>
							<FlagComponent country={item.value} countryName={item.label} />
							<span className='flex-1 text-sm'>{item.label}</span>
							<span className='text-foreground/50 text-sm'>{`+${getCountryCallingCode(item.value)}`}</span>
						</ComboboxItem>
					)}
				</ComboboxList>
			</ComboboxContent>
		</Combobox>
	);
};

const FlagComponent = ({ country, countryName }: FlagProps) => {
	const Flag = flags[country];

	return (
		<span className="flex h-4 w-4 items-center justify-center [&_svg:not([class*='size-'])]:size-full! [&_svg:not([class*='size-'])]:rounded-[5px]">
			{Flag ? <Flag title={countryName} /> : <GlobeIcon className='size-4 opacity-60' />}
		</span>
	);
};

export { PhoneInput };
