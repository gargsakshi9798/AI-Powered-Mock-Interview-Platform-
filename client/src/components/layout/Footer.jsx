import { Brain, GitBranch, Mail, ExternalLink } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { scrollToSection } from "../../pages/public/Home";

const sections = [
  { label: "Home",         sectionId: "home"         },
  { label: "Features",     sectionId: "features"     },
  { label: "How It Works", sectionId: "how-it-works" },
  { label: "Demo",         sectionId: "demo"         },
  { label: "Contact",      sectionId: "contact"      },
];

const legal = [
  { label: "Privacy Policy", href: "#" },
  { label: "Terms of Service", href: "#" },
];

const socials = [
  { icon: <GitBranch size={18} />,    label: "GitHub",   href: "#" },
  { icon: <ExternalLink size={18} />, label: "LinkedIn", href: "#" },
  { icon: <Mail size={18} />,         label: "Email",    href: "mailto:support@interviewiq.demo" },
];

export default function Footer() {
  const navigate  = useNavigate();
  const location  = useLocation();
  const isHome    = location.pathname === "/";

  function handleSectionClick(sectionId) {
    if (isHome) {
      scrollToSection(sectionId);
    } else {
      navigate("/");
      setTimeout(() => scrollToSection(sectionId), 80);
    }
  }

  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 lg:px-6">

        {/* Top row */}
        <div className="grid gap-10 md:grid-cols-3">

          {/* Brand */}
          <div>
            <div className="flex items-center gap-2.5">
              <span className="rounded-xl bg-blue-600 p-2 text-white shadow-sm">
                <Brain size={18} />
              </span>
              <span className="text-base font-bold tracking-tight text-slate-900">
                InterviewIQ
              </span>
            </div>
            <p className="mt-4 max-w-xs text-sm leading-6 text-slate-500">
              AI-powered mock interview platform that analyses your resume, asks adaptive
              questions, and gives you a real hiring-readiness score.
            </p>
            {/* Socials */}
            <div className="mt-5 flex items-center gap-2">
              {socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  aria-label={s.label}
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600"
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Navigation */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">
              Navigation
            </p>
            <ul className="mt-4 space-y-2.5">
              {sections.map((s) => (
                <li key={s.sectionId}>
                  <button
                    onClick={() => handleSectionClick(s.sectionId)}
                    className="text-sm font-medium text-slate-600 transition hover:text-blue-600"
                  >
                    {s.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">
              Contact
            </p>
            <ul className="mt-4 space-y-2.5">
              <li className="text-sm text-slate-600">
                <span className="font-medium text-slate-800">Email: </span>
                support@interviewiq.demo
              </li>
              <li className="text-sm text-slate-600">
                <span className="font-medium text-slate-800">Team: </span>
                InterviewIQ Hackathon Team
              </li>
            </ul>
          </div>
        </div>

        {/* Divider */}
        <div className="mt-10 border-t border-slate-100 pt-6">
          <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
            <p className="text-xs text-slate-400">
              © {new Date().getFullYear()} InterviewIQ. All rights reserved.
            </p>
            <div className="flex items-center gap-4">
              {legal.map((l) => (
                <a
                  key={l.label}
                  href={l.href}
                  className="text-xs text-slate-400 transition hover:text-slate-700"
                >
                  {l.label}
                </a>
              ))}
            </div>
          </div>
        </div>

      </div>
    </footer>
  );
}
