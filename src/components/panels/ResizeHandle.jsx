import React, { useState, useEffect } from 'react';

export function ResizeHandle({ onResize }) {
  const [isDragging, setIsDragging] = useState(false);

  const handleMouseDown = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  useEffect(() => {
    if (!isDragging) return;
    const handleMouseMove = (e) => onResize(e.clientX);
    const handleMouseUp = () => setIsDragging(false);
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, onResize]);

  return (
    <div
      onMouseDown={handleMouseDown}
      className={`w-1 h-full resize-handle flex-shrink-0 ${
        isDragging ? 'bg-blue-500 w-1' : 'bg-slate-700/50'
      }`}
      role="separator"
      aria-orientation="vertical"
      aria-label="Resize panel"
    />
  );
}
