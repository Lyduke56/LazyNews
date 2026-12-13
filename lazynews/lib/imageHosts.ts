// ---------------------------------------------------------------------------
// Hosts whose images go through Next's image optimizer. Listing them keeps
// /_next/image from resizing images from any site on the internet. Images from
// other hosts are still shown, loaded straight from their own server.
// ---------------------------------------------------------------------------

/** Each entry matches the host itself and any of its subdomains. */
export const IMAGE_HOSTS = [
  'bbci.co.uk', // BBC
  'guim.co.uk', // The Guardian
  'nyt.com', // NY Times
  'inquirer.net',
  'philstar.com',
  'rappler.com',
  'gmanews.tv', // GMA
  'gmanetwork.com',
  'ytimg.com', // YouTube thumbnails in Rappler stories
];

export function isOptimizableImage(src: string): boolean {
  try {
    const { protocol, hostname } = new URL(src);
    if (protocol !== 'https:') return false;
    return IMAGE_HOSTS.some((host) => hostname === host || hostname.endsWith(`.${host}`));
  } catch {
    return false;
  }
}
