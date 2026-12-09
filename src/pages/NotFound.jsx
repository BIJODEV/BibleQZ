import React from 'react';
import { Link } from 'react-router-dom';
import { Home, Gamepad2, SearchX } from 'lucide-react';
import Button from '../components/UI/Button';
import MetaTags from '../components/SEO/MetaTags';

const NotFound = () => {
  return (
    <div className="container mx-auto px-4 py-16 md:py-24">
      <MetaTags title="Page Not Found - BibleQ" />
      <div className="max-w-md mx-auto card text-center">
        <div className="bg-sky-tint-1 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
          <SearchX className="w-8 h-8 text-brand-blue" />
        </div>
        <h1 className="text-3xl font-heading font-bold text-ink mb-3">Page Not Found</h1>
        <p className="text-slate-body mb-8">
          The page you are looking for doesn&apos;t exist or may have been moved.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Button as={Link} to="/" variant="primary" className="px-6 py-3">
            <Home className="w-4 h-4" />
            <span>Back to Home</span>
          </Button>
          <Button as={Link} to="/games" variant="secondary" className="px-6 py-3">
            <Gamepad2 className="w-4 h-4" />
            <span>Play Games</span>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
