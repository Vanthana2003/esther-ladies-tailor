import React, { useId, useRef, useState } from 'react';
import { Image as ImageIcon, Loader2, Upload } from 'lucide-react';
import { GLASS_BTN_LIGHT, GLASS_BTN_ROSE } from '../lib/buttonStyles';
import { auth } from '../lib/firebase';
import { useToast } from './ToastProvider';

interface ImageUploadFieldProps {
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
  aspectClass?: string;
  objectFit?: 'cover' | 'contain';
  objectPosition?: 'center' | 'top';
  previewAlt?: string;
}

const ACCEPTED_MIME = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/gif'];
const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

export const ImageUploadField: React.FC<ImageUploadFieldProps> = ({
  label,
  value,
  onChange,
  aspectClass = 'aspect-[16/10]',
  objectFit = 'cover',
  objectPosition = 'center',
  previewAlt = 'Selected studio photo preview',
}) => {
  const inputId = useId();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const { showToast } = useToast();

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!ACCEPTED_MIME.includes(file.type)) {
      setUploadError('Please select a PNG, JPG, WebP, or GIF image file.');
      return;
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      setUploadError('Photo must be 5 MB or smaller.');
      return;
    }

    setUploadError(null);
    setUploading(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result ?? ''));
        reader.onerror = () => reject(new Error('Failed to read photo file'));
        reader.readAsDataURL(file);
      });

      const idToken = await auth.currentUser?.getIdToken().catch(() => undefined);
      if (!idToken) {
        throw new Error('Please sign in as an authorized admin to upload photos.');
      }

      const response = await fetch('/api/upload-image', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          dataUrl,
          fileName: file.name,
        }),
      });

      const body = (await response.json().catch(() => ({}))) as {
        url?: string;
        error?: string;
      };

      if (!response.ok || !body.url) {
        throw new Error(body.error || 'Upload failed');
      }

      onChange(body.url);
      showToast({
        title: 'Photo Uploaded',
        description: `${file.name} uploaded and ready to save.`,
      });
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Unable to upload photo.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label htmlFor={inputId} className="block text-xs font-semibold text-[#181412]">
          {label}
        </label>
        <div className="flex items-center gap-2">
          <input
            id={inputId}
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            onChange={handleFileSelected}
            className="hidden"
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap disabled:opacity-60 ${GLASS_BTN_ROSE}`}
          >
            {uploading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Upload className="w-3.5 h-3.5" />
            )}
            {uploading ? 'Uploading...' : value ? 'Replace Photo' : 'Upload Photo'}
          </button>
          {value && (
            <button
              type="button"
              onClick={() => {
                setUploadError(null);
                onChange('');
              }}
              className={`px-3 py-2 rounded-xl text-xs font-medium cursor-pointer ${GLASS_BTN_LIGHT}`}
            >
              Remove
            </button>
          )}
        </div>
      </div>

      {uploadError && (
        <p role="alert" className="text-xs text-red-700 font-medium">
          {uploadError}
        </p>
      )}

      <div
        className={`${aspectClass} w-full max-w-xs rounded-xl overflow-hidden border border-stone-200 bg-[#EFE9E1] flex items-center justify-center`}
      >
        {value ? (
          <img
            src={value}
            alt={previewAlt}
            referrerPolicy="no-referrer"
            className={`w-full h-full ${
              objectFit === 'contain' ? 'object-contain' : 'object-cover'
            } ${objectPosition === 'top' ? 'object-top' : 'object-center'}`}
          />
        ) : (
          <div className="flex flex-col items-center gap-1.5 text-stone-400 text-xs p-4 text-center">
            <ImageIcon className="w-5 h-5" />
            <span>Click Upload Photo to choose an image (PNG/JPG/WebP)</span>
          </div>
        )}
      </div>
    </div>
  );
};
