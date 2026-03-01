import React from 'react'

export default function Gallery({ images }) {
  if (!images || images.length === 0) return <div>No images</div>

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 12 }}>
      {images.map(img => (
        <div key={img.id} style={{ border: '1px solid #ddd', padding: 8 }}>
          <img src={img.url} alt={img.type} style={{ width: '100%', height: 180, objectFit: 'cover' }} />
          <div style={{ marginTop: 8, display: 'flex', justifyContent: 'space-between' }}>
            <a href={`/api/download?imageUrl=${encodeURIComponent(img.url)}&title=${encodeURIComponent(img.movieTitle || '')}`} target="_blank" rel="noreferrer">Download</a>
            <span style={{ fontSize: 12 }}>{img.type}</span>
          </div>
        </div>
      ))}
    </div>
  )
}
