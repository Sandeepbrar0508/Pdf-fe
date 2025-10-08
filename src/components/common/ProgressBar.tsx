import React from 'react';

interface ProgressBarProps {
  progress: number;
  label?: string;
  height?: string;
  color?: string;
}

const ProgressBar: React.FC<ProgressBarProps> = ({ progress, label, height = '1rem', color = '#3b82f6' }) => {
  return (
    <div className="w-full flex flex-col items-center my-4">
      <div className="w-full max-w-md bg-gray-200 rounded-full" style={{ height }}>
        <div
          className="rounded-full transition-all duration-200"
          style={{ width: `${progress}%`, height, background: color }}
        ></div>
      </div>
      <span className="mt-2 text-sm text-gray-700">{label ? label : `Processing: ${progress}%`}</span>
    </div>
  );
};

export default ProgressBar;
