import React from 'react';

const MEADOW_PANORAMA = '/src/assets/images/minecraft_meadow_backdrop_1797005959662.jpg';

/**
 * Living, gently moving scenic Minecraft landscape backdrop.
 * Renders fixed behind the entire app with sky, glowing animated sun,
 * drifting voxel clouds, softly blurred panoramic voxel hills & trees,
 * and a shimmering animated lake across the lower horizon.
 */
interface ScenicBackdropProps {
  subjectTint?: string | null;
}

export const ScenicBackdrop: React.FC<ScenicBackdropProps> = ({ subjectTint }) => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* 1. Warm Sunlit Sky Base */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, #4da6e8 0%, #86cdf7 34%, #cbe9fc 58%, #cde6d1 72%, #3a96cf 77%, #1e6499 100%)',
        }}
      />

      {/* 2. Softly Blurred Distant Minecraft Meadow & Hills Panorama (Gently Breathing / Panning) */}
      <div className="mc-scenic-pan absolute -inset-x-[6%] top-[6%] bottom-[18%] overflow-hidden opacity-78">
        <img
          src={MEADOW_PANORAMA}
          alt=""
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center blur-[2.5px] scale-105"
        />
        {/* Blend top smoothly into sky and bottom smoothly into water shoreline */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, rgba(110, 188, 240, 0.72) 0%, rgba(162, 215, 247, 0.22) 28%, rgba(255, 250, 232, 0.08) 65%, rgba(217, 200, 145, 0.65) 92%, rgba(58, 150, 207, 0.96) 100%)',
          }}
        />
      </div>

      {/* 3. Glowing Pixelated Minecraft Sun with Soft Halo */}
      <div className="mc-sun-glow absolute top-14 sm:top-16 right-[7%] sm:right-[11%]">
        <div
          className="w-32 h-32 sm:w-44 sm:h-44 bg-[#fff199]/55 blur-2xl"
          style={{ transform: 'translate(-22%, -22%)' }}
        />
        <div className="absolute top-3 left-3 w-14 h-14 sm:w-20 sm:h-20 bg-[#ffe052] border-4 border-[#fffbe0] shadow-[0_0_40px_rgba(255,224,82,0.9)]" />
        <div className="absolute top-6 left-6 w-8 h-8 sm:w-12 sm:h-12 bg-[#fffbe0]" />
      </div>

      {/* 4. Slowly Drifting Blocky Minecraft Clouds (Two Depth Layers) */}
      <div className="mc-cloud-drift-slow absolute top-[6%] left-0 w-[200%] h-24 opacity-92">
        <div className="absolute left-[3%] top-4 w-32 sm:w-44 h-7 sm:h-8 bg-white/95 shadow-[0_5px_0_rgba(143,195,230,0.85)]" />
        <div className="absolute left-[7%] top-0 w-18 sm:w-24 h-5 bg-white" />
        <div className="absolute left-[29%] top-9 w-40 sm:w-52 h-8 bg-white/90 shadow-[0_5px_0_rgba(143,195,230,0.8)]" />
        <div className="absolute left-[53%] top-4 w-32 sm:w-44 h-7 sm:h-8 bg-white/95 shadow-[0_5px_0_rgba(143,195,230,0.85)]" />
        <div className="absolute left-[57%] top-0 w-18 sm:w-24 h-5 bg-white" />
        <div className="absolute left-[79%] top-9 w-40 sm:w-52 h-8 bg-white/90 shadow-[0_5px_0_rgba(143,195,230,0.8)]" />
      </div>

      <div className="mc-cloud-drift-fast absolute top-[18%] left-0 w-[200%] h-20 opacity-75">
        <div className="absolute left-[14%] top-2 w-24 sm:w-32 h-5 bg-white/90 shadow-[0_4px_0_rgba(143,195,230,0.7)]" />
        <div className="absolute left-[41%] top-6 w-28 sm:w-36 h-6 bg-white/85 shadow-[0_4px_0_rgba(143,195,230,0.7)]" />
        <div className="absolute left-[64%] top-2 w-24 sm:w-32 h-5 bg-white/90 shadow-[0_4px_0_rgba(143,195,230,0.7)]" />
        <div className="absolute left-[91%] top-6 w-28 sm:w-36 h-6 bg-white/85 shadow-[0_4px_0_rgba(143,195,230,0.7)]" />
      </div>

      {/* 5. Layered Distant Green Voxel Shoreline & Silhouetted Block Trees */}
      <div className="absolute inset-x-0 bottom-[22%] h-20 sm:h-24 blur-[1.5px] opacity-85">
        <svg
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          className="w-full h-full"
          shapeRendering="crispEdges"
        >
          <path
            d="M0,78 L110,78 L110,56 L240,56 L240,72 L430,72 L430,48 L590,48 L590,74 L810,74 L810,52 L980,52 L980,76 L1190,76 L1190,54 L1340,54 L1340,72 L1440,72 L1440,120 L0,120 Z"
            fill="#569e48"
          />
          <rect x="110" y="56" width="130" height="7" fill="#77c75b" />
          <rect x="430" y="48" width="160" height="7" fill="#77c75b" />
          <rect x="810" y="52" width="170" height="7" fill="#77c75b" />
          <rect x="1190" y="54" width="150" height="7" fill="#77c75b" />
          {/* Warm sandy riverbank meeting the animated water */}
          <rect x="0" y="98" width="1440" height="22" fill="#e5d59c" />
          <rect x="0" y="98" width="1440" height="5" fill="#f3e6b8" />
        </svg>
      </div>

      {/* 6. Shimmering Animated Minecraft Lake Water (Bottom Horizon) */}
      <div className="absolute inset-x-0 bottom-0 h-[23%] overflow-hidden border-t-4 border-[#99dbf7]/60">
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(180deg, #3ba0dc 0%, #267ec0 48%, #185791 100%)',
          }}
        />
        {/* Animated horizontal voxel water wave layers */}
        <div className="mc-water-wave-a absolute inset-x-0 top-2 h-full w-[200%] opacity-55">
          <div className="absolute left-[4%] top-2 w-24 sm:w-32 h-2 bg-[#c7f0ff]" />
          <div className="absolute left-[21%] top-8 w-32 sm:w-44 h-2.5 bg-[#99dcff]" />
          <div className="absolute left-[39%] top-4 w-28 sm:w-36 h-2 bg-[#dcf6ff]" />
          <div className="absolute left-[54%] top-2 w-24 sm:w-32 h-2 bg-[#c7f0ff]" />
          <div className="absolute left-[71%] top-8 w-32 sm:w-44 h-2.5 bg-[#99dcff]" />
          <div className="absolute left-[89%] top-4 w-28 sm:w-36 h-2 bg-[#dcf6ff]" />
          <div className="absolute left-[13%] top-16 w-36 sm:w-48 h-2 bg-[#7cc9f7]" />
          <div className="absolute left-[63%] top-16 w-36 sm:w-48 h-2 bg-[#7cc9f7]" />
        </div>
        <div className="mc-water-wave-b absolute inset-x-0 top-5 h-full w-[200%] opacity-45">
          <div className="absolute left-[9%] top-5 w-28 sm:w-36 h-2 bg-[#fff3ad]" />
          <div className="absolute left-[34%] top-13 w-24 sm:w-32 h-2 bg-[#d6f5ff]" />
          <div className="absolute left-[59%] top-5 w-28 sm:w-36 h-2 bg-[#fff3ad]" />
          <div className="absolute left-[84%] top-13 w-24 sm:w-32 h-2 bg-[#d6f5ff]" />
        </div>
        {/* Golden sun reflection shimmering on the lake */}
        <div className="mc-sun-shimmer absolute top-0 right-[8%] sm:right-[12%] w-24 sm:w-36 h-full bg-gradient-to-b from-[#fff5ad]/70 via-[#ffe37d]/30 to-transparent blur-md" />
      </div>

      {/* 7. Gently Floating Sunlight Motes */}
      <div className="mc-mote-float absolute top-[28%] left-[10%] w-2.5 h-2.5 bg-[#fffbe0]/80" />
      <div className="mc-mote-float-delayed absolute top-[44%] right-[16%] w-2.5 h-2.5 bg-[#d7ffcb]/80" />
      <div className="mc-mote-float absolute top-[62%] left-[74%] w-2 h-2 bg-white/75" />

      {/* 8. Subtle Atmospheric Veil + Dynamic Active-Subject Color Tint */}
      <div
        className="absolute inset-0 transition-all duration-500"
        style={{
          background: subjectTint
            ? `linear-gradient(180deg, ${subjectTint} 0%, rgba(255,255,255,0.08) 54%, ${subjectTint} 100%)`
            : 'linear-gradient(180deg, rgba(255, 255, 255, 0.06) 0%, rgba(244, 249, 252, 0.16) 52%, rgba(220, 236, 248, 0.14) 100%)',
        }}
      />
    </div>
  );
};
