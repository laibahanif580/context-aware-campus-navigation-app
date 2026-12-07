import { useEffect, useRef, useState } from "react";
import { Camera, CameraOff, CheckCircle2, QrCode } from "lucide-react";
import type { IScannerControls } from "@zxing/browser";

import { Button } from "@/components/ui/button";
import { CAMPUS_LOCATIONS, SAMPLE_QR_CODES } from "@/lib/campus-data";

interface QrLocationScannerProps {
  onLocationFound: (locationId: string) => void;
}

export function QrLocationScanner({ onLocationFound }: QrLocationScannerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const controlsRef = useRef<IScannerControls | null>(null);
  const [scanning, setScanning] = useState(false);
  const [scanMessage, setScanMessage] = useState("");
  const [qrImage, setQrImage] = useState("");

  useEffect(() => {
    let disposed = false;

    const createSampleCode = async () => {
      try {
        const qrModule = await import("qrcode");
        const theme = getComputedStyle(document.documentElement);
        const colorToHex = (value: string) => {
          const canvas = document.createElement("canvas");
          canvas.width = 1;
          canvas.height = 1;
          const context = canvas.getContext("2d");
          if (!context) return null;

          context.fillStyle = value;
          context.fillRect(0, 0, 1, 1);
          const pixel = context.getImageData(0, 0, 1, 1).data;
          const red = pixel[0];
          const green = pixel[1];
          const blue = pixel[2];
          if (red === undefined || green === undefined || blue === undefined) return null;

          return `#${[red, green, blue]
            .map((channel) => channel.toString(16).padStart(2, "0"))
            .join("")}`;
        };
        const dark = colorToHex(theme.getPropertyValue("--primary").trim());
        const light = colorToHex(theme.getPropertyValue("--card").trim());
        if (!dark || !light) throw new Error("QR colors could not be resolved.");

        const image = await qrModule.default.toDataURL("CAMPUSNAV:main-entrance", {
          margin: 1,
          width: 176,
          color: {
            dark,
            light,
          },
        });
        if (!disposed) setQrImage(image);
      } catch {
        if (!disposed) setScanMessage("The sample code could not be prepared.");
      }
    };

    void createSampleCode();
    return () => {
      disposed = true;
    };
  }, []);

  useEffect(() => {
    if (!scanning) return;
    const video = videoRef.current;
    if (!video) return;

    let disposed = false;
    let scanControls: IScannerControls | null = null;

    const startCamera = async () => {
      try {
        const { BrowserQRCodeReader } = await import("@zxing/browser");
        if (disposed) return;

        const reader = new BrowserQRCodeReader();
        scanControls = await reader.decodeFromVideoDevice(undefined, video, (result) => {
          if (!result || disposed) return;
          const locationId = SAMPLE_QR_CODES[result.getText()];
          if (!locationId) {
            setScanMessage("That code is not part of this demo. Try the sample checkpoint or choose a location manually.");
            return;
          }

          scanControls?.stop();
          controlsRef.current = null;
          setScanning(false);
          setScanMessage("Checkpoint identified. It is now available as your route starting point.");
          onLocationFound(locationId);
        });
        controlsRef.current = scanControls;
      } catch {
        if (!disposed) {
          setScanning(false);
          setScanMessage("Camera access was unavailable. Choose a sample location below instead.");
        }
      }
    };

    void startCamera();

    return () => {
      disposed = true;
      scanControls?.stop();
      controlsRef.current?.stop();
      controlsRef.current = null;
    };
  }, [onLocationFound, scanning]);

  const stopScanning = () => {
    controlsRef.current?.stop();
    controlsRef.current = null;
    setScanning(false);
  };

  const activateSample = (locationId: string) => {
    setScanning(false);
    const location = CAMPUS_LOCATIONS.find((item) => item.id === locationId);
    if (!location) return;
    setScanMessage(`${location.name} selected as a sample checkpoint.`);
    onLocationFound(locationId);
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(280px,0.85fr)]">
      <section className="space-y-4" aria-label="QR location scanning">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold">Scan a campus checkpoint</h2>
            <p className="mt-1 max-w-xl text-sm leading-6 text-muted-foreground">
              A QR scan identifies one known checkpoint at scan time. CampusNav does not continuously track your location.
            </p>
          </div>
          <QrCode className="size-6 shrink-0 text-brand-secondary" aria-hidden="true" />
        </div>

        <div className="relative grid min-h-[300px] place-items-center overflow-hidden rounded-lg border border-border bg-muted/50">
          <video ref={videoRef} className={scanning ? "h-full min-h-[300px] w-full object-cover" : "hidden"} muted playsInline />
          {!scanning ? (
            <div className="px-6 py-10 text-center">
              <Camera className="mx-auto size-8 text-muted-foreground" aria-hidden="true" />
              <p className="mt-3 font-medium">Camera scan is optional</p>
              <p className="mt-1 text-sm text-muted-foreground">You can also use the sample checkpoint or select a place manually.</p>
            </div>
          ) : null}
          {scanning ? <div className="pointer-events-none absolute inset-8 border-2 border-accent/80" aria-hidden="true" /> : null}
        </div>

        <div className="flex flex-wrap gap-2">
          {!scanning ? (
            <Button onClick={() => { setScanMessage("Requesting camera access…"); setScanning(true); }}>
              <Camera aria-hidden="true" /> Start camera scan
            </Button>
          ) : (
            <Button variant="outline" onClick={stopScanning}>
              <CameraOff aria-hidden="true" /> Stop camera
            </Button>
          )}
          <Button variant="outline" onClick={() => activateSample("main-entrance")}>
            Use sample Main Entrance code
          </Button>
        </div>

        <p className="min-h-5 text-sm text-muted-foreground" aria-live="polite">{scanMessage}</p>
      </section>

      <aside className="border-l-0 border-border lg:border-l lg:pl-8">
        <h2 className="text-base font-semibold">Sample QR checkpoint</h2>
        <p className="mt-1 text-sm text-muted-foreground">Main Entrance · demonstration only</p>
        <div className="mt-4 inline-flex rounded-md border border-border bg-card p-3">
          {qrImage ? (
            <img src={qrImage} alt="Sample QR code for the Main Entrance" className="size-44" />
          ) : (
            <div className="grid size-44 place-items-center bg-muted text-sm text-muted-foreground">Preparing code…</div>
          )}
        </div>
        <p className="mt-3 text-xs leading-5 text-muted-foreground">
          Scan this code on another screen, or select a checkpoint below. The sample code maps to a known demo location.
        </p>
        <div className="mt-5 grid gap-2">
          {CAMPUS_LOCATIONS.filter((location) => location.category === "Entrance" || location.id === "main-library" || location.id === "science-block").map((location) => (
            <Button
              key={location.id}
              variant="ghost"
              className="justify-start"
              onClick={() => activateSample(location.id)}
            >
              <CheckCircle2 aria-hidden="true" /> {location.name}
            </Button>
          ))}
        </div>
      </aside>
    </div>
  );
}