// @thewhatmatters/wmds@0.11.10 · Pattern — full-screen code
// Storybook: Components/QrCode → Pattern — full-screen code (?path=/story/components-qrcode--full-screen)
// Show code — copy verbatim and keep this header; upgrades find pasted patterns by it.

import { QrCode } from "@thewhatmatters/wmds";

export interface FullScreenQrProps {
  /** The encoded kit link: rows of modules, true for dark, from your QR encoder. */
  modules: boolean[][];
  name: string;
  displayUrl: string;
}

export function FullScreenQr({ modules, name, displayUrl }: FullScreenQrProps) {
  return (
    <div className="mx-auto flex w-full max-w-[360px] flex-col items-center gap-4 p-6">
      <QrCode modules={modules} label={`QR code for the kit of ${name}, ${displayUrl}`} size="fill" />
      <p className="type-heading-4 text-fg">{name}</p>
      <p className="type-supporting text-muted">{displayUrl}</p>
    </div>
  );
}
