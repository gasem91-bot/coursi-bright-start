import { Link, useNavigate, useRouter } from "@tanstack/react-router";
import { Menu } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { ThemeToggle } from "@/lib/theme";
import { TradingNavItem } from "@/components/trading-entry";
import { UserAvatar } from "@/components/user-avatar";
import { useProfile } from "@/contexts/ProfileContext";
import { useIsAdmin } from "@/hooks/use-is-admin";
import arabicLogo from "@/assets/arabic-logo.png.asset.json";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator } from "@/components/ui/dropdown-menu";

const font = "Cairo, 'Noto Sans Arabic', sans-serif";

const links = [
  { to: "/dashboard", icon: "🏠", label: "الرئيسية" },
  { to: "/course/ai", icon: "📚", label: "كورسي" },
  { to: "/offers", icon: "🎁", label: "العروض" },
  { to: "/achievements", icon: "🏅", label: "إنجازاتي" },
  { to: "/profile", icon: "👤", label: "حسابي" },
  { to: "/support", icon: "🎧", label: "الدعم" },
] as const;
const adminLink = { to: "/admin/data", icon: "🛡️", label: "المشرف" } as const;

function useMenuLinks() {
  const { userId } = useProfile();
  const admin = useIsAdmin(userId);
  return admin ? [...links, adminLink] : links;
}

/** Horizontal labelled menu (desktop; phones use the header's menu button). */
export function PortalNav({ iconsOnly = false }: { iconsOnly?: boolean }) {
  const router = useRouter();
  const pathname = router.state.location.pathname;
  const items = useMenuLinks();

  return (
    <nav className="portal-nav" aria-label="التنقل السريع" style={{ fontFamily: font }}>
      {items.map((l) => {
        const active = pathname === l.to || (l.to === "/admin/data" && pathname.startsWith("/admin"));
        return (
          <Link key={l.to} to={l.to} className={`portal-nav-link${active ? " active" : ""}`} aria-current={active ? "page" : undefined} title={l.label}>
            <span aria-hidden="true">{l.icon}</span>
            {!iconsOnly && <span className="portal-nav-label">{l.label}</span>}
          </Link>
        );
      })}
      <TradingNavItem className="portal-nav-link" labelClass="portal-nav-label" iconsOnly={iconsOnly} />
    </nav>
  );
}

/** Small avatar next to the logo; opens the profile page. */
export function HeaderAvatar() {
  return <Link to="/profile" className="header-avatar" aria-label="حسابي"><UserAvatar size={32} /></Link>;
}

/** Menu button shown on phones in place of the labelled menu. */
export function PortalMenuButton() {
  const navigate = useNavigate();
  const items = useMenuLinks();
  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate({ to: "/login" });
  };
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button type="button" className="portal-menu-button" aria-label="القائمة"><Menu size={22} aria-hidden="true" /></button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={8} className="account-dropdown-menu" style={{ minWidth: 210, fontFamily: font }}>
        {items.map((l) => (
          <DropdownMenuItem key={l.to} className="menu-item" onSelect={() => navigate({ to: l.to })}>{l.icon} {l.label}</DropdownMenuItem>
        ))}
        <DropdownMenuSeparator className="account-menu-separator" />
        <DropdownMenuItem className="menu-item" onSelect={handleLogout}>🚪 خروج</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/** Shared page header: logo, avatar, labelled menu, theme toggle and logout. */
export default function PortalHeader() {
  const navigate = useNavigate();
  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate({ to: "/login" });
  };

  return (
    <header className="portal-header" style={{ fontFamily: font }}>
      <div className="portal-header-brand">
        <Link to="/dashboard" className="portal-header-logo" aria-label="الرئيسية">
          <img src={arabicLogo.url} alt="كورسي" />
        </Link>
        <HeaderAvatar />
      </div>
      <PortalNav />
      <div className="portal-header-actions">
        <ThemeToggle style={{ width: 36, height: 36, fontSize: 14 }} />
        <button type="button" onClick={handleLogout} className="portal-header-logout">خروج</button>
        <PortalMenuButton />
      </div>
    </header>
  );
}
