import React from 'react';
import {
  BrainCircuit,
  Globe2,
  HeartPulse,
  Landmark,
  Leaf,
  Lightbulb,
  ShieldCheck,
  Trophy,
  Users,
} from 'lucide-react';
import { CategoryMeta } from '../types/game';

interface CategoryIconProps {
  name: CategoryMeta['iconName'];
  className?: string;
}

export const CategoryIcon: React.FC<CategoryIconProps> = ({
  name,
  className = 'w-5 h-5',
}) => {
  switch (name) {
    case 'Globe2':
      return <Globe2 className={className} />;
    case 'Landmark':
      return <Landmark className={className} />;
    case 'Trophy':
      return <Trophy className={className} />;
    case 'Leaf':
      return <Leaf className={className} />;
    case 'HeartPulse':
      return <HeartPulse className={className} />;
    case 'ShieldCheck':
      return <ShieldCheck className={className} />;
    case 'Users':
      return <Users className={className} />;
    case 'BrainCircuit':
      return <BrainCircuit className={className} />;
    case 'Lightbulb':
      return <Lightbulb className={className} />;
  }
};
