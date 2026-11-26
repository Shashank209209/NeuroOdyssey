export type Artwork = { image: string; title: string; trim: boolean };

export async function exportArtwork(artwork: Artwork) {
  const image = new Image();
  image.src = artwork.image;
  await image.decode();
  const canvas = document.createElement('canvas');
  canvas.width = 800;
  canvas.height = 1000;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas export is unavailable.');
  const background = ctx.createLinearGradient(0, 0, 800, 1000);
  background.addColorStop(0, '#3b332d');
  background.addColorStop(0.55, '#8b4c3b');
  background.addColorStop(1, '#263d32');
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, 800, 1000);
  ctx.strokeStyle = '#eac891';
  ctx.lineWidth = 3;
  ctx.strokeRect(37, 37, 726, 926);
  ctx.beginPath();
  ctx.ellipse(400, 540, 313, 272, Math.PI / 9, 0, Math.PI * 2);
  ctx.stroke();
  ctx.save();
  if (artwork.trim) {
    ctx.beginPath();
    ctx.rect(110, 340, 580, 403);
    ctx.clip();
  }
  const ratio = Math.min(710 / image.naturalWidth, 505 / image.naturalHeight);
  const width = image.naturalWidth * ratio;
  const height = image.naturalHeight * ratio;
  ctx.drawImage(image, 400 - width / 2, 535 - height / 2, width, height);
  ctx.restore();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f2d298';
  ctx.font = 'bold 28px monospace';
  ctx.fillText('◆  PRISM STUDIO', 400, 152);
  ctx.fillStyle = '#fff1d8';
  ctx.font = 'bold 74px Georgia, serif';
  ctx.fillText(artwork.title, 400, 261, 671);
  ctx.fillStyle = '#ead1a4';
  ctx.font = '24px monospace';
  ctx.fillText('NEUROODYSSEY  /  LIFE BEYOND LIMITS', 400, 889);
  const download = document.createElement('a');
  download.download = 'neuroodyssey-prism-poster.png';
  download.href = canvas.toDataURL('image/png');
  download.click();
}
