/* ==========================================================================
   FITUR INTERAKTIF "CEK KEBUTUHAN KULITMU" (MULTI-STEP QUIZ & REKOMENDASI)
   ========================================================================== */

import { QUIZ_QUESTIONS, formatRupiah, escapeHtml, getProductFallbackSvg } from './data.js';

const SKIN_TYPE_LABELS = {
  normal: 'Normal & Seimbang',
  oily: 'Berminyak (Oily)',
  dry: 'Kering & Dehidrasi',
  combination: 'Kombinasi (T-Zone)',
  sensitive: 'Sensitif & Reaktif',
};

const CONCERN_LABELS = {
  kusam: 'Kulit Kusam & Flek Hitam',
  jerawat: 'Jerawat & Pori Tersumbat',
  barrier: 'Skin Barrier Rusak',
  sensitif: 'Kemerahan & Iritasi',
  aging: 'Garis Halus & Penuaan Dini',
};

const GOAL_LABELS = {
  brightening: 'Kulit Cerah Merata',
  acne_control: 'Pori Bersih & Jerawat Tenang',
  barrier_repair: 'Skin Barrier Sehat & Kuat',
  firming: 'Kulit Kenyal & Awet Muda',
};

export const buildRecommendations = (answers, products) => {
  let pool = products.filter((product) => Number(product.stock) > 0);

  if (answers.pregnancySafeOnly) {
    pool = pool.filter((product) => product.pregnancySafe !== false);
  }

  if (pool.length === 0) pool = products.filter((product) => Number(product.stock) > 0);
  if (pool.length === 0) pool = [...products];

  const targetConcernMap = {
    brightening: 'kusam',
    acne_control: 'jerawat',
    barrier_repair: 'barrier',
    firming: 'aging',
  };

  const skinMatchMap = {
    oily: 'berminyak',
    dry: 'kering',
    combination: 'kombinasi',
    sensitive: 'sensitif',
    normal: 'normal',
  };

  const scored = pool.map((product) => {
    let score = 50;
    const reasons = [];

    if (product.concernTags.includes(answers.concern)) {
      score += 25;
      reasons.push(`Fokus utama: ${CONCERN_LABELS[answers.concern] || answers.concern}`);
    }

    const targetConcern = targetConcernMap[answers.targetGoal];
    if (targetConcern && product.concernTags.includes(targetConcern)) {
      score += 8;
      reasons.push(`Mendukung target ${GOAL_LABELS[answers.targetGoal] || 'perawatan kulit'}`);
    }

    const skinText = String(product.skinType || '').toLowerCase();
    const keyword = skinMatchMap[answers.skinType];
    if (skinText.includes('semua jenis') || (keyword && skinText.includes(keyword))) {
      score += 7;
      reasons.push(`Sesuai untuk kulit ${SKIN_TYPE_LABELS[answers.skinType] || ''}`);
    }

    if (product.texture === answers.texturePref) {
      score += 5;
      reasons.push('Tekstur sesuai preferensi pengguna untuk iklim tropis');
    }

    if (product.category === 'sunscreen' && ['sedang', 'tinggi'].includes(answers.sunExposure)) {
      score += answers.sunExposure === 'tinggi' ? 8 : 5;
      reasons.push(`Diprioritaskan untuk paparan matahari ${answers.sunExposure}`);
    }

    if (answers.pregnancySafeOnly && product.pregnancySafe) {
      score += 3;
      reasons.push('Ditandai aman pada filter bumil/busui');
    }

    if (reasons.length === 0) reasons.push(product.clinicalRationale);

    return {
      product,
      matchPercent: Math.min(99, score),
      reason: reasons.join(' · '),
    };
  });

  scored.sort((a, b) => {
    if (b.matchPercent !== a.matchPercent) return b.matchPercent - a.matchPercent;
    return Number(b.product.rating || 0) - Number(a.product.rating || 0);
  });

  const picked = [];
  const usedCategories = new Set();
  const categoryPriority = ['cleanser', 'serum', 'moisturizer', 'sunscreen'];

  for (const category of categoryPriority) {
    if (picked.length >= 3) break;
    const item = scored.find((candidate) =>
      candidate.product.category === category &&
      !usedCategories.has(candidate.product.category)
    );
    if (item) {
      picked.push(item);
      usedCategories.add(category);
    }
  }

  for (const item of scored) {
    if (picked.length >= 3) break;
    if (!picked.some((pickedItem) => pickedItem.product.id === item.product.id)) {
      picked.push(item);
    }
  }

  return picked;
};

export const renderQuizView = ({ container, store, showToast }) => {
  const { quiz, products } = store.state;
  const totalSteps = QUIZ_QUESTIONS.length;
  const currentStepIdx = Math.min(Math.max(0, quiz.stepIndex), totalSteps - 1);
  const currentQ = QUIZ_QUESTIONS[currentStepIdx];
  const progressPct = quiz.completed
    ? 100
    : Math.round(((currentStepIdx + 1) / totalSteps) * 100);

  if (quiz.completed) {
    const recs = buildRecommendations(quiz.answers, products);
    const totalPackagePrice = recs.reduce((sum, r) => sum + r.product.price, 0);
    const clientName = quiz.answers.clientName.trim() || 'Sahabat Skincareku';

    container.innerHTML = `
      <div class="quiz-shell">
        <div class="quiz-result-banner">
          <div class="meta-line" style="margin-bottom: 0.75rem;">
            <span class="status-text status-text--success">Hasil Analisis Kulit Selesai</span>
            <span class="meta-sep">·</span>
            <span>Terfilter BPOM &amp; Halal</span>
            ${
              quiz.answers.pregnancySafeOnly
                ? '<span class="meta-sep">·</span><span class="status-text status-text--primary">Mode Aman Bumil &amp; Busui Aktif</span>'
                : ''
            }
          </div>
          <h1 class="font-display section-title" style="margin-bottom: 0.65rem;">
            Rekomendasi Ritual Kulit untuk ${escapeHtml(clientName)}
          </h1>
          <p class="section-subtitle" style="margin-bottom: 1.5rem;">
            Berdasarkan jawaban Anda, berikut kombinasi perawatan harian yang dirancang seimbang untuk
            <strong>${escapeHtml(SKIN_TYPE_LABELS[quiz.answers.skinType] || 'Kulit Anda')}</strong> dengan fokus utama
            <strong>${escapeHtml(CONCERN_LABELS[quiz.answers.concern] || 'Perawatan Kulit')}</strong>.
          </p>

          <div class="meta-line" style="padding: 1rem; border-radius: var(--radius-lg); background: #fff; border: 1px solid var(--color-border-subtle); margin-bottom: 1.5rem;">
            <span><strong>Jenis Kulit:</strong> ${escapeHtml(SKIN_TYPE_LABELS[quiz.answers.skinType])}</span>
            <span class="meta-sep">·</span>
            <span><strong>Fokus:</strong> ${escapeHtml(CONCERN_LABELS[quiz.answers.concern])}</span>
            <span class="meta-sep">·</span>
            <span><strong>Target 30 Hari:</strong> ${escapeHtml(GOAL_LABELS[quiz.answers.targetGoal])}</span>
          </div>

          <div style="display: flex; flex-wrap: wrap; gap: 0.75rem; align-items: center;">
            <button type="button" class="btn btn-primary" data-quiz-add-all>
              Tambah Paket Rekomendasi (${formatRupiah(totalPackagePrice)})
            </button>
            <button type="button" class="btn btn-outline-neutral" data-quiz-restart>
              Ulangi Cek Kebutuhan Kulit
            </button>
            <button type="button" class="btn btn-outline" data-nav="consultation">
              Diskusikan dengan Ahli
            </button>
          </div>
        </div>

        <div class="section-header" style="margin-bottom: 1.5rem;">
          <span class="section-kicker section-kicker--sage">Urutan Pemakaian Personal</span>
          <h2 class="section-title" style="font-size: 1.5rem;">Produk yang Paling Cocok untuk Kondisi Kulit Anda</h2>
        </div>

        <div class="products-grid products-grid--3">
          ${recs
            .map((rec, idx) => {
              const p = rec.product;
              const fallback = getProductFallbackSvg(p.category, p.name);
              const imgSrc = p.image || fallback;
              return `
                <article class="product-card">
                  <div>
                    <div class="product-card__media">
                      <img
                        src="${escapeHtml(imgSrc)}"
                        alt="${escapeHtml(p.name)}"
                        class="product-card__img"
                        onerror="this.onerror=null;this.src='${fallback}';"
                      />
                      <span class="product-card__discount">${rec.matchPercent}% Cocok</span>
                    </div>
                    <div class="meta-line" style="margin-top: 0.85rem;">
                      <span>Langkah ${idx + 1}</span>
                      <span class="meta-sep">·</span>
                      <span>${escapeHtml(p.amPm)}</span>
                      <span class="meta-sep">·</span>
                      <span>${escapeHtml(p.bpomNo)}</span>
                    </div>
                    <h3 class="product-card__title">${escapeHtml(p.name)}</h3>
                    <p class="product-card__benefit" style="margin-top: 0.4rem; -webkit-line-clamp: 3;">
                      <strong>Alasan kecocokan:</strong> ${escapeHtml(rec.reason)}
                    </p>
                  </div>
                  <div>
                    <div class="product-card__price-row" style="margin-bottom: 0.75rem;">
                      <span class="product-price">${formatRupiah(p.price)}</span>
                      <span class="meta-line">${escapeHtml(p.size)}</span>
                    </div>
                    <div class="product-card__actions">
                      <button type="button" class="btn btn-primary btn-sm" data-add-cart="${escapeHtml(p.id)}">
                        Tambah ke Keranjang
                      </button>
                      <button type="button" class="btn btn-outline-neutral btn-sm" data-open-detail="${escapeHtml(p.id)}">
                        Detail
                      </button>
                    </div>
                  </div>
                </article>
              `;
            })
            .join('')}
        </div>

        <div class="quiz-scoring-note">
          <strong>Cara penentuan rekomendasi:</strong>
          Produk dinilai dari kecocokan keluhan utama, jenis kulit, target 30 hari, tekstur, paparan matahari, ketersediaan stok, serta filter bumil/busui. Sistem memprioritaskan satu paket lengkap yang relevan hingga maksimal tiga produk.
        </div>
      </div>
    `;

    container.querySelector('[data-quiz-add-all]')?.addEventListener('click', () => {
      let addedCount = 0;
      recs.forEach((rec) => {
        const res = store.addToCart(rec.product.id, 1);
        if (res.ok) addedCount += 1;
      });
      if (addedCount > 0) {
        showToast(`${addedCount} produk rekomendasi berhasil ditambahkan ke keranjang.`, 'success');
        store.openCart();
      } else {
        showToast('Stok produk rekomendasi sedang habis.', 'error');
      }
    });

    container.querySelector('[data-quiz-restart]')?.addEventListener('click', () => {
      store.saveQuizState((prev) => ({ ...prev, stepIndex: 0, completed: false }));
    });

    return;
  }

  // Render langkah kuis aktif
  let stepBodyHtml = '';
  if (currentQ.type === 'single') {
    const selectedVal = quiz.answers[currentQ.id];
    stepBodyHtml = `
      <div class="quiz-options-grid">
        ${currentQ.options
          .map((opt) => {
            const selected = selectedVal === opt.id;
            return `
              <button
                type="button"
                class="quiz-option ${selected ? 'is-selected' : ''}"
                data-quiz-option="${escapeHtml(opt.id)}"
                aria-pressed="${selected}"
              >
                <span>
                  <span class="quiz-option__title">${escapeHtml(opt.title)}</span>
                  <span class="quiz-option__desc">${escapeHtml(opt.desc)}</span>
                </span>
                <span class="quiz-check-dot" aria-hidden="true">${selected ? '✓' : ''}</span>
              </button>
            `;
          })
          .join('')}
      </div>
    `;
  } else if (currentQ.type === 'texture_safety') {
    const selectedTexture = quiz.answers.texturePref;
    stepBodyHtml = `
      <div class="quiz-options-grid">
        ${currentQ.options
          .map((opt) => {
            const selected = selectedTexture === opt.id;
            return `
              <button
                type="button"
                class="quiz-option ${selected ? 'is-selected' : ''}"
                data-quiz-option="${escapeHtml(opt.id)}"
                aria-pressed="${selected}"
              >
                <span>
                  <span class="quiz-option__title">${escapeHtml(opt.title)}</span>
                  <span class="quiz-option__desc">${escapeHtml(opt.desc)}</span>
                </span>
                <span class="quiz-check-dot" aria-hidden="true">${selected ? '✓' : ''}</span>
              </button>
            `;
          })
          .join('')}
      </div>
      <div style="margin-top: 1.5rem; padding: 1rem 1.2rem; border-radius: var(--radius-lg); background: var(--color-bg-surface-soft); border: 1px solid var(--color-border-subtle); display: flex; align-items: center; justify-content: space-between; gap: 1rem; flex-wrap: wrap;">
        <div>
          <strong style="display: block; font-size: var(--text-sm);">Filter Aman untuk Ibu Hamil &amp; Menyusui</strong>
          <span style="font-size: var(--text-xs); color: var(--color-text-muted);">
            Otomatis menyaring BHA dosis tinggi &amp; bahan aktif yang tidak disarankan saat hamil/menyusui.
          </span>
        </div>
        <label style="display: inline-flex; align-items: center; gap: 0.5rem; font-size: var(--text-xs); font-weight: 700; cursor: pointer;">
          <input
            type="checkbox"
            id="quiz-pregnancy-toggle"
            ${quiz.answers.pregnancySafeOnly ? 'checked' : ''}
            style="width: 18px; height: 18px; accent-color: var(--color-secondary);"
          />
          Aktifkan Filter Bumil/Busui
        </label>
      </div>
    `;
  } else {
    stepBodyHtml = `
      <div class="form-grid-2" style="margin-top: 1.5rem;">
        <div class="form-group">
          <label class="form-label" for="quiz-client-name">Nama Panggilan (Opsional)</label>
          <input
            id="quiz-client-name"
            type="text"
            class="form-control"
            placeholder="Contoh: Clara"
            value="${escapeHtml(quiz.answers.clientName)}"
          />
        </div>
        <div class="form-group">
          <label class="form-label" for="quiz-sun-exposure">Paparan Sinar Matahari Harian</label>
          <select id="quiz-sun-exposure" class="form-control">
            <option value="rendah" ${quiz.answers.sunExposure === 'rendah' ? 'selected' : ''}>Lebih banyak di dalam ruangan</option>
            <option value="sedang" ${quiz.answers.sunExposure === 'sedang' ? 'selected' : ''}>Komuter / sesekali di luar ruangan</option>
            <option value="tinggi" ${quiz.answers.sunExposure === 'tinggi' ? 'selected' : ''}>Sering beraktivitas di luar ruangan</option>
          </select>
        </div>
      </div>
    `;
  }

  container.innerHTML = `
    <div class="quiz-shell">
      <div class="section-header section-header--center">
        <span class="section-kicker section-kicker--sage">Analisis Kulit Mandiri</span>
        <h1 class="section-title">Cek Kebutuhan Kulitmu</h1>
        <p class="section-subtitle">
          Jawab 5 pertanyaan singkat untuk mendapatkan rekomendasi skincare BPOM &amp; Halal yang disesuaikan dengan kondisi kulit Anda.
        </p>
      </div>

      <div class="quiz-progress-card">
        <div style="display: flex; align-items: center; justify-content: space-between; font-size: var(--text-xs); font-weight: 700;">
          <span>Langkah ${currentStepIdx + 1} dari ${totalSteps}</span>
          <span style="color: var(--color-primary);">${progressPct}% Selesai</span>
        </div>
        <div class="quiz-progress-track" role="progressbar" aria-valuenow="${progressPct}" aria-valuemin="0" aria-valuemax="100">
          <div class="quiz-progress-fill" style="width: ${progressPct}%;"></div>
        </div>
        <div class="quiz-steps-list">
          ${QUIZ_QUESTIONS.map(
            (q, i) => `
              <span class="quiz-step-label ${i === currentStepIdx ? 'is-current' : i < currentStepIdx ? 'is-done' : ''}">
                ${i + 1}. ${escapeHtml(q.stepLabel)}
              </span>
            `
          ).join('')}
        </div>
      </div>

      <div class="quiz-card">
        <h2 class="font-display" style="font-size: 1.45rem; color: var(--color-text-main);">
          ${escapeHtml(currentQ.title)}
        </h2>
        <p style="font-size: var(--text-sm); color: var(--color-text-muted); margin-top: 0.35rem;">
          ${escapeHtml(currentQ.subtitle)}
        </p>

        ${stepBodyHtml}

        <div class="quiz-footer">
          <button
            type="button"
            class="btn btn-outline-neutral"
            id="quiz-prev-btn"
            ${currentStepIdx === 0 ? 'disabled' : ''}
          >
            ← Sebelumnya
          </button>
          <button type="button" class="btn btn-primary" id="quiz-next-btn">
            ${currentStepIdx === totalSteps - 1 ? 'Lihat Rekomendasi Kulit Saya →' : 'Lanjutkan →'}
          </button>
        </div>
      </div>
    </div>
  `;

  // Event listeners untuk langkah aktif
  container.querySelectorAll('[data-quiz-option]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const value = btn.getAttribute('data-quiz-option');
      const field = currentQ.type === 'texture_safety' ? 'texturePref' : currentQ.id;
      store.saveQuizState((prev) => ({
        ...prev,
        answers: { ...prev.answers, [field]: value },
      }));
    });
  });

  const pregToggle = container.querySelector('#quiz-pregnancy-toggle');
  if (pregToggle) {
    pregToggle.addEventListener('change', (e) => {
      store.saveQuizState((prev) => ({
        ...prev,
        answers: { ...prev.answers, pregnancySafeOnly: e.target.checked },
      }));
    });
  }

  const nameInput = container.querySelector('#quiz-client-name');
  if (nameInput) {
    nameInput.addEventListener('input', (e) => {
      store.saveQuizState((prev) => ({
        ...prev,
        answers: { ...prev.answers, clientName: e.target.value.slice(0, 60) },
      }), true);
    });
  }

  const sunSelect = container.querySelector('#quiz-sun-exposure');
  if (sunSelect) {
    sunSelect.addEventListener('change', (e) => {
      store.saveQuizState((prev) => ({
        ...prev,
        answers: { ...prev.answers, sunExposure: e.target.value },
      }), true);
    });
  }

  container.querySelector('#quiz-prev-btn')?.addEventListener('click', () => {
    store.saveQuizState((prev) => ({
      ...prev,
      stepIndex: Math.max(0, prev.stepIndex - 1),
    }));
  });

  container.querySelector('#quiz-next-btn')?.addEventListener('click', () => {
    if (currentStepIdx === totalSteps - 1) {
      store.saveQuizState((prev) => ({ ...prev, completed: true }));
      showToast('Analisis kulit selesai! Rekomendasi personal telah disiapkan.', 'success');
    } else {
      store.saveQuizState((prev) => ({
        ...prev,
        stepIndex: Math.min(totalSteps - 1, prev.stepIndex + 1),
      }));
    }
  });
};
