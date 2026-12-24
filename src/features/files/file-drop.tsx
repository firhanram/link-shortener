import {
	FileInput,
	FileInputDropzone,
	FileInputTrigger,
} from "@ui-sdk/react/file-input";
import {
	FileText,
	ImageIcon,
	LoaderCircle,
	Trash2,
	Upload,
} from "lucide-react";
import { Button, buttonClass, IconButton } from "#/components/ui/button";
import { cn } from "#/lib/cn";
import { formatBytes, plural } from "#/lib/format";
import { fileExtension } from "./file-rules";
import type { StoredFile } from "./files.server";
import type { useLinkFile } from "./use-link-file";

type ShownFile = Pick<StoredFile, "name" | "size" | "contentType"> & {
	pages?: number | null;
};

export function FileDrop({
	file,
	controls,
	error,
}: {
	file: ShownFile | null;
	controls: ReturnType<typeof useLinkFile>;
	error?: string;
}) {
	const { uploading, problem, thumbnail } = controls;
	const isImage = file?.contentType.startsWith("image/");

	return (
		<FileInput
			onValueChange={([picked]) => {
				if (picked) void controls.pick(picked);
			}}
			value={[]}
		>
			<FileInputDropzone className="group flex flex-col gap-2.5">
				{file && !uploading && (
					<div className="flex items-center gap-3 rounded border border-line bg-bg p-3">
						<span className="grid size-11 shrink-0 place-items-center overflow-hidden rounded border border-line bg-raised text-fg2">
							{thumbnail ? (
								<img
									alt=""
									className="size-full object-cover"
									src={thumbnail}
								/>
							) : isImage ? (
								<ImageIcon aria-hidden="true" size={16} />
							) : (
								<FileText aria-hidden="true" size={16} />
							)}
						</span>
						<div className="min-w-0 flex-1">
							<div className="flex items-center gap-2">
								<span className="truncate font-mono text-12">{file.name}</span>
								<span className="rounded-[3px] bg-raised px-1.5 py-0.5 font-mono text-10 text-syn-blue">
									{fileExtension(file.name)}
								</span>
							</div>
							<p className="mt-1 font-mono text-11 text-fg3">
								{formatBytes(file.size)}
								{file.pages ? ` · ${plural(file.pages, "page")}` : ""} ·
								uploaded
							</p>
						</div>
						<IconButton aria-label="Remove file" onClick={controls.remove}>
							<Trash2 aria-hidden="true" size={13} />
						</IconButton>
					</div>
				)}
				{uploading && (
					<output className="flex items-center gap-3 rounded border border-line bg-bg p-3 font-mono text-12">
						<LoaderCircle
							aria-hidden="true"
							className="animate-spin text-accent"
							size={14}
						/>
						<span className="min-w-0 flex-1 truncate">
							uploading {uploading.name}
						</span>
						<span className="text-fg3">{formatBytes(uploading.size)}</span>
					</output>
				)}
				<FileInputTrigger
					className={cn(
						"flex w-full flex-col items-center justify-center gap-1.5 rounded border border-line border-dashed px-3 text-center font-mono text-11 text-fg3 hover:border-accent hover:text-fg group-data-dragging:border-accent group-data-dragging:bg-hover",
						file ? "h-11" : "h-28",
						(error || problem) && "border-err",
					)}
				>
					{!file && <Upload aria-hidden="true" size={16} />}
					<span>
						{file ? "drop to replace" : "drop a file or browse"} · PDF, PNG,
						JPG, WEBP · 25 MB
					</span>
				</FileInputTrigger>
				{problem ? (
					<div
						className="rounded border border-err/50 bg-err/10 p-3"
						role="alert"
					>
						<p className="font-medium text-12 text-err">{problem.title}</p>
						<p className="mt-1 break-words text-12 text-fg2 leading-normal">
							{problem.detail}
						</p>
						<div className="mt-2.5 flex gap-2">
							<FileInputTrigger
								className={buttonClass({ variant: "outline", size: "sm" })}
							>
								Choose another file
							</FileInputTrigger>
							<Button
								onClick={controls.dismissProblem}
								size="sm"
								variant="quiet"
							>
								Dismiss
							</Button>
						</div>
					</div>
				) : (
					error && <p className="font-mono text-11 text-err">{error}</p>
				)}
			</FileInputDropzone>
		</FileInput>
	);
}
