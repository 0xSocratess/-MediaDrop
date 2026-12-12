const HOSTS = [
  { platform: "TikTok", hosts: ["tiktok.com", "www.tiktok.com", "vm.tiktok.com", "vt.tiktok.com"] },
  { platform: "Instagram", hosts: ["instagram.com", "www.instagram.com"] },
  { platform: "Facebook", hosts: ["facebook.com", "www.facebook.com", "m.facebook.com", "fb.watch"] },
  { platform: "X", hosts: ["x.com", "www.x.com", "twitter.com", "www.twitter.com", "t.co"] },
  { platform: "YouTube", hosts: ["youtube.com", "www.youtube.com", "m.youtube.com", "youtu.be"] },
];

export function classifySocialUrl(input) {
  try {
    const url = new URL(input);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    const host = url.hostname.toLowerCase().replace(/\.$/, "");
    return HOSTS.find(({ hosts }) => hosts.includes(host))?.platform ?? null;
  } catch {
    return null;
  }
}
