import React from 'react';
import { BossMobId } from '../types';

interface MinecraftMobSpriteProps {
  mob: BossMobId;
  size?: number;
  hitFlash?: boolean;
  className?: string;
}

export const MinecraftMobSprite: React.FC<MinecraftMobSpriteProps> = ({
  mob,
  size = 56,
  hitFlash = false,
  className = '',
}) => {
  const filterStyle = hitFlash ? 'brightness(1.8) saturate(2.5) hue-rotate(-30deg)' : undefined;

  if (mob === 'zombie') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 16 16"
        shapeRendering="crispEdges"
        aria-hidden="true"
        className={className}
        style={{ filter: filterStyle }}
      >
        <rect width="16" height="16" fill="#181512" />
        <rect x="1" y="1" width="14" height="14" fill="#558c42" />
        <rect x="1" y="1" width="14" height="3" fill="#437333" />
        <rect x="3" y="6" width="3" height="2" fill="#141812" />
        <rect x="10" y="6" width="3" height="2" fill="#141812" />
        <rect x="6" y="8" width="4" height="2" fill="#3a662c" />
        <rect x="4" y="11" width="8" height="2" fill="#25421c" />
      </svg>
    );
  }

  if (mob === 'slime') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 16 16"
        shapeRendering="crispEdges"
        aria-hidden="true"
        className={className}
        style={{ filter: filterStyle }}
      >
        <rect width="16" height="16" fill="#181512" />
        <rect x="1" y="1" width="14" height="14" fill="#7be067" />
        <rect x="2" y="2" width="12" height="12" fill="#59c947" />
        <rect x="3" y="3" width="3" height="2" fill="#b4f8a4" />
        <rect x="3" y="6" width="3" height="3" fill="#1d3d16" />
        <rect x="10" y="6" width="3" height="3" fill="#1d3d16" />
        <rect x="7" y="10" width="2" height="2" fill="#1d3d16" />
      </svg>
    );
  }

  if (mob === 'enderman') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 16 16"
        shapeRendering="crispEdges"
        aria-hidden="true"
        className={className}
        style={{ filter: filterStyle }}
      >
        <rect width="16" height="16" fill="#0d0b12" />
        <rect x="1" y="1" width="14" height="14" fill="#181520" />
        <rect x="2" y="7" width="4" height="2" fill="#f0abfc" />
        <rect x="3" y="7" width="2" height="2" fill="#a855f7" />
        <rect x="10" y="7" width="4" height="2" fill="#f0abfc" />
        <rect x="11" y="7" width="2" height="2" fill="#a855f7" />
      </svg>
    );
  }

  if (mob === 'witch') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 16 16"
        shapeRendering="crispEdges"
        aria-hidden="true"
        className={className}
        style={{ filter: filterStyle }}
      >
        <rect width="16" height="16" fill="#181512" />
        <rect x="3" y="1" width="10" height="4" fill="#3b1e54" />
        <rect x="1" y="4" width="14" height="2" fill="#2a143d" />
        <rect x="4" y="3" width="8" height="1" fill="#35c44e" />
        <rect x="2" y="6" width="12" height="9" fill="#d8b292" />
        <rect x="4" y="8" width="2" height="2" fill="#2c173d" />
        <rect x="10" y="8" width="2" height="2" fill="#2c173d" />
        <rect x="7" y="9" width="2" height="4" fill="#bd9270" />
        <rect x="8" y="12" width="1" height="1" fill="#4f3220" />
      </svg>
    );
  }

  if (mob === 'creeper') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 16 16"
        shapeRendering="crispEdges"
        aria-hidden="true"
        className={className}
        style={{ filter: filterStyle }}
      >
        <rect width="16" height="16" fill="#181512" />
        <rect x="1" y="1" width="14" height="14" fill="#46b53a" />
        <rect x="2" y="2" width="3" height="3" fill="#62d656" />
        <rect x="11" y="2" width="3" height="2" fill="#358f2b" />
        <rect x="1" y="10" width="3" height="4" fill="#358f2b" />
        <rect x="12" y="11" width="3" height="3" fill="#62d656" />
        {/* Iconic Creeper Eyes & Mouth */}
        <rect x="3" y="4" width="3" height="3" fill="#121412" />
        <rect x="10" y="4" width="3" height="3" fill="#121412" />
        <rect x="6" y="7" width="4" height="3" fill="#121412" />
        <rect x="4" y="9" width="2" height="5" fill="#121412" />
        <rect x="10" y="9" width="2" height="5" fill="#121412" />
        <rect x="6" y="10" width="4" height="2" fill="#121412" />
      </svg>
    );
  }

  if (mob === 'skeleton') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 16 16"
        shapeRendering="crispEdges"
        aria-hidden="true"
        className={className}
        style={{ filter: filterStyle }}
      >
        <rect width="16" height="16" fill="#181512" />
        <rect x="1" y="1" width="14" height="14" fill="#dcded9" />
        <rect x="1" y="1" width="14" height="3" fill="#eef0ec" />
        <rect x="1" y="12" width="14" height="3" fill="#b8bcb5" />
        {/* Golden mini-crown on Skeleton King */}
        <rect x="2" y="0" width="2" height="2" fill="#ffd046" />
        <rect x="7" y="0" width="2" height="2" fill="#ffd046" />
        <rect x="12" y="0" width="2" height="2" fill="#ffd046" />
        <rect x="2" y="1" width="12" height="1" fill="#d98c00" />
        {/* Eyes, Nose, Jaw */}
        <rect x="3" y="6" width="3" height="2" fill="#232629" />
        <rect x="10" y="6" width="3" height="2" fill="#232629" />
        <rect x="4" y="6" width="1" height="1" fill="#ff5449" />
        <rect x="11" y="6" width="1" height="1" fill="#ff5449" />
        <rect x="7" y="8" width="2" height="2" fill="#686d73" />
        <rect x="3" y="11" width="10" height="2" fill="#232629" />
        <rect x="5" y="11" width="1" height="2" fill="#dcded9" />
        <rect x="8" y="11" width="1" height="2" fill="#dcded9" />
        <rect x="10" y="11" width="1" height="2" fill="#dcded9" />
      </svg>
    );
  }

  if (mob === 'blaze') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 16 16"
        shapeRendering="crispEdges"
        aria-hidden="true"
        className={className}
        style={{ filter: filterStyle }}
      >
        {/* Floating Blaze Rods */}
        <rect x="0" y="3" width="2" height="10" fill="#ffaa1d" />
        <rect x="14" y="3" width="2" height="10" fill="#ffaa1d" />
        <rect x="2" y="1" width="12" height="14" fill="#181512" />
        <rect x="3" y="2" width="10" height="12" fill="#f59e0b" />
        <rect x="3" y="2" width="10" height="3" fill="#fde047" />
        <rect x="3" y="11" width="10" height="3" fill="#c2410c" />
        {/* Fiery Eyes */}
        <rect x="4" y="6" width="3" height="2" fill="#181512" />
        <rect x="9" y="6" width="3" height="2" fill="#181512" />
        <rect x="5" y="6" width="2" height="2" fill="#fef9c3" />
        <rect x="9" y="6" width="2" height="2" fill="#fef9c3" />
        <rect x="5" y="10" width="6" height="2" fill="#7c2d12" />
      </svg>
    );
  }

  if (mob === 'spider') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 16 16"
        shapeRendering="crispEdges"
        aria-hidden="true"
        className={className}
        style={{ filter: filterStyle }}
      >
        <rect width="16" height="16" fill="#181512" />
        <rect x="1" y="2" width="14" height="12" fill="#322c38" />
        <rect x="2" y="3" width="12" height="3" fill="#463e4f" />
        {/* Glowing Red Spider Eyes */}
        <rect x="3" y="6" width="2" height="2" fill="#ef4444" />
        <rect x="6" y="7" width="2" height="2" fill="#ff6b6b" />
        <rect x="8" y="7" width="2" height="2" fill="#ff6b6b" />
        <rect x="11" y="6" width="2" height="2" fill="#ef4444" />
        <rect x="4" y="10" width="2" height="2" fill="#ef4444" />
        <rect x="10" y="10" width="2" height="2" fill="#ef4444" />
        {/* Fangs */}
        <rect x="5" y="12" width="2" height="2" fill="#d1d5db" />
        <rect x="9" y="12" width="2" height="2" fill="#d1d5db" />
      </svg>
    );
  }

  if (mob === 'guardian') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 16 16"
        shapeRendering="crispEdges"
        aria-hidden="true"
        className={className}
        style={{ filter: filterStyle }}
      >
        {/* Orange spikes */}
        <rect x="7" y="0" width="2" height="2" fill="#f97316" />
        <rect x="0" y="7" width="2" height="2" fill="#f97316" />
        <rect x="14" y="7" width="2" height="2" fill="#f97316" />
        <rect x="2" y="2" width="12" height="12" fill="#181512" />
        <rect x="3" y="3" width="10" height="10" fill="#2dd4bf" />
        <rect x="3" y="3" width="10" height="2" fill="#5eead4" />
        <rect x="3" y="11" width="10" height="2" fill="#0f766e" />
        {/* Big central Guardian Eye */}
        <rect x="5" y="6" width="6" height="4" fill="#ffffff" />
        <rect x="7" y="6" width="2" height="4" fill="#dc2626" />
        <rect x="7" y="7" width="2" height="2" fill="#181512" />
      </svg>
    );
  }

  // Enderdragon (Final Boss!)
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      aria-hidden="true"
      className={className}
      style={{ filter: filterStyle }}
    >
      {/* Dragon Horns */}
      <rect x="2" y="0" width="2" height="3" fill="#6b7280" />
      <rect x="12" y="0" width="2" height="3" fill="#6b7280" />
      {/* Obsidian Dragon Head */}
      <rect x="1" y="2" width="14" height="13" fill="#111014" />
      <rect x="2" y="3" width="12" height="11" fill="#221e2b" />
      <rect x="3" y="3" width="10" height="2" fill="#352f42" />
      {/* Glowing Purple Ender Eyes */}
      <rect x="3" y="6" width="4" height="2" fill="#e879f9" />
      <rect x="4" y="6" width="2" height="2" fill="#9333ea" />
      <rect x="9" y="6" width="4" height="2" fill="#e879f9" />
      <rect x="10" y="6" width="2" height="2" fill="#9333ea" />
      {/* Snout & Nostrils */}
      <rect x="4" y="9" width="8" height="4" fill="#18151f" />
      <rect x="5" y="10" width="1" height="1" fill="#6b7280" />
      <rect x="10" y="10" width="1" height="1" fill="#6b7280" />
      <rect x="5" y="12" width="6" height="1" fill="#c084fc" />
    </svg>
  );
};

export const PixelChestIcon: React.FC<{ size?: number; opened?: boolean }> = ({
  size = 30,
  opened = false,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    shapeRendering="crispEdges"
    aria-hidden="true"
    className="shrink-0"
  >
    <rect x="1" y="2" width="14" height="12" fill="#181512" />
    <rect x="2" y="3" width="12" height="4" fill={opened ? '#ffd046' : '#c98838'} />
    <rect x="2" y="7" width="12" height="1" fill="#181512" />
    <rect x="2" y="8" width="12" height="5" fill="#9e6220" />
    <rect x="3" y="9" width="10" height="3" fill="#b8762c" />
    {/* Golden Latch */}
    <rect x="7" y="6" width="2" height="3" fill="#ffe066" />
    <rect x="7" y="8" width="2" height="1" fill="#b87300" />
  </svg>
);
