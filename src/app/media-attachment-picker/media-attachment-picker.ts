import { Component, OnDestroy, output, signal } from '@angular/core';

export interface MediaAttachments {
  photos: string[];
  voiceNotes: string[];
}

interface SelectedMedia {
  id: number;
  name: string;
  dataUrl: string;
}

@Component({
  selector: 'app-media-attachment-picker',
  templateUrl: './media-attachment-picker.html',
  styleUrl: './media-attachment-picker.css',
})
export class MediaAttachmentPicker implements OnDestroy {
  readonly attachmentsChange = output<MediaAttachments>();
  protected readonly photos = signal<SelectedMedia[]>([]);
  protected readonly voiceNotes = signal<SelectedMedia[]>([]);
  protected readonly recording = signal(false);
  protected readonly error = signal('');

  private nextId = 0;
  private recorder: MediaRecorder | null = null;
  private recordingStream: MediaStream | null = null;
  private readonly maxPhotoBytes = 5 * 1024 * 1024;
  private readonly maxVoiceNoteBytes = 10 * 1024 * 1024;
  private readonly maxPhotos = 5;
  private readonly maxVoiceNotes = 5;

  protected async onPhotosSelected(event: Event): Promise<void> {
    await this.addSelectedFiles(event, 'photo');
  }

  protected async onVoiceNotesSelected(event: Event): Promise<void> {
    await this.addSelectedFiles(event, 'voice');
  }

  protected async toggleRecording(): Promise<void> {
    if (this.recording()) {
      this.recorder?.stop();
      this.recording.set(false);
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      this.error.set('Voice recording is not supported here. Choose an audio file instead.');
      return;
    }

    try {
      this.recordingStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(this.recordingStream);
      const chunks: Blob[] = [];
      this.recorder = recorder;
      recorder.addEventListener('dataavailable', (event) => {
        if (event.data.size) chunks.push(event.data);
      });
      recorder.addEventListener('error', () => {
        this.error.set('The voice recording failed. Try recording again or choose an audio file.');
        this.recording.set(false);
        this.stopRecordingStream();
      });
      recorder.addEventListener(
        'stop',
        () => {
          this.stopRecordingStream();
          if (!chunks.length) {
            this.error.set('The voice recording was empty. Try recording again.');
            return;
          }

          const contentType = recorder.mimeType || 'audio/webm';
          const extension = contentType.includes('ogg')
            ? 'ogg'
            : contentType.includes('mp4')
              ? 'm4a'
              : 'webm';
          const file = new File(chunks, `voice-note-${Date.now()}.${extension}`, {
            type: contentType,
          });
          void this.addFile(file, 'voice');
        },
        { once: true },
      );
      recorder.start();
      this.error.set('');
      this.recording.set(true);
    } catch (error: unknown) {
      this.stopRecordingStream();
      this.error.set(
        error instanceof DOMException && error.name === 'NotAllowedError'
          ? 'Microphone access was denied. Allow microphone access or choose an audio file.'
          : 'Could not start voice recording. Choose an audio file or try again.',
      );
    }
  }

  protected removePhoto(id: number): void {
    this.photos.update((photos) => photos.filter((photo) => photo.id !== id));
    this.emitAttachments();
  }

  protected removeVoiceNote(id: number): void {
    this.voiceNotes.update((voiceNotes) => voiceNotes.filter((note) => note.id !== id));
    this.emitAttachments();
  }

  clear(): void {
    this.photos.set([]);
    this.voiceNotes.set([]);
    this.error.set('');
    this.emitAttachments();
  }

  ngOnDestroy(): void {
    if (this.recorder?.state !== 'inactive') {
      this.recorder?.stop();
    }
    this.stopRecordingStream();
  }

  private async addSelectedFiles(event: Event, kind: 'photo' | 'voice'): Promise<void> {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files ?? []);
    input.value = '';
    this.error.set('');

    for (const file of files) {
      if (kind === 'photo' ? !file.type.startsWith('image/') : !file.type.startsWith('audio/')) {
        this.error.set(
          kind === 'photo'
            ? 'Choose an image file for a photo attachment.'
            : 'Choose an audio file for a voice note.',
        );
        continue;
      }

      await this.addFile(file, kind);
    }
  }

  private async addFile(file: File, kind: 'photo' | 'voice'): Promise<void> {
    try {
      const currentList = kind === 'photo' ? this.photos() : this.voiceNotes();
      const maxFiles = kind === 'photo' ? this.maxPhotos : this.maxVoiceNotes;
      const maxBytes = kind === 'photo' ? this.maxPhotoBytes : this.maxVoiceNoteBytes;
      const maxMB = maxBytes / (1024 * 1024);

      if (currentList.length >= maxFiles) {
        this.error.set(
          `You can upload a maximum of ${maxFiles} ${kind === 'photo' ? 'photos' : 'voice notes'}.`,
        );
        return;
      }

      if (file.size > maxBytes) {
        this.error.set(
          `Each ${kind === 'photo' ? 'photo' : 'voice note'} must be smaller than ${maxMB} MB. This file is ${(file.size / (1024 * 1024)).toFixed(2)} MB.`,
        );
        return;
      }

      let processedFile = file;
      if (kind === 'photo' && file.size > 3 * 1024 * 1024) {
        processedFile = await this.compressImage(file);
      }

      const dataUrl = await this.readAsDataUrl(processedFile);

      if (dataUrl.length > 2048 * 100) {
        this.error.set(
          `${kind === 'photo' ? 'Photo' : 'Voice note'} is too large after processing. Try a smaller or lower quality file.`,
        );
        return;
      }

      const item = { id: this.nextId++, name: file.name, dataUrl };
      if (kind === 'photo') {
        this.photos.update((photos) => [...photos, item]);
      } else {
        this.voiceNotes.update((voiceNotes) => [...voiceNotes, item]);
      }
      this.error.set('');
      this.emitAttachments();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : `Could not process ${file.name}. Try again.`;
      this.error.set(message);
    }
  }

  private async compressImage(file: File): Promise<File> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.addEventListener('load', (event) => {
        try {
          const img = new Image();
          img.addEventListener('load', () => {
            const canvas = document.createElement('canvas');
            let width = img.width;
            let height = img.height;

            const maxDimension = 1024;
            if (width > height && width > maxDimension) {
              height = (height * maxDimension) / width;
              width = maxDimension;
            } else if (height > maxDimension) {
              width = (width * maxDimension) / height;
              height = maxDimension;
            }

            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            if (!ctx) {
              reject(new Error('Could not compress image.'));
              return;
            }

            ctx.drawImage(img, 0, 0, width, height);

            canvas.toBlob(
              (blob) => {
                if (!blob) {
                  reject(new Error('Could not compress image.'));
                  return;
                }
                const compressedFile = new File([blob], file.name, { type: 'image/jpeg' });
                resolve(compressedFile);
              },
              'image/jpeg',
              0.92,
            );
          });
          img.addEventListener('error', () => reject(new Error('Could not load image for compression.')));
          img.src = event.target?.result as string;
        } catch (error) {
          reject(new Error('Could not compress image.'));
        }
      });
      reader.addEventListener('error', () => reject(new Error('Could not read image file.')));
      reader.readAsDataURL(file);
    });
  }

  private readAsDataUrl(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.addEventListener('load', () => {
        if (typeof reader.result === 'string') {
          resolve(reader.result);
        } else {
          reject(new Error('The selected file could not be encoded.'));
        }
      });
      reader.addEventListener('error', () => reject(new Error('The selected file could not be read.')));
      reader.readAsDataURL(file);
    });
  }

  private emitAttachments(): void {
    this.attachmentsChange.emit({
      photos: this.photos().map((photo) => photo.dataUrl),
      voiceNotes: this.voiceNotes().map((note) => note.dataUrl),
    });
  }

  private stopRecordingStream(): void {
    this.recordingStream?.getTracks().forEach((track) => track.stop());
    this.recordingStream = null;
  }
}
