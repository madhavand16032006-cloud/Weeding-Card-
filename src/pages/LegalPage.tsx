import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, FileText, ShieldCheck, Ban } from 'lucide-react';
import { Footer } from '../components/Footer.tsx';
import { Navbar } from '../components/Navbar.tsx';

export type LegalDocType = 'terms' | 'privacy' | 'refund';

interface LegalPageProps {
  type: LegalDocType;
}

const LAST_UPDATED = 'December 29, 2026';

export function LegalPage({ type }: LegalPageProps) {
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [type]);

  const titleMap: Record<LegalDocType, string> = {
    terms: 'Terms & Conditions',
    privacy: 'Privacy Policy',
    refund: 'No Refund Policy',
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F8F4EC] text-[#171717]">
      <Navbar />

      <main className="mx-auto w-full max-w-[960px] flex-1 px-6 py-12 lg:px-10">
        {/* Prominent Pre-Release / Under Development Notice */}
        <div
          role="note"
          className="mb-8 border border-[#C89B43] bg-[#FFF8EA] p-5 text-sm text-[#4F3516]"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#9B6B1E]" />
            <div className="space-y-1">
              <p className="font-semibold uppercase tracking-[0.12em] text-[11px] text-[#7A5110]">
                Important Pre-Release Notice — Under Active Development
              </p>
              <p className="leading-relaxed">
                <strong>Omtecho Wedding Cards is currently in testing / beta and is not yet fully production-ready.</strong>{' '}
                Features, templates, links, AI responses, and payment flows may still change or experience errors during development. Please <strong>do not rely on this site for live weddings or final commercial use</strong> until the full version is officially launched. Any use or payment submitted during this development phase is done voluntarily after checking your preview and details carefully.
              </p>
            </div>
          </div>
        </div>

        {/* Header */}
        <header className="border-b border-[#171717]/12 pb-6">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#702C38]">
            Omtecho Studio · Legal &amp; Policies
          </p>
          <h1 className="font-editorial mt-2 text-4xl font-medium sm:text-5xl">
            {titleMap[type]}
          </h1>
          <p className="mt-2 text-xs text-[#171717]/60">
            Last updated: {LAST_UPDATED} · Contact: omtecho.tech@gmail.com
          </p>

          {/* Policy Tabs */}
          <nav
            aria-label="Legal policy pages"
            className="mt-6 flex flex-wrap gap-2"
          >
            <Link
              to="/terms"
              className={`inline-flex items-center gap-1.5 border px-4 py-2 text-xs font-semibold transition-colors ${
                type === 'terms'
                  ? 'border-[#702C38] bg-[#702C38] text-[#F8F4EC]'
                  : 'border-[#171717]/15 bg-white text-[#171717]/75 hover:border-[#702C38]'
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              Terms &amp; Conditions
            </Link>
            <Link
              to="/privacy"
              className={`inline-flex items-center gap-1.5 border px-4 py-2 text-xs font-semibold transition-colors ${
                type === 'privacy'
                  ? 'border-[#702C38] bg-[#702C38] text-[#F8F4EC]'
                  : 'border-[#171717]/15 bg-white text-[#171717]/75 hover:border-[#702C38]'
              }`}
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Privacy Policy
            </Link>
            <Link
              to="/refund-policy"
              className={`inline-flex items-center gap-1.5 border px-4 py-2 text-xs font-semibold transition-colors ${
                type === 'refund'
                  ? 'border-[#702C38] bg-[#702C38] text-[#F8F4EC]'
                  : 'border-[#171717]/15 bg-white text-[#171717]/75 hover:border-[#702C38]'
              }`}
            >
              <Ban className="h-3.5 w-3.5" />
              No Refund Policy
            </Link>
          </nav>
        </header>

        {/* Policy Body */}
        <article className="mt-8 space-y-8 border border-[#171717]/12 bg-white p-6 text-sm leading-relaxed text-[#171717]/82 sm:p-10">
          {type === 'terms' && (
            <>
              <section className="space-y-2">
                <h2 className="font-editorial text-2xl font-medium text-[#171717]">
                  1. Pre-Release / Beta Platform Status
                </h2>
                <p>
                  Omtecho Wedding Cards is currently offered as a work-in-progress beta website. It is{' '}
                  <strong>not yet fully production-ready</strong>. You are advised to wait until the website is officially marked as fully launched before relying on it for an active wedding event. By accessing or using this platform during development, you acknowledge that bugs, layout changes, downtime, or incomplete integrations may occur.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-editorial text-2xl font-medium text-[#171717]">
                  2. Acceptance of Terms
                </h2>
                <p>
                  By creating an account, customizing a wedding invitation, submitting an enquiry, using our AI tools, or making any payment on Omtecho Wedding Cards, you agree to these Terms &amp; Conditions, our{' '}
                  <Link to="/privacy" className="font-medium text-[#702C38] underline underline-offset-2">
                    Privacy Policy
                  </Link>
                  , and our{' '}
                  <Link to="/refund-policy" className="font-medium text-[#702C38] underline underline-offset-2">
                    No Refund Policy
                  </Link>
                  .
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-editorial text-2xl font-medium text-[#171717]">
                  3. User Content &amp; Responsibility
                </h2>
                <p>
                  You are responsible for verifying all details you enter into your wedding invitation — including couple names, dates, timings, venues, maps links, uploaded photos, languages, and guest lists — before publishing or sharing your link and QR code. Do not upload copyrighted, unlawful, or offensive material.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-editorial text-2xl font-medium text-[#171717]">
                  4. Templates, Pricing &amp; Payments
                </h2>
                <p>
                  Templates 01 to 05 are currently free to customize and publish. Paid templates (06 to 50) require completing payment through Razorpay (when enabled) or Direct UPI (<span className="font-mono">madhavand162006@oksbi</span>) followed by manual UTR verification before the live Link &amp; QR page is unlocked. Always confirm your live preview and selected package price before paying. All completed payments are governed by our strict <strong>No Refund Policy</strong>.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-editorial text-2xl font-medium text-[#171717]">
                  5. AI Features Disclaimer
                </h2>
                <p>
                  Our AI Template Finder, AI Invitation Writer, and AI Help chat are automated assistance tools. Generated wording, translations, hashtags, or answers may occasionally be inaccurate. Please review and proofread all AI-generated text before sharing or relying on it.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-editorial text-2xl font-medium text-[#171717]">
                  6. Service Availability &amp; Liability
                </h2>
                <p>
                  During beta development and thereafter, the platform is provided on an <strong>&ldquo;as is&rdquo; and &ldquo;as available&rdquo;</strong> basis without warranties of uninterrupted operation, error-free code, or fitness for a particular event deadline. To the maximum extent permitted by applicable law, Omtecho Studio is not liable for indirect losses, event disruptions, missed RSVPs, incorrect details entered by users, or temporary third-party outages (including hosting, Firebase, payment gateways, or AI APIs).
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-editorial text-2xl font-medium text-[#171717]">
                  7. Intellectual Property &amp; Changes
                </h2>
                <p>
                  All original template layouts, branding, illustrations, and source code remain the property of Omtecho Studio. Publishing an invitation grants you a personal, non-transferable license to share your wedding card link and QR code with your guests. We may update these terms as the platform approaches final launch.
                </p>
              </section>
            </>
          )}

          {type === 'privacy' && (
            <>
              <section className="space-y-2">
                <h2 className="font-editorial text-2xl font-medium text-[#171717]">
                  1. Information We Collect
                </h2>
                <p>
                  When you use Omtecho Wedding Cards, we may collect: account details (name, email address, sign-in provider via Firebase Authentication), wedding invitation content (names, parents&rsquo; names, dates, venues, event schedules, stories, and uploaded photos), guest RSVP submissions and wishes, custom enquiries/feedback, and order references (Order ID, package, amount, UPI UTR or Razorpay Payment ID, and payment status).
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-editorial text-2xl font-medium text-[#171717]">
                  2. How We Use Your Data
                </h2>
                <p>
                  We use this information solely to host and display your invitation website, generate shareable links and QR codes, record RSVPs, verify Direct UPI or Razorpay payments, respond to support enquiries, and improve the platform before its full production release. We do not sell your personal information to third parties.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-editorial text-2xl font-medium text-[#171717]">
                  3. Public Invitations &amp; Photos
                </h2>
                <p>
                  Once an invitation is published, anyone with your unique <span className="font-mono">/invite/your-slug</span> URL or QR code can view the invitation content, event details, maps links, photos you add, and approved guest wishes. Please avoid entering sensitive private details (such as home passwords or personal financial information) into invitation fields.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-editorial text-2xl font-medium text-[#171717]">
                  4. Payments &amp; Security
                </h2>
                <p>
                  Online card/UPI/netbanking payments processed via Razorpay are handled directly on Razorpay&rsquo;s secure checkout; Omtecho does not store your debit/credit card numbers or UPI PIN. For Direct UPI orders (<span className="font-mono">madhavand162006@oksbi</span>), we store only the submitted Order ID, UTR/transaction reference, amount, and optional contact details for verification.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-editorial text-2xl font-medium text-[#171717]">
                  5. AI Tools &amp; Third-Party Services
                </h2>
                <p>
                  When you use the AI Help widget, AI Template Finder, or AI Invitation Writer, the text prompt you submit is sent via our server to the Gemini API to generate a response. Avoid entering sensitive personal IDs, passwords, or confidential information in AI prompts. Our infrastructure relies on trusted third-party providers including Firebase (authentication &amp; database), Vercel (hosting), and Razorpay (payments).
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-editorial text-2xl font-medium text-[#171717]">
                  6. Beta Testing Notice &amp; Deletion Requests
                </h2>
                <p>
                  Because this website is still under active development and not yet fully production-ready, we recommend keeping your own backup copies of important invitation text and photos. You may delete your invitations from your Dashboard or email{' '}
                  <a href="mailto:omtecho.tech@gmail.com" className="font-medium text-[#702C38] underline underline-offset-2">
                    omtecho.tech@gmail.com
                  </a>{' '}
                  to request account or data deletion.
                </p>
              </section>
            </>
          )}

          {type === 'refund' && (
            <>
              <section className="space-y-2">
                <h2 className="font-editorial text-2xl font-medium text-[#171717]">
                  1. Strict No Refund Policy
                </h2>
                <p>
                  All digital invitation purchases, template unlocks, and package upgrades on Omtecho Wedding Cards are <strong>final and non-refundable</strong>. Once an order is placed and verified (via Razorpay or Direct UPI), we do not offer refunds, cancellations, or chargebacks for change of mind, event postponement, wrong template choice, or user-entered text errors.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-editorial text-2xl font-medium text-[#171717]">
                  2. Preview Before You Pay
                </h2>
                <p>
                  Every customer can browse demos, customize their invitation in the Editor, and review the full live preview on Step 2 before paying. Because this website is currently <strong>in beta / not yet fully production-ready</strong>, please test thoroughly and confirm you are completely satisfied with your template, wording, and device preview before making any payment.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-editorial text-2xl font-medium text-[#171717]">
                  3. Direct UPI Verification
                </h2>
                <p>
                  If you pay via Direct UPI (<span className="font-mono">madhavand162006@oksbi</span>), you must submit the exact 12-digit UTR / Transaction Reference ID from your payment app. Submitting an incorrect, fake, or unmatched UTR will not unlock an invitation. If a genuine payment was debited but has not been unlocked yet, please contact us with your Order ID and payment screenshot.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-editorial text-2xl font-medium text-[#171717]">
                  4. Duplicate Charges &amp; Support
                </h2>
                <p>
                  If your bank account was clearly debited twice for the same Order ID due to a verified payment-gateway error, or if a Razorpay transaction failed while money was deducted, please contact{' '}
                  <a href="mailto:omtecho.tech@gmail.com" className="font-medium text-[#702C38] underline underline-offset-2">
                    omtecho.tech@gmail.com
                  </a>{' '}
                  with your Order ID and transaction proof so we can investigate and help resolve the status with your bank or gateway.
                </p>
              </section>
            </>
          )}

          <p className="border-t border-[#171717]/10 pt-5 text-xs text-[#171717]/55">
            For any questions regarding these policies, contact{' '}
            <a href="mailto:omtecho.tech@gmail.com" className="font-medium text-[#702C38] underline underline-offset-2">
              omtecho.tech@gmail.com
            </a>
            . Note: These policy pages describe current beta operating terms and should be reviewed by a qualified legal advisor before final commercial launch.
          </p>
        </article>
      </main>

      <Footer />
    </div>
  );
}
