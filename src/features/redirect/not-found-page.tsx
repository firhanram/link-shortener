import { ArrowLeft } from "lucide-react";
import { buttonClass } from "#/components/ui/button";
import { WindowDots } from "#/components/window-dots";
import { cn } from "#/lib/cn";
import { getSiteHost } from "#/lib/origin";

export function NotFoundPage({
	slug,
	suggestions,
}: {
	slug?: string;
	suggestions: string[];
}) {
	const host = getSiteHost();
	const address = slug ? `${host}/${slug}` : host;
	return (
		<main className="dot-grid grid min-h-dvh place-items-center px-4 py-10">
			<div className="w-full max-w-[620px] overflow-hidden rounded-lg border border-line bg-panel shadow-pop">
				<div className="flex h-9 items-center gap-3 border-line border-b bg-raised px-3.5">
					<WindowDots />
					<span className="min-w-0 flex-1 truncate text-center font-mono text-11 text-fg3">
						{address}
					</span>
				</div>
				<div className="px-4.5 py-6 sm:px-6">
					<p className="break-all font-mono text-13">
						<span className="text-accent">$</span> curl -I {address}
					</p>
					<p className="mt-2.5 break-words font-mono text-13 text-fg3">
						<span className="text-err">HTTP/2 404</span> ·{" "}
						{slug ? `no link with slug "${slug}"` : "nothing at this address"}
					</p>
					<h1>
						<span className="mt-3 block font-bold font-head text-[72px] leading-none sm:text-[96px]">
							404
						</span>
						<span className="mt-4 block font-medium text-[18px]">
							This link doesn't exist (or it expired)
						</span>
					</h1>
					<p className="mt-2.5 text-14 text-fg2 leading-normal">
						Check the spelling, or head to the bio page to find what you were
						looking for.
					</p>
					<a
						className={cn(
							buttonClass({ variant: "solid" }),
							"mt-4.5 font-mono text-12",
						)}
						href="/"
					>
						<ArrowLeft aria-hidden="true" size={13} />
						cd {host}
					</a>
					{suggestions.length > 0 && (
						<p className="mt-5 flex flex-wrap items-center gap-2 font-mono text-11 text-fg3">
							did you mean
							{suggestions.map((suggestion) => (
								<a
									className="rounded border border-line bg-raised px-2 py-1 text-accent hover:border-accent"
									href={`/${suggestion}`}
									key={suggestion}
								>
									/{suggestion}
								</a>
							))}
						</p>
					)}
				</div>
			</div>
		</main>
	);
}
