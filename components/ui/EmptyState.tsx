import { ReactNode } from 'react';

interface EmptyStateProps {
  icon: string;
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center px-4">
      <span className="text-5xl mb-4 block">{icon}</span>
      <h3 className="font-display text-xl font-semibold text-txt mb-2">{title}</h3>
      <p className="text-sm text-muted max-w-xs leading-relaxed mb-6">{description}</p>
      {action}
    </div>
  );
}
