import {
	ArrowUpCircleIcon,
	ChevronDownIcon,
	CopyIcon,
	TerminalIcon,
	Trash2Icon
} from 'lucide-react';
import type React from 'react';
import { useEffect, useMemo, useRef, useState } from 'react';

import { Button } from '@/components/ui/shadcn/button';
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger
} from '@/components/ui/shadcn/dropdown-menu';
import { type ProcessLogEntry, useProcessLog } from '@/hooks/use-process-log';

import { DialogContent } from './shadcn/dialog';

interface LogViewerProps {
	logs?: ProcessLogEntry[];
	title?: string;
}

const LIMIT_OPTIONS = [10, 25, 50, 100, 0] as const; // 0 represents 'All'

export const LogViewer: React.FC<LogViewerProps> = ({ title = 'LOG SYSTEM & IPC' }) => {
	const { logs, clearLogs: onClear } = useProcessLog();

	const [selectedLevel, setSelectedLevel] = useState<ProcessLogLevel | 'all'>('all');
	const [limit, setLimit] = useState<number>(10);
	const [visibleCount, setVisibleCount] = useState<number>(10);
	const [selectedIndices, setSelectedIndices] = useState<Set<number>>(new Set());

	const logContainerRef = useRef<HTMLDivElement>(null);
	const isInitialRender = useRef<boolean>(true);

	// Count logs by level
	const counts = useMemo(() => {
		const result: Record<ProcessLogLevel | 'all', number> = {
			all: logs.length,
			info: 0,
			warn: 0,
			error: 0,
			success: 0,
			progress: 0
		};
		for (const log of logs) {
			if (log.level in result) {
				result[log.level]++;
			}
		}
		return result;
	}, [logs]);

	// Filter logs by selected level
	const filteredLogs = useMemo(() => {
		if (selectedLevel === 'all') return logs;
		return logs.filter((log) => log.level === selectedLevel);
	}, [logs, selectedLevel]);

	// Calculate slice to display
	const displayedLogs = useMemo(() => {
		if (limit === 0) return filteredLogs;
		return filteredLogs.slice(-visibleCount);
	}, [filteredLogs, limit, visibleCount]);

	// Remaining hidden older logs
	const hiddenCount = useMemo(() => {
		if (limit === 0) return 0;
		return Math.max(0, filteredLogs.length - visibleCount);
	}, [filteredLogs.length, limit, visibleCount]);

	// Reset visibleCount & selectedIndices when level or limit changes
	// biome-ignore lint/correctness/useExhaustiveDependencies: reset visible count when filter or limit changes
	useEffect(() => {
		setVisibleCount(limit === 0 ? filteredLogs.length : limit);
		setSelectedIndices(new Set());
	}, [limit, selectedLevel]);

	// biome-ignore lint/correctness/useExhaustiveDependencies: auto scroll to bottom on new logs
	useEffect(() => {
		if (logContainerRef.current) {
			const el = logContainerRef.current;
			const isNearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 100;
			if (isInitialRender.current || isNearBottom) {
				el.scrollTop = el.scrollHeight;
				isInitialRender.current = false;
			}
		}
	}, [logs]);

	const handleLoadPrevious = () => {
		if (logContainerRef.current) {
			const el = logContainerRef.current;
			const prevScrollHeight = el.scrollHeight;

			const step = limit === 0 ? 10 : limit;
			setVisibleCount((prev) => prev + step);

			requestAnimationFrame(() => {
				if (el) {
					const newScrollHeight = el.scrollHeight;
					el.scrollTop += newScrollHeight - prevScrollHeight;
				}
			});
		}
	};

	const toggleSelectIndex = (index: number) => {
		setSelectedIndices((prev) => {
			const next = new Set(prev);
			if (next.has(index)) {
				next.delete(index);
			} else {
				next.add(index);
			}
			return next;
		});
	};

	const isAllSelected = displayedLogs.length > 0 && selectedIndices.size === displayedLogs.length;
	const isSomeSelected = selectedIndices.size > 0 && !isAllSelected;

	const toggleSelectAll = () => {
		if (isAllSelected) {
			setSelectedIndices(new Set());
		} else {
			const allIdxs = new Set(displayedLogs.map((_, idx) => idx));
			setSelectedIndices(allIdxs);
		}
	};

	const handleCopyLogs = () => {
		if (selectedIndices.size === 0) return;

		const selectedMessages = displayedLogs
			.filter((_, idx) => selectedIndices.has(idx))
			.map((l) => l.message)
			.join('\n');

		navigator.clipboard.writeText(selectedMessages);
	};

	const textColors: Record<ProcessLogLevel, string> = {
		error: 'text-red-400 font-semibold',
		warn: 'text-amber-400 font-semibold',
		success: 'text-emerald-400 font-medium',
		info: 'text-sky-300 font-medium',
		progress: 'text-purple-300 font-medium'
	};

	const getLogTextColor = (level: ProcessLogLevel): string => {
		return textColors[level] || 'text-slate-200';
	};

	return (
		<DialogContent className='flex h-[calc(100vh-100px)] max-w-xl flex-1 flex-col rounded-lg border border-slate-800 bg-slate-950 p-3 font-mono text-xs text-slate-100 shadow-inner sm:max-w-3xl'>
			{/* Terminal Header */}
			<div className='me-6 mb-2 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-2'>
				<div className='flex items-center gap-2 font-sans text-xs font-semibold tracking-wider text-slate-400 uppercase'>
					<TerminalIcon className='size-3.5 text-sky-400' />
					<span>{title}</span>
					<span className='font-mono text-[10px] text-slate-500'>({logs.length} baris)</span>
				</div>

				<div className='relative flex items-center gap-1.5'>
					{onClear && logs.length > 0 && (
						<DropdownMenu>
							<DropdownMenuTrigger className='inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 font-sans text-[11px] font-medium text-slate-400 transition-colors outline-none hover:bg-slate-800 hover:text-red-400'>
								<Trash2Icon className='size-3' />
								<span>Bersihkan</span>
								<ChevronDownIcon className='size-3 opacity-60' />
							</DropdownMenuTrigger>
							<DropdownMenuContent
								align='end'
								className='z-[100] min-w-44 border-slate-800 bg-slate-900 text-xs text-slate-200'
							>
								{selectedLevel !== 'all' && (
									<DropdownMenuItem
										onClick={() => onClear(selectedLevel)}
										className='cursor-pointer text-amber-400 hover:bg-slate-800 focus:bg-slate-800'
									>
										Bersihkan Level Filter ({selectedLevel.toUpperCase()})
									</DropdownMenuItem>
								)}
								<DropdownMenuItem
									onClick={() => onClear('all')}
									className='cursor-pointer text-red-400 hover:bg-slate-800 focus:bg-slate-800'
								>
									Bersihkan Semua Log
								</DropdownMenuItem>
								<DropdownMenuSeparator className='bg-slate-800' />
								<DropdownMenuItem
									onClick={() => onClear('progress')}
									className='cursor-pointer text-purple-400 hover:bg-slate-800 focus:bg-slate-800'
								>
									Hapus Log PROGRESS
								</DropdownMenuItem>
								<DropdownMenuItem
									onClick={() => onClear('info')}
									className='cursor-pointer hover:bg-slate-800 focus:bg-slate-800'
								>
									Hapus Log INFO
								</DropdownMenuItem>
								<DropdownMenuItem
									onClick={() => onClear('warn')}
									className='cursor-pointer hover:bg-slate-800 focus:bg-slate-800'
								>
									Hapus Log WARN
								</DropdownMenuItem>
								<DropdownMenuItem
									onClick={() => onClear('error')}
									className='cursor-pointer hover:bg-slate-800 focus:bg-slate-800'
								>
									Hapus Log ERROR
								</DropdownMenuItem>
								<DropdownMenuItem
									onClick={() => onClear('success')}
									className='cursor-pointer hover:bg-slate-800 focus:bg-slate-800'
								>
									Hapus Log SUCCESS
								</DropdownMenuItem>
							</DropdownMenuContent>
						</DropdownMenu>
					)}

					<Button
						variant='ghost'
						size='xs'
						disabled={selectedIndices.size === 0}
						onClick={handleCopyLogs}
						className='flex cursor-pointer items-center gap-1 text-[11px] text-slate-400 hover:bg-slate-800 hover:text-slate-100 disabled:cursor-not-allowed disabled:opacity-40'
					>
						<CopyIcon className='size-3' />
						<span>
							{selectedIndices.size > 0 ? `Salin Logs (${selectedIndices.size})` : 'Salin Logs'}
						</span>
					</Button>
				</div>
			</div>

			{/* Toolbar Controls: Filter Level, Master Checkbox & Limit */}
			<div className='mb-2 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/60 pb-2 font-sans text-xs'>
				{/* Select All Checkbox & Level Filter Badges */}
				<div className='flex flex-wrap items-center gap-2'>
					{displayedLogs.length > 0 && (
						<label className='mr-1 flex cursor-pointer items-center gap-1.5 rounded border border-slate-800 bg-slate-900/80 px-2 py-0.5 text-[11px] text-slate-400 select-none hover:text-slate-200'>
							<input
								type='checkbox'
								checked={isAllSelected}
								ref={(el) => {
									if (el) el.indeterminate = isSomeSelected;
								}}
								onChange={toggleSelectAll}
								className='size-3.5 cursor-pointer rounded border-slate-700 bg-slate-900 accent-sky-500'
							/>
							<span>Pilih Semua</span>
						</label>
					)}

					<span className='mr-0.5 text-[10px] tracking-wider text-slate-500 uppercase'>Filter:</span>
					<DropdownMenu>
						<DropdownMenuTrigger className='inline-flex cursor-pointer items-center gap-1.5 rounded border border-slate-800 bg-slate-900 px-2.5 py-0.5 font-sans text-[11px] font-medium text-slate-200 transition-colors outline-none hover:border-slate-700'>
							<span className='capitalize'>
								{selectedLevel === 'all' ? 'Semua' : selectedLevel} ({counts[selectedLevel]})
							</span>
							<ChevronDownIcon className='size-3 text-slate-400 opacity-70' />
						</DropdownMenuTrigger>
						<DropdownMenuContent
							align='start'
							className='z-[100] min-w-36 border-slate-800 bg-slate-900 text-xs text-slate-200'
						>
							{(['all', 'progress', 'info', 'warn', 'error', 'success'] as const).map((lvl) => {
								const count = counts[lvl];
								const isSelected = selectedLevel === lvl;
								const textColors: Record<typeof lvl, string> = {
									all: 'text-slate-200',
									progress: 'text-purple-400',
									info: 'text-sky-400',
									warn: 'text-amber-400',
									error: 'text-red-400',
									success: 'text-emerald-400'
								};

								return (
									<DropdownMenuItem
										key={lvl}
										onClick={() => setSelectedLevel(lvl)}
										className={`flex cursor-pointer items-center justify-between capitalize hover:bg-slate-800 focus:bg-slate-800 ${
											isSelected ? 'bg-slate-800/80 font-bold' : ''
										}`}
									>
										<span className={textColors[lvl]}>{lvl === 'all' ? 'Semua' : lvl}</span>
										<span className='ml-2 font-mono text-[10px] text-slate-500'>({count})</span>
									</DropdownMenuItem>
								);
							})}
						</DropdownMenuContent>
					</DropdownMenu>
				</div>

				{/* Limit Control */}
				<div className='ml-auto flex items-center gap-1 text-[11px] text-slate-400'>
					<span className='text-[10px] tracking-wider text-slate-500 uppercase'>Limit:</span>
					{LIMIT_OPTIONS.map((opt) => (
						<button
							key={opt}
							type='button'
							onClick={() => setLimit(opt)}
							className={`cursor-pointer rounded px-1.5 py-0.5 font-mono text-[11px] transition-colors ${
								limit === opt
									? 'bg-sky-600 font-bold text-white'
									: 'bg-slate-800/60 text-slate-400 hover:text-slate-200'
							}`}
						>
							{opt === 0 ? 'All' : opt}
						</button>
					))}
				</div>
			</div>

			{/* Terminal Content Box */}
			<div
				ref={logContainerRef}
				className='flex h-full flex-col gap-1 overflow-y-auto pr-1 font-mono text-[12.5px] leading-relaxed selection:bg-sky-900 selection:text-white'
			>
				{/* Load Previous Logs Button */}
				{hiddenCount > 0 && (
					<div className='mb-1 flex justify-center border-b border-slate-800/60 py-1.5'>
						<Button
							variant='ghost'
							size='xs'
							onClick={handleLoadPrevious}
							className='flex cursor-pointer items-center gap-1.5 rounded border border-sky-900/50 px-3 py-1 font-sans text-[11px] text-sky-400 hover:bg-slate-900 hover:text-sky-300'
						>
							<ArrowUpCircleIcon className='size-3.5' />
							<span>
								Muat {limit > 0 ? Math.min(limit, hiddenCount) : hiddenCount} log sebelumnya (tersisa{' '}
								{hiddenCount} log)
							</span>
						</Button>
					</div>
				)}

				{displayedLogs.length === 0 ? (
					<span className='py-4 text-center text-slate-500 italic'>
						{logs.length === 0 ? 'Belum ada log aktivitas...' : 'Tidak ada log untuk level yang dipilih.'}
					</span>
				) : (
					displayedLogs.map((log, index) => {
						const isSelected = selectedIndices.has(index);
						const isProgress = log.level === 'progress';
						return (
							// biome-ignore lint/a11y/useSemanticElements: log row selection
							<div
								key={`${index}-${log.message.slice(0, 20)}`}
								role='button'
								tabIndex={0}
								onClick={() => toggleSelectIndex(index)}
								onKeyDown={(e) => {
									if (e.key === 'Enter' || e.key === ' ') {
										e.preventDefault();
										toggleSelectIndex(index);
									}
								}}
								className={`flex cursor-pointer items-start gap-2 rounded-xs px-1.5 py-1 transition-colors outline-none hover:bg-slate-900/80 ${
									isSelected ? 'bg-sky-950/60 text-sky-100' : ''
								} ${isProgress ? 'border border-purple-900/30 bg-purple-950/20' : ''}`}
							>
								<input
									type='checkbox'
									checked={isSelected}
									onChange={(e) => {
										e.stopPropagation();
										toggleSelectIndex(index);
									}}
									className='mt-1 size-3.5 shrink-0 cursor-pointer rounded border-slate-700 bg-slate-900 accent-sky-500'
								/>
								<div className={`flex flex-1 flex-col gap-1 wrap-break-word ${getLogTextColor(log.level)}`}>
									<div className='flex flex-wrap items-center justify-between gap-2'>
										<span>{log.message}</span>
										{typeof log.progress === 'number' && (
											<span className='py-0.2 shrink-0 rounded border border-purple-800 bg-purple-950 px-1.5 font-mono text-[10px] text-purple-300'>
												{log.progress}%
											</span>
										)}
									</div>
									{typeof log.progress === 'number' && (
										<div className='my-0.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800/80'>
											<div
												className='h-full rounded-full bg-purple-500 transition-all duration-300'
												style={{ width: `${Math.min(100, Math.max(0, log.progress))}%` }}
											/>
										</div>
									)}
								</div>
							</div>
						);
					})
				)}
			</div>
		</DialogContent>
	);
};
