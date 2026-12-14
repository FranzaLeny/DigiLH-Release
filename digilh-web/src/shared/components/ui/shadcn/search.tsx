import { SearchIcon, XIcon } from 'lucide-react';
import { useState } from 'react';
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from './input-group';
import { Spinner } from './spinner';

export type SearchProps = {
	onSearch?: (value?: string) => void;
	isLoading?: boolean;
	name?: string;
	defaultValue?: string | null;
	classNames?: { form?: string; inputGroup?: string };
};

export function Search({
	onSearch = () => {},
	name = 'search-table',
	isLoading = false,
	defaultValue,
	classNames
}: SearchProps) {
	const [value, setValue] = useState(defaultValue || '');
	const handleSearchChange = (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		const formData = new FormData(e.currentTarget);
		const value = formData.get(name) as string;
		if (value?.trim()) {
			onSearch(value.trim());
		} else {
			onSearch(undefined);
		}
	};
	const hadleClearSearch = () => {
		setValue('');
		onSearch(undefined);
	};
	return (
		<form className={classNames?.form} id={`form-${name}`} onSubmit={handleSearchChange}>
			<fieldset disabled={isLoading}>
				<InputGroup className={classNames?.inputGroup}>
					<InputGroupInput
						className='w-full'
						name={name}
						onChange={(e) => setValue(e?.target.value)}
						placeholder='Cari...'
						value={value}
					/>
					<InputGroupAddon align='inline-end'>
						<Spinner className={isLoading ? '' : 'hidden'} />
						<InputGroupButton
							className='rounded-full'
							onClick={hadleClearSearch}
							size='icon-xs'
							variant='outline'
						>
							<XIcon />
						</InputGroupButton>
						<InputGroupButton className='rounded-full' size={'icon-xs'} type='submit' variant='secondary'>
							<SearchIcon />
						</InputGroupButton>
					</InputGroupAddon>
				</InputGroup>
			</fieldset>
		</form>
	);
}
