/**
 * Safely extracts a human-readable error message from an unknown error value.
 * Use this instead of `(error as Error).message` to avoid unsafe type assertions.
 */
export const getErrorMessage = (error: unknown): string => {
	if (error instanceof Error) return error.message;
	return String(error);
};
