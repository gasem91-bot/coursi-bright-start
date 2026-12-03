import { Link, useRouter } from "@tanstack/react-router";
import { TradingNavItem } from "@/components/trading-entry";

const tabs = [
  { id: "home", icon: "🏠", label: "الرئيسية", path: "/dashboard" },
  { id: "course", icon: "📚", label: "كورسي", path: "/course/ai" },
  { id: "offers", icon: "🎁", label: "العروض", path: "/offers" },
  { id: "achievements", icon: "🏅", label: "إنجازاتي", path: "/achievements" },
  { id: "profile", icon: "👤", label: "حسابي", path: "/profile" },
  { id: "support", icon: "🎧", label: "الدعم", path: "/support" },
];

export default function FloatingNav() {
  const router = useRouter();
  const pathname = router.state.location.pathname;

  // Sign-in pages have no account yet, so the signed-in tab bar would only lead back to the login page.
  if (["/login", "/register", "/goodbye", "/reset-password"].includes(pathname)) return null;

  return (
    <nav className="floating-nav" aria-label="التنقل السفلي">
      {tabs.map((tab) => {
        const isActive = pathname === tab.path;
        return (
          <Link
            key={tab.id}
            to={tab.path}
            className={`fn-tab ${isActive ? "active" : ""}`}
            aria-current={isActive ? "page" : undefined}
          >
            <span className="fn-tab-icon" aria-hidden="true">{tab.icon}</span>
            <span className="fn-tab-label">{tab.label}</span>
            {isActive && <span className="fn-tab-dot" aria-hidden="true" />}
          </Link>
        );
      })}
      <TradingNavItem className="fn-tab" iconClass="fn-tab-icon" labelClass="fn-tab-label" />
    </nav>
  );
}
