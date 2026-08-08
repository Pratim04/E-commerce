import React, { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";

const sections = [
  { id: "shipping", label: "Shipping Policy" },
  { id: "returns", label: "Return & Exchange" },
  { id: "payment", label: "Payment Policy" },
  { id: "privacy", label: "Privacy Policy" },
  { id: "terms", label: "Terms of Service" },
];

export default function PoliciesPage() {
  const location = useLocation();

  // Scroll to the section named in the URL hash (e.g. /policies#returns)
  useEffect(() => {
    if (location.hash) {
      const el = document.getElementById(location.hash.replace("#", ""));
      if (el) {
        // slight delay so the page has laid out before we scroll
        setTimeout(() => {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 50);
      }
    } else {
      window.scrollTo({ top: 0 });
    }
  }, [location]);

  return (
    <div className="bg-brand-dark text-brand-cream min-h-screen pt-24">
      {/* Header */}
      <div className="border-b border-brand-border py-12 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto">
          <p className="font-mono text-brand-gold text-xs tracking-widest uppercase mb-2">
            Legal
          </p>
          <h1 className="font-display font-black text-brand-cream text-3xl sm:text-4xl">
            Policies
          </h1>
          <p className="font-body text-brand-cream/50 text-sm mt-3">
            Everything you need to know about shipping, returns, payments, and how we handle your data.
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 md:grid-cols-[200px_1fr] gap-10">
        {/* Sticky in-page nav */}
        <nav className="md:sticky md:top-24 md:self-start">
          <ul className="flex md:flex-col gap-2 flex-wrap font-mono text-xs tracking-wide uppercase">
            {sections.map((s) => (
              <li key={s.id}>
                <Link
                  to={`/policies#${s.id}`}
                  className="block px-3 py-2 rounded-md text-brand-cream/60 hover:text-brand-cream hover:bg-brand-muted/50 transition-colors border border-transparent hover:border-brand-border"
                >
                  {s.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* Content */}
        <div className="flex flex-col gap-16">
          {/* SHIPPING POLICY — draft, not provided yet, confirm before launch */}
          <section id="shipping" className="scroll-mt-24">
            <h2 className="font-display font-bold text-2xl text-brand-gold mb-4">
              Shipping Policy
            </h2>
            <div className="font-body text-brand-cream/70 text-sm leading-relaxed space-y-3">
              <p className="text-xs font-mono uppercase tracking-wide text-brand-red">
                Draft — please review and replace with final client-approved copy
              </p>
              <p>RETRORIWAAZ currently ships only within India.</p>
              <p>
                Orders are typically dispatched within 1–2 business days of confirmation, and delivery
                generally takes 5–7 business days depending on your location. Delivery timelines may vary
                during sale periods, for customized items, or due to courier delays outside our control.
              </p>
              <p>
                Once your order is shipped, you'll receive a tracking link via email/SMS. You can also
                check your order status anytime from the My Orders section of your account.
              </p>
              <p>
                Shipping charges, if any, are calculated at checkout based on your order value and delivery
                location.
              </p>
            </div>
          </section>

          {/* RETURN & EXCHANGE — from client content */}
          <section id="returns" className="scroll-mt-24">
            <h2 className="font-display font-bold text-2xl text-brand-gold mb-4">
              Return & Exchange
            </h2>
            <div className="font-body text-brand-cream/70 text-sm leading-relaxed space-y-4">
              <p>
                You may request a return or exchange within 2–3 days after delivery. Items must be in
                original condition. Please read this policy carefully before placing an order.
              </p>

              <div>
                <h3 className="font-body font-semibold text-brand-cream text-base mb-2">
                  Eligibility
                </h3>
                <p>To be eligible for a return, the item must be:</p>
                <ul className="list-disc list-inside space-y-1 mt-2">
                  <li>Unused and unworn</li>
                  <li>Unwashed</li>
                  <li>In its original condition</li>
                  <li>Returned with all original tags and packaging</li>
                </ul>
                <p className="mt-2">
                  Returns that do not meet these conditions may not be accepted. Exchanges are subject to
                  product availability.
                </p>
              </div>

              <div>
                <h3 className="font-body font-semibold text-brand-cream text-base mb-2">
                  How to Start a Return
                </h3>
                <ol className="list-decimal list-inside space-y-1">
                  <li>Visit our Returns Center on our website.</li>
                  <li>Enter your order details and submit a return request.</li>
                  <li>Select the item(s) you wish to return and follow the instructions.</li>
                </ol>
                <p className="mt-2">
                  Once your request is approved, you will receive further instructions regarding the
                  return process. Customers are responsible for a ₹100 return shipping fee.
                </p>
              </div>

              <div>
                <h3 className="font-body font-semibold text-brand-cream text-base mb-2">
                  Important Information
                </h3>
                <ul className="list-disc list-inside space-y-1">
                  <li>RETRORIWAAZ currently ships only within India.</li>
                  <li>
                    You'll receive your refund as Store Credit in your RETRORIWAAZ Wallet, allowing you to
                    use the full amount on any future purchase from our website.
                  </li>
                  <li>We reserve the right to refuse returns that do not comply with this policy.</li>
                </ul>
              </div>

              <div>
                <h3 className="font-body font-semibold text-brand-cream text-base mb-2">
                  Damaged or Incorrect Items
                </h3>
                <p>
                  If you receive a damaged, defective, or incorrect item, please contact us within 48 hours
                  of receiving your order. To process your request, you must provide:
                </p>
                <ul className="list-disc list-inside space-y-1 mt-2">
                  <li>A clear unboxing video (mandatory)</li>
                  <li>Clear photographs of the item and packaging</li>
                  <li>Your order number</li>
                </ul>
                <p className="mt-2">
                  These cases are handled separately from standard returns. Once the issue has been
                  verified, we will arrange a replacement for the item. Customers are responsible for the
                  applicable shipping charges.
                </p>
                <p className="mt-2">
                  Cash refunds will not be issued. If a replacement cannot be provided, the product value
                  will be credited to your RETRORIWAAZ Wallet as Store Credit.
                </p>
              </div>

              <div>
                <h3 className="font-body font-semibold text-brand-cream text-base mb-2">
                  Order Cancellations
                </h3>
                <p>
                  Orders can be cancelled within 12 hours of purchase. After this period, we cannot
                  guarantee cancellation, as your order may already have entered the fulfillment process,
                  even if tracking information has not yet been updated.
                </p>
              </div>
            </div>
          </section>

          {/* PAYMENT POLICY — draft, not provided yet, confirm before launch */}
          <section id="payment" className="scroll-mt-24">
            <h2 className="font-display font-bold text-2xl text-brand-gold mb-4">
              Payment Policy
            </h2>
            <div className="font-body text-brand-cream/70 text-sm leading-relaxed space-y-3">
              <p className="text-xs font-mono uppercase tracking-wide text-brand-red">
                Draft — please review and replace with final client-approved copy
              </p>
              <p>
                We accept payments via major credit/debit cards, UPI, net banking, and popular wallets
                through our secure payment partner, Razorpay. Cash on Delivery (COD) is also available for
                eligible orders and locations.
              </p>
              <p>
                All online payments are processed over encrypted, secure connections. RETRORIWAAZ does not
                store your card or bank details on its servers.
              </p>
              <p>
                In case of a failed transaction where an amount has been deducted from your account, the
                amount is typically reversed automatically within 5–7 business days by your bank or payment
                provider.
              </p>
            </div>
          </section>

          {/* PRIVACY POLICY (incl. Cookies) — from client content */}
          <section id="privacy" className="scroll-mt-24">
            <h2 className="font-display font-bold text-2xl text-brand-gold mb-4">
              Privacy Policy
            </h2>
            <div className="font-body text-brand-cream/70 text-sm leading-relaxed space-y-4">
              <p>
                At RETRORIWAAZ, your privacy matters to us. We believe that trust is an important part of
                every shopping experience, and we're committed to protecting the personal information you
                share with us. By using our website, you agree to the terms of this Privacy Policy.
              </p>

              <div>
                <h3 className="font-body font-semibold text-brand-cream text-base mb-2">
                  1. Purpose of Collecting Personal Information
                </h3>
                <p>At RETRORIWAAZ, we collect customers' personal information for the following purposes:</p>
                <ul className="list-disc list-inside space-y-1 mt-2">
                  <li>Processing orders, payments, and deliveries</li>
                  <li>Providing customer support and responding to inquiries</li>
                  <li>Sending order updates, new product launches, and promotional offers (if you choose to receive them)</li>
                  <li>Improving our products, services, and overall shopping experience</li>
                  <li>Preventing fraud and ensuring the security of our website and services</li>
                </ul>
              </div>

              <div>
                <h3 className="font-body font-semibold text-brand-cream text-base mb-2">
                  2. Scope of Information Collection
                </h3>
                <p>
                  When you place an order or contact us, we may collect your full name, phone number, email
                  address, shipping and billing address, order and purchase information, and any information
                  provided through messages, emails, or customer support requests. We only collect
                  information necessary to provide our services and improve your shopping experience.
                </p>
              </div>

              <div>
                <h3 className="font-body font-semibold text-brand-cream text-base mb-2">
                  3. Who May Access Your Information
                </h3>
                <p>
                  RETRORIWAAZ respects your privacy and does not sell, rent, or trade your personal
                  information. Your information may be shared only with shipping and delivery partners,
                  payment service providers, authorized employees and service providers who help operate our
                  website and support, and government or law enforcement authorities when required by law.
                  All such parties are required to keep your information confidential and use it only as
                  described in this policy.
                </p>
                <p className="mt-2">
                  In the event of a merger, acquisition, or transfer of all or part of our business, customer
                  information may be transferred as part of the business assets, in accordance with
                  applicable laws.
                </p>
              </div>

              <div>
                <h3 className="font-body font-semibold text-brand-cream text-base mb-2">
                  4. Information Storage Period
                </h3>
                <p>
                  Your personal information is stored only for as long as necessary to process and complete
                  your orders, provide customer support, comply with legal, tax, and accounting obligations,
                  and resolve disputes and enforce our policies. When no longer required, it is securely
                  deleted or anonymized where reasonably possible.
                </p>
              </div>

              <div>
                <h3 className="font-body font-semibold text-brand-cream text-base mb-2">
                  5. Accessing and Editing Your Information
                </h3>
                <p>
                  You may request to access, update, correct, or delete your personal information by
                  contacting us through the details below. We will make reasonable efforts to respond to
                  such requests in accordance with applicable laws.
                </p>
              </div>

              <div>
                <h3 className="font-body font-semibold text-brand-cream text-base mb-2">
                  6. Cookies and Website Analytics
                </h3>
                <p>
                  To improve your experience on our website, RETRORIWAAZ uses cookies and similar
                  technologies — small text files stored on your device that help our website remember
                  certain information about your visit. We use cookies for:
                </p>
                <ul className="list-disc list-inside space-y-1 mt-2">
                  <li>
                    <span className="text-brand-cream">Essential Cookies</span> — to ensure the website
                    functions properly, including shopping cart, secure checkout, and account features
                  </li>
                  <li>
                    <span className="text-brand-cream">Preference Cookies</span> — to remember your settings,
                    such as language, location, or other browsing choices
                  </li>
                  <li>
                    <span className="text-brand-cream">Analytics Cookies</span> — to understand how visitors
                    use our website and how we can improve our products and services
                  </li>
                  <li>
                    <span className="text-brand-cream">Marketing Cookies</span> — to measure the effectiveness
                    of our advertising and provide relevant promotions
                  </li>
                </ul>
                <p className="mt-2">
                  Information collected through cookies generally does not directly identify you, but may
                  include your device type, browser type, IP address, and browsing behavior. You can accept,
                  reject, or disable cookies through your browser settings — disabling some cookies may affect
                  certain features and result in a less personalized experience. By continuing to use our
                  website, you consent to our use of cookies in accordance with this Privacy Policy.
                </p>
              </div>

              <div>
                <h3 className="font-body font-semibold text-brand-cream text-base mb-2">
                  7. Questions or Concerns
                </h3>
                <p>
                  Protecting your personal information is important to us. If you have any questions,
                  concerns, or complaints regarding this Privacy Policy or the use of your personal
                  information, please contact us — we will make reasonable efforts to review and resolve
                  your concerns promptly.
                </p>
              </div>
            </div>
          </section>

          {/* TERMS OF SERVICE — draft, not provided yet, confirm before launch */}
          <section id="terms" className="scroll-mt-24">
            <h2 className="font-display font-bold text-2xl text-brand-gold mb-4">
              Terms of Service
            </h2>
            <div className="font-body text-brand-cream/70 text-sm leading-relaxed space-y-3">
              <p className="text-xs font-mono uppercase tracking-wide text-brand-red">
                Draft — please review and replace with final client-approved copy
              </p>
              <p>
                By accessing or using the RETRORIWAAZ website, you agree to be bound by these Terms of
                Service. If you do not agree with any part of these terms, please do not use our website.
              </p>
              <p>
                All content on this website — including product designs, images, logos, and text — is the
                property of RETRORIWAAZ and may not be reproduced or used without permission.
              </p>
              <p>
                We reserve the right to refuse or cancel any order at our discretion, including in cases of
                suspected fraud, pricing errors, or stock unavailability. Prices and product availability
                are subject to change without notice.
              </p>
              <p>
                These Terms are governed by the laws of India, and any disputes will be subject to the
                jurisdiction of the courts local to our registered place of business.
              </p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}