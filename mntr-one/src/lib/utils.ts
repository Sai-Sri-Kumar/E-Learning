import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}


import { createAvatar } from '@dicebear/core';
import { botttsNeutral } from '@dicebear/collection';


export function getAvatarUrl(seed: string): string {
	const svg = createAvatar(botttsNeutral, { seed }).toString();
	return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
