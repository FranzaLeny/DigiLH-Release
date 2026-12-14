'use client';

import { AlertCircleIcon } from 'lucide-react';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { FormTextField } from '@/shared/components/field/text';
import { LoadingOverlay } from '@/shared/components/ui/loading';
import { Alert, AlertDescription, AlertTitle } from '@/shared/components/ui/shadcn/alert';
import { Button } from '@/shared/components/ui/shadcn/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/shared/components/ui/shadcn/card';
import { FieldGroup } from '@/shared/components/ui/shadcn/field';
import { Spinner } from '@/shared/components/ui/shadcn/spinner';
import { getDirtyValues } from '@/shared/utils/object';
import { zodResolver } from '@/shared/utils/zod';
import { useSessionContext } from '../../providers/session-provider';
import {
	type InputUpdateProfileSchema,
	type OutputUpdateProfileSchema,
	UpdateProfileSchema
} from '../../schema';
import { getDefaultProfileValues, updateUser } from '../../service';

export const UpdateProfileForm = () => {
	const { user, refetch } = useSessionContext();

	const {
		handleSubmit,
		control,
		formState: { isSubmitting, dirtyFields, errors, isValid, isDirty },
		reset
	} = useForm<InputUpdateProfileSchema, unknown, OutputUpdateProfileSchema>({
		resolver: zodResolver(UpdateProfileSchema),
		mode: 'onTouched',
		defaultValues: getDefaultProfileValues(user)
	});

	const canSubmit = isDirty && isValid && !isSubmitting;

	const onSubmit = async (data: OutputUpdateProfileSchema) => {
		const payload = getDirtyValues({ dirtyFields, values: data });
		const res = await updateUser(payload).catch((err) => ({ error: err }));
		if (!res || res.error) {
			toast.error('Gagal', { description: res?.error?.message || 'Gagal mengubah profil' });
		} else {
			refetch();
			toast.success('Berhasil', { description: 'Profil berhasil diubah' });
		}
	};

	// biome-ignore lint/correctness/useExhaustiveDependencies: <reset>
	useEffect(() => {
		if (user) {
			reset(getDefaultProfileValues(user));
		}
	}, [user]);

	return (
		<Card className='relative w-full gap-4 lg:w-1/2'>
			<LoadingOverlay isLoading={isSubmitting}>Menyimpan...</LoadingOverlay>
			<CardHeader>
				<CardTitle>Ubah Profil</CardTitle>
			</CardHeader>
			<CardContent>
				<form onSubmit={handleSubmit(onSubmit)}>
					<FieldGroup>
						<FormTextField autoFocus control={control} fieldName='name' label='Nama' />
						<FormTextField control={control} fieldName='username' label='Username' />
						<FormTextField control={control} fieldName='displayUsername' label='Username Tampilan' />
						{errors?.root?.message && (
							<Alert variant='destructive'>
								<AlertCircleIcon />
								<AlertTitle>Terjadi Kesalahan</AlertTitle>
								<AlertDescription>
									<ul className='list-inside list-disc text-sm'>
										{errors?.root?.message?.split('||')?.map((error) => (
											<li key={error}>{error}</li>
										))}
									</ul>
								</AlertDescription>
							</Alert>
						)}
						<Button className='ml-auto' disabled={!canSubmit} type='submit'>
							{isSubmitting && <Spinner />}
							Simpan Perubahan
						</Button>
					</FieldGroup>
				</form>
			</CardContent>
		</Card>
	);
};
