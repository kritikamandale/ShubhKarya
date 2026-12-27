// Render Unicode names in the browser and generate the QR at its final resolution.
export async function exportPass(
  event: {
    title: string;
    venueName: string;
    venueCity: string;
    hostName: string;
    eventType: string;
    eventDate: string;
    status: string;
    passCode: string;
  },
  percent: number,
  url: string
) {
  const [{ jsPDF }, qr] = await Promise.all([import('jspdf'), import('qrcode')]);
  await document.fonts.ready;
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 3600;
  const ctx = canvas.getContext('2d')!;
  const wine = '#5C0A38',
    gold = '#9B6A13';
  ctx.fillStyle = '#FFF8E7';
  ctx.fillRect(0, 0, 1200, 3600);
  ctx.textAlign = 'center';
  let y = 120;
  function line(value: string, size: number, colour = wine, family = 'Poppins') {
    ctx.fillStyle = colour;
    ctx.font = size + 'px ' + family;
    let row = '';
    for (const letter of value) {
      if (ctx.measureText(row + letter).width > 1000) {
        ctx.fillText(row, 600, y);
        row = '';
        y += size * 1.4;
      }
      row += letter;
    }
    ctx.fillText(row, 600, y);
    y += size * 1.65;
  }
  line('✦    S H U B H K A R Y A    ✦', 34, gold);
  line('E V E N T   P A S S', 26, gold);
  y += 65;
  line(event.title, 72, wine, '"Playfair Display Variable", Georgia');
  line(
    event.eventType.replaceAll('_', ' ') +
      '   ·   ' +
      new Date(event.eventDate + 'T12:00').toLocaleDateString('en-IN', { dateStyle: 'long' }),
    35
  );
  line([event.venueName, event.venueCity].filter(Boolean).join(', ') || 'Venue to be decided', 34);
  line('Hosted by ' + event.hostName, 32);
  y += 25;
  line(event.passCode, 39, wine, 'monospace');
  const code = await qr.toCanvas(url, { width: 440, margin: 4, errorCorrectionLevel: 'M' });
  ctx.drawImage(code, 380, y);
  y += 500;
  line(event.status + '   ·   ' + percent + '% of milestones', 32);
  line('Scan to track this celebration', 26, gold);
  const height = Math.max(1250, Math.ceil(y + 52));
  ctx.strokeStyle = gold;
  for (const inset of [26, 42]) {
    ctx.lineWidth = inset === 26 ? 6 : 2;
    ctx.beginPath();
    ctx.roundRect(inset, inset, 1200 - 2 * inset, height - 2 * inset, 46);
    ctx.stroke();
  }
  const cropped = document.createElement('canvas');
  cropped.width = 1200;
  cropped.height = height;
  cropped.getContext('2d')!.drawImage(canvas, 0, 0);
  const pdf = new jsPDF({ unit: 'mm', format: [150, height / 8] });
  pdf.addImage(cropped, 'PNG', 0, 0, 150, height / 8);
  pdf.link(0, 0, 150, height / 8, { url });
  pdf.save(event.passCode + '.pdf');
}
