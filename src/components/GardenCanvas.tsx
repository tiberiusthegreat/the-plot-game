import { useEffect, useRef } from 'react';
import { drawScene } from '../canvas/GardenRenderer';
import type { GardenObject, GardenScene } from '../types/game';

type SelectionMap = (id: string) => void;

interface Props {
  scene: GardenScene;
  onObjectTap?: (id: string) => void;
  selectableObjectIds?: string[];
  highlightedIds?: string[];
  className?: string;
}

function sceneIdSet(ids?: string[]) {
  return new Set(ids ?? []);
}

export function GardenCanvas({ scene, onObjectTap, selectableObjectIds, highlightedIds, className }: Props) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const canvasObjectSet = sceneIdSet(selectableObjectIds);
  const highlightSet = sceneIdSet(highlightedIds);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const resize = () => {
      const ratio = window.devicePixelRatio || 1;
      const width = canvas.clientWidth * ratio;
      const height = canvas.clientHeight * ratio;
      canvas.width = width;
      canvas.height = height;
      drawScene(canvas, scene);
    };
    resize();
    const ro = new ResizeObserver(() => resize());
    ro.observe(canvas);
    return () => ro.disconnect();
  }, [scene]);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    drawScene(canvas, scene);
  }, [scene]);

  const handleTap = (obj: GardenObject) => {
    if (!onObjectTap || !canvasObjectSet.has(obj.id)) return;
    onObjectTap(obj.id);
  };

  return (
      <div className={`garden-canvas-shell ${className || ''}`}>
      <canvas ref={ref} className="garden-canvas" />
      <div className="canvas-tap-grid">
        {scene.objects
          .filter((obj) => onObjectTap ? canvasObjectSet.has(obj.id) : false)
          .map((obj) => {
            const left = `${(obj.x / 100) * 100}%`;
            const top = `${(obj.y / 100) * 100}%`;
            const active = highlightSet.has(obj.id);
            const diameter = Math.max(64, obj.size * 52);
            return (
              <button
                key={obj.id}
                className={`object-hitbox ${active ? 'is-highlighted' : ''}`}
                style={{
                  left,
                  top,
                  width: `${diameter}px`,
                  height: `${diameter}px`,
                  marginLeft: `${-diameter / 2}px`,
                  marginTop: `${-diameter / 2}px`,
                }}
                onClick={() => handleTap(obj)}
                aria-label={`Garden object ${obj.id}`}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    handleTap(obj);
                  }
                }}
              />
            );
          })}
      </div>
    </div>
  );
}
