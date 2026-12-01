import React, { useState } from 'react';
import { Compass, Mail, Phone, MapPin, Send, MessageSquare, Award, Clock, ExternalLink } from 'lucide-react';
import { WhatsAppIcon } from '../components/SocialIcons';

export function AboutUs() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="text-center space-y-4">
        <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">Our Story &amp; Vision</h2>
        <p className="text-sm text-slate-500 max-w-xl mx-auto leading-relaxed">
          Yathra (යාත්‍රා) is Sri Lanka's leading digital mobility platform, transforming long-distance road public and private transit.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 p-8 rounded-3xl shadow-sm">
        <div className="space-y-4">
          <h3 className="font-extrabold text-xl text-slate-800 dark:text-white">Redefining Bus Travel</h3>
          <p className="text-xs text-slate-550 leading-relaxed">
            Founded with the sole ambition of resolving ticket queues and underspecified schedules, Yathra acts as the perfect bridge connecting operators and passengers.
          </p>
          <p className="text-xs text-slate-555 leading-relaxed">
            By deploying visual seat selectors, real-time schedule aggregators, secure digital card checkout gateways, and SMS confirmations, Yathra offers travel comfort at every kilometer.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200/40 dark:border-slate-850 rounded-2xl text-center space-y-2">
            <Award className="w-8 h-8 text-primary-500 mx-auto" />
            <h4 className="font-bold text-sm text-slate-800 dark:text-white">100K+ Journeys</h4>
            <p className="text-[10px] text-slate-400">Safely booked and traveled across key national routes.</p>
          </div>
          <div className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200/40 dark:border-slate-850 rounded-2xl text-center space-y-2">
            <Clock className="w-8 h-8 text-accent-cyan mx-auto" />
            <h4 className="font-bold text-sm text-slate-800 dark:text-white">99.8% On-Time</h4>
            <p className="text-[10px] text-slate-400">Strict departure discipline enforced with bus operators.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ContactUs() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);

  const OFFICE_ADDRESS = '166/5, Stanely Thilakaratna Mawatha, Nugegoda';
  const GOOGLE_MAPS_URL = 'https://www.google.com/maps/search/?api=1&query=166%2F5%2C+Stanley+Tilakaratne+Mawatha%2C+Nugegoda%2C+Sri+Lanka';
  const GOOGLE_MAPS_EMBED_URL = 'https://maps.google.com/maps?q=166%2F5%2C+Stanley+Tilakaratne+Mawatha%2C+Nugegoda%2C+Sri+Lanka&t=&z=16&ie=UTF8&iwloc=&output=embed';
  const CONTACT_EMAIL = 'krmgroup.sl@gmail.com';
  const CONTACT_PHONE_DISPLAY = '+94 77 827 7802';
  const CONTACT_PHONE_TEL = 'tel:+94778277802';
  const WHATSAPP_URL = 'https://wa.me/94778277802?text=Hello%20Yathra%20Support%2C%20I%20would%20like%20to%20inquire%20about%20bus%20services.';

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name || !email || !message) return;
    setSent(true);
    const subject = encodeURIComponent(`Yathra Inquiry from ${name}`);
    const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`);
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
    setTimeout(() => {
      setName('');
      setEmail('');
      setMessage('');
      setSent(false);
    }, 800);
  };

  const handleWhatsAppInquiry = () => {
    const customText = (name || message)
      ? `Hello Yathra Support, my name is ${name || 'a passenger'}.${email ? ` (${email})` : ''}\n\n${message || 'I would like to inquire about bus services.'}`
      : 'Hello Yathra Support, I would like to inquire about bus services.';
    window.open(`https://wa.me/94778277802?text=${encodeURIComponent(customText)}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="text-center space-y-4">
        <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white font-sans">Get In Touch</h2>
        <p className="text-sm text-slate-500 max-w-xl mx-auto">
          Have an operators onboarding question or need passenger support? Our 24/7 desk is always ready.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Contact Info */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 p-6 rounded-2xl shadow-sm space-y-5">
            <h3 className="font-bold text-slate-800 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3">
              Contact Information
            </h3>

            <div className="space-y-3 text-xs font-semibold">
              {/* Call Support */}
              <a
                href={CONTACT_PHONE_TEL}
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-950/70 hover:bg-primary-50/70 dark:hover:bg-primary-950/30 border border-slate-200/70 dark:border-slate-800 hover:border-primary-300 dark:hover:border-primary-700 transition-all group"
              >
                <div className="flex items-center space-x-3.5 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-primary-100 dark:bg-primary-950/50 text-primary-600 dark:text-primary-400 flex items-center justify-center shrink-0">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">Call Support • Tap to Call</p>
                    <p className="text-sm font-mono font-bold text-slate-800 dark:text-slate-100 group-hover:text-primary-600 dark:group-hover:text-primary-400">
                      {CONTACT_PHONE_DISPLAY}
                    </p>
                  </div>
                </div>
              </a>

              {/* WhatsApp Chat */}
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-950/70 hover:bg-emerald-50/70 dark:hover:bg-emerald-950/30 border border-slate-200/70 dark:border-slate-800 hover:border-emerald-300 dark:hover:border-emerald-700 transition-all group"
              >
                <div className="flex items-center space-x-3.5 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-emerald-100 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                    <WhatsAppIcon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">WhatsApp • Message Now</p>
                    <p className="text-sm font-mono font-bold text-slate-800 dark:text-slate-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-400">
                      {CONTACT_PHONE_DISPLAY}
                    </p>
                  </div>
                </div>
                <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-500 shrink-0" />
              </a>

              {/* Email Inquiry */}
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-950/70 hover:bg-sky-50/70 dark:hover:bg-sky-950/30 border border-slate-200/70 dark:border-slate-800 hover:border-sky-300 dark:hover:border-sky-700 transition-all group"
              >
                <div className="flex items-center space-x-3.5 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-sky-100 dark:bg-sky-950/50 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">Email Inquiry • Send Mail</p>
                    <p className="text-xs sm:text-sm font-mono font-bold text-slate-800 dark:text-slate-100 group-hover:text-sky-600 dark:group-hover:text-sky-400 truncate">
                      {CONTACT_EMAIL}
                    </p>
                  </div>
                </div>
              </a>

              {/* Office Location */}
              <a
                href={GOOGLE_MAPS_URL}
                target="_blank"
                rel="noreferrer"
                className="flex items-start justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-950/70 hover:bg-amber-50/70 dark:hover:bg-amber-950/30 border border-slate-200/70 dark:border-slate-800 hover:border-amber-300 dark:hover:border-amber-700 transition-all group"
              >
                <div className="flex items-start space-x-3.5 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-amber-100 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">Office • Open in Google Maps</p>
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-100 group-hover:text-amber-600 dark:group-hover:text-amber-400 leading-relaxed">
                      {OFFICE_ADDRESS}
                    </p>
                  </div>
                </div>
                <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-amber-500 shrink-0 mt-1" />
              </a>
            </div>
          </div>
        </div>

        {/* Inquiry Form */}
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-slate-800 p-6 rounded-2xl shadow-sm">
          <form onSubmit={handleSubmit} className="space-y-4">
            <h3 className="font-bold text-slate-800 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3 mb-2 flex items-center space-x-2">
              <MessageSquare className="w-4 h-4 text-primary-500" />
              <span>Send Inquiry</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1.5">Your Name</label>
                <input
                  type="text"
                  required
                  placeholder="Full Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-primary-500 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1.5">Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-primary-500 dark:text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1.5">Message</label>
              <textarea
                required
                rows="4"
                placeholder="Describe your request in detail..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-primary-500 dark:text-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <button
                type="submit"
                className="w-full py-3.5 bg-primary-600 hover:bg-primary-700 text-white font-extrabold rounded-xl shadow-md shadow-primary-500/10 hover:shadow-primary-500/20 hover:scale-[1.01] transition-all text-xs uppercase tracking-wider flex items-center justify-center space-x-1.5 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{sent ? 'Opening Email...' : 'Send via Email'}</span>
              </button>

              <button
                type="button"
                onClick={handleWhatsAppInquiry}
                className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold rounded-xl shadow-md shadow-emerald-500/10 hover:shadow-emerald-500/20 hover:scale-[1.01] transition-all text-xs uppercase tracking-wider flex items-center justify-center space-x-1.5 cursor-pointer"
              >
                <WhatsAppIcon className="w-4 h-4" />
                <span>Send via WhatsApp</span>
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Office Location Interactive Google Map Card */}
      <div className="rounded-2xl overflow-hidden border border-slate-200/70 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
        <div className="p-4 sm:px-6 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start space-x-3">
            <div className="w-9 h-9 rounded-lg bg-amber-100 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <MapPin className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-slate-900 dark:text-white">Our Location</h3>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{OFFICE_ADDRESS}</p>
            </div>
          </div>

          <a
            href={GOOGLE_MAPS_URL}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center justify-center space-x-2 px-4 py-2 rounded-xl bg-slate-900 dark:bg-slate-800 hover:bg-primary-600 text-white font-bold text-xs transition-colors shadow-sm shrink-0"
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Open in Google Maps</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>

        <iframe
          title="KRM Group / Yathra Office Location - Nugegoda"
          src={GOOGLE_MAPS_EMBED_URL}
          className="w-full h-64 sm:h-80 border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        />
      </div>
    </div>
  );
}
