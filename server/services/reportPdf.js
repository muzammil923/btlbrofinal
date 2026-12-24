const escapePdf = (s) => String(s ?? '')
  .replace(/[^\x20-\x7E]/g, ' ')
  .replace(/\\/g, '\\\\')
  .replace(/\(/g, '\\(')
  .replace(/\)/g, '\\)');

function wrap(text, maxChars) {
  const words = String(text ?? '').split(/\s+/);
  const lines = [];
  let line = '';
  for (const word of words) {
    if (!word) continue;
    if ((line + ' ' + word).trim().length > maxChars) {
      if (line) lines.push(line);
      line = word;
    } else {
      line = (line ? line + ' ' : '') + word;
    }
    while (line.length > maxChars) {
      lines.push(line.slice(0, maxChars));
      line = line.slice(maxChars);
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function buildReportPdf(payload) {
  const lines = [];
  const add = (text, size = 11, gap = 16) => lines.push({ text: escapePdf(text), size, gap });
  add('BTLbro - Campaign Execution Report', 18, 28);
  add(`Report: ${payload.report?.title || 'Campaign Report'}`, 12, 20);
  add(`Status: ${payload.report?.status || ''}   Published: ${payload.report?.published_at || ''}`, 9, 16);
  add(`Client: ${payload.client?.name || ''}`, 10, 16);
  add(`Outstanding balance: INR ${payload.payment?.outstanding || 0}`, 11, 18);
  add('', 10, 8);
  add('Location-level execution summary', 13, 20);
  const summaries = payload.report?.location_summaries || [];
  if (!summaries.length) add('No location summaries recorded.', 10, 16);
  for (const s of summaries) {
    add(`- ${s.location_name || 'Location'} (${s.status || '-'}) - ${s.evidence_count || 0} approved evidence items`, 10, 15);
    if (s.activity) for (const l of wrap(s.activity, 95).slice(0, 4)) add(`    ${l}`, 9, 13);
  }
  add('', 10, 8);
  add('Approved evidence gallery', 13, 20);
  const evidence = payload.evidence || [];
  if (!evidence.length) add('No approved evidence available.', 10, 16);
  for (const e of evidence) {
    add(`#${e.id} ${e.location_name || ''} - approved ${e.approved_at || ''}`, 10, 15);
    if (e.activity_description) for (const l of wrap(e.activity_description, 95).slice(0, 4)) add(`    ${l}`, 9, 13);
    if (e.photos?.length) add(`    Photos: ${e.photos.length}`, 9, 13);
    if (e.videos?.length) add(`    Videos: ${e.videos.length}`, 9, 13);
  }
  let y = 780;
  const content = [];
  for (const item of lines) {
    if (y < 50) break;
    content.push(`BT /${item.size} Tf 46 ${y} Td (${item.text}) Tj ET`);
    y -= item.gap;
  }
  const stream = content.join('\n') + '\n';
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>',
    `<< /Length ${Buffer.byteLength(stream, 'latin1')} >>\nstream\n${stream}endstream`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  ];
  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  objects.forEach((obj, i) => {
    offsets.push(Buffer.byteLength(pdf, 'latin1'));
    pdf += `${i + 1} 0 obj\n${obj}\nendobj\n`;
  });
  const xrefAt = Buffer.byteLength(pdf, 'latin1');
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i++) pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefAt}\n%%EOF\n`;
  return Buffer.from(pdf, 'latin1');
}
