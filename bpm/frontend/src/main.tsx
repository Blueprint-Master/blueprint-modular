import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
// Styles des composants @blueprint-modular/core (rendus via la délégation du NodeRenderer)
import '@blueprint-modular/core/complete.css'
import '@fontsource-variable/dm-sans'
import '@fontsource-variable/material-symbols-outlined'
import './styles.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
)
