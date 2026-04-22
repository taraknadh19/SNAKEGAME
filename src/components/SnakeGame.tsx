import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Trophy, Play, RotateCcw, AlertTriangle } from 'lucide-react';

const GRID_SIZE = 20;
const SPEED = 120; // ms per frame

type Point = { x: number; y: number };

const INITIAL_SNAKE: Point[] = [
  { x: 10, y: 10 },
  { x: 10, y: 11 },
  { x: 10, y: 12 },
];
const INITIAL_DIRECTION: Point = { x: 0, y: -1 };

function generateFood(currentSnake: Point[]): Point {
  let newFood: Point;
  while (true) {
    newFood = {
      x: Math.floor(Math.random() * GRID_SIZE),
      y: Math.floor(Math.random() * GRID_SIZE),
    };
    // Ensure food doesn't spawn on snake
    if (!currentSnake.some((segment) => segment.x === newFood.x && segment.y === newFood.y)) {
      break;
    }
  }
  return newFood;
}

export default function SnakeGame() {
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState<Point>(INITIAL_DIRECTION);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [score, setScore] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(true); // Start paused
  const [hasStarted, setHasStarted] = useState(false);

  // Use refs for state accessed inside the interval to avoid dependency loops causing stutter
  const directionRef = useRef(direction);
  const foodRef = useRef(food);
  const isGameOverRef = useRef(isGameOver);

  // Sync refs
  useEffect(() => { directionRef.current = direction; }, [direction]);
  useEffect(() => { foodRef.current = food; }, [food]);
  useEffect(() => { isGameOverRef.current = isGameOver; }, [isGameOver]);

  useEffect(() => {
    if (score > bestScore) {
      setBestScore(score);
    }
  }, [score, bestScore]);

  // Handle keyboard inputs
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent scrolling for game controls
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }

      if (e.key === ' ' && !isGameOver) {
        if (!hasStarted) setHasStarted(true);
        setIsPaused(prev => !prev);
        return;
      }
      
      if (e.key.toLowerCase() === 'r') {
         resetGame();
         return;
      }

      if (isPaused || isGameOver) return;

      const { x: dx, y: dy } = directionRef.current;

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
        case 'W':
          if (dy !== 1) setDirection({ x: 0, y: -1 });
          break;
        case 'ArrowDown':
        case 's':
        case 'S':
          if (dy !== -1) setDirection({ x: 0, y: 1 });
          break;
        case 'ArrowLeft':
        case 'a':
        case 'A':
          if (dx !== 1) setDirection({ x: -1, y: 0 });
          break;
        case 'ArrowRight':
        case 'd':
        case 'D':
          if (dx !== -1) setDirection({ x: 1, y: 0 });
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPaused, isGameOver, hasStarted]);

  // Game Loop
  useEffect(() => {
    if (isPaused || isGameOver) return;

    const moveSnake = () => {
      setSnake((prevSnake) => {
        const head = prevSnake[0];
        const currentDir = directionRef.current;
        const newHead = { x: head.x + currentDir.x, y: head.y + currentDir.y };

        // 1. Wall collision
        if (
          newHead.x < 0 ||
          newHead.x >= GRID_SIZE ||
          newHead.y < 0 ||
          newHead.y >= GRID_SIZE
        ) {
          setIsGameOver(true);
          return prevSnake;
        }

        // 2. Self collision
        if (prevSnake.some((segment) => segment.x === newHead.x && segment.y === newHead.y)) {
          setIsGameOver(true);
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        // 3. Eating food
        const currentFood = foodRef.current;
        if (newHead.x === currentFood.x && newHead.y === currentFood.y) {
          setScore((s) => s + 10);
          setFood(generateFood(newSnake));
        } else {
          newSnake.pop(); // Remove tail if no food eaten
        }

        return newSnake;
      });
    };

    const intervalId = setInterval(moveSnake, SPEED);
    return () => clearInterval(intervalId);
  }, [isPaused, isGameOver]);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setScore(0);
    setIsGameOver(false);
    setIsPaused(false);
    setHasStarted(true);
    setFood(generateFood(INITIAL_SNAKE));
  };

  const getSegmentStyle = (x: number, y: number, isHead: boolean) => {
    return {
      left: `${(x / GRID_SIZE) * 100}%`,
      top: `${(y / GRID_SIZE) * 100}%`,
      width: `${100 / GRID_SIZE}%`,
      height: `${100 / GRID_SIZE}%`,
    };
  };

  return (
    <>
      <div className="lg:row-span-5 bg-black border-[3px] border-[#00FFFF] relative flex items-center justify-center p-4">
        
        <div className="absolute top-4 left-4 z-20 pointer-events-none flex gap-8">
          <div className="flex flex-col border-[2px] border-[#FF00FF] bg-black px-2 py-1">
            <span className="text-xs text-[#00FFFF]">SCORE</span>
            <span className="text-3xl text-[#FF00FF]">{score}</span>
          </div>
          <div className="flex flex-col border-[2px] border-[#00FFFF] bg-black px-2 py-1">
            <span className="text-xs text-[#FF00FF]">HI_SCORE</span>
            <span className="text-3xl text-[#00FFFF]">{bestScore}</span>
          </div>
        </div>

        <div className="relative w-full max-w-[400px] lg:max-w-[500px] aspect-square bg-[#0a0a0a] border-[3px] border-[#FF00FF] mt-16 lg:mt-0 overflow-hidden shadow-[0_0_20px_#00FFFF]">
          
          <div 
            className="absolute inset-0 opacity-20 pointer-events-none"
            style={{ 
              backgroundImage: 'linear-gradient(#00FFFF 1px, transparent 1px), linear-gradient(90deg, #00FFFF 1px, transparent 1px)',
              backgroundSize: `${100 / GRID_SIZE}% ${100 / GRID_SIZE}%` 
            }}
          />

          {snake.map((segment, idx) => {
            const isHead = idx === 0;
            return (
              <div
                key={`${segment.x}-${segment.y}-${idx}`}
                className={`absolute ${isHead ? 'bg-[#FF00FF] z-20' : 'bg-[#00FFFF] z-10'}`}
                style={{
                  ...getSegmentStyle(segment.x, segment.y, isHead),
                }}
              />
            );
          })}

          <div
            className="absolute bg-[#FF00FF] z-10 animate-pulse border-2 border-white"
            style={{
              ...getSegmentStyle(food.x, food.y, false),
            }}
          ></div>

          {isGameOver && (
            <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-30">
              <h2 className="text-5xl text-[#FF00FF] mb-4 text-center glitch tear" data-text="GAME OVER">
                GAME OVER
              </h2>
              <p className="text-[#00FFFF] text-xl mb-6">SCORE: {score}</p>
              <button 
                onClick={resetGame}
                className="bg-black text-[#FF00FF] border-[3px] border-[#FF00FF] hover:bg-[#FF00FF] hover:text-black px-6 py-2 text-xl font-bold tracking-widest tear"
              >
                [R] REBOOT
              </button>
            </div>
          )}

          {!hasStarted && !isGameOver && (
            <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center z-30">
              <h2 className="text-4xl text-[#00FFFF] glitch mb-8" data-text="AWAITING INPUT">
                AWAITING INPUT
              </h2>
              <p className="text-[#FF00FF] text-xl animate-pulse">PRESS [SPACE]</p>
              <div className="mt-8 flex gap-2 text-[#00FFFF]">
                 <span>[W/A/S/D]</span> <span>=</span> <span>MOVE</span>
              </div>
            </div>
          )}
        </div>
        
      </div>

      <div className="lg:row-span-1 bg-black border-[3px] border-[#FF00FF] flex items-center justify-between px-6 tear">
        <div className="flex gap-4">
           <button onClick={() => { setHasStarted(true); setIsPaused(!isPaused); }} className="px-4 py-2 bg-black border-[2px] border-[#00FFFF] text-[#00FFFF] hover:bg-[#00FFFF] hover:text-black transition-colors">
              {(!hasStarted || isPaused) ? '> PLAY [SPACE]' : '|| PAUSE [SPACE]'}
           </button>
           <button onClick={resetGame} className="px-4 py-2 bg-black border-[2px] border-[#FF00FF] text-[#FF00FF] hover:bg-[#FF00FF] hover:text-black transition-colors">
              RESTART [R]
           </button>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="flex flex-col items-end">
             <span className="text-sm text-[#00FFFF] glitch" data-text="SYS_LOAD">SYS_LOAD</span>
             <span className="text-lg text-[#FF00FF]">LATENCY: <span className="animate-pulse">{Math.floor(Math.random() * 5 + 1)}</span>ms</span>
          </div>
        </div>
      </div>
    </>
  );
}
