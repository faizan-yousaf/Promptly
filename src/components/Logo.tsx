import Link from 'next/link';
import Image from 'next/image';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'text-only' | 'icon-only';
  className?: string;
  href?: string;
}

export default function Logo({ 
  size = 'md', 
  variant = 'default', 
  className = '',
  href = '/'
}: LogoProps) {
  const sizeClasses = {
    sm: 'w-6 h-6',
    md: 'w-8 h-8',
    lg: 'w-10 h-10'
  };

  const textSizes = {
    sm: 'text-lg',
    md: 'text-xl',
    lg: 'text-2xl'
  };

  const LogoContent = () => (
    <div className={`flex items-center space-x-2 group ${className}`}>
      {/* Logo Icon */}
      {(variant === 'default' || variant === 'icon-only') && (
        <div className={`${sizeClasses[size]} relative flex items-center justify-center`}>
                     <Image
             src="/logo.png"
             alt="Promptly Logo"
             width={size === 'sm' ? 24 : size === 'md' ? 32 : 40}
             height={size === 'sm' ? 24 : size === 'md' ? 32 : 40}
             className="w-full h-full object-contain brightness-0 invert"
             priority
             onError={(e) => {
               console.error('Logo failed to load:', e);
             }}
             onLoad={() => {
               console.log('Logo loaded successfully');
             }}
           />
        </div>
      )}
      
      {/* Logo Text */}
      {(variant === 'default' || variant === 'text-only') && (
        <span className={`font-bold text-white group-hover:scale-105 transition-transform ${textSizes[size]}`}>
          Promptly
        </span>
      )}
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="flex items-center">
        <LogoContent />
      </Link>
    );
  }

  return <LogoContent />;
}
