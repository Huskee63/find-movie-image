import React, { useState } from 'react'
import Search from './components/Search'
import Gallery from './components/Gallery'

export default function App() {
  const [images, setImages] = useState([])

  return (
    <div style={{ padding: 20, fontFamily: 'sans-serif' }}>
      <h2>Movie Images (TMDb)</h2>
      <Search onImages={setImages} />
      <Gallery images={images} />
    </div>
  )
}
