import { TestBed } from '@angular/core/testing';
import { MediaAttachmentPicker } from './media-attachment-picker';

describe('MediaAttachmentPicker', () => {
  it('encodes selected images and audio as photo and voice-note values', async () => {
    await TestBed.configureTestingModule({
      imports: [MediaAttachmentPicker],
    }).compileComponents();

    const fixture = TestBed.createComponent(MediaAttachmentPicker);
    const emitted: Array<{ photos: string[]; voiceNotes: string[] }> = [];
    fixture.componentInstance.attachmentsChange.subscribe((attachments) => emitted.push(attachments));
    await fixture.whenStable();

    const compiled = fixture.nativeElement as HTMLElement;
    const photoInput = compiled.querySelector<HTMLInputElement>('.photo-input')!;
    Object.defineProperty(photoInput, 'files', {
      value: [new File(['photo'], 'lift.png', { type: 'image/png' })],
    });
    photoInput.dispatchEvent(new Event('change', { bubbles: true }));

    await vi.waitFor(() => expect(emitted.at(-1)?.photos).toHaveLength(1));
    expect(emitted.at(-1)?.photos[0]).toMatch(/^data:image\/png;base64,/);

    const audioInput = compiled.querySelector<HTMLInputElement>('.voice-input')!;
    Object.defineProperty(audioInput, 'files', {
      value: [new File(['audio'], 'voice-note.webm', { type: 'audio/webm' })],
    });
    audioInput.dispatchEvent(new Event('change', { bubbles: true }));

    await vi.waitFor(() => expect(emitted.at(-1)?.voiceNotes).toHaveLength(1));
    expect(emitted.at(-1)?.voiceNotes[0]).toMatch(/^data:audio\/webm;base64,/);
    expect(compiled.querySelectorAll('.attachment-list li')).toHaveLength(2);
  });
});
