'use client';

import Placeholder from '@tiptap/extension-placeholder';
import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import {
	BoldIcon,
	Heading1Icon,
	Heading2Icon,
	Heading3Icon,
	ItalicIcon,
	LinkIcon,
	ListIcon,
	ListOrderedIcon,
	MinusIcon,
	QuoteIcon,
	RedoIcon,
	StrikethroughIcon,
	UndoIcon
} from 'lucide-react';
import { useEffect, useState } from 'react';

import { Button } from '@/shared/components/ui/shadcn/button';
import {
	Dialog,
	DialogContent,
	DialogFooter,
	DialogHeader,
	DialogTitle
} from '@/shared/components/ui/shadcn/dialog';
import { Input } from '@/shared/components/ui/shadcn/input';
import { Spinner } from '@/shared/components/ui/shadcn/spinner';
import { cn } from '@/shared/utils/css';

type TipTapEditorProps = {
	initialContent?: Record<string, unknown> | null;
	onChange?: (content: Record<string, unknown>, text: string) => void;
	placeholder?: string;
	className?: string;
	disabled?: boolean;
};

export const TipTapEditor = ({
	initialContent,
	onChange,
	placeholder = 'Mulai ketik naskah artikel berita di sini...',
	className,
	disabled = false
}: TipTapEditorProps) => {
	const [linkDialogOpen, setLinkDialogOpen] = useState(false);
	const [linkUrl, setLinkUrl] = useState('');

	const editor = useEditor({
		immediatelyRender: false,
		extensions: [
			StarterKit.configure({
				heading: { levels: [1, 2, 3] },
				link: {
					openOnClick: false,
					HTMLAttributes: {
						class: 'text-primary underline font-medium hover:text-primary/80 transition-colors'
					}
				}
			}),
			Placeholder.configure({ placeholder })
		],
		content: initialContent || { type: 'doc', content: [] },
		editable: !disabled,
		editorProps: {
			attributes: {
				class:
					'prose dark:prose-invert max-w-none 2xl:min-h-100 min-h-75 p-4 sm:p-6 outline-none focus:outline-none'
			}
		},
		onUpdate: ({ editor: updatedEditor }) => {
			const json = updatedEditor.getJSON() as Record<string, unknown>;
			const text = updatedEditor.getText();
			onChange?.(json, text);
		}
	});

	// Sync content if initialContent changes after initial mount (e.g. from async fetch)
	useEffect(() => {
		if (editor && initialContent && !editor.isDestroyed) {
			const currentJson = JSON.stringify(editor.getJSON());
			const newJson = JSON.stringify(initialContent);
			if (currentJson !== newJson) {
				editor.commands.setContent(initialContent, { emitUpdate: true });
			}
		}
	}, [editor, initialContent]);

	const applyLink = () => {
		if (!editor) return;
		if (linkUrl.trim()) {
			let formattedUrl = linkUrl.trim();
			if (!/^https?:\/\//i.test(formattedUrl)) {
				formattedUrl = `https://${formattedUrl}`;
			}
			editor.chain().focus().extendMarkRange('link').setLink({ href: formattedUrl }).run();
		} else {
			editor.chain().focus().extendMarkRange('link').unsetLink().run();
		}
		setLinkDialogOpen(false);
		setLinkUrl('');
	};

	if (!editor) {
		return (
			<div className='bg-muted/20 flex min-h-[360px] items-center justify-center rounded-lg border'>
				<Spinner className='text-muted-foreground size-6' />
			</div>
		);
	}

	return (
		<div className={cn('bg-card relative flex flex-col rounded-xl border shadow-2xs', className)}>
			{/* Toolbar */}
			<div className='bg-card/95 sticky top-0 z-10 flex flex-wrap items-center gap-1 border-b px-3 py-2 backdrop-blur-sm'>
				<Button
					disabled={disabled}
					onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
					size='icon-sm'
					type='button'
					variant={editor.isActive('heading', { level: 1 }) ? 'secondary' : 'ghost'}
				>
					<Heading1Icon className='size-4' />
				</Button>

				<Button
					disabled={disabled}
					onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
					size='icon-sm'
					type='button'
					variant={editor.isActive('heading', { level: 2 }) ? 'secondary' : 'ghost'}
				>
					<Heading2Icon className='size-4' />
				</Button>

				<Button
					disabled={disabled}
					onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
					size='icon-sm'
					type='button'
					variant={editor.isActive('heading', { level: 3 }) ? 'secondary' : 'ghost'}
				>
					<Heading3Icon className='size-4' />
				</Button>

				<div className='bg-border/60 mx-1 h-4 w-px' />

				<Button
					disabled={disabled}
					onClick={() => editor.chain().focus().toggleBold().run()}
					size='icon-sm'
					type='button'
					variant={editor.isActive('bold') ? 'secondary' : 'ghost'}
				>
					<BoldIcon className='size-4' />
				</Button>

				<Button
					disabled={disabled}
					onClick={() => editor.chain().focus().toggleItalic().run()}
					size='icon-sm'
					type='button'
					variant={editor.isActive('italic') ? 'secondary' : 'ghost'}
				>
					<ItalicIcon className='size-4' />
				</Button>

				<Button
					disabled={disabled}
					onClick={() => editor.chain().focus().toggleStrike().run()}
					size='icon-sm'
					type='button'
					variant={editor.isActive('strike') ? 'secondary' : 'ghost'}
				>
					<StrikethroughIcon className='size-4' />
				</Button>

				<div className='bg-border/60 mx-1 h-4 w-px' />

				<Button
					disabled={disabled}
					onClick={() => editor.chain().focus().toggleBulletList().run()}
					size='icon-sm'
					type='button'
					variant={editor.isActive('bulletList') ? 'secondary' : 'ghost'}
				>
					<ListIcon className='size-4' />
				</Button>

				<Button
					disabled={disabled}
					onClick={() => editor.chain().focus().toggleOrderedList().run()}
					size='icon-sm'
					type='button'
					variant={editor.isActive('orderedList') ? 'secondary' : 'ghost'}
				>
					<ListOrderedIcon className='size-4' />
				</Button>

				<Button
					disabled={disabled}
					onClick={() => editor.chain().focus().toggleBlockquote().run()}
					size='icon-sm'
					type='button'
					variant={editor.isActive('blockquote') ? 'secondary' : 'ghost'}
				>
					<QuoteIcon className='size-4' />
				</Button>

				<Button
					disabled={disabled}
					onClick={() => editor.chain().focus().setHorizontalRule().run()}
					size='icon-sm'
					type='button'
					variant='ghost'
				>
					<MinusIcon className='size-4' />
				</Button>

				<div className='bg-border/60 mx-1 h-4 w-px' />

				<Button
					disabled={disabled}
					onClick={() => {
						setLinkUrl(editor.getAttributes('link').href || '');
						setLinkDialogOpen(true);
					}}
					size='icon-sm'
					type='button'
					variant={editor.isActive('link') ? 'secondary' : 'ghost'}
				>
					<LinkIcon className='size-4' />
				</Button>

				<div className='bg-border/60 mx-1 h-4 w-px' />

				<Button
					disabled={disabled || !editor.can().undo()}
					onClick={() => editor.chain().focus().undo().run()}
					size='icon-sm'
					type='button'
					variant='ghost'
				>
					<UndoIcon className='size-4' />
				</Button>

				<Button
					disabled={disabled || !editor.can().redo()}
					onClick={() => editor.chain().focus().redo().run()}
					size='icon-sm'
					type='button'
					variant='ghost'
				>
					<RedoIcon className='size-4' />
				</Button>
			</div>

			{/* Canvas */}
			<div className='bg-card grow overflow-y-auto'>
				<EditorContent editor={editor} />
			</div>

			{/* Insert Link Dialog */}
			<Dialog onOpenChange={setLinkDialogOpen} open={linkDialogOpen}>
				<DialogContent className='sm:max-w-md'>
					<DialogHeader>
						<DialogTitle>Tautan URL</DialogTitle>
					</DialogHeader>
					<div className='space-y-3 py-2'>
						<Input
							onChange={(e) => setLinkUrl(e.target.value)}
							onKeyDown={(e) => {
								if (e.key === 'Enter') {
									e.preventDefault();
									applyLink();
								}
							}}
							placeholder='https://contoh.id/dokumen'
							value={linkUrl}
						/>
					</div>
					<DialogFooter>
						<Button
							onClick={() => {
								setLinkDialogOpen(false);
								setLinkUrl('');
							}}
							type='button'
							variant='outline'
						>
							Batal
						</Button>
						<Button onClick={applyLink} type='button'>
							Simpan
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</div>
	);
};
