import { execFileSync } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';

const files = execFileSync('git', ['ls-files', '-z', '--cached', '--others', '--exclude-standard'], { encoding: 'utf8' }).split('\0').filter(file => file && existsSync(file));
const approvedPhotos = {
  'public/images/best-i-can-do-is/asking-price.webp': '77c66e88b839aae1e2f6ce85c55ecada746b523a67264ec787923c094d7be734',
  'public/images/best-i-can-do-is/gold-and-aluminum-pawn.webp': '476463eb2e10eba9c441a55c35ddcf251ebdd71ed009ff303982d96119c7fa74',
  'public/images/best-i-can-do-is/handshake.webp': 'b520b578778474c65131925ba2ac189b824242a991d71c70a017e5f8f87e3479',
  'public/images/hummingbird-project/phone-scene.jpg': '3accf656ff45ff5c2091d2f5fb45860f123001d5ef20df8ec7075c95808a8633',
  'public/images/solarcity/power-one-pvi-5000-outd-us-z-front.jpg': '4e40ea9c5a48528e18fca71b1739125451aa13ffaf3a64a20ca30aa392d86d12',
  'public/images/solarcity/original-solarcity-collector.jpg': 'b7e5a39567b5ceefb6b18b45c4f061c2055a67c325d438450137a3a055e81254',
  'public/images/solarcity/original-solarcity-collector-wide.jpg': '0c6f634a149c819f26cfa21735a5f55827c2016b42c170e0153a660ed9502c0b',
  'public/images/starcraft/four-rivers-512.png': '324860cee36822f55ad8fe81d261fe113a84f93e76d4534d350fd903c460efb5',
  'public/images/starcraft/helms-deep-sandbox.png': 'a4b3571e2c963ce44f7037860992efbc3ff5aeb1cf642fd13befc6a5722a9fb6',
  'public/images/starcraft/iron-front-doctrines.png': 'ab45cf86898eca788f7b088d62eff70288b249fb85150b7c39f50cad2daf20cf',
};
const rules = [
  ['private home path', /\/home\/[a-zA-Z0-9_-]+\//],
  ['private network address', /\b(?:10(?:\.\d{1,3}){3}|192\.168(?:\.\d{1,3}){2}|172\.(?:1[6-9]|2\d|3[01])(?:\.\d{1,3}){2})\b/],
  ['private hostname', /\b[\w-]+\.(?:lan|daltschu)(?![\w.])/],
  ['Digi radio identity', new RegExp('0013' + 'a200' + '[a-f0-9]{8}', 'i')],
  ['credential', /(?:gh[pousr]_[a-zA-Z0-9]{20,}|github_pat_[a-zA-Z0-9_]{30,}|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----)/],
];
const failures = [];
for (const file of files) {
  if (/(?:^|\/)(?:\.env(?:\..*)?|.*\.local\..*|.*\.(?:db|sqlite3?|pcap|pcapng|log))$/.test(file)) {
    failures.push(`${file}: runtime or secret file`);
    continue;
  }
  const bytes = readFileSync(file);
  if (/\.(?:jpe?g|png|webp)$/i.test(file)) {
    if (createHash('sha256').update(bytes).digest('hex') !== approvedPhotos[file]) failures.push(`${file}: photo needs privacy review and metadata removal`);
    continue;
  }
  if (bytes.includes(0)) {
    failures.push(`${file}: unreviewed binary file`);
    continue;
  }
  for (const [name, expression] of rules) {
    if (expression.test(bytes.toString('utf8'))) failures.push(`${file}: ${name}`);
  }
}
if (failures.length) throw new Error(`Publication checks failed:\n${failures.join('\n')}`);
console.log(`Publication checks passed (${files.length} source files).`);
