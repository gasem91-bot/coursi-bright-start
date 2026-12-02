import { useEffect, useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { Bell } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import arabicLogo from "@/assets/arabic-logo.png.asset.json";
import { UserAvatar } from "@/components/user-avatar";

export default function MobileTopbar() {
  const router = useRouter();
  const pathname = router.state.location.pathname;
  const [, setEmail] = useState<string>("");

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setEmail(session?.user?.email ?? "");
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      setEmail(session?.user?.email ?? "");
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  // Pages with the shared header already show the logo, avatar and menu button.
  if (pathname.startsWith("/admin") || ["/login", "/", "/dashboard", "/profile", "/achievements", "/offers", "/support", "/course/ai"].includes(pathname)) return null;

  return (
    <header className="mobile-topbar" aria-label="الشريط العلوي">
      <div className="mt-left">
        <button type="button" className="mt-bell" aria-label="الإشعارات">
          <Bell size={20} strokeWidth={2} />
        </button>
        <button
          type="button"
          className="avatar-btn"
          aria-label="فتح الحساب"
          onClick={() => window.dispatchEvent(new Event("cours:open-account"))}
        >
          <UserAvatar size={32} />
        </button>
      </div>
      <img src={arabicLogo.url} alt="COURSI" className="mt-logo-img" />
    </header>
  );
}
