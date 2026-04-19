import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './styles.css'

// StrictMode disabled: double-invocation of state updaters duplicates undo history pushes.
ReactDOM.createRoot(document.getElementById('root')).render(<App />)
