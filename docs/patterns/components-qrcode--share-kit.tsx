// @thewhatmatters/wmds@0.11.15 · Pattern — share QR with save
// Storybook: Components/QrCode → Pattern — share QR with save (?path=/story/components-qrcode--share-kit)
// Show code — copy verbatim and keep this header; upgrades find pasted patterns by it.

"use client";

import { Download } from "lucide-react";
import { Button, QrCode, qrCodeSvgMarkup } from "@thewhatmatters/wmds";

export interface ShareQrProps {
  /** The encoded kit link: rows of modules, true for dark, from your QR encoder. */
  modules: boolean[][];
  /** The link without the scheme, shown under the code: "pitchkit.so/maya". */
  displayUrl: string;
}

async function savePng(modules: boolean[][], fileName: string) {
  const size = 1024;
  const svg = qrCodeSvgMarkup(modules, { size });
  const image = new Image();
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  await image.decode();
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  canvas.getContext("2d")?.drawImage(image, 0, 0, size, size);
  const link = document.createElement("a");
  link.href = canvas.toDataURL("image/png");
  link.download = fileName;
  link.click();
}

export function ShareQr({ modules, displayUrl }: ShareQrProps) {
  return (
    <div className="flex w-full max-w-xs flex-col items-center gap-3">
      <QrCode modules={modules} label={`QR code for your kit link, ${displayUrl}`} size={176} />
      <p className="type-supporting text-muted">{displayUrl}</p>
      <Button role="secondary" size="sm" icon={<Download />} onClick={() => void savePng(modules, "kit-qr.png")}>
        Save
      </Button>
    </div>
  );
}
