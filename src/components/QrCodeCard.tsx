import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Download, Printer } from 'lucide-react';

interface QrCodeCardProps {
  url: string;
  coupleLabel: string;
  dateLabel: string;
}

export function QrCodeCard({ url, coupleLabel, dateLabel }: QrCodeCardProps) {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  useEffect(() => {
    let active = true;
    QRCode.toDataURL(url, {
      width: 480,
      margin: 2,
      color: {
        dark: '#171717',
        light: '#FFFFFF',
      },
      errorCorrectionLevel: 'H',
    })
      .then((res) => {
        if (active) setQrDataUrl(res);
      })
      .catch(() => {
        if (active) setQrDataUrl('');
      });
    return () => {
      active = false;
    };
  }, [url]);

  const handleDownloadPlain = () => {
    if (!qrDataUrl) return;
    const link = document.createElement('a');
    link.href = qrDataUrl;
    link.download = `${coupleLabel.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-qr.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadPrintable = async () => {
    if (!qrDataUrl) return;
    const canvas = document.createElement('canvas');
    canvas.width = 900;
    canvas.height = 1200;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#F8F4EC';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = '#B8924B';
    ctx.lineWidth = 4;
    ctx.strokeRect(48, 48, 804, 1104);
    ctx.strokeStyle = '#702C38';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(64, 64, 772, 1072);

    ctx.fillStyle = '#702C38';
    ctx.font = '600 28px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('SCAN TO OPEN OUR INVITATION', 450, 175);

    ctx.fillStyle = '#171717';
    ctx.font = '600 58px Georgia, serif';
    ctx.fillText(coupleLabel, 450, 275);

    ctx.fillStyle = '#6B655B';
    ctx.font = '400 28px Georgia, serif';
    ctx.fillText(dateLabel, 450, 330);

    const qrImg = new Image();
    qrImg.onload = () => {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(210, 405, 480, 480);
      ctx.drawImage(qrImg, 225, 420, 450, 450);

      ctx.fillStyle = '#171717';
      ctx.font = '500 22px sans-serif';
      ctx.fillText(url.replace(/^https?:\/\//, ''), 450, 955);

      ctx.fillStyle = '#B8924B';
      ctx.font = 'italic 26px Georgia, serif';
      ctx.fillText('Omtecho Wedding Cards · Make Your Moment Timeless', 450, 1060);

      const out = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = out;
      link.download = `${coupleLabel.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-printable-qr.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    };
    qrImg.src = qrDataUrl;
  };

  return (
    <div className="border border-[#171717]/10 bg-white p-6 text-center">
      <div className="mx-auto flex h-44 w-44 items-center justify-center border border-[#171717]/10 bg-white p-2">
        {qrDataUrl ? (
          <img src={qrDataUrl} alt={`QR code for ${coupleLabel}`} className="h-full w-full object-contain" />
        ) : (
          <span className="text-xs text-[#171717]/50">Generating QR...</span>
        )}
      </div>
      <p className="mt-3 text-xs text-[#171717]/60 break-all">{url}</p>
      <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:justify-center">
        <button
          type="button"
          onClick={handleDownloadPlain}
          disabled={!qrDataUrl}
          className="inline-flex items-center justify-center gap-2 border border-[#171717]/20 px-4 py-2 text-xs font-medium text-[#171717] transition-colors hover:border-[#171717] disabled:opacity-50"
        >
          <Download className="h-3.5 w-3.5" />
          Download QR
        </button>
        <button
          type="button"
          onClick={handleDownloadPrintable}
          disabled={!qrDataUrl}
          className="inline-flex items-center justify-center gap-2 bg-[#702C38] px-4 py-2 text-xs font-medium text-[#F8F4EC] transition-colors hover:bg-[#521E28] disabled:opacity-50"
        >
          <Printer className="h-3.5 w-3.5" />
          Printable Card
        </button>
      </div>
    </div>
  );
}
