import React from "react";
import { Camera } from "lucide-react";
import { Link } from "react-router-dom";

const Footer = React.forwardRef<HTMLElement>((_, ref) => (
  <footer ref={ref} className="border-t border-border bg-card py-16">
    <div className="container">
      <div className="grid gap-10 md:grid-cols-4">
        <div>
          <Link to="/Home" className="flex items-center gap-2">
            <Camera className="h-5 w-5 text-primary" />
            <span className="font-display text-lg font-semibold text-foreground">Snapzera</span>
          </Link>
          <p className="mt-3 font-body text-sm text-muted-foreground leading-relaxed">
            India's premier platform connecting clients and photographers for every occasion.
          </p>
        </div>
        {[
          { title: "Platform", links: [
            { label: "Find Photographers", to: "/browse" },
            { label: "Feed", to: "/feed" },
            { label: "Reels", to: "/reels" },
          ]},
          { title: "Company", links: [
            { label: "About", to: null },
            { label: "Blog", to: null },
            { label: "Careers", to: null },
          ]},
          { title: "Support", links: [
            { label: "Help Center", to: null },
            { label: "Terms", to: "/terms" },
            { label: "Privacy", to: "/privacy" },
          ]},
        ].map((col) => (
          <div key={col.title}>
            <h4 className="font-display text-sm font-semibold text-foreground">{col.title}</h4>
            <ul className="mt-3 space-y-2">
              {col.links.map((l) => (
                <li key={l.label}>
                  {l.to ? (
                    <Link to={l.to} className="font-body text-sm text-muted-foreground transition-colors hover:text-primary">
                      {l.label}
                    </Link>
                  ) : (
                    <span className="cursor-default font-body text-sm text-muted-foreground/60">
                      {l.label}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="mt-12 border-t border-border pt-6 text-center font-body text-xs text-muted-foreground">
        © 2026 Snapzera. All rights reserved.
      </div>
    </div>
  </footer>
));
Footer.displayName = "Footer";

export default Footer;
