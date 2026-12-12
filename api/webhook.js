import { createHmac, timingSafeEqual } from "node:crypto";
import { sendTextMessage } from "../lib/whatsapp.js";
import { classifySocialUrl } from "../lib/links.js";

const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: { "content-type": "application/json; charset=utf-8" },
});

function verifySignature(rawBody, signature, appSecret) {
  if (!signature || !appSecret || !signature.startsWith("sha256=")) return false;
  const expected = "sha256=" + createHmac("sha256", appSecret).update(rawBody).digest("hex");
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

async function handleGet(request) {
  const url = new URL(request.url);
  const mode = url.searchParams.get("hub.mode");
  const token = url.searchParams.get("hub.verify_token");
  const challenge = url.searchParams.get("hub.challenge");
  if (mode === "subscribe" && token && token === process.env.WHATSAPP_VERIFY_TOKEN) {
    return new Response(challenge ?? "", { status: 200 });
  }
  return new Response("Forbidden", { status: 403 });
}

async function handlePost(request) {
  const rawBody = await request.text();
  if (!verifySignature(rawBody, request.headers.get("x-hub-signature-256"), process.env.META_APP_SECRET)) {
    return json({ error: "Invalid webhook signature" }, 401);
  }

  let payload;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    return json({ error: "Invalid JSON" }, 400);
  }

  const messages = [];
  for (const entry of payload.entry ?? []) {
    for (const change of entry.changes ?? []) {
      for (const message of change.value?.messages ?? []) messages.push(message);
    }
  }

  for (const message of messages) {
    if (message.type !== "text" || !message.from || !message.text?.body) continue;
    const text = message.text.body.trim();
    const link = text.match(new RegExp("https?://[^\\\\s<>]+", "i"))?.[0];
    if (!link) {
      await sendTextMessage(message.from, "Hi! I'm MediaDrop. Send a public TikTok, Instagram, Facebook, X, or YouTube link to check whether it can be downloaded.");
      continue;
    }
    const platform = classifySocialUrl(link);
    if (!platform) {
      await sendTextMessage(message.from, "That doesn't look like a supported social-media link. Try a public TikTok, Instagram, Facebook, X, or YouTube URL.");
      continue;
    }
    await sendTextMessage(message.from, `I recognised your ${platform} link. The download engine is not connected yet, so I can't send the media file at this stage.`);
  }
  return json({ received: true });
}

export default async function handler(request) {
  if (request.method === "GET") return handleGet(request);
  if (request.method === "POST") return handlePost(request);
  return new Response("Method Not Allowed", { status: 405, headers: { allow: "GET, POST" } });
}
