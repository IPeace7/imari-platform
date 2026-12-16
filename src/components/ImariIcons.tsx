import React from 'react';

interface IconProps {
  className?: string;
}

/**
 * Exact Conveyor Icon matching the supplied Figma reference (image_8c858c05.png):
 * square parcel box centered above a rounded capsule conveyor belt with two roller dots.
 */
export const ConveyorIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <rect
      x="8.6"
      y="3.2"
      width="6.8"
      height="6.4"
      rx="1.6"
      stroke="currentColor"
      strokeWidth="2.3"
    />
    <rect
      x="2.8"
      y="12.8"
      width="18.4"
      height="7.4"
      rx="3.7"
      stroke="currentColor"
      strokeWidth="2.3"
    />
    <circle cx="7.4" cy="16.5" r="1.45" fill="currentColor" />
    <circle cx="16.6" cy="16.5" r="1.45" fill="currentColor" />
  </svg>
);

/**
 * Exact Compost Bin Icon matching Sidebar (image_1141a09c.png) and Chamber Capacity (image_d4e31039.png):
 * solid bin silhouette with true transparent vertical cutout slits (evenodd) and bottom-right circle badge.
 */
export const CompostBinIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    {/* Top lid & handle */}
    <path
      d="M9.4 3.5C9.4 2.95 9.85 2.5 10.4 2.5H13.6C14.15 2.5 14.6 2.95 14.6 3.5V4.6H18.2C18.75 4.6 19.2 5.05 19.2 5.6C19.2 6.15 18.75 6.6 18.2 6.6H5.8C5.25 6.6 4.8 6.15 4.8 5.6C4.8 5.05 5.25 4.6 5.8 4.6H9.4V3.5Z"
      fill="currentColor"
    />
    {/* Solid bin body with two true transparent vertical slits + corner notch for indicator dot */}
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M6.4 7.8H17.6L17.05 14.2C16.85 14.13 16.63 14.1 16.4 14.1C14.8 14.1 13.5 15.4 13.5 17C13.5 18.08 14.09 19.02 14.97 19.52C14.68 19.82 14.27 20 13.82 20H8.95C7.92 20 7.06 19.22 6.97 18.2L6.4 7.8ZM9.55 10.2C9.14 10.2 8.8 10.54 8.8 10.95V16.45C8.8 16.86 9.14 17.2 9.55 17.2C9.96 17.2 10.3 16.86 10.3 16.45V10.95C10.3 10.54 9.96 10.2 9.55 10.2ZM12.8 10.2C12.39 10.2 12.05 10.54 12.05 10.95V16.45C12.05 16.86 12.39 17.2 12.8 17.2C13.21 17.2 13.55 16.86 13.55 16.45V10.95C13.55 10.54 13.21 10.2 12.8 10.2Z"
      fill="currentColor"
    />
    {/* Bottom-right status circle dot */}
    <circle cx="17.2" cy="17.4" r="2.2" fill="currentColor" />
  </svg>
);

/**
 * Bold clean ring icon matching Monitor in Sidebar (image_1141a09c.png).
 */
export const MonitorRingIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="7.2" stroke="currentColor" strokeWidth="3.2" />
  </svg>
);

/**
 * System Health icon matching image_48148932.png:
 * Soft mint circle container with solid emerald heart and crisp white ECG pulse inside.
 */
export const SystemHealthIcon: React.FC<{ sizeClass?: string }> = ({ sizeClass = 'w-9 h-9' }) => (
  <span
    className={`${sizeClass} rounded-full bg-[#E5F6EC] text-[#0E7A3A] inline-flex items-center justify-center shrink-0`}
    aria-hidden="true"
  >
    <svg viewBox="0 0 24 24" fill="none" className="w-[18px] h-[18px]">
      <path
        d="M12 20.4C12 20.4 4.2 15.2 4.2 9.4C4.2 6.8 6.2 4.8 8.7 4.8C10.2 4.8 11.4 5.5 12 6.6C12.6 5.5 13.8 4.8 15.3 4.8C17.8 4.8 19.8 6.8 19.8 9.4C19.8 15.2 12 20.4 12 20.4Z"
        fill="currentColor"
      />
      <path
        d="M6.4 11.2H9.1L10.4 8.5L12.1 13.7L13.5 10.4L14.4 11.2H17.6"
        stroke="#FFFFFF"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  </span>
);
