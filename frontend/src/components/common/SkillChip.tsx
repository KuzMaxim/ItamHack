import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SkillChipProps {
  skill: string;
  onRemove?: () => void;
  variant?: 'default' | 'primary' | 'accent';
  size?: 'sm' | 'md';
}

export const SkillChip = ({ skill, onRemove, variant = 'default', size = 'md' }: SkillChipProps) => {
  return (
    <motion.span
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0, opacity: 0 }}
      whileHover={{ scale: 1.05 }}
      className={cn(
        "inline-flex items-center gap-1 rounded-full font-medium transition-all",
        size === 'sm' && "px-2 py-0.5 text-xs",
        size === 'md' && "px-3 py-1 text-xs",
        variant === 'default' && "bg-secondary text-secondary-foreground border border-border/50",
        variant === 'primary' && "bg-primary/20 text-primary border border-primary/30",
        variant === 'accent' && "bg-accent/20 text-accent border border-accent/30"
      )}
    >
      {skill}
      {onRemove && (
        <button
          onClick={onRemove}
          className="ml-1 hover:text-destructive transition-colors"
        >
          <X className="w-3 h-3" />
        </button>
      )}
    </motion.span>
  );
};
