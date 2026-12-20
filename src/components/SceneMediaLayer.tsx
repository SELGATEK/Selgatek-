import React, { useState } from 'react';
import type { SceneMediaSlot } from '../data/bunnyScenes';

interface SceneMediaLayerProps {
  slot: SceneMediaSlot;
  className?: string;
  style?: React.CSSProperties;
  objectPosition?: string;
  priority?: boolean;
}

export default function SceneMediaLayer({
  slot,
  className = '',
  style,
  objectPosition = 'center bottom',
  priority = false,
}: SceneMediaLayerProps) {
  const [failed, setFailed] = useState(false);

  if (slot.videoUrl) {
    return (
      <video
        src={slot.videoUrl}
        poster={slot.image}
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        className={`w-full h-full object-cover select-none pointer-events-none ${className}`}
        style={{ objectPosition, ...style }}
        aria-label={slot.alt}
      />
    );
  }

  if (failed) {
    return (
      <div
        className={`w-full h-full flex items-center justify-center ${className}`}
        style={{
          background:
            slot.id === 'bike'
              ? '#050507'
              : 'radial-gradient(circle at 50% 45%, #f21671 0%, #e40a63 60%, #ca0656 100%)',
          ...style,
        }}
        role="img"
        aria-label={slot.alt}
      />
    );
  }

  return (
    <img
      src={slot.image}
      alt={slot.alt}
      referrerPolicy="no-referrer"
      draggable={false}
      loading={priority ? 'eager' : 'lazy'}
      onError={() => setFailed(true)}
      className={`w-full h-full object-cover select-none pointer-events-none ${className}`}
      style={{ objectPosition, ...style }}
    />
  );
}
