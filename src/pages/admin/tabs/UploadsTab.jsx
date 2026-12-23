import React, { useState, useRef } from 'react';
import { Upload, Image, Copy, Check, Loader2 } from 'lucide-react';
import { uploadImage } from '../api.js';
import { useFeedback } from '../components/Feedback.jsx';
import { c, ui, radius, EmptyState } from '../theme.js';

export default function UploadsTab() {
  const { notify } = useFeedback();
  const [images, setImages] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [copied, setCopied] = useState(null);
  const inputRef = useRef(null);

  async function handleUpload(e) {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setUploading(true);
    for (const file of files) {
      try {
        const res = await uploadImage(file);
        setImages(prev => [{ url: res.url, name: file.name, size: file.size }, ...prev]);
      } catch (err) {
        notify(err.message);
      }
    }
    setUploading(false);
    if (inputRef.current) inputRef.current.value = '';
  }

  function copyUrl(url) {
    navigator.clipboard.writeText(url);
    setCopied(url);
    setTimeout(() => setCopied(null), 1500);
  }

  function formatSize(bytes) {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  }

  return (
    <div>
      <div style={s.uploadCard}>
        <div style={s.uploadIcon}><Upload size={20} color={c.accent} /></div>
        <div style={s.uploadCopy}>
          <div style={s.uploadTitle}>Upload images</div>
          <div style={s.uploadHint}>Add images for products, website sections, brands, and project documents.</div>
        </div>
        <button type="button" onClick={() => inputRef.current?.click()} disabled={uploading} style={s.primaryBtn}>
          {uploading ? <Loader2 size={15} className="spin" /> : <Upload size={15} />}
          {uploading ? 'Uploading...' : 'Choose images'}
        </button>
        <input ref={inputRef} type="file" accept="image/*" multiple onChange={handleUpload} style={{ display: 'none' }} />
      </div>

      {images.length === 0 ? (
        <div style={s.emptyCard}>
          <EmptyState
            icon={<Image size={30} color={c.muted} />}
            title="No images uploaded yet"
            hint="Use Choose images to add files from your computer. They become available to products and website sections."
          />
        </div>
      ) : (
        <div style={s.grid}>
          {images.map((img, i) => (
            <div key={`${img.url}-${i}`} style={s.imageCard}>
              <img src={img.url} alt={img.name} style={s.image} />
              <div style={s.imageBody}>
                <div style={s.imageName} title={img.name}>{img.name}</div>
                <div style={s.imageSize}>{formatSize(img.size)}</div>
                <button type="button" onClick={() => copyUrl(img.url)} style={s.copyBtn}>
                  {copied === img.url
                    ? <><Check size={12} color={c.okFg} /> Copied</>
                    : <><Copy size={12} /> Copy URL</>}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const s = {
  uploadCard: {
    display: 'flex',
    alignItems: 'center',
    gap: 14,
    flexWrap: 'wrap',
    padding: '16px 18px',
    marginBottom: 16,
    background: c.card,
    border: `1px solid ${c.border}`,
    borderRadius: radius.lg,
    boxShadow: '0 1px 2px rgba(23,23,23,0.04)',
  },
  uploadIcon: {
    width: 42,
    height: 42,
    borderRadius: radius.md,
    background: c.accentSoft,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  uploadCopy: { flex: 1, minWidth: 220 },
  uploadTitle: { fontSize: 14, fontWeight: 650, color: c.text },
  uploadHint: { fontSize: 12, color: c.muted, marginTop: 2 },
  primaryBtn: { ...ui.primaryBtn, height: 38, padding: '0 14px', fontSize: 12.5 },
  emptyCard: {
    padding: 18,
    background: c.card,
    border: `1px solid ${c.border}`,
    borderRadius: radius.lg,
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))',
    gap: 14,
  },
  imageCard: {
    background: c.card,
    borderRadius: radius.lg,
    overflow: 'hidden',
    border: `1px solid ${c.border}`,
    boxShadow: '0 1px 2px rgba(23,23,23,0.04)',
  },
  image: { width: '100%', height: 150, objectFit: 'cover', display: 'block', background: c.sunken },
  imageBody: { padding: 11 },
  imageName: { fontSize: 12, fontWeight: 600, color: c.text, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  imageSize: { fontSize: 11, color: c.muted, marginTop: 2 },
  copyBtn: {
    ...ui.miniBtn,
    width: '100%',
    marginTop: 9,
    justifyContent: 'center',
    height: 30,
  },
};
