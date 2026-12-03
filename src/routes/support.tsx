import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useProfile } from "@/contexts/ProfileContext";
import PortalHeader from "@/components/portal-nav";
import { createSupportTicket } from "@/lib/support.functions";
import {
  CATEGORY_LABEL,
  TICKET_CATEGORIES,
  TICKET_STATUS_COLOR,
  TICKET_STATUS_LABEL,
  ticketRef,
  type TicketCategory,
} from "@/lib/support";

export const Route = createFileRoute("/support")({
  component: SupportPage,
  head: () => ({
    meta: [
      { title: "الدعم الفني — COURSI" },
      { name: "description", content: "أرسل تذكرة دعم لفريق كورسي وتابع حالة طلباتك السابقة." },
      { property: "og:title", content: "الدعم الفني — COURSI" },
      { property: "og:description", content: "أرسل تذكرة دعم لفريق كورسي وتابع حالة طلباتك السابقة." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
});

interface Ticket {
  id: string;
  category: string;
  message: string;
  status: string;
  created_at: string;
}

function SupportPage() {
  const navigate = useNavigate();
  const { profile } = useProfile();
  const submit = useServerFn(createSupportTicket);

  const [userId, setUserId] = useState("");
  const [email, setEmail] = useState("");
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState<TicketCategory>("technical");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [confirmation, setConfirmation] = useState<string | null>(null);

  // Tickets owned by this account OR sent from its email (e.g. via the
  // Telegram bot). The database policy enforces both conditions.
  const loadTickets = async (uid: string, mail?: string) => {
    const clean = (mail ?? email).trim().toLowerCase();
    const filter = clean
      ? `user_id.eq.${uid},email.ilike."${clean.replace(/["\\]/g, "")}"`
      : `user_id.eq.${uid}`;
    const { data } = await supabase
      .from("support_tickets")
      .select("id, category, message, status, created_at")
      .or(filter)
      .order("created_at", { ascending: false });
    setTickets((data as Ticket[]) ?? []);
  };

  useEffect(() => {
    (async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        window.location.replace("/login?redirect=/support");
        return;
      }
      setUserId(session.user.id);
      setEmail(session.user.email ?? "");
      await loadTickets(session.user.id, session.user.email ?? "");
      setLoading(false);
    })();
  }, [navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim().length < 5) {
      toast.error("اكتب وصفاً أوضح للمشكلة (٥ أحرف على الأقل)");
      return;
    }
    setSending(true);
    try {
      const res = await submit({ data: { category, message: message.trim() } });
      if (res.ok) {
        setConfirmation(res.ticketRef);
        setMessage("");
        toast.success(`تم استلام تذكرتك ${res.ticketRef}`);
        if (userId) await loadTickets(userId);
      } else {
        toast.error("تعذّر إرسال التذكرة، حاول مرة أخرى");
      }
    } catch {
      toast.error("تعذّر إرسال التذكرة، حاول مرة أخرى");
    } finally {
      setSending(false);
    }
  };

  const name = profile?.display_name?.trim() || (profile?.email || email || "").split("@")[0] || "مستخدم كورسي";

  return (
    <div className="ai-dashboard" dir="rtl">
      <PortalHeader />
      <main className="ai-page-main" data-page="support">
        <h1>الدعم الفني</h1>
        <p className="ai-page-lead">أرسل مشكلتك وسيتواصل معك فريق كورسي على بريدك الإلكتروني.</p>

        {confirmation && (
          <div className="ai-notice ai-notice-success" role="status">
            ✅ تم استلام تذكرتك بنجاح — رقم التذكرة <b dir="ltr">{confirmation}</b>
            <br />
            أرسلنا لك رسالة تأكيد إلى <bdi>{profile?.email || email}</bdi>. سنعود إليك قريباً.
          </div>
        )}

        <form onSubmit={handleSubmit} className="dashboard-glass ai-form">
          <div className="ai-muted" style={{ fontSize: 13 }}>
            الحساب: <b style={{ color: "var(--text-primary)" }}>{name}</b> · <bdi>{profile?.email || email}</bdi>
          </div>
          <label className="ai-field">
            التصنيف
            <select className="ai-input" value={category} onChange={(e) => setCategory(e.target.value as TicketCategory)}>
              {TICKET_CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </label>
          <label className="ai-field">
            تفاصيل المشكلة
            <textarea
              className="ai-input"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={6}
              placeholder="اشرح المشكلة بالتفصيل..."
            />
          </label>
          <button type="submit" disabled={sending} className="ai-primary-btn" style={{ justifySelf: "start" }}>
            {sending ? "جارٍ الإرسال..." : "إرسال التذكرة"}
          </button>
        </form>

        <h2 style={{ margin: "8px 0 0" }}>تذاكري السابقة</h2>
        {loading ? (
          <p className="ai-muted">جارٍ التحميل...</p>
        ) : tickets.length === 0 ? (
          <p className="ai-muted">لا توجد تذاكر بعد.</p>
        ) : (
          tickets.map((t) => (
            <article key={t.id} className="dashboard-glass" style={{ padding: 18, borderRadius: 20 }}>
              <div className="ai-ticket-head">
                <span className="ai-ticket-ref" dir="ltr">{ticketRef(t.id)}</span>
                <span className="ai-ticket-status" style={{ color: TICKET_STATUS_COLOR[t.status] ?? "#888" }}>
                  {TICKET_STATUS_LABEL[t.status] ?? t.status}
                </span>
              </div>
              <div className="ai-muted" style={{ fontSize: 12, marginBottom: 8 }}>
                {CATEGORY_LABEL[t.category] ?? t.category} ·{" "}
                {new Date(t.created_at).toLocaleDateString("ar-EG", { year: "numeric", month: "long", day: "numeric" })}
              </div>
              <div className="ai-ticket-text">{t.message}</div>
            </article>
          ))
        )}
      </main>
    </div>
  );
}
