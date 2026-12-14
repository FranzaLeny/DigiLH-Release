'use client';

import {
	addHours,
	endOfDay,
	endOfHour,
	endOfMinute,
	format,
	setHours,
	setMilliseconds,
	setMinutes,
	setSeconds,
	startOfDay,
	startOfHour,
	startOfMinute,
	subHours
} from 'date-fns';
import { Clock, XIcon } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';

import { cn } from '@/shared/utils/css';
import { Button } from './shadcn/button';
import {
	InputGroup,
	InputGroupAddon,
	InputGroupButton,
	InputGroupInput
} from './shadcn/input-group';
import { Popover, PopoverContent, PopoverTrigger } from './shadcn/popover';
import { ScrollArea } from './shadcn/scroll-area';

type TimeOption = { value: number; label: string; disabled?: boolean };

const AM_VALUE = 0;
const PM_VALUE = 1;

const parseTimeToDate = (timeStr?: string | Date | null): Date => {
	const defaultDate = new Date();
	if (!timeStr) return defaultDate;
	if (timeStr instanceof Date) return timeStr;
	const parts = timeStr.split(':');
	const hours = Number.parseInt(parts[0], 10) || 0;
	const minutes = Number.parseInt(parts[1], 10) || 0;
	const seconds = Number.parseInt(parts[2], 10) || 0;
	return setHours(setMinutes(setSeconds(setMilliseconds(defaultDate, 0), seconds), minutes), hours);
};

const dateToTimeStr = (date: Date): string => {
	const hours = date.getHours().toString().padStart(2, '0');
	const minutes = date.getMinutes().toString().padStart(2, '0');
	const seconds = date.getSeconds().toString().padStart(2, '0');
	return `${hours}:${minutes}:${seconds}`;
};

const buildTime = ({
	use12HourFormat,
	value,
	hour,
	minute,
	second,
	ampm
}: {
	use12HourFormat?: boolean;
	value: Date;
	formatStr: string;
	hour: number;
	minute: number;
	second: number;
	ampm: number;
}) => {
	let h = hour;
	if (use12HourFormat) {
		h = hour === 12 ? ampm * 12 : hour + ampm * 12;
	}
	return setSeconds(setMinutes(setHours(value, h), minute), second);
};

const TimeItem = ({
	option,
	selected,
	onSelect,
	className,
	disabled
}: {
	option: TimeOption;
	selected: boolean;
	onSelect: (option: TimeOption) => void;
	className?: string;
	disabled?: boolean;
}) => {
	return (
		<Button
			className={cn('text-center', className)}
			disabled={disabled}
			onClick={() => onSelect(option)}
			size='icon-sm'
			variant={selected ? 'default' : 'ghost'}
		>
			{option.label}
		</Button>
	);
};

export type TimePickerProps = Omit<
	React.ComponentProps<typeof InputGroupInput>,
	'value' | 'onChange' | 'children'
> & {
	use12HourFormat?: boolean;
	value?: string | Date;
	onChange?: (value: string) => void;
	min?: string | Date;
	max?: string | Date;
	modal?: boolean;

	onClear?: () => void;
	invalid?: boolean;
	isClearable?: boolean;
};

export const TimePicker = (props: TimePickerProps) => {
	const {
		value,
		onChange,
		use12HourFormat = false,
		min,
		max,
		disabled,
		modal,
		isClearable,
		readOnly,
		invalid,
		name,
		onClear,
		...rest
	} = props;
	const dateValue = useMemo(() => parseTimeToDate(value), [value]);
	const minDate = useMemo(() => (min ? parseTimeToDate(min) : undefined), [min]);
	const maxDate = useMemo(() => (max ? parseTimeToDate(max) : undefined), [max]);

	const formatStr = useMemo(
		() => (use12HourFormat ? 'yyyy-MM-dd hh:mm:ss.SSS a xxxx' : 'yyyy-MM-dd HH:mm:ss.SSS xxxx'),
		[use12HourFormat]
	);
	const canClear = isClearable && !disabled && !readOnly && !!value;

	const ampm = format(dateValue, 'a') === 'AM' ? AM_VALUE : PM_VALUE;
	const hour = use12HourFormat ? +format(dateValue, 'hh') : dateValue.getHours();
	const minute = dateValue.getMinutes();
	const second = dateValue.getSeconds();

	const _hourIn24h = useMemo(() => {
		return use12HourFormat ? (hour % 12) + ampm * 12 : hour;
	}, [hour, use12HourFormat, ampm]);

	const hours: TimeOption[] = useMemo(
		() =>
			Array.from({ length: use12HourFormat ? 12 : 24 }, (_, i) => {
				let disabled = false;
				const hourValue = use12HourFormat ? (i === 0 ? 12 : i) : i;
				const hDate = setHours(dateValue, use12HourFormat ? i + ampm * 12 : i);
				const hStart = startOfHour(hDate);
				const hEnd = endOfHour(hDate);
				if (minDate && hEnd < minDate) disabled = true;
				if (maxDate && hStart > maxDate) disabled = true;
				return { value: hourValue, label: hourValue.toString().padStart(2, '0'), disabled };
			}),
		[dateValue, minDate, maxDate, use12HourFormat, ampm]
	);

	const minutes: TimeOption[] = useMemo(() => {
		const anchorDate = setHours(dateValue, _hourIn24h);
		return Array.from({ length: 60 }, (_, i) => {
			let disabled = false;
			const mDate = setMinutes(anchorDate, i);
			const mStart = startOfMinute(mDate);
			const mEnd = endOfMinute(mDate);
			if (minDate && mEnd < minDate) disabled = true;
			if (maxDate && mStart > maxDate) disabled = true;
			return { value: i, label: i.toString().padStart(2, '0'), disabled };
		});
	}, [dateValue, minDate, maxDate, _hourIn24h]);

	const seconds: TimeOption[] = useMemo(() => {
		const anchorDate = setMilliseconds(setMinutes(setHours(dateValue, _hourIn24h), minute), 0);
		const _min = minDate ? setMilliseconds(minDate, 0) : undefined;
		const _max = maxDate ? setMilliseconds(maxDate, 0) : undefined;
		return Array.from({ length: 60 }, (_, i) => {
			let disabled = false;
			const sDate = setSeconds(anchorDate, i);
			if (_min && sDate < _min) disabled = true;
			if (_max && sDate > _max) disabled = true;
			return { value: i, label: i.toString().padStart(2, '0'), disabled };
		});
	}, [dateValue, minute, minDate, maxDate, _hourIn24h]);

	const ampmOptions = useMemo(() => {
		const startD = startOfDay(dateValue);
		const endD = endOfDay(dateValue);
		return [
			{ value: AM_VALUE, label: 'AM' },
			{ value: PM_VALUE, label: 'PM' }
		].map((v) => {
			let disabled = false;
			const start = addHours(startD, v.value * 12);
			const end = subHours(endD, (1 - v.value) * 12);
			if (minDate && end < minDate) disabled = true;
			if (maxDate && start > maxDate) disabled = true;
			return { ...v, disabled };
		});
	}, [dateValue, minDate, maxDate]);

	const [open, setOpen] = useState(false);

	const hourRef = useRef<HTMLDivElement>(null);
	const minuteRef = useRef<HTMLDivElement>(null);
	const secondRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		const timeoutId = setTimeout(() => {
			if (open) {
				hourRef.current?.scrollIntoView({ behavior: 'auto' });
				minuteRef.current?.scrollIntoView({ behavior: 'auto' });
				secondRef.current?.scrollIntoView({ behavior: 'auto' });
			}
		}, 1);
		return () => clearTimeout(timeoutId);
	}, [open]);

	const onHourChange = (v: TimeOption) => {
		if (readOnly || disabled) return;

		let nextMin = minute;
		let nextSec = second;
		if (minDate) {
			const newTime = buildTime({
				use12HourFormat,
				value: dateValue,
				formatStr,
				hour: v.value,
				minute,
				second,
				ampm
			});
			if (newTime < minDate) {
				nextMin = minDate.getMinutes();
				nextSec = minDate.getSeconds();
			}
		}
		if (maxDate) {
			const newTime = buildTime({
				use12HourFormat,
				value: dateValue,
				formatStr,
				hour: v.value,
				minute,
				second,
				ampm
			});
			if (newTime > maxDate) {
				nextMin = maxDate.getMinutes();
				nextSec = maxDate.getSeconds();
			}
		}
		const finalTime = buildTime({
			use12HourFormat,
			value: dateValue,
			formatStr,
			hour: v.value,
			minute: nextMin,
			second: nextSec,
			ampm
		});
		onChange?.(dateToTimeStr(finalTime));
	};

	const onMinuteChange = (v: TimeOption) => {
		if (readOnly || disabled) return;

		let nextSec = second;
		if (minDate) {
			const newTime = buildTime({
				use12HourFormat,
				value: dateValue,
				formatStr,
				hour,
				minute: v.value,
				second,
				ampm
			});
			if (newTime < minDate) {
				nextSec = minDate.getSeconds();
			}
		}
		if (maxDate) {
			const newTime = buildTime({
				use12HourFormat,
				value: dateValue,
				formatStr,
				hour,
				minute: v.value,
				second,
				ampm
			});
			if (newTime > maxDate) {
				nextSec = maxDate.getSeconds();
			}
		}
		const finalTime = buildTime({
			use12HourFormat,
			value: dateValue,
			formatStr,
			hour,
			minute: v.value,
			second: nextSec,
			ampm
		});
		onChange?.(dateToTimeStr(finalTime));
	};

	const onAmpmChange = (v: TimeOption) => {
		if (readOnly || disabled) return;

		let nextHour = hour;
		let nextMin = minute;
		let nextSec = second;
		if (minDate) {
			const newTime = buildTime({
				use12HourFormat,
				value: dateValue,
				formatStr,
				hour,
				minute,
				second,
				ampm: v.value
			});
			if (newTime < minDate) {
				const minH = minDate.getHours() % 12;
				nextHour = minH === 0 ? 12 : minH;
				nextMin = minDate.getMinutes();
				nextSec = minDate.getSeconds();
			}
		}
		if (maxDate) {
			const newTime = buildTime({
				use12HourFormat,
				value: dateValue,
				formatStr,
				hour,
				minute,
				second,
				ampm: v.value
			});
			if (newTime > maxDate) {
				const maxH = maxDate.getHours() % 12;
				nextHour = maxH === 0 ? 12 : maxH;
				nextMin = maxDate.getMinutes();
				nextSec = maxDate.getSeconds();
			}
		}
		const finalTime = buildTime({
			use12HourFormat,
			value: dateValue,
			formatStr,
			hour: nextHour,
			minute: nextMin,
			second: nextSec,
			ampm: v.value
		});
		onChange?.(dateToTimeStr(finalTime));
	};

	const onSecondChange = (v: TimeOption) => {
		if (readOnly || disabled) return;

		const finalTime = buildTime({
			use12HourFormat,
			value: dateValue,
			formatStr,
			hour,
			minute,
			second: v.value,
			ampm
		});
		onChange?.(dateToTimeStr(finalTime));
	};

	const display = useMemo(() => {
		if (!value) return '';
		return format(dateValue, use12HourFormat ? 'hh:mm:ss a' : 'HH:mm:ss');
	}, [value, dateValue, use12HourFormat]);
	const handleClear = (e: React.MouseEvent) => {
		e.stopPropagation();
		onClear?.();
	};
	return (
		<Popover
			modal={modal}
			onOpenChange={disabled || readOnly ? undefined : setOpen}
			open={disabled || readOnly ? false : open}
		>
			<PopoverTrigger
				disabled={disabled || readOnly}
				nativeButton={false}
				render={<InputGroup />}
				tabIndex={disabled || readOnly ? -1 : 0}
			>
				<InputGroupInput
					disabled={disabled}
					{...rest}
					aria-invalid={invalid}
					aria-label={name}
					readOnly
					value={display || ''}
				/>
				<InputGroupAddon align='inline-end' className='cursor-pointer'>
					{canClear && (
						<InputGroupButton
							aria-label='clear'
							className='ml-auto size-5 rounded-full'
							onClick={handleClear}
							size='icon-xs'
							tabIndex={-1}
							variant='ghost'
						>
							<XIcon />
						</InputGroupButton>
					)}
					<Clock className='text-muted-foreground size-4' />
				</InputGroupAddon>
			</PopoverTrigger>
			<PopoverContent align='start' className='m-0 w-fit min-w-fit p-0' side='bottom'>
				<div className='w-fit flex-col gap-2 p-2'>
					<div className='flex h-56 grow'>
						<ScrollArea className='h-full grow'>
							<div className='flex grow flex-col items-stretch overflow-y-auto py-3 pe-4'>
								{hours.map((v) => (
									<div key={v.value} ref={v.value === hour ? hourRef : undefined}>
										<TimeItem
											disabled={v.disabled}
											onSelect={onHourChange}
											option={v}
											selected={v.value === hour}
										/>
									</div>
								))}
							</div>
						</ScrollArea>
						<ScrollArea className='h-full grow'>
							<div className='flex grow flex-col items-stretch overflow-y-auto py-3 pe-4'>
								{minutes.map((v) => (
									<div key={v.value} ref={v.value === minute ? minuteRef : undefined}>
										<TimeItem
											disabled={v.disabled}
											onSelect={onMinuteChange}
											option={v}
											selected={v.value === minute}
										/>
									</div>
								))}
							</div>
						</ScrollArea>
						<ScrollArea className='h-full grow'>
							<div className='flex grow flex-col items-stretch overflow-y-auto py-3 pe-4'>
								{seconds.map((v) => (
									<div key={v.value} ref={v.value === second ? secondRef : undefined}>
										<TimeItem
											disabled={v.disabled}
											onSelect={onSecondChange}
											option={v}
											selected={v.value === second}
										/>
									</div>
								))}
							</div>
						</ScrollArea>
						{use12HourFormat && (
							<ScrollArea className='h-full grow'>
								<div className='flex grow flex-col items-stretch overflow-y-auto py-3 pe-4'>
									{ampmOptions.map((v) => (
										<TimeItem
											className='h-8'
											disabled={v.disabled}
											key={v.value}
											onSelect={onAmpmChange}
											option={v}
											selected={v.value === ampm}
										/>
									))}
								</div>
							</ScrollArea>
						)}
					</div>
				</div>
			</PopoverContent>
		</Popover>
	);
};
