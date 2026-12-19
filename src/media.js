// The optional offline build embeds the same WebPs. The regular site uses URLs and srcset.
export const media = (path) => globalThis.offlineImages?.[path] ?? path;
