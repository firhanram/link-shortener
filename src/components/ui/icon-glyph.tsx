import { createElement } from "react";
import type { IconData, IconImage } from "#/features/icons/icon";

export function IconGlyph({
	icon,
	size = 16,
	className,
}: {
	icon: IconData;
	size?: number;
	className?: string;
}) {
	return (
		<svg
			aria-hidden="true"
			className={className}
			fill="none"
			height={size}
			stroke="currentColor"
			strokeLinecap="round"
			strokeLinejoin="round"
			strokeWidth={2}
			viewBox="0 0 24 24"
			width={size}
		>
			{icon.node.map(([tag, attributes]) =>
				createElement(tag, {
					key: `${tag}-${Object.values(attributes).join()}`,
					...attributes,
				}),
			)}
		</svg>
	);
}

export function IconPicture({
	image,
	size = 16,
	className,
}: {
	image: IconImage;
	size?: number;
	className?: string;
}) {
	if (!image) return null;
	if (image.type === "favicon") {
		return (
			<img
				alt=""
				className="rounded-[2px]"
				height={size}
				src={image.src}
				width={size}
			/>
		);
	}
	return <IconGlyph className={className} icon={image.icon} size={size} />;
}
