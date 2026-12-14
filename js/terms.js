    const faqData = [
      { category: 'Shipping', q: 'How long does standard and express shipping take?', a: 'Standard carbon-neutral delivery arrives within 3–5 business days. Express courier shipping delivers within 1–2 business days for orders placed before 2:00 PM local time.' },
      { category: 'Shipping', q: 'Do you ship internationally and are duties included?', a: 'Yes, Veluna ships to over 45 countries. All international orders are shipped Delivered Duty Paid (DDP), meaning taxes and customs duties are calculated transparently at checkout with zero surprise fees upon arrival.' },
      { category: 'Returns', q: 'What is Veluna’s return and exchange policy?', a: 'We offer a 30-day return window from the date of delivery for unused items in original packaging. Exchanges for a different finish or size are complimentary.' },
      { category: 'Returns', q: 'How quickly are refunds processed?', a: 'Once your return reaches our studio and passes inspection, refunds are issued to your original payment method within 3–5 business days.' },
      { category: 'Payments', q: 'Which payment methods do you accept?', a: 'We accept Visa, Mastercard, American Express, Apple Pay, Google Pay, UPI, and interest-free installment plans via Klarna and Affirm.' },
      { category: 'Payments', q: 'Can I modify or cancel an order after placing it?', a: 'Orders can be modified or canceled within 60 minutes of placement from your Order Confirmation page or by contacting our Concierge team immediately.' },
      { category: 'Care', q: 'How do I care for Veluna natural linen and stoneware?', a: 'Stoneware pieces are dishwasher and microwave safe, though hand-washing preserves matte glazes longest. Linen textiles should be machine washed cold on a gentle cycle and line dried.' },
      { category: 'Care', q: 'Do Veluna products include a warranty?', a: 'All home goods and lighting fixtures carry a 2-year craftsmanship warranty covering structural or material defects under normal residential use.' }
    ];

    let activeCategory = 'All';
    function renderFaqs() {
      const list = document.getElementById('faq-list');
      list.innerHTML = '';

      const filtered = faqData.filter(item => {
        return activeCategory === 'All' || item.category === activeCategory;
      });

      if (filtered.length === 0) {
        list.innerHTML = '<p style="color: var(--text-muted); padding: 16px 0;">No questions found in this category.</p>';
        return;
      }

      filtered.forEach((item, index) => {
        const div = document.createElement('div');
        div.className = 'faq-item' + (index === 0 ? ' open' : '');
        div.innerHTML = `
          <button class="faq-question" onclick="this.parentElement.classList.toggle('open')">
            <span><span class="faq-tag">${item.category}</span>${item.q}</span>
            <svg class="faq-chevron" width="18" height="18" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          <div class="faq-answer-wrapper">
            <div class="faq-answer">
              <div class="faq-answer-inner">${item.a}</div>
            </div>
          </div>
        `;
        list.appendChild(div);
      });
    }

    function filterFaqs(category) {
      activeCategory = category;
      document.querySelectorAll('.filter-pill').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.cat === category);
      });
      renderFaqs();
    }

    function setAllFaqs(open) {
      document.querySelectorAll('.faq-item').forEach(item => {
        item.classList.toggle('open', open);
      });
    }

    function copyLink(id) {
      const url = window.location.origin + window.location.pathname + (id ? '#' + id : '');
      navigator.clipboard?.writeText(url);
      showToast('Section link copied to clipboard');
    }

    function showToast(msg) {
      const toast = document.getElementById('toast-notification');
      document.getElementById('toast-message').textContent = msg;
      toast.classList.add('show');
      setTimeout(() => toast.classList.remove('show'), 2800);
    }

    function toggleModal(open) {
      document.getElementById('support-modal').classList.toggle('open', open);
    }

    function submitSupportForm(e) {
      e.preventDefault();
      toggleModal(false);
      e.target.reset();
      showToast('Message sent to Veluna Concierge');
    }

    // Scroll-spy for Navigation Tabs & Sidebar TOC
    const sections = ['privacy-policies', 'faqs', 'terms-usage'];
    window.addEventListener('scroll', () => {
      let current = sections[0];
      sections.forEach(id => {
        const el = document.getElementById(id);
        if (el && window.scrollY >= el.offsetTop - 160) {
          current = id;
        }
      });
      document.querySelectorAll('[data-nav]').forEach(el => {
        el.classList.toggle('active', el.dataset.nav === current);
      });
      document.querySelectorAll('[data-toc]').forEach(el => {
        el.classList.toggle('active', el.dataset.toc === current);
      });
    });

    // Initial render
    renderFaqs();