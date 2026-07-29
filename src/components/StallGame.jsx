import { useEffect, useRef } from "react";
import Phaser from "phaser";
import StallScene from "../game/StallScene";
import ExperimentScene from "../game/ExperimentScene";

export default function StallGame() {
  const gameContainer = useRef(null);
  const gameInstance = useRef(null);

  useEffect(() => {
    if (!gameContainer.current || gameInstance.current) {
      return;
    }

    gameInstance.current = new Phaser.Game({
      type: Phaser.AUTO,
      parent: gameContainer.current,
      width: 960,
      height: 540,
      backgroundColor: "#4b3024",
      pixelArt: true,
      roundPixels: true,
      scene: [StallScene, ExperimentScene],
      scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
    });

    return () => {
      gameInstance.current?.destroy(true);
      gameInstance.current = null;
    };
  }, []);

  return <div ref={gameContainer} className="game-container" />;
}