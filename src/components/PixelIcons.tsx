import React from 'react';

export const PixelEmeraldIcon: React.FC<{ size?: number }> = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true">
    <rect x="5" y="1" width="6" height="14" fill="#1b5e28" />
    <rect x="3" y="3" width="10" height="10" fill="#1b5e28" />
    <rect x="5" y="2" width="6" height="12" fill="#2d9a43" />
    <rect x="4" y="4" width="8" height="8" fill="#2d9a43" />
    <rect x="6" y="4" width="4" height="8" fill="#5ce075" />
    <rect x="6" y="4" width="2" height="3" fill="#c7ffd1" />
  </svg>
);

export const PixelHeartIcon: React.FC<{ filled?: boolean; size?: number }> = ({
  filled = true,
  size = 22,
}) => (
  <svg width={size} height={size} viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true">
    <rect x="2" y="3" width="5" height="5" fill="#3a362e" />
    <rect x="9" y="3" width="5" height="5" fill="#3a362e" />
    <rect x="1" y="5" width="14" height="4" fill="#3a362e" />
    <rect x="3" y="9" width="10" height="3" fill="#3a362e" />
    <rect x="5" y="12" width="6" height="2" fill="#3a362e" />
    <rect x="7" y="14" width="2" height="1" fill="#3a362e" />
    {filled ? (
      <>
        <rect x="3" y="4" width="3" height="3" fill="#d9362e" />
        <rect x="10" y="4" width="3" height="3" fill="#d9362e" />
        <rect x="2" y="6" width="12" height="3" fill="#d9362e" />
        <rect x="4" y="9" width="8" height="2" fill="#d9362e" />
        <rect x="6" y="11" width="4" height="2" fill="#b0221b" />
        <rect x="3" y="5" width="2" height="2" fill="#ff8f89" />
      </>
    ) : (
      <>
        <rect x="3" y="4" width="3" height="3" fill="#b8b09c" />
        <rect x="10" y="4" width="3" height="3" fill="#b8b09c" />
        <rect x="2" y="6" width="12" height="3" fill="#b8b09c" />
        <rect x="4" y="9" width="8" height="2" fill="#b8b09c" />
        <rect x="6" y="11" width="4" height="2" fill="#9c9481" />
      </>
    )}
  </svg>
);

export const PixelCubeBadge: React.FC<{
  topColor: string;
  leftColor: string;
  rightColor: string;
  size?: number;
}> = ({ topColor, leftColor, rightColor, size = 28 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" shapeRendering="crispEdges" aria-hidden="true">
    <rect x="3" y="3" width="18" height="18" fill="#3a362e" />
    <rect x="5" y="5" width="14" height="5" fill={topColor} />
    <rect x="5" y="10" width="7" height="9" fill={leftColor} />
    <rect x="12" y="10" width="7" height="9" fill={rightColor} />
    <rect x="6" y="6" width="4" height="2" fill="#ffffff" opacity="0.4" />
  </svg>
);
