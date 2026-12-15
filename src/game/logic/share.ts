/** The links and texts for sharing a result. */
export interface Result {
  score: number;
  rank: string;
  url: string;
}

/** Fills in {score}, {rank} and so on. */
export const fill = (text: string, values: Record<string, string | number>): string =>
  text.replace(/\{(\w+)\}/g, (whole, name: string) => String(values[name] ?? whole));

/** Each rank has its own small page, so LinkedIn can show a picture with the right rank. */
export const rankPage = (gameUrl: string, rankId: string): string => `${gameUrl}${rankId}/`;

export const linkedInLink = (url: string): string =>
  `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;

/**
 * What the share menu of a phone passes on to an app. The link is already in the caption.
 * Android would add a second one to the end of the text. An iPhone hands it over separately,
 * and apps that only accept links need it.
 */
export const phonePost = (caption: string, url: string, android: boolean): { text: string; url?: string } =>
  android ? { text: caption } : { text: caption, url };

export function otherLinks(caption: string): { name: string; url: string }[] {
  const text = encodeURIComponent(caption);
  return [
    { name: "X", url: `https://x.com/intent/post?text=${text}` },
    { name: "Bluesky", url: `https://bsky.app/intent/compose?text=${text}` },
    { name: "WhatsApp", url: `https://wa.me/?text=${text}` },
  ];
}
