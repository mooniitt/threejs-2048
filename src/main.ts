import './style.css'
import { GameScene } from './game/GameScene'

document.addEventListener('DOMContentLoaded', () => {
    const game = new GameScene();
    game.init();
});
