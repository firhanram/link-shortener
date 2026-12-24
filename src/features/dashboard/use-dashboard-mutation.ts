import {
	type UseMutationResult,
	useMutation,
	useQueryClient,
} from "@tanstack/react-query";
import { toast } from "@ui-sdk/react/toast";

export function errorText(error: unknown): string {
	return error instanceof Error && error.message
		? error.message
		: "Something went wrong. Try again.";
}

// Links, bio and analytics show each other's data, so every change refreshes
// all of them.
export function useDashboardMutation<TInput, TResult>({
	run,
	failure,
	onSuccess,
}: {
	run: (input: TInput) => Promise<TResult>;
	failure: string | null;
	onSuccess?: (result: TResult, input: TInput) => void;
}): UseMutationResult<TResult, Error, TInput> {
	const queryClient = useQueryClient();
	return useMutation({
		mutationFn: run,
		onSuccess: async (result, input) => {
			await queryClient.invalidateQueries({ queryKey: ["dashboard"] });
			onSuccess?.(result, input);
		},
		onError: (error) => {
			if (failure) toast.error(failure, { description: errorText(error) });
		},
	});
}
