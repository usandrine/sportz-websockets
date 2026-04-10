'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Trophy, Clock, CheckCircle } from 'lucide-react';

export default function Header() {
  const pathname = usePathname();

  const isActive = (path: string) => pathname === path;

  return (
    <header className="bg-white dark:bg-gray-800 shadow-sm">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between py-4">
          <Link href="/" className="flex items-center space-x-2">
            <Trophy className="h-8 w-8 text-primary-500" />
            <span className="text-xl font-bold text-gray-900 dark:text-white">
              Sportz Live
            </span>
          </Link>

          <nav className="flex space-x-2">
            <Link
              href="/live"
              className={`nav-link flex items-center space-x-1 ${
                isActive('/live') ? 'nav-link-active' : 'text-gray-700 dark:text-gray-300'
              }`}
            >
              <Clock className="h-4 w-4" />
              <span>Live</span>
            </Link>
            <Link
              href="/upcoming"
              className={`nav-link flex items-center space-x-1 ${
                isActive('/upcoming') ? 'nav-link-active' : 'text-gray-700 dark:text-gray-300'
              }`}
            >
              <Clock className="h-4 w-4" />
              <span>Upcoming</span>
            </Link>
            <Link
              href="/finished"
              className={`nav-link flex items-center space-x-1 ${
                isActive('/finished') ? 'nav-link-active' : 'text-gray-700 dark:text-gray-300'
              }`}
            >
              <CheckCircle className="h-4 w-4" />
              <span>Finished</span>
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}
