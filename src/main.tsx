import { createRoot } from 'react-dom/client'
import '@fontsource/jersey-10/latin-400.css'
import './style.css'
import './glass.css'
import './journal.css'
import './pages.css'
import './lab.css'
import './journey.css'
import { App } from './App'
import { initialRoute } from './useNavigation'

createRoot(document.getElementById('root')!).render(<App initial={initialRoute()} />)
