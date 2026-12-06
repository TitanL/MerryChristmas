import { assetUrl } from '../data/cardContent';

interface PolaroidCardProps {
  image: string;
  caption?: string;
  tiltDeg?: number;
  size?: 'mini' | 'medium' | 'large';
  onClick?: () => void;
  className?: string;
  interactive?: boolean;
}

export function PolaroidCard({
  image,
  caption,
  tiltDeg = 0,
  size = 'large',
  onClick,
  className = '',
  interactive = Boolean(onClick),
}: PolaroidCardProps) {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`polaroid polaroid--${size} ${interactive ? 'polaroid--interactive' : ''} ${className}`}
      style={{ ['--tilt' as string]: `${tiltDeg}deg` }}
      aria-label={caption ? `View photo: ${caption}` : 'View Polaroid photo'}
    >
      <div className="polaroid__photo-frame">
        <img
          src={assetUrl(image)}
          alt={caption || 'Christmas memory'}
          className="polaroid__img"
          draggable={false}
        />
      </div>
      {size !== 'mini' && (
        <div className="polaroid__caption">{caption ?? ''}</div>
      )}
    </Tag>
  );
}
