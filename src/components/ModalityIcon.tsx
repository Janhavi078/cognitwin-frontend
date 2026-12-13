import { AudioLines, Brain, Pencil, Zap } from 'lucide-react';
import type { Modality } from '../types';
import { MODALITY_COLORS } from '../data/modalities';

const icons = { speech: AudioLines, memory: Brain, drawing: Pencil, reaction: Zap } as const;

export function ModalityIcon({ modality, size = 20, box = true }: { modality: Modality; size?: number; box?: boolean }) {
  const Icon = icons[modality];
  const color = MODALITY_COLORS[modality];
  if (!box) return <Icon size={size} color={color} />;
  return (
    <span className="grid place-items-center rounded-xl shrink-0" style={{ background: color + '1a', width: size + 18, height: size + 18 }}>
      <Icon size={size} color={color} />
    </span>
  );
}
