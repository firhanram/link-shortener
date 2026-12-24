import { describe, expect, it } from "vitest";
import { AVATAR_SIZE, avatarOutput } from "./avatar-crop";

describe("avatarOutput", () => {
	it("scales a large crop down to the avatar size", () => {
		expect(avatarOutput({ type: "image/png" }, { width: 3000 })).toMatchObject({
			width: AVATAR_SIZE,
			height: AVATAR_SIZE,
		});
	});

	it("keeps a small crop square at its own size", () => {
		expect(avatarOutput({ type: "image/png" }, { width: 199.6 })).toMatchObject(
			{ width: 200, height: 200 },
		);
		expect(avatarOutput({ type: "image/png" }, { width: 0.2 }).width).toBe(1);
	});

	it("keeps a JPG as a JPG and a PNG as a PNG", () => {
		expect(avatarOutput({ type: "image/jpeg" }, { width: 9 }).type).toBe(
			"image/jpeg",
		);
		expect(avatarOutput({ type: "image/png" }, { width: 9 }).type).toBe(
			"image/png",
		);
	});
});
