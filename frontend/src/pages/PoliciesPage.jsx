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
          {/* SHIPPING POLICY — FINAL, client-confirmed */}
          <section id="shipping" className="scroll-mt-24">
            <h2 className="font-display font-bold text-2xl text-brand-gold mb-4">
              Shipping Policy
            </h2>
            <div className="font-body text-brand-cream/70 text-sm leading-relaxed space-y-4">
              <p>
                At RETRORIWAAZ, we are committed to delivering your orders safely and on time. Please read
                our shipping policy carefully before placing an order.
              </p>

              <div>
                <h3 className="font-body font-semibold text-brand-cream text-base mb-2">
                  Order Processing
                </h3>
                <p>
                  Orders typically take 2–5 business days to process before they are shipped. Once your
                  order is ready, it will be securely packed and handed over to our delivery partners.
                </p>
              </div>

              <div>
                <h3 className="font-body font-semibold text-brand-cream text-base mb-2">
                  Shipping
                </h3>
                <p>
                  We currently ship across all of India. Once your order has been processed, you can
                  expect it to arrive within 5–7 business days. Delivery times may vary slightly depending
                  on your location, courier operations, or other unforeseen circumstances.
                </p>
                <p className="mt-2">
                  All applicable taxes are already included in the product price. There will be no
                  additional charges at delivery unless otherwise stated.
                </p>
              </div>

              <div>
                <h3 className="font-body font-semibold text-brand-cream text-base mb-2">
                  Policy on Delivery Issues
                </h3>
                <p>RETRORIWAAZ will not be held responsible for delays caused by:</p>
                <ul className="list-disc list-inside space-y-1 mt-2">
                  <li>Weather conditions</li>
                  <li>Natural disasters</li>
                  <li>Courier service disruptions</li>
                  <li>Government restrictions</li>
                  <li>Other circumstances beyond our control</li>
                </ul>
                <p className="mt-2">
                  RETRORIWAAZ is not responsible for packages that are marked as delivered but are lost or
                  stolen afterward. We are also not responsible for incorrect or incomplete addresses
                  provided during checkout. Please ensure that all shipping details are accurate before
                  placing your order.
                </p>
                <p className="mt-2">
                  That being said, we will always do our best to assist you and resolve any
                  shipping-related issues whenever possible.
                </p>
              </div>

              <div>
                <h3 className="font-body font-semibold text-brand-cream text-base mb-2">
                  Tracking Orders
                </h3>
                <p>
                  Once your order has been shipped, you will receive your tracking details via WhatsApp
                  and email. Please note that tracking information will only become available after the
                  order has been dispatched.
                </p>
              </div>

              <div>
                <h3 className="font-body font-semibold text-brand-cream text-base mb-2">
                  Order Cancellation
                </h3>
                <p>
                  Orders can be cancelled within 12 hours of being placed. After this period, the order
                  may already have entered the fulfillment process and cannot be cancelled, even if
                  tracking information has not yet been generated.
                </p>
              </div>

              <div>
                <h3 className="font-body font-semibold text-brand-cream text-base mb-2">
                  Address Changes
                </h3>
                <p>
                  Need to update your shipping address? Please contact us as soon as possible at{" "}
                  <a
                    href="mailto:supportretroriwaaz@gmail.com"
                    className="text-brand-cream hover:text-brand-gold underline"
                  >
                    supportretroriwaaz@gmail.com
                  </a>{" "}
                  with your order number and updated address details.
                </p>
                <p className="mt-2">
                  Address changes can only be made before the order has been dispatched. Once an order has
                  been shipped, we cannot guarantee any modifications to the delivery address.
                </p>
              </div>

              <div>
                <h3 className="font-body font-semibold text-brand-cream text-base mb-2">
                  Damaged Packages
                </h3>
                <p>
                  If your package arrives damaged, please contact us within 48 hours of receiving your
                  order. Please include:
                </p>
                <ul className="list-disc list-inside space-y-1 mt-2">
                  <li>Clear photographs of the damaged item</li>
                  <li>Photographs of the packaging</li>
                </ul>
                <p className="mt-2">
                  We will investigate the issue and work to resolve it as quickly as possible. Depending on
                  the situation, we may prioritize sending a replacement item instead of issuing a refund.
                  Additional information or evidence may be requested during the investigation process.
                </p>
              </div>

              <div>
                <h3 className="font-body font-semibold text-brand-cream text-base mb-2">
                  Split Deliveries
                </h3>
                <p>
                  If we experience processing delays with one item in your order, we may ship the
                  remaining items separately instead of delaying the entire order. If this happens, we
                  will notify you through email or WhatsApp so that you remain informed about your order
                  status.
                </p>
              </div>

              <div>
                <h3 className="font-body font-semibold text-brand-cream text-base mb-2">
                  Pre-Orders
                </h3>
                <p>
                  Pre-orders allow you to reserve items that are currently unavailable or will be
                  restocked soon. Pre-ordered items will be shipped as soon as they become available.
                </p>
                <p className="mt-2">
                  If your order contains both ready-stock and pre-order items, the available items may be
                  shipped first, and the remaining items will be sent separately once they are ready.
                </p>
              </div>

              <div>
                <h3 className="font-body font-semibold text-brand-cream text-base mb-2">
                  Keeping You Updated
                </h3>
                <p>
                  We will keep you informed about your order status through email and WhatsApp updates,
                  whether your order is ready to ship, currently being processed, or still on pre-order.
                </p>
              </div>

              <div>
                <h3 className="font-body font-semibold text-brand-cream text-base mb-2">
                  Questions?
                </h3>
                <p>
                  If you have any questions regarding shipping or your order, please contact us at:
                </p>
                <p className="mt-2">
                  Email:{" "}
                  <a
                    href="mailto:supportretroriwaaz@gmail.com"
                    className="text-brand-cream hover:text-brand-gold underline"
                  >
                    supportretroriwaaz@gmail.com
                  </a>
                  <br />
                  Instagram:{" "}
                  <a
                    href="https://instagram.com/RetroRiwaaz_ofc"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-brand-cream hover:text-brand-gold underline"
                  >
                    @RetroRiwaaz_ofc
                  </a>
                </p>
                <p className="mt-3">
                  Thank you for shopping with RETRORIWAAZ. We appreciate your support and look forward to
                  delivering your order.
                </p>
              </div>
            </div>
          </section>

          {/* RETURN & EXCHANGE — FINAL, client-confirmed */}
          <section id="returns" className="scroll-mt-24">
            <h2 className="font-display font-bold text-2xl text-brand-gold mb-4">
              Return & Exchange
            </h2>
            <div className="font-body text-brand-cream/70 text-sm leading-relaxed space-y-4">
              <p>
                You may request a return or exchange within 2–3 days after delivery. Items must be in
                original condition. Please read our Return & Refund Policy carefully before placing an
                order.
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
                  return process. Please note that customers are responsible for a ₹100 return shipping
                  fee.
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
                  Please note that cash refunds will not be issued. If a replacement cannot be provided,
                  the product value will be credited to your RETRORIWAAZ Wallet as Store Credit.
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

              <div>
                <h3 className="font-body font-semibold text-brand-cream text-base mb-2">
                  Questions?
                </h3>
                <p>
                  If you have any questions regarding shipping or your order, please contact us at:
                </p>
                <p className="mt-2">
                  Email:{" "}
                  <a
                    href="mailto:supportretroriwaaz@gmail.com"
                    className="text-brand-cream hover:text-brand-gold underline"
                  >
                    supportretroriwaaz@gmail.com
                  </a>
                  <br />
                  Instagram:{" "}
                  <a
                    href="https://instagram.com/RetroRiwaaz_ofc"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-brand-cream hover:text-brand-gold underline"
                  >
                    @RetroRiwaaz_ofc
                  </a>
                </p>
                <p className="mt-3">
                  Thank you for shopping with RETRORIWAAZ. We appreciate your support and look forward to
                  delivering your order.
                </p>
              </div>
            </div>
          </section>

          {/* PAYMENT POLICY — draft, not yet confirmed by client */}
          <section id="payment" className="scroll-mt-24">
            <h2 className="font-display font-bold text-2xl text-brand-gold mb-4">
              Payment Policy
            </h2>
            <div className="font-body text-brand-cream/70 text-sm leading-relaxed space-y-3">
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

          {/* PRIVACY POLICY (incl. Cookies) — FINAL, client-confirmed */}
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

          {/* TERMS OF SERVICE — FINAL, client-confirmed */}
          <section id="terms" className="scroll-mt-24">
            <h2 className="font-display font-bold text-2xl text-brand-gold mb-4">
              Terms of Service
            </h2>
            <div className="font-body text-brand-cream/70 text-sm leading-relaxed space-y-4">
              <p>
                Welcome to RetroRiwaaz. These Terms of Service ("Terms") apply to your use of{" "}
                www.retroriwaaz.com (the "Website") and to products and services offered through the
                Website.
              </p>
              <p>
                By accessing or using our Website, you agree to follow these Terms. Please read them
                carefully before using the Website or placing an order.
              </p>

              <div>
                <h3 className="font-body font-semibold text-brand-cream text-base mb-2">
                  1. General Terms
                </h3>
                <p>
                  By using this Website, you confirm that you are legally allowed to use online shopping
                  services and that the information you provide to us is accurate and complete.
                </p>
                <p className="mt-2">
                  You agree not to use our Website or our products for any unlawful or unauthorized
                  purpose.
                </p>
                <p className="mt-2">
                  If you do not agree with these Terms, you should not use the Website.
                </p>
              </div>

              <div>
                <h3 className="font-body font-semibold text-brand-cream text-base mb-2">
                  2. Our Online Store
                </h3>
                <p>
                  RetroRiwaaz is an online clothing brand offering non-customized jeans as well as
                  handmade customized jeans featuring designs offered by RetroRiwaaz.
                </p>
                <p className="mt-2">
                  We may update, change, or discontinue products, services, designs, features, or other
                  parts of the Website at any time.
                </p>
                <p className="mt-2">
                  We may also limit the quantity of products available for purchase or refuse an order
                  where reasonably necessary.
                </p>
              </div>

              <div>
                <h3 className="font-body font-semibold text-brand-cream text-base mb-2">
                  3. Product Information
                </h3>
                <p>
                  We try to provide accurate product descriptions, photographs, measurements, colours, and
                  other information on our Website.
                </p>
                <p className="mt-2">
                  However, the actual appearance of a product may vary slightly from what you see on your
                  screen because of lighting, photography, screen settings, or other factors.
                </p>
                <p className="mt-2">
                  Some of our products are handmade. Small differences in artwork placement, finishing,
                  texture, or other handmade details may therefore occur.
                </p>
                <p className="mt-2">
                  We do not consider reasonable handmade variations to automatically be product defects.
                </p>
              </div>

              <div>
                <h3 className="font-body font-semibold text-brand-cream text-base mb-2">
                  4. Prices and Product Availability
                </h3>
                <p>All prices displayed on the Website are subject to change without prior notice.</p>
                <p className="mt-2">
                  We make reasonable efforts to keep product availability and pricing information
                  accurate. However, errors may occasionally occur.
                </p>
                <p className="mt-2">
                  If we discover an error in the price, product information, availability, or other
                  important information after you place an order, we may contact you and, where
                  appropriate, cancel the affected order.
                </p>
                <p className="mt-2">
                  If payment has already been made for an order that we cancel, any applicable refund will
                  be handled according to our relevant policies.
                </p>
              </div>

              <div>
                <h3 className="font-body font-semibold text-brand-cream text-base mb-2">
                  5. Orders
                </h3>
                <p>
                  When you place an order through our Website, you are making a request to purchase the
                  selected product.
                </p>
                <p className="mt-2">
                  An order confirmation does not necessarily mean that we have finally accepted the order.
                  We reserve the right to accept, decline, cancel, or limit an order for reasonable
                  reasons, including:
                </p>
                <ul className="list-disc list-inside space-y-1 mt-2">
                  <li>Product availability issues</li>
                  <li>Incorrect pricing or product information</li>
                  <li>Website or technical errors</li>
                  <li>Suspected fraudulent or unauthorized transactions</li>
                  <li>Incorrect customer information</li>
                  <li>Other circumstances that prevent us from fulfilling the order</li>
                </ul>
                <p className="mt-2">
                  Our Payment Policy, Shipping Policy, Return/Exchange Policy, and Cancellation Policy also
                  apply to your order.
                </p>
              </div>

              <div>
                <h3 className="font-body font-semibold text-brand-cream text-base mb-2">
                  6. Payments
                </h3>
                <p>RetroRiwaaz provides multiple payment options, which may include:</p>
                <ul className="list-disc list-inside space-y-1 mt-2">
                  <li>UPI</li>
                  <li>Credit and debit cards</li>
                  <li>Net banking</li>
                  <li>Digital wallets</li>
                  <li>Cash on Delivery (COD)</li>
                </ul>
                <p className="mt-2">
                  Payment transactions may be processed through third-party payment providers. You agree
                  to provide accurate payment and billing information and to follow the applicable
                  requirements of the payment service you choose.
                </p>
                <p className="mt-2">
                  We reserve the right to refuse or cancel transactions that appear fraudulent,
                  unauthorized, or otherwise suspicious.
                </p>
              </div>

              <div>
                <h3 className="font-body font-semibold text-brand-cream text-base mb-2">
                  7. Handmade Customized Products
                </h3>
                <p>
                  RetroRiwaaz offers handmade customized jeans using designs and customization options
                  made available by us.
                </p>
                <p className="mt-2">
                  Customers may select from the designs and options offered on the Website. We currently
                  do not accept customer-submitted artwork, photographs, logos, or designs for
                  customization.
                </p>
                <p className="mt-2">
                  Because our customized products involve handmade work, minor differences between
                  individual pieces may occur. We make reasonable efforts to ensure that the final product
                  remains consistent with the design shown on the Website.
                </p>
              </div>

              <div>
                <h3 className="font-body font-semibold text-brand-cream text-base mb-2">
                  8. Website Content and Intellectual Property
                </h3>
                <p>
                  All content available on the Website, including the RetroRiwaaz name, branding, logos,
                  artwork, designs, photographs, product images, graphics, videos, text, and website
                  layout, is owned by or properly used by RetroRiwaaz.
                </p>
                <p className="mt-2">
                  You may access and use our Website for your personal, non-commercial purposes.
                </p>
                <p className="mt-2">You may not, without our prior written permission:</p>
                <ul className="list-disc list-inside space-y-1 mt-2">
                  <li>Copy or reproduce our artwork or designs</li>
                  <li>Download or commercially use our product photographs</li>
                  <li>Reproduce our products or designs for sale</li>
                  <li>Use our branding or logo</li>
                  <li>Copy substantial portions of our Website</li>
                  <li>Modify or create derivative works from our content</li>
                  <li>Use our content for another business or commercial purpose</li>
                </ul>
                <p className="mt-2">
                  Unauthorized use of our intellectual property may result in appropriate legal action.
                </p>
              </div>

              <div>
                <h3 className="font-body font-semibold text-brand-cream text-base mb-2">
                  9. Prohibited Uses
                </h3>
                <p>You must not use the Website:</p>
                <ul className="list-disc list-inside space-y-1 mt-2">
                  <li>For any unlawful purpose</li>
                  <li>To commit or attempt fraud</li>
                  <li>To violate the rights of another person or business</li>
                  <li>To upload or transmit harmful software or malicious code</li>
                  <li>To interfere with the security or operation of the Website</li>
                  <li>To collect information about other users without authorization</li>
                  <li>To copy or scrape Website content using automated tools without permission</li>
                  <li>To misuse our Website, products, branding, designs, or other content</li>
                </ul>
                <p className="mt-2">
                  We may suspend or restrict access to the Website if we reasonably believe these Terms
                  have been violated.
                </p>
              </div>

              <div>
                <h3 className="font-body font-semibold text-brand-cream text-base mb-2">
                  10. Third-Party Services
                </h3>
                <p>
                  Certain services used through our Website may be provided by third parties, including
                  payment providers, shipping providers, analytics services, or other technology providers.
                </p>
                <p className="mt-2">
                  The use of those services may be subject to the third party's own terms and policies.
                </p>
                <p className="mt-2">
                  We may also provide links to third-party websites for convenience. RetroRiwaaz does not
                  control those websites and is not responsible for their content, availability, or
                  policies.
                </p>
              </div>

              <div>
                <h3 className="font-body font-semibold text-brand-cream text-base mb-2">
                  11. Accuracy of Information
                </h3>
                <p>We make reasonable efforts to keep information on our Website accurate and current.</p>
                <p className="mt-2">
                  However, we do not guarantee that every piece of information on the Website will always
                  be complete, accurate, or error-free.
                </p>
                <p className="mt-2">
                  We may correct errors, update information, or make changes to the Website at any time
                  without prior notice.
                </p>
              </div>

              <div>
                <h3 className="font-body font-semibold text-brand-cream text-base mb-2">
                  12. Website Availability
                </h3>
                <p>
                  We do not guarantee that the Website will always be available, uninterrupted, or
                  completely free from technical problems.
                </p>
                <p className="mt-2">
                  The Website may occasionally be unavailable because of maintenance, updates, technical
                  issues, hosting problems, security issues, internet failures, or circumstances outside
                  our reasonable control.
                </p>
                <p className="mt-2">
                  We may modify, suspend, or discontinue any part of the Website at any time.
                </p>
              </div>

              <div>
                <h3 className="font-body font-semibold text-brand-cream text-base mb-2">
                  13. Limitation of Liability
                </h3>
                <p>
                  To the extent permitted by applicable law, RetroRiwaaz will not be responsible for losses
                  caused by circumstances outside our reasonable control, including certain technical
                  failures, third-party service interruptions, or unexpected disruptions.
                </p>
                <p className="mt-2">
                  Nothing in these Terms is intended to remove or limit any consumer right or legal
                  protection that cannot legally be excluded under applicable law.
                </p>
              </div>

              <div>
                <h3 className="font-body font-semibold text-brand-cream text-base mb-2">
                  14. Indemnification
                </h3>
                <p>
                  To the extent permitted by applicable law, you agree to be responsible for losses or
                  claims resulting from your unlawful use of the Website, your violation of these Terms, or
                  your misuse of our content or intellectual property.
                </p>
              </div>

              <div>
                <h3 className="font-body font-semibold text-brand-cream text-base mb-2">
                  15. Changes to These Terms
                </h3>
                <p>We may change or update these Terms from time to time.</p>
                <p className="mt-2">
                  When changes are made, the updated Terms will be posted on this page along with a
                  revised "Last Updated" date.
                </p>
                <p className="mt-2">
                  Your continued use of the Website after the updated Terms are posted means that you
                  accept the revised Terms, to the extent permitted by applicable law.
                </p>
              </div>

              <div>
                <h3 className="font-body font-semibold text-brand-cream text-base mb-2">
                  16. Governing Law
                </h3>
                <p>These Terms are governed by the laws of India.</p>
                <p className="mt-2">
                  Any dispute relating to the Website or these Terms will be handled according to
                  applicable Indian law and the rights and remedies available to consumers.
                </p>
                <p className="mt-2">
                  Nothing in these Terms prevents a customer from exercising any legal or consumer right
                  available under applicable law.
                </p>
              </div>

              <div>
                <h3 className="font-body font-semibold text-brand-cream text-base mb-2">
                  17. Contact
                </h3>
                <p>
                  If you have any questions about these Terms or our Website, please contact us through
                  the contact details provided on our Website.
                </p>
                <p className="mt-2">
                  RetroRiwaaz
                  <br />
                  Email:{" "}
                  <a
                    href="mailto:support@retroriwaaz.com"
                    className="text-brand-cream hover:text-brand-gold underline"
                  >
                    support@retroriwaaz.com
                  </a>
                </p>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}