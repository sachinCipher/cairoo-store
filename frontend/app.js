/**
 * CAIROO — Core Frontend Interactions (Homepage & Global Modals)
 */

document.addEventListener('DOMContentLoaded', () => {
  const yearEl = document.getElementById('currentYear');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  const menuToggle = document.getElementById('menuToggle');
  const navMenu = document.getElementById('navMenu');
  if (menuToggle && navMenu) {
    menuToggle.addEventListener('click', () => {
      navMenu.classList.toggle('open');
    });

    navMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('open');
      });
    });
  }

  const policyModal = document.getElementById('policyModal');
  const modalBody = document.getElementById('modalBody');
  const modalCloseBtn = document.getElementById('modalCloseBtn');
  const openTerms = document.getElementById('openTerms');
  const openFaqs = document.getElementById('openFaqs');

  function showModal(contentHtml) {
    if (!policyModal || !modalBody) return;
    modalBody.innerHTML = contentHtml;
    policyModal.classList.add('show');
    policyModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function hideModal() {
    if (!policyModal) return;
    policyModal.classList.remove('show');
    policyModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  if (openTerms) {
    openTerms.addEventListener('click', () => {
      showModal(`
        <p class="eyebrow">LEGAL &amp; POLICIES</p>
        <h2>Terms &amp; Conditions</h2>
        <p>Welcome to <strong>CAIROO</strong>. By accessing our accessories catalogue and placing enquiries, you agree to the following terms:</p>
        <p><strong>1. Pricing:</strong> All listed prices are displayed in Indian Rupees (₹) and include applicable taxes. We reserve the right to correct any inadvertent typographical pricing errors.</p>
        <p><strong>2. Availability:</strong> All pieces are subject to availability. Because CAIROO pieces are curated in limited batches, availability is confirmed in real-time during your WhatsApp enquiry.</p>
        <p><strong>3. Materials &amp; Care:</strong> Our pieces feature surgical-grade 316L stainless steel, natural onyx, and hypoallergenic PVD finishes. Keep away from harsh industrial solvents to preserve the luster.</p>
        <p><strong>4. Orders &amp; Delivery:</strong> Orders are verified directly with our concierge team. Delivery timelines across India typically range from 3 to 5 business days.</p>
      `);
    });
  }

  if (openFaqs) {
    openFaqs.addEventListener('click', () => {
      showModal(`
        <p class="eyebrow">HELP &amp; ASSISTANCE</p>
        <h2>Frequently Asked Questions</h2>
        <details open>
          <summary>How do I purchase a piece?</summary>
          <p>Browse our Boys or Girls collections, choose your desired accessory, and click <em>"Enquire on WhatsApp"</em>. Our team will verify stock and coordinate secure dispatch.</p>
        </details>
        <details>
          <summary>Are prices in Indian Rupees (₹)?</summary>
          <p>Yes, every piece across the CAIROO storefront is strictly priced in Indian Rupees (₹).</p>
        </details>
        <details>
          <summary>What materials are used in CAIROO accessories?</summary>
          <p>We primarily work with 316L surgical stainless steel, titanium alloys, genuine onyx stone, and durable PVD coatings that do not tarnish or discolor skin.</p>
        </details>
        <details>
          <summary>How long does shipping take?</summary>
          <p>Standard delivery across metro cities takes 2-4 working days, and 4-6 days for rest of India.</p>
        </details>
      `);
    });
  }

  if (modalCloseBtn) {
    modalCloseBtn.addEventListener('click', hideModal);
  }

  if (policyModal) {
    policyModal.addEventListener('click', (e) => {
      if (e.target === policyModal) {
        hideModal();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && policyModal.classList.contains('show')) {
        hideModal();
      }
    });
  }
});
