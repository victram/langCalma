// Grabación local con el micrófono para la práctica oral: te grabas y comparas
// tu voz con el modelo. El audio nunca se guarda en disco ni se envía a ningún sitio.

export interface Recording {
  url: string;
  seconds: number;
}

export class Recorder {
  private rec?: MediaRecorder;
  private chunks: Blob[] = [];
  private stream?: MediaStream;
  private started = 0;

  async start() {
    this.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    this.chunks = [];
    this.rec = new MediaRecorder(this.stream);
    this.rec.ondataavailable = (e) => e.data.size && this.chunks.push(e.data);
    this.rec.start();
    this.started = performance.now();
  }

  stop(): Promise<Recording> {
    return new Promise((resolve, reject) => {
      if (!this.rec) return reject(new Error('No se está grabando'));
      this.rec.onstop = () => {
        const blob = new Blob(this.chunks, { type: this.rec?.mimeType || 'audio/webm' });
        this.stream?.getTracks().forEach((t) => t.stop());
        resolve({ url: URL.createObjectURL(blob), seconds: (performance.now() - this.started) / 1000 });
      };
      this.rec.stop();
    });
  }

  get recording() {
    return this.rec?.state === 'recording';
  }
}

export function micErrorMessage(err: unknown): string {
  const name = (err as { name?: string })?.name;
  if (name === 'NotAllowedError')
    return 'Windows no deja usar el micrófono. Actívalo en Configuración → Privacidad y seguridad → Micrófono → «Permitir que las aplicaciones de escritorio accedan al micrófono».';
  if (name === 'NotFoundError') return 'No se ha encontrado ningún micrófono conectado.';
  return 'No se pudo usar el micrófono. Puedes practicar igualmente repitiendo en voz alta.';
}
