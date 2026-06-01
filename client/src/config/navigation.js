/**
 * Public nav links use `sectionId` instead of a separate `path`.
 * The Navbar will smooth-scroll to that section when on the home page,
 * or navigate to `/#sectionId` when on another page.
 */
export const publicNavLinks = [
  { label: "Home",         sectionId: "home"         },
  { label: "Features",     sectionId: "features"     },
  { label: "How It Works", sectionId: "how-it-works" },
  { label: "Demo",         sectionId: "demo"         },
  { label: "Contact",      sectionId: "contact"      }
];

export const candidateNavLinks = [
  { label: "Dashboard",     path: "/candidate/dashboard"      },
  { label: "New Interview", path: "/candidate/interview/new"  },
  { label: "History",       path: "/candidate/history"        },
  { label: "Reports",       path: "/candidate/reports"        },
  { label: "Scorecard",     path: "/candidate/scorecard"      },
  { label: "Practice",      path: "/candidate/practice"       }
];

export const adminNavLinks = [
  { label: "Dashboard",     path: "/admin/dashboard"      },
  { label: "Users",         path: "/admin/users"          },
  { label: "Sessions",      path: "/admin/interviews"     },
  { label: "Reports",       path: "/admin/reports"        },
  { label: "Scorecards",    path: "/admin/scorecards"     },
  { label: "Analytics",     path: "/admin/analytics"      },
  { label: "Question Bank", path: "/admin/question-bank"  },
  { label: "Settings",      path: "/admin/settings"       }
];
