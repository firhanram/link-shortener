import { useMutation } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { errorText } from "#/features/dashboard/use-dashboard-mutation";
import { type FileProblem, linkFileProblem } from "./file-rules";
import { discardLinkFile, uploadLinkFile } from "./files.functions";
import type { StoredFile } from "./files.server";

// A file is stored as soon as it's picked and claimed when the link is saved.
// Files that never get claimed are discarded here, or by the server a day later.
export function useLinkFile(onChange: (file: StoredFile | null) => void) {
	const unclaimed = useRef<string | null>(null);
	const latestPick = useRef(0);
	const [problem, setProblem] = useState<FileProblem | null>(null);
	const [picked, setPicked] = useState<{ name: string; size: number } | null>(
		null,
	);
	const [thumbnail, setThumbnail] = useState<string | null>(null);
	useEffect(() => {
		return () => {
			if (thumbnail) URL.revokeObjectURL(thumbnail);
		};
	}, [thumbnail]);

	const discardUnclaimed = () => {
		const id = unclaimed.current;
		unclaimed.current = null;
		if (id) discardLinkFile({ data: { id } }).catch(() => {});
	};

	const upload = useMutation({
		mutationFn: (file: File) => {
			const data = new FormData();
			data.set("file", file);
			return uploadLinkFile({ data });
		},
	});

	const pick = async (file: File) => {
		const pickId = ++latestPick.current;
		const found = linkFileProblem(file);
		setProblem(found);
		if (found) return;
		setPicked({ name: file.name, size: file.size });
		try {
			const stored = await upload.mutateAsync(file);
			if (pickId !== latestPick.current) {
				discardLinkFile({ data: { id: stored.id } }).catch(() => {});
				return;
			}
			discardUnclaimed();
			unclaimed.current = stored.id;
			setThumbnail(
				file.type.startsWith("image/") ? URL.createObjectURL(file) : null,
			);
			onChange(stored);
		} catch (error) {
			if (pickId === latestPick.current) {
				setProblem({ title: "upload failed", detail: errorText(error) });
			}
		}
	};

	return {
		problem,
		thumbnail,
		uploading: upload.isPending ? picked : null,
		pick,
		dismissProblem: () => setProblem(null),
		remove: () => {
			latestPick.current++;
			discardUnclaimed();
			setThumbnail(null);
			onChange(null);
		},
		cancel: () => {
			latestPick.current++;
			discardUnclaimed();
		},
		claim: () => {
			unclaimed.current = null;
		},
	};
}
