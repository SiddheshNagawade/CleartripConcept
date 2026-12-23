import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter'
import './styles.css'
import { App } from './App'
import { Stage } from './stage'

// On a computer the planner sits in a screen that can shrink to a phone. On a real phone it is just the planner.
const inside = new URLSearchParams(location.search).has('app')
function Root() { const [bare] = useState(() => inside || innerWidth < 900); return bare ? <App /> : <Stage /> }
createRoot(document.getElementById('root')!).render(<Root />)
