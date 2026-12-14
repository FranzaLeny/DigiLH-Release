import { STATUS, STATUS_LABEL } from '@core/constants/status';
import { AppError, validateOrThrow } from '@core/utils/error';
import type { SessionUser } from '@/core/middlewares/auth';

import type {
	ProgramCreateInput,
	ProgramPublic,
	ProgramQueryFilter,
	ProgramRow,
	ProgramUpdateInput
} from './program.model';
import {
	countProgram,
	deleteProgram,
	findManyProgram,
	findProgramById,
	findProgramBySlug,
	insertProgram,
	updateProgram
} from './program.repository';

export const slugify = (text: string): string => {
	return text
		.toLowerCase()
		.trim()
		.replace(/[^\w\s-]/g, '')
		.replace(/[\s_-]+/g, '-')
		.replace(/^-+|-+$/g, '');
};

const generatePublicProgram = (program: ProgramRow): ProgramPublic => {
	return {
		deskripsi: program.deskripsi,
		gambarSampul: program.gambarSampul,
		highlight: program.highlight,
		judul: program.judul,
		kategori: program.kategori,
		ringkasan: program.ringkasan,
		slug: program.slug,
		targetWilayah: program.targetWilayah
	};
};

const generateListPublicProgram = (programs: ProgramRow[]): ProgramPublic[] => {
	return programs.map(generatePublicProgram);
};

export const getProgramList = async (query: ProgramQueryFilter, session: SessionUser) => {
	const isPublic = !session?.hasPermission;
	const filter = { ...query, status: isPublic ? STATUS.ACTIVE : query.status };
	const limit = filter?.limit ?? 10;
	const page = filter?.page ?? 1;
	const [items, total] = await Promise.all([findManyProgram({ filter }), countProgram({ filter })]);

	const totalPages = Math.ceil(total / limit) || 1;

	return {
		items: isPublic ? generateListPublicProgram(items) : items,
		meta: {
			total,
			totalPages,
			currentPage: page,
			nextPage: page < totalPages ? page + 1 : null,
			prevPage: page > 1 ? page - 1 : null,
			limit
		}
	};
};

export const getProgramById = async (id: string): Promise<ProgramRow> => {
	const item = await findProgramById({ id });
	if (!item) {
		throw new AppError({
			statusCode: 404,
			errorCode: 'DATA_NOT_FOUND',
			message: 'Program unggulan tidak ditemukan.'
		});
	}
	return item;
};

export const getProgramBySlug = async (slug: string): Promise<ProgramPublic> => {
	const item = await findProgramBySlug({ slug });
	if (!item) {
		throw new AppError({
			statusCode: 404,
			errorCode: 'DATA_NOT_FOUND',
			message: 'Program unggulan tidak ditemukan.'
		});
	}
	return generatePublicProgram(item);
};

export const createProgram = async (params: {
	data: ProgramCreateInput;
	userId?: string;
}): Promise<ProgramRow> => {
	const slug = slugify(params.data.judul);

	return await insertProgram({
		data: {
			judul: params.data.judul,
			slug,
			kategori: params.data.kategori,
			highlight: params.data.highlight,
			ringkasan: params.data.ringkasan,
			deskripsi: params.data.deskripsi,
			gambarSampul: params.data.gambarSampul,
			targetWilayah: params.data.targetWilayah,
			urutan: params.data.urutan ?? 0,
			status: STATUS.DRAFT,
			createdBy: params.userId,
			updatedBy: params.userId
		}
	});
};

export const modifyProgram = async (params: {
	id: string;
	data: ProgramUpdateInput;
	userId?: string;
}): Promise<ProgramRow> => {
	const { id, data, userId } = params;
	const isStatusUpdate = Object.keys(data).length === 1 && 'status' in data;

	const slug = data.judul ? slugify(data.judul) : undefined;
	const updateData: Partial<ProgramRow> = { ...data, ...(slug ? { slug } : {}), updatedBy: userId };

	const result = await updateProgram({
		id,
		data: updateData,
		query: isStatusUpdate ? undefined : { lt: { status: STATUS.ACTIVE } }
	});

	if (result) return result;

	return validateOrThrow(() => getProgramById(id), {
		id,
		dataName: 'Program Unggulan',
		shouldLock: (check) => !!check && check.status >= STATUS.ACTIVE,
		lockedMessage: (check) =>
			`Data dengan status ${
				STATUS_LABEL[check.status as keyof typeof STATUS_LABEL] || check.status
			} tidak dapat diubah lagi`
	});
};

export const removeProgram = async (id: string): Promise<{ deleted: true }> => {
	const result = await deleteProgram({ id, query: { lt: { status: STATUS.ACTIVE } } });
	if (result) return { deleted: true };

	return validateOrThrow(() => getProgramById(id), {
		id,
		dataName: 'Program Unggulan',
		shouldLock: (check) => !!check && check.status >= STATUS.ACTIVE,
		lockedErrorCode: 'PROGRAM_LOCKED',
		lockedStatusCode: 422,
		lockedMessage: (check) =>
			`Data dengan status ${
				STATUS_LABEL[check.status as keyof typeof STATUS_LABEL] || check.status
			} tidak dapat dihapus lagi`
	});
};
