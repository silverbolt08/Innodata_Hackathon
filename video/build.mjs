// Assembles the narrated demo video from video/build/frames.json and video/build/audio/*.wav.
// Usage: FFMPEG=path/to/ffmpeg node video/build.mjs
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';

const ffmpeg = process.env.FFMPEG || 'ffmpeg';
const LEAD = 0.5, TAIL = 0.8, XF = 0.45, FPS = 30;
const scenes = JSON.parse(await readFile('video/build/frames.json', 'utf8'));
await mkdir('video/build/clips', { recursive: true });

async function wavSeconds(file) {
  const b = await readFile(file);
  let o = 12, rate = 24000, channels = 1, bits = 16;
  while (o < b.length) {
    const id = b.toString('ascii', o, o + 4), size = b.readUInt32LE(o + 4);
    if (id === 'fmt ') { channels = b.readUInt16LE(o + 10); rate = b.readUInt32LE(o + 12); bits = b.readUInt16LE(o + 22); }
    if (id === 'data') return size / (rate * channels * bits / 8);
    o += 8 + size + (size % 2);
  }
  throw new Error('No audio data in ' + file);
}

const list = [];
let total = 0;
for (const s of scenes) {
  const audio = `video/build/audio/${s.id}.wav`;
  const speech = await wavSeconds(audio);
  const dur = LEAD + speech + TAIL;
  // Each later frame appears at its share of the narration; frames cross-fade into each other.
  const starts = s.frames.map(f => (f.at === 0 ? 0 : LEAD + f.at * speech));
  const args = ['-y', '-loglevel', 'error'];
  s.frames.forEach((f, i) => {
    const len = (i + 1 < starts.length ? starts[i + 1] - starts[i] + XF : dur - starts[i]);
    args.push('-loop', '1', '-framerate', String(FPS), '-t', len.toFixed(3), '-i', f.file);
  });
  args.push('-i', audio);
  const n = s.frames.length;
  let chain = '', last = '[0:v]';
  for (let i = 1; i < n; i++) {
    const out = `[x${i}]`;
    chain += `${last}[${i}:v]xfade=transition=fade:duration=${XF}:offset=${(starts[i] - XF / 2).toFixed(3)}${out};`;
    last = out;
  }
  chain += `${last}tpad=stop_mode=clone:stop_duration=1,format=yuv420p,fade=t=in:st=0:d=0.35,fade=t=out:st=${(dur - 0.45).toFixed(3)}:d=0.45,trim=duration=${dur.toFixed(3)}[v];`;
  chain += `[${n}:a]aresample=48000,adelay=${LEAD * 1000}|${LEAD * 1000},apad,atrim=duration=${dur.toFixed(3)},afade=t=out:st=${(dur - 0.3).toFixed(3)}:d=0.3[a]`;
  const out = `video/build/clips/${s.id}.mp4`;
  args.push('-filter_complex', chain, '-map', '[v]', '-map', '[a]', '-r', String(FPS),
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-tune', 'stillimage', '-pix_fmt', 'yuv420p',
    '-c:a', 'aac', '-b:a', '192k', '-ac', '2', out);
  execFileSync(ffmpeg, args, { stdio: 'inherit' });
  list.push(`file '${s.id}.mp4'`);
  total += dur;
  console.log(s.id.padEnd(9), dur.toFixed(1) + 's', `${n} frame(s)`);
}

await writeFile('video/build/clips/list.txt', list.join('\n') + '\n');
const final = 'video/picasso-visual-task-factory-demo.mp4';
execFileSync(ffmpeg, ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', 'video/build/clips/list.txt',
  '-c', 'copy', 'video/build/joined.mp4'], { stdio: 'inherit' });
// Normalise narration to typical online-video loudness; the picture is copied untouched.
execFileSync(ffmpeg, ['-y', '-loglevel', 'error', '-i', 'video/build/joined.mp4', '-c:v', 'copy',
  '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', final], { stdio: 'inherit' });
console.log('total', total.toFixed(1) + 's ->', final);
