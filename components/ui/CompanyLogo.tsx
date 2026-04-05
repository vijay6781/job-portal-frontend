import { getCompanyColor } from '@/lib/utils';

interface CompanyLogoProps {
  name: string;
  logoUrl?: string | null;
  size?: number;
}

export function CompanyLogo({ name, logoUrl, size = 48 }: CompanyLogoProps) {
  const color = getCompanyColor(name);
  const fontSize = size < 40 ? 12 : size < 56 ? 15 : 18;

  if (logoUrl) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={logoUrl} alt={name}
        style={{ width: size, height: size, borderRadius: 12, objectFit: 'cover' }}
      />
    );
  }

  return (
    <div
      style={{
        width: size, height: size, borderRadius: 12,
        background: `${color}18`,
        border: `1px solid ${color}30`,
        color,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontFamily: 'var(--font-syne)', fontWeight: 700, fontSize,
        flexShrink: 0,
      }}
    >
      {name.slice(0, 2).toUpperCase()}
    </div>
  );
}
