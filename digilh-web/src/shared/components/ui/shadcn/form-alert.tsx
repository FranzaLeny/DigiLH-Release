import { AlertCircleIcon } from 'lucide-react';
import { Activity } from 'react';
import { Alert, AlertDescription, AlertTitle } from '@/shared/components/ui/shadcn/alert';

type AlertErrorProps = React.ComponentProps<'div'> & { title?: string; show?: boolean };

export const AlertError = ({ title, children, show = true }: AlertErrorProps) => {
	return (
		<Activity mode={show ? 'visible' : 'hidden'}>
			<Alert variant='destructive'>
				<AlertCircleIcon />
				<AlertTitle>{title}</AlertTitle>
				<AlertDescription>{children}</AlertDescription>
			</Alert>
		</Activity>
	);
};
