import React, { useState } from 'react'

export default function Search({ onImages }) {
  const [title, setTitle] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSearch(e) {
    e.preventDefault()
    if (!title) return
    setLoading(true)
    try {
      const s = await fetch(`/api/search?title=${encodeURIComponent(title)}`)
      const data = await s.json()
      const first = (data.results || [])[0]
      if (!first) {
        onImages([])
        setLoading(false)
        return
      }
      const imgRes = await fetch(`/api/images?movieId=${first.id}`)
      const imgs = await imgRes.json()
      const imagesWithTitle = (imgs.images || []).map(i => ({ ...i, movieTitle: first.title }))
      onImages(imagesWithTitle)
    } catch (err) {
      console.error(err)
      onImages([])
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSearch} style={{ marginBottom: 20 }}>
      <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Enter movie title" style={{ width: 320, padding: 8 }} />
      <button type="submit" style={{ marginLeft: 8, padding: '8px 12px' }}>{loading ? 'Searching...' : 'Search'}</button>
    </form>
  )
}
