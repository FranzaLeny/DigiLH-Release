'use client';

import { QrCodeIcon } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/shared/components/ui/shadcn/button';
import { ScanDialog } from './scan-dialog';

export const ScanButton = ({ isPublic }: { isPublic?: boolean }) => {
	const [showScanDialog, setShowScanDialog] = useState(false);

	return (
		<>
			<Button onClick={() => setShowScanDialog(true)} size='sm' variant='outline'>
				<QrCodeIcon className='mr-2 h-4 w-4' />
				Chek Pengaduan
			</Button>
			<ScanDialog isPublic={isPublic} onOpenChange={setShowScanDialog} open={showScanDialog} />
		</>
	);
};
