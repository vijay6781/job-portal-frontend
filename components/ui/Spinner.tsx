import { cn } from '@/lib/utils';

export function Spinner({ className }: { className?: string }) {
  return (
    <div className={cn(
      'w-8 h-8 border-2 rounded-full animate-spin',
      'border-surface-3 border-t-accent',
      className
    )} />
  );
}

export function PageLoader({ text = 'Loading...' }: { text?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-4">
      <Spinner />
      <p className="text-sm text-muted">{text}</p>
    </div>
  );
}
