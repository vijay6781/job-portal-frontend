export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative z-[1] min-h-screen flex items-center justify-center p-6">
      {children}
    </div>
  );
}
