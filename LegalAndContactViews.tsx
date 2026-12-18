import React, { useState } from 'react';
import { Check, Loader2, Mail, Send, ShieldCheck, Trash2 } from 'lucide-react';

interface PrivacyPolicyViewProps {
  onResetLocalData: () => void;
}

export const PrivacyPolicyView: React.FC<PrivacyPolicyViewProps> = ({
  onResetLocalData,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetDone, setResetDone] = useState(false);

  const handleReset = () => {
    onResetLocalData();
    setConfirmReset(false);
    setResetDone(true);
    setTimeout(() => setResetDone(false), 3000);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <section className="bg-[#FFFFFF] border border-[#E2E8E4] rounded-xl p-6 sm:p-8 space-y-6">
        <div className="pb-5 border-b border-[#E2E8E4] flex items-start justify-between gap-4">
          <div>
            <div className="text-xs text-[#64748B] mb-1">آخر تحديث: ديسمبر 2026</div>
            <h1 className="font-display text-2xl font-bold text-[#0F172A]">
              سياسة الخصوصية وحماية البيانات
            </h1>
          </div>
          <ShieldCheck className="w-6 h-6 text-[#0F766E] shrink-0" aria-hidden="true" />
        </div>

        <div className="space-y-5 text-sm text-[#334155] leading-relaxed">
          <div className="space-y-2">
            <h2 className="font-display text-base font-semibold text-[#0F172A]">
              1. البيانات المخزنة محلياً على جهازك
            </h2>
            <p>
              يعمل تطبيق <strong>سُعرة</strong> بمبدأ الخصوصية أولاً؛ حيث تُحفظ بياناتك البدنية (العمر، الوزن، الطول، مستوى النشاط، الهدف الصحي، وسجل الوجبات اليومي وشرب الماء) محلياً داخل متصفحك عبر <span className="font-mono text-xs">localStorage</span> ولا يتم بيعها أو مشاركتها مع أي جهة إعلانية خارجية.
            </p>
          </div>

          <div className="pt-4 border-t border-[#E2E8E4] space-y-2">
            <h2 className="font-display text-base font-semibold text-[#0F172A]">
              2. معالجة تحليل الوجبات بالذكاء الاصطناعي
            </h2>
            <p>
              عند استخدام «الماسح الذكي للوجبات»، يُرسل وصف الوجبة أو صورتها إلى خادم التطبيق لتحليل السعرات الحرارية والماكروز لحظياً دون الاحتفاظ بالصور أو المدخلات في قاعدة بيانات دائمة (<span className="font-mono text-xs">store: false</span>).
            </p>
          </div>

          <div className="pt-4 border-t border-[#E2E8E4] space-y-2">
            <h2 className="font-display text-base font-semibold text-[#0F172A]">
              3. نظام التوصيات والإعلانات الذكية
            </h2>
            <p>
              تُختار التوصيات والمكملات والمعدات الرياضية المعروضة محلياً على جهازك بناءً على هدفك الصحي الحالي ونقص الماكروز اليومي. عند النقر على رابط منتج شريك، يتم توجيهك إلى موقع الشريك الخارجي (مثل أمازون السعودية أو آي هيرب) وتخضع معاملاتك هناك لسياسة الخصوصية الخاصة بذلك المتجر.
            </p>
          </div>

          <div className="pt-4 border-t border-[#E2E8E4] space-y-2">
            <h2 className="font-display text-base font-semibold text-[#0F172A]">
              4. نموذج التواصل والاستفسارات
            </h2>
            <p>
              تُستخدم البيانات التي ترسلها عبر صفحة «تواصل معنا» (الاسم، البريد الإلكتروني، ونص الرسالة) فقط للرد على استفسارك أو طلبات الشراكة التجارية.
            </p>
          </div>
        </div>

        {/* Real Actionable Data Control */}
        <div className="pt-5 border-t border-[#E2E8E4] flex flex-wrap items-center justify-between gap-4">
          <div className="text-xs text-[#64748B]">
            يمكنك مسح كافة سجلات الوجبات وإعداداتك المحفوظة محلياً في أي وقت.
          </div>

          {resetDone ? (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0F766E]">
              <Check className="w-4 h-4" aria-hidden="true" />
              <span>تم مسح جميع البيانات المحلية وإعادة ضبط التطبيق</span>
            </span>
          ) : confirmReset ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleReset}
                className="px-3.5 py-2 text-xs font-medium text-white bg-[#DC2626] hover:bg-[#B91C1C] rounded-lg cursor-pointer"
              >
                تأكيد المسح النهائي
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 py-2 text-xs font-medium text-[#475569] border border-[#E2E8E4] rounded-lg cursor-pointer"
              >
                إلغاء
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#DC2626] border border-[#DC2626]/30 hover:bg-[#DC2626]/8 rounded-lg cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>مسح بياناتي المحلية</span>
            </button>
          )}
        </div>
      </section>
    </div>
  );
};

export const ContactUsView: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState<'support' | 'partnership' | 'feedback'>('support');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ticketId, setTicketId] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setTicketId(null);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, topic, message }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'تعذر إرسال الرسالة.');
      }

      setTicketId(data.ticketId);
      setName('');
      setEmail('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'حدث خطأ أثناء إرسال الرسالة.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
      {/* Info Column */}
      <section className="md:col-span-5 bg-[#FFFFFF] border border-[#E2E8E4] rounded-xl p-6 space-y-5">
        <div className="pb-4 border-b border-[#E2E8E4]">
          <div className="text-xs text-[#64748B] mb-1">الدعم الفني والشراكات</div>
          <h1 className="font-display text-xl font-bold text-[#0F172A]">تواصل معنا</h1>
        </div>

        <p className="text-sm text-[#475569] leading-relaxed">
          نسعد باستقبال استفساراتك حول حساب السعرات، باقات الاشتراك الاحترافية، أو طلبات إدراج منتجات التغذية والمكملات ضمن شبكة الشركاء.
        </p>

        <div className="space-y-3 pt-2 border-t border-[#E2E8E4] text-sm">
          <div className="flex items-start gap-3">
            <Mail className="w-4 h-4 text-[#0F766E] mt-1 shrink-0" aria-hidden="true" />
            <div>
              <div className="text-xs text-[#64748B]">الدعم العام والمشتركين</div>
              <a
                href="mailto:support@soara.app"
                className="font-mono text-xs text-[#0F172A] hover:text-[#0F766E]"
              >
                support@soara.app
              </a>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Mail className="w-4 h-4 text-[#0F766E] mt-1 shrink-0" aria-hidden="true" />
            <div>
              <div className="text-xs text-[#64748B]">شراكات المكملات والإعلانات</div>
              <a
                href="mailto:partners@soara.app"
                className="font-mono text-xs text-[#0F172A] hover:text-[#0F766E]"
              >
                partners@soara.app
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Form */}
      <section className="md:col-span-7 bg-[#FFFFFF] border border-[#E2E8E4] rounded-xl p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <h2 className="font-display text-base font-semibold text-[#0F172A] pb-3 border-b border-[#E2E8E4]">
            أرسل رسالة مباشرة
          </h2>

          {error && (
            <div className="p-3 rounded-lg bg-[#DC2626]/8 border border-[#DC2626]/20 text-xs text-[#DC2626]">
              {error}
            </div>
          )}

          {ticketId && (
            <div className="p-3.5 rounded-lg bg-[#0F766E]/8 border border-[#0F766E]/25 text-xs text-[#0F766E] space-y-1">
              <div className="font-semibold">تم استلام رسالتك بنجاح!</div>
              <div className="tabular-nums">
                رقم المرجع: <span className="font-mono font-semibold">{ticketId}</span>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="contact-name" className="block text-xs font-medium text-[#334155] mb-1.5">
                الاسم الكامل
              </label>
              <input
                id="contact-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="الاسم"
                className="w-full px-3 py-2 text-sm bg-[#F8FAF9] border border-[#E2E8E4] rounded-lg focus:outline-none focus:border-[#0F766E]"
              />
            </div>

            <div>
              <label htmlFor="contact-email" className="block text-xs font-medium text-[#334155] mb-1.5">
                البريد الإلكتروني
              </label>
              <input
                id="contact-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full px-3 py-2 text-sm font-mono bg-[#F8FAF9] border border-[#E2E8E4] rounded-lg focus:outline-none focus:border-[#0F766E]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="contact-topic" className="block text-xs font-medium text-[#334155] mb-1.5">
              موضوع التواصل
            </label>
            <select
              id="contact-topic"
              value={topic}
              onChange={(e) => setTopic(e.target.value as 'support' | 'partnership' | 'feedback')}
              className="w-full px-3 py-2 text-sm bg-[#F8FAF9] border border-[#E2E8E4] rounded-lg focus:outline-none focus:border-[#0F766E]"
            >
              <option value="support">استفسار تقني أو مساعدة في الحساب</option>
              <option value="partnership">شراكة إعلانية أو إدراج منتجات تغذية</option>
              <option value="feedback">اقتراح ميزة جديدة أو تحسين</option>
            </select>
          </div>

          <div>
            <label htmlFor="contact-message" className="block text-xs font-medium text-[#334155] mb-1.5">
              نص الرسالة
            </label>
            <textarea
              id="contact-message"
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="اكتب رسالتك هنا بالتفصيل..."
              className="w-full px-3.5 py-2.5 text-sm bg-[#F8FAF9] border border-[#E2E8E4] rounded-lg focus:outline-none focus:border-[#0F766E] resize-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-5 text-sm font-medium text-white bg-[#0F766E] hover:bg-[#0D655E] disabled:opacity-50 rounded-lg smooth-settle cursor-pointer"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>جاري الإرسال...</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4" aria-hidden="true" />
                <span>إرسال الرسالة</span>
              </>
            )}
          </button>
        </form>
      </section>
    </div>
  );
};
