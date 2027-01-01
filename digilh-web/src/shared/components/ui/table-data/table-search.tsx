'use client';

import { SearchIcon, XIcon } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';

import { debounce } from '@/shared/utils/debounce';
import {
	InputGroup,
	InputGroupAddon,
	InputGroupButton,
	InputGroupInput
} from '../shadcn/input-group';
import { Spinner } from '../shadcn/spinner';

type SearchInputProps = {
	pathname?: string;
	isLoading?: boolean;
	name?: string;
	removeSearchParams?: string[];
	placeholder?: string;
	debounced?: number;
};

const TableSearch = ({
	pathname,
	isLoading = false,
	name = 'search',
	placeholder = 'Cari...',
	removeSearchParams: removes = [],
	debounced = 1000
}: SearchInputProps) => {
	const [value, setValue] = useState('');
	const searchParams = useSearchParams();
	const router = useRouter();
	const search = searchParams.get(name);
	const removeSearchParams = Array.from(new Set(['page', 'sort', ...removes]));

	const debounceSearch = useMemo(
		() =>
			debounce((val: string, path: string, paramsStr: string, remove: string[]) => {
				const newSearchParams = new URLSearchParams(paramsStr);
				remove.forEach((item) => newSearchParams.delete(item));
				if (val) {
					newSearchParams.set(name, val);
				} else {
					newSearchParams.delete(name);
				}
				router.push(`${path}?${newSearchParams.toString()}`);
			}, debounced),
		[name, router, debounced]
	);

	const handleSearchChange = (val?: string) => {
		const newValue = val || '';
		setValue(newValue);
		if (!pathname) return;
		debounceSearch(newValue, pathname, searchParams.toString(), removeSearchParams);
	};

	const handleClear = () => {
		setValue('');
		debounceSearch.cancel();
		if (!pathname) return;
		const newSearchParams = new URLSearchParams(searchParams.toString());
		removeSearchParams.forEach((item) => newSearchParams.delete(item));
		newSearchParams.delete(name);
		router.push(`${pathname}?${newSearchParams.toString()}`);
	};

	const handleSubmit = (e: React.SyntheticEvent<HTMLFormElement>) => {
		e.preventDefault();
		debounceSearch.cancel();
		if (!pathname) return;
		const newSearchParams = new URLSearchParams(searchParams.toString());
		removeSearchParams.forEach((item) => newSearchParams.delete(item));
		if (value) {
			newSearchParams.set(name, value);
		} else {
			newSearchParams.delete(name);
		}
		router.push(`${pathname}?${newSearchParams.toString()}`);
	};

	useEffect(() => {
		setValue(search ?? '');
	}, [search]);

	useEffect(() => {
		return () => {
			debounceSearch.cancel();
		};
	}, [debounceSearch]);

	return (
		<form className='w-full' onSubmit={handleSubmit}>
			<InputGroup>
				<InputGroupInput
					autoComplete='on'
					className='w-full'
					name='search'
					onChange={(e) => handleSearchChange(e?.target.value)}
					placeholder={placeholder}
					type='search'
					value={value}
				/>
				<InputGroupAddon align='inline-end'>
					{isLoading && <Spinner className='size-4' />}
					{value && !isLoading && (
						<InputGroupButton
							aria-label='Hapus pencarian'
							className='rounded-full'
							onClick={handleClear}
							size='icon-xs'
							variant='outline'
						>
							<XIcon />
						</InputGroupButton>
					)}
					<InputGroupButton aria-label='Cari' size={'icon-xs'} type='submit' variant='secondary'>
						<SearchIcon />
					</InputGroupButton>
				</InputGroupAddon>
			</InputGroup>
		</form>
	);
};

export { type SearchInputProps, TableSearch };
