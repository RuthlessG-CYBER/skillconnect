import { randomInt, randomUUID } from "node:crypto";
import { createRequire } from "node:module";
import { createCanvas, GlobalFonts } from "@napi-rs/canvas";

const require = createRequire(import.meta.url);
const font = require.resolve("@expo-google-fonts/roboto/700Bold/Roboto_700Bold.ttf");
if (!GlobalFonts.registerFromPath(font, "Captcha")) throw Error("CAPTCHA font unavailable");

function render(code) {
  const canvas = createCanvas(480, 128);
  const ctx = canvas.getContext("2d");
  ctx.scale(2, 2);
  ctx.fillStyle = "#f5f5f5";
  ctx.fillRect(0, 0, 240, 64);
  ctx.fillStyle = "#ababab";
  for (let i = 0; i < 240; i++) ctx.fillRect(randomInt(240), randomInt(64), 1.5, 1.5);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#191919";
  for (let i = 0; i < code.length; i++) {
    ctx.save();
    ctx.translate(28 + 37 * i + randomInt(-4, 5), 32 + randomInt(-5, 6));
    ctx.rotate(randomInt(-26, 27) / 100);
    ctx.font = `${randomInt(34, 43)}px Captcha`;
    ctx.fillText(code[i], 0, 0);
    ctx.restore();
  }
  ctx.strokeStyle = "#777";
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(0, randomInt(64));
    ctx.bezierCurveTo(80, randomInt(64), 160, randomInt(64), 240, randomInt(64));
    ctx.stroke();
  }
  return canvas.toDataURL("image/png");
}

export function createCaptchas(draw = render, now = Date.now) {
  const pending = new Map();
  return {
    issue() {
      const time = now();
      // Entries are inserted in expiry order. Bound memory even during bursts.
      for (const [id, item] of pending) {
        if (item.expires > time && pending.size < 10000) break;
        pending.delete(id);
      }
      const id = randomUUID();
      const code = String(randomInt(1000000)).padStart(6, "0");
      const image = draw(code);
      pending.set(id, { code, expires: time + 180000 });
      return { id, image };
    },
    consume(id, answer) {
      const entry = pending.get(id);
      // Consume synchronously before any credential lookup, even on a mismatch.
      pending.delete(id);
      return !!entry && entry.expires > now() && entry.code === answer;
    },
  };
}
