// Generates one WAV per narration line with Gemini TTS. Usage: node video/tts.mjs [id ...]
import { readFile, writeFile, mkdir, access } from 'node:fs/promises';
import { loadEnv } from 'vite';

const env = loadEnv('development', process.cwd(), '');
const key = env.FACTORY_GEMINI_API_KEY;
const model = process.env.TTS_MODEL || 'gemini-3.8-flash-tts';
const voice = process.env.TTS_VOICE || 'Charon';
if (!key) throw new Error('Set FACTORY_GEMINI_API_KEY in .env.local.');

const lines = JSON.parse(await readFile('video/narration.json', 'utf8'));
const only = process.argv.slice(2);
await mkdir('video/build/audio', { recursive: true });

function wav(pcm, rate = 24000) {
  const header = Buffer.alloc(44);
  header.write('RIFF', 0); header.writeUInt32LE(36 + pcm.length, 4); header.write('WAVE', 8);
  header.write('fmt ', 12); header.writeUInt32LE(16, 16); header.writeUInt16LE(1, 20); header.writeUInt16LE(1, 22);
  header.writeUInt32LE(rate, 24); header.writeUInt32LE(rate * 2, 28); header.writeUInt16LE(2, 32); header.writeUInt16LE(16, 34);
  header.write('data', 36); header.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([header, pcm]);
}

let called = false;
for (const { id, text } of lines) {
  if (only.length && !only.includes(id)) continue;
  const out = `video/build/audio/${id}.wav`;
  if (!only.length) { try { await access(out); console.log(id, 'exists'); continue; } catch {} }
  // The free tier allows 3 TTS requests per minute.
  if (called) await new Promise(r => setTimeout(r, 21000));
  called = true;
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
    body: JSON.stringify({
      contents: [{ parts: [{ text: 'Read this as a calm, confident product demo narrator: ' + text }] }],
      generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } } },
    }), signal: AbortSignal.timeout(170000),
  });
  const data = await res.json();
  if (!res.ok) {
    const quota = (data.error?.details || []).flatMap(d => d.violations || []).map(v => `${v.quotaId} limit=${v.quotaValue}`);
    throw new Error(`${id}: ${res.status} ${data.error?.status} ${quota.join('; ') || data.error?.message?.slice(0, 200)}`);
  }
  const part = data.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
  if (!part) throw new Error(`${id}: no audio returned`);
  const bytes = Buffer.from(part.inlineData.data, 'base64');
  // The service returns either a finished WAV file or raw 16-bit PCM with its rate in the MIME type.
  const isWav = bytes.subarray(0, 4).toString() === 'RIFF';
  const rate = isWav ? bytes.readUInt32LE(24) : Number(/rate=(\d+)/.exec(part.inlineData.mimeType)?.[1] || 24000);
  await writeFile(out, isWav ? bytes : wav(bytes, rate));
  console.log(id, ((bytes.length - (isWav ? 44 : 0)) / 2 / rate).toFixed(1) + 's', part.inlineData.mimeType);
}
