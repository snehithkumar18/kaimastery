import React from 'react';
import { OpeningScreen } from './OpeningScreen';

interface LogoIntroShowcaseProps {
  onSelectLogo?: (logoId: string) => void;
  onExit?: () => void;
}

export const LogoIntroShowcase: React.FC<LogoIntroShowcaseProps> = ({ onExit }) => {
  return <OpeningScreen onComplete={onExit} />;
};
