import Link from 'next/link';

export default function Header() {
  return (
    <header className="sticky top-0 z-50 bg-jaram-bg/80 backdrop-blur-sm border-b border-jaram-border">
      <div className="max-w-sm mx-auto px-4 h-14 flex items-center justify-center">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-xl">🌱</span>
          <span className="text-lg font-bold text-jaram-text">자람</span>
        </Link>
      </div>
    </header>
  );
}
