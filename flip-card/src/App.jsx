import { useState } from 'react'
import './App.css'
import Home from './Home.jsx'
import Game from './Game.jsx'

function App() {
  const [screen, setScreen] = useState('home')

  return screen === 'home'
    ? <Home onPlay={() => setScreen('game')} />
    : <Game onExit={() => setScreen('home')} />
}

export default App