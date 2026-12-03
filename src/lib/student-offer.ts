// The one offer highlighted on the dashboard, picked from the same data /offers shows.
import { TRADING_PRICES } from "./trading-offers";

// Existing tutor checkout price verified in Stripe: USD 14, one-time. No price changes.
export const TUTOR_PRICE = "$14";
export const TUTOR_OFFER_LINE = "إجابات فورية بالعربية · يتذكر مستواك · متاح ٢٤/٧";

export interface StudentOffer { id: "ai-tutor" | "trading"; title: string; line: string; priceLabel: string; price: string }

export function pickStudentOffer(
  status: { tier: "course" | "course_ai" | null; eligible: boolean } | null,
  native: boolean,
): StudentOffer | null {
  if (!status) return null;
  if (status.tier !== "course_ai" && status.eligible) {
    return { id: "ai-tutor", title: "أضف المعلم الذكي إلى كورسك", line: TUTOR_OFFER_LINE, priceLabel: "دفعة واحدة", price: TUTOR_PRICE };
  }
  // Trading is sold on the web only; the phone app shows no Trading payment offers.
  if (native) return null;
  return { id: "trading", title: "كورس التداول", line: "ثلاثة مستويات، دفعة واحدة — تصلك بيانات الدخول على بريدك بعد الدفع", priceLabel: "يبدأ من", price: `$${TRADING_PRICES.course}` };
}
