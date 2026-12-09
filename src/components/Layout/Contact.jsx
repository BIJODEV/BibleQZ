import React from 'react';
import { Mail, MessageSquareHeart } from 'lucide-react';
import MetaTags from '../SEO/MetaTags';
import Button from '../UI/Button';

const Contact = () => {
  return (
    <div className="container mx-auto px-4 py-12 md:py-16">
      <MetaTags
        title="Contact Us - BibleQ"
        description="Have feedback, ideas, or questions about BibleQ? Get in touch with our team."
      />
      <div className="max-w-2xl mx-auto card">
        <div className="flex items-center gap-3 mb-4">
          <div className="bg-sky-tint-1 p-3 rounded-xl">
            <MessageSquareHeart className="w-6 h-6 text-brand-blue" />
          </div>
          <h1 className="text-3xl font-heading font-bold text-ink">Contact Us</h1>
        </div>

        <p className="text-slate-body mb-6 leading-relaxed">
          Have feedback, ideas, or just want to say hello? We&apos;d love to hear from you!
        </p>

        <div className="bg-sky-tint-1/70 border border-mist rounded-2xl p-6 mb-6">
          <h2 className="text-xl font-heading font-semibold text-ink mb-3">Get in Touch</h2>
          <Button
            as="a"
            href="mailto:bijodev1@gmail.com"
            variant="primary"
            className="px-6 py-3"
          >
            <Mail className="w-4 h-4" />
            <span>bijodev1@gmail.com</span>
          </Button>
        </div>

        <p className="text-sm text-slate-body">
          We appreciate all feedback and ideas to make BibleQ better for churches and study groups!
        </p>
      </div>
    </div>
  );
};

export default Contact;