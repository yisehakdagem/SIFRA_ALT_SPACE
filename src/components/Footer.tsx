import Link from "next/link";
import { MapPin, Clock, Phone, ExternalLink } from "lucide-react";
import Logo from "@/components/Logo";

export default function Footer() {
  return (
    <footer style={{ background: "#352214" }}>
      {/* Main Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 px-4 md:px-8 py-[60px]">
        {/* Col 1 – Brand */}
        <div>
          <div className="mb-3">
            <Logo className="h-10 w-auto text-accent-gold" />
          </div>
          <p className="text-white/80 text-[13px] leading-relaxed">
            A quiet book café and alternative space where coffee, culture, and
            community come together.
          </p>
        </div>

        {/* Col 2 – Explore */}
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-widest text-accent-gold mb-4">
            Explore
          </h4>
          <ul className="space-y-2.5">
            {[
              { label: "Home", href: "/" },
              { label: "Books", href: "/books" },
              { label: "Café", href: "/cafe" },
              { label: "Events", href: "/events" },
              { label: "Contact", href: "/contact" },
            ].map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-white/75 text-sm hover:text-white transition-colors"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Col 3 – Hours & Location */}
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-widest text-accent-gold mb-4">
            Hours &amp; Location
          </h4>
          <ul className="space-y-3">
            <li className="flex items-start gap-2 text-white/75 text-sm">
              <MapPin className="w-4 h-4 text-accent-gold shrink-0 mt-0.5" />
              <div>
                <span>4 kilo, Addis Ababa</span>
                <div className="mt-1">
                  <a
                    href="https://maps.app.goo.gl/jb3MDU5DpTofxNdXA"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-accent-gold hover:underline font-medium"
                  >
                    <span>View on Google Maps</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </li>
            <li className="flex items-start gap-2 text-white/75 text-sm">
              <Clock className="w-4 h-4 text-accent-gold shrink-0 mt-0.5" />
              <div>
                <p>9:00 AM – 7:00 PM</p>
                <p className="text-xs text-white/60">Every day</p>
              </div>
            </li>
          </ul>
        </div>

        {/* Col 4 – Contact */}
        <div>
          <h4 className="text-xs font-semibold uppercase tracking-widest text-accent-gold mb-4">
            Contact
          </h4>
          <ul className="space-y-3">
            <li className="flex items-center gap-2 text-white/75 text-sm">
              <Phone className="w-4 h-4 text-accent-gold shrink-0" />
              <a
                href="tel:+251905491249"
                className="hover:text-accent-gold transition-colors"
              >
                +25190 549 1249
              </a>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/10 px-4 md:px-8 py-4">
        <p className="text-center text-[11px] text-white/50">
          &copy; {new Date().getFullYear()} Sifra. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
