import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter'
import './styles.css'
import { App } from './App'
import { Stage } from './stage'

// On a computer the planner sits in a phone that can grow to the full screen. On a real phone it is just the planner.
const alone = new URLSearchParams(location.search).has('app') || (matchMedia('(pointer: coarse)').matches && Math.min(innerWidth, screen.width) < 700)
function Root() { const [bare] = useState(alone); return bare ? <App /> : <Stage /> }
createRoot(document.getElementById('root')!).render(<Root />)
