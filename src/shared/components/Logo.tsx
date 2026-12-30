import React from 'react';
import sustinaLogo from '@/assets/sustina-logo.png';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const SustinaLogo: React.FC<LogoProps> = ({
  className = '',
}) => {
  return (
    <div className={`flex items-center select-none ${className}`}>
      <img
        src={sustinaLogo || '/sustina-logo.png'}
        alt="Sustina by Crossfield Society"
        style={{
          borderWidth: '0px',
          borderRadius: '0px',
          paddingLeft: '0px',
          paddingTop: '0px',
          marginLeft: '-1px',
          width: '116.333px',
          height: '54px',
        }}
        className="object-contain object-left"
        loading="eager"
      />
    </div>
  );
};
