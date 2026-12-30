import { createRoot } from 'react-dom/client';
import { GAMES } from './data/ascentData';
import './index.css';
import './ascent.css';
import { GamePage } from './sections/GamePage';

const root = document.getElementById('root')!;
createRoot(root).render(<GamePage game={GAMES.find((g) => g.id === root.dataset.game) ?? GAMES[0]} />);
