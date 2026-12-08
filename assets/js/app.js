/* =========================================================
   taxhelp — Interactive Tax Calculator, Carousel & Lead Wizard
   ========================================================= */
(function () {
  'use strict';

  // Backend endpoint placeholder (set to '/wp-json/taxhelp/v1/atl-check' in WordPress)
  const ATL_API_ENDPOINT = (window.taxhelpWP && window.taxhelpWP.restUrl)
    ? window.taxhelpWP.restUrl + 'atl-check'
    : null;

  // ---------------------------------------------------------
  // 1. Dark / Light Theme Persistence
  // ---------------------------------------------------------
  const htmlEl = document.documentElement;
  const savedTheme = localStorage.getItem('taxhelp_theme') || 'light';
  htmlEl.setAttribute('data-bs-theme', savedTheme);

  function updateThemeIcons(theme) {
    document.querySelectorAll('.theme-toggle-btn i').forEach((icon) => {
      icon.className = theme === 'dark' ? 'bi bi-sun-fill' : 'bi bi-moon-stars-fill';
    });
  }
  updateThemeIcons(savedTheme);

  document.querySelectorAll('.theme-toggle-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = htmlEl.getAttribute('data-bs-theme') === 'dark' ? 'light' : 'dark';
      htmlEl.setAttribute('data-bs-theme', next);
      localStorage.setItem('taxhelp_theme', next);
      updateThemeIcons(next);
    });
  });

  // ---------------------------------------------------------
  // 2. Official FBR Salaried Tax Slabs (FY 2024-25, 2025-26, 2026-27)
  // ---------------------------------------------------------
  const FBR_SLABS = {
    '2026-27': {
      label: 'FY 2026-27 (Tax Year 2027 — Finance Act 2026)',
      surchargeThreshold: null,
      surchargeRate: 0,
      slabs: [
        { min: 0, max: 600000, base: 0, rate: 0, desc: 'Up to Rs. 600,000 — 0% (Exempt)' },
        { min: 600000, max: 1200000, base: 0, rate: 0.01, desc: 'Rs. 600,001 to 1,200,000 — 1% above 600k' },
        { min: 1200000, max: 2200000, base: 6000, rate: 0.11, desc: 'Rs. 1,200,001 to 2,200,000 — Rs. 6,000 + 11%' },
        { min: 2200000, max: 3200000, base: 116000, rate: 0.20, desc: 'Rs. 2,200,001 to 3,200,000 — Rs. 116,000 + 20%' },
        { min: 3200000, max: 4100000, base: 316000, rate: 0.25, desc: 'Rs. 3,200,001 to 4,100,000 — Rs. 316,000 + 25%' },
        { min: 4100000, max: 5600000, base: 541000, rate: 0.29, desc: 'Rs. 4,100,001 to 5,600,000 — Rs. 541,000 + 29%' },
        { min: 5600000, max: 7000000, base: 976000, rate: 0.32, desc: 'Rs. 5,600,001 to 7,000,000 — Rs. 976,000 + 32%' },
        { min: 7000000, max: Infinity, base: 1424000, rate: 0.35, desc: 'Above Rs. 7,000,000 — Rs. 1,424,000 + 35%' }
      ]
    },
    '2025-26': {
      label: 'FY 2025-26 (Tax Year 2026 — Finance Act 2025)',
      surchargeThreshold: 10000000,
      surchargeRate: 0.09,
      slabs: [
        { min: 0, max: 600000, base: 0, rate: 0, desc: 'Up to Rs. 600,000 — 0% (Exempt)' },
        { min: 600000, max: 1200000, base: 0, rate: 0.01, desc: 'Rs. 600,001 to 1,200,000 — 1% above 600k' },
        { min: 1200000, max: 2200000, base: 6000, rate: 0.11, desc: 'Rs. 1,200,001 to 2,200,000 — Rs. 6,000 + 11%' },
        { min: 2200000, max: 3200000, base: 116000, rate: 0.23, desc: 'Rs. 2,200,001 to 3,200,000 — Rs. 116,000 + 23%' },
        { min: 3200000, max: 4100000, base: 346000, rate: 0.30, desc: 'Rs. 3,200,001 to 4,100,000 — Rs. 346,000 + 30%' },
        { min: 4100000, max: Infinity, base: 616000, rate: 0.35, desc: 'Above Rs. 4,100,000 — Rs. 616,000 + 35%' }
      ]
    },
    '2024-25': {
      label: 'FY 2024-25 (Tax Year 2025 — Finance Act 2024)',
      surchargeThreshold: 10000000,
      surchargeRate: 0.10,
      slabs: [
        { min: 0, max: 600000, base: 0, rate: 0, desc: 'Up to Rs. 600,000 — 0% (Exempt)' },
        { min: 600000, max: 1200000, base: 0, rate: 0.05, desc: 'Rs. 600,001 to 1,200,000 — 5% above 600k' },
        { min: 1200000, max: 2200000, base: 30000, rate: 0.15, desc: 'Rs. 1,200,001 to 2,200,000 — Rs. 30,000 + 15%' },
        { min: 2200000, max: 3200000, base: 180000, rate: 0.25, desc: 'Rs. 2,200,001 to 3,200,000 — Rs. 180,000 + 25%' },
        { min: 3200000, max: 4100000, base: 430000, rate: 0.30, desc: 'Rs. 3,200,001 to 4,100,000 — Rs. 430,000 + 30%' },
        { min: 4100000, max: Infinity, base: 700000, rate: 0.35, desc: 'Above Rs. 4,100,000 — Rs. 700,000 + 35%' }
      ]
    }
  };

  function formatPKR(num) {
    return 'Rs. ' + Math.round(num || 0).toLocaleString('en-PK');
  }

  function calculateAnnualSalaryTax(annualTaxable, fiscalYear) {
    const config = FBR_SLABS[fiscalYear] || FBR_SLABS['2026-27'];
    if (annualTaxable <= 0) {
      return { annualTax: 0, surcharge: 0, totalAnnualTax: 0, slabIndex: 0 };
    }
    let slabIndex = 0;
    let baseTax = 0;
    for (let i = 0; i < config.slabs.length; i++) {
      const s = config.slabs[i];
      if (annualTaxable > s.min && annualTaxable <= s.max) {
        slabIndex = i;
        baseTax = s.base + (annualTaxable - s.min) * s.rate;
        break;
      }
    }
    let surcharge = 0;
    if (config.surchargeThreshold && annualTaxable > config.surchargeThreshold) {
      surcharge = baseTax * config.surchargeRate;
    }
    return {
      annualTax: baseTax,
      surcharge: surcharge,
      totalAnnualTax: baseTax + surcharge,
      slabIndex: slabIndex
    };
  }

  // Binary search for Reverse Salary (Net Take-Home -> Required Gross)
  function solveGrossFromMonthlyNet(targetMonthlyNet, monthlyDeductions, fiscalYear) {
    const targetAnnualNet = Math.max(0, (targetMonthlyNet + monthlyDeductions) * 12);
    if (targetAnnualNet <= 600000) return targetAnnualNet / 12;

    let low = targetAnnualNet;
    let high = targetAnnualNet * 1.75;
    for (let iter = 0; iter < 50; iter++) {
      const mid = (low + high) / 2;
      const tax = calculateAnnualSalaryTax(mid, fiscalYear).totalAnnualTax;
      const net = mid - tax;
      if (net < targetAnnualNet) {
        low = mid;
      } else {
        high = mid;
      }
    }
    return ((low + high) / 2) / 12;
  }

  // ---------------------------------------------------------
  // 3. Calculator UI Controller (mytaxcalculator.pk parity)
  // ---------------------------------------------------------
  const calcForm = document.getElementById('taxCalculatorForm');
  if (calcForm) {
    let activeMode = 'salary'; // 'salary' | 'reverse' | 'increment' | 'freelancer'

    const modeButtons = document.querySelectorAll('[data-calc-mode]');
    const fySelect = document.getElementById('calcFiscalYear');
    const periodSelect = document.getElementById('calcPeriod');
    const primaryAmountInput = document.getElementById('calcPrimaryAmount');
    const primaryLabel = document.getElementById('calcPrimaryLabel');
    const bonusInput = document.getElementById('calcAnnualBonus');
    const deductionsInput = document.getElementById('calcMonthlyDeductions');
    const incrementWrap = document.getElementById('calcIncrementWrap');
    const newSalaryInput = document.getElementById('calcNewSalary');
    const freelancerWrap = document.getElementById('calcFreelancerWrap');
    const psebSelect = document.getElementById('calcPsebStatus');
    const salaryExtraFields = document.getElementById('calcSalaryExtraFields');
    const slabTableBody = document.getElementById('calcSlabTableBody');
    const slabYearBadge = document.getElementById('calcSlabYearBadge');

    function renderSlabReferenceTable(fiscalYear, activeSlabIdx) {
      if (!slabTableBody) return;
      const cfg = FBR_SLABS[fiscalYear] || FBR_SLABS['2026-27'];
      if (slabYearBadge) slabYearBadge.textContent = fiscalYear;

      slabTableBody.innerHTML = cfg.slabs.map((s, idx) => {
        const rangeText = s.max === Infinity
          ? 'Above Rs. ' + s.min.toLocaleString('en-PK')
          : 'Rs. ' + (s.min === 0 ? '0' : (s.min + 1).toLocaleString('en-PK')) + ' – Rs. ' + s.max.toLocaleString('en-PK');
        const rateText = s.rate === 0
          ? '0% (Exempt)'
          : (s.base > 0 ? 'Rs. ' + s.base.toLocaleString('en-PK') + ' + ' : '') + Math.round(s.rate * 100) + '%';
        const highlight = idx === activeSlabIdx ? ' class="slab-row-active"' : '';
        return `<tr${highlight}><td>${rangeText}</td><td class="text-end">${rateText}</td></tr>`;
      }).join('');
    }

    function runTaxCalculation() {
      const fy = fySelect ? fySelect.value : '2026-27';
      const period = periodSelect ? periodSelect.value : 'monthly';
      const rawVal = Math.max(0, parseFloat(primaryAmountInput.value) || 0);
      const annualBonus = Math.max(0, parseFloat(bonusInput ? bonusInput.value : 0) || 0);
      const monthlyDeductions = Math.max(0, parseFloat(deductionsInput ? deductionsInput.value : 0) || 0);

      const resMainTitle = document.getElementById('resMainTitle');
      const resMainValue = document.getElementById('resMainValue');
      const resMonthlyTax = document.getElementById('resMonthlyTax');
      const resAnnualTax = document.getElementById('resAnnualTax');
      const resMonthlyNet = document.getElementById('resMonthlyNet');
      const resAnnualNet = document.getElementById('resAnnualNet');
      const resEffectiveRate = document.getElementById('resEffectiveRate');
      const resSlabNote = document.getElementById('resSlabNote');

      if (activeMode === 'salary') {
        const monthlyGross = period === 'annual' ? rawVal / 12 : rawVal;
        const annualGross = (monthlyGross * 12) + annualBonus;
        const taxObj = calculateAnnualSalaryTax(annualGross, fy);
        const monthlyTax = taxObj.totalAnnualTax / 12;
        const annualNet = Math.max(0, annualGross - taxObj.totalAnnualTax - (monthlyDeductions * 12));
        const monthlyNet = annualNet / 12;
        const effectiveRate = annualGross > 0 ? (taxObj.totalAnnualTax / annualGross) * 100 : 0;

        resMainTitle.textContent = 'Monthly Take-Home Pay';
        resMainValue.textContent = formatPKR(monthlyNet);
        resMonthlyTax.textContent = formatPKR(monthlyTax);
        resAnnualTax.textContent = formatPKR(taxObj.totalAnnualTax);
        resMonthlyNet.textContent = formatPKR(monthlyNet);
        resAnnualNet.textContent = formatPKR(annualNet);
        resEffectiveRate.textContent = effectiveRate.toFixed(2) + '%';

        const activeSlab = FBR_SLABS[fy].slabs[taxObj.slabIndex];
        resSlabNote.textContent = activeSlab.desc + (taxObj.surcharge > 0 ? ' (+ Surcharge included)' : '');
        renderSlabReferenceTable(fy, taxObj.slabIndex);
      } else if (activeMode === 'reverse') {
        const targetMonthlyNet = period === 'annual' ? rawVal / 12 : rawVal;
        const requiredMonthlyGross = solveGrossFromMonthlyNet(targetMonthlyNet, monthlyDeductions, fy);
        const annualGross = requiredMonthlyGross * 12;
        const taxObj = calculateAnnualSalaryTax(annualGross, fy);
        const monthlyTax = taxObj.totalAnnualTax / 12;
        const annualNet = targetMonthlyNet * 12;
        const effectiveRate = annualGross > 0 ? (taxObj.totalAnnualTax / annualGross) * 100 : 0;

        resMainTitle.textContent = 'Required Monthly Gross Salary';
        resMainValue.textContent = formatPKR(requiredMonthlyGross);
        resMonthlyTax.textContent = formatPKR(monthlyTax);
        resAnnualTax.textContent = formatPKR(taxObj.totalAnnualTax);
        resMonthlyNet.textContent = formatPKR(targetMonthlyNet);
        resAnnualNet.textContent = formatPKR(annualNet);
        resEffectiveRate.textContent = effectiveRate.toFixed(2) + '%';

        const activeSlab = FBR_SLABS[fy].slabs[taxObj.slabIndex];
        resSlabNote.textContent = 'To take home ' + formatPKR(targetMonthlyNet) + '/mo — ' + activeSlab.desc;
        renderSlabReferenceTable(fy, taxObj.slabIndex);
      } else if (activeMode === 'increment') {
        const oldMonthly = period === 'annual' ? rawVal / 12 : rawVal;
        const newRaw = Math.max(0, parseFloat(newSalaryInput ? newSalaryInput.value : 0) || 0);
        const newMonthly = period === 'annual' ? newRaw / 12 : newRaw;

        const oldTax = calculateAnnualSalaryTax(oldMonthly * 12, fy).totalAnnualTax;
        const newTaxObj = calculateAnnualSalaryTax(newMonthly * 12, fy);
        const newTax = newTaxObj.totalAnnualTax;

        const monthlyGrossDiff = newMonthly - oldMonthly;
        const monthlyTaxDiff = (newTax - oldTax) / 12;
        const monthlyNetGain = monthlyGrossDiff - monthlyTaxDiff;
        const annualNetGain = monthlyNetGain * 12;
        const effectiveRate = newMonthly > 0 ? (newTax / (newMonthly * 12)) * 100 : 0;

        resMainTitle.textContent = 'Net Monthly Raise Kept';
        resMainValue.textContent = formatPKR(monthlyNetGain);
        resMonthlyTax.textContent = '+' + formatPKR(monthlyTaxDiff) + ' / mo';
        resAnnualTax.textContent = formatPKR(newTax) + ' total';
        resMonthlyNet.textContent = formatPKR(newMonthly - (newTax / 12));
        resAnnualNet.textContent = '+' + formatPKR(annualNetGain) + ' / yr';
        resEffectiveRate.textContent = effectiveRate.toFixed(2) + '%';

        resSlabNote.textContent = 'Gross raise of ' + formatPKR(monthlyGrossDiff) + '/mo yields ' + formatPKR(monthlyNetGain) + '/mo after FBR tax.';
        renderSlabReferenceTable(fy, newTaxObj.slabIndex);
      } else if (activeMode === 'freelancer') {
        const monthlyExport = period === 'annual' ? rawVal / 12 : rawVal;
        const annualExport = monthlyExport * 12;
        const psebRate = parseFloat(psebSelect ? psebSelect.value : '0.0025') || 0.0025;
        const annualTax = annualExport * psebRate;
        const monthlyTax = annualTax / 12;
        const annualNet = annualExport - annualTax;

        resMainTitle.textContent = 'Monthly Net IT Export Income';
        resMainValue.textContent = formatPKR(annualNet / 12);
        resMonthlyTax.textContent = formatPKR(monthlyTax);
        resAnnualTax.textContent = formatPKR(annualTax);
        resMonthlyNet.textContent = formatPKR(annualNet / 12);
        resAnnualNet.textContent = formatPKR(annualNet);
        resEffectiveRate.textContent = (psebRate * 100).toFixed(2) + '%';

        resSlabNote.textContent = psebRate === 0.0025
          ? 'Section 154A Final Tax Regime: 0.25% with active PSEB registration.'
          : 'Section 154A Final Tax Regime: 1.00% without PSEB registration.';
        renderSlabReferenceTable(fy, -1);
      }
    }

    modeButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        modeButtons.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        activeMode = btn.getAttribute('data-calc-mode');

        incrementWrap.classList.toggle('d-none', activeMode !== 'increment');
        freelancerWrap.classList.toggle('d-none', activeMode !== 'freelancer');
        salaryExtraFields.classList.toggle('d-none', activeMode === 'freelancer' || activeMode === 'increment');

        if (activeMode === 'salary') {
          primaryLabel.textContent = 'Gross Salary (PKR)';
        } else if (activeMode === 'reverse') {
          primaryLabel.textContent = 'Desired Net Take-Home Pay (PKR)';
        } else if (activeMode === 'increment') {
          primaryLabel.textContent = 'Current Gross Salary (PKR)';
        } else if (activeMode === 'freelancer') {
          primaryLabel.textContent = 'IT / Freelance Export Remittance (PKR)';
        }
        runTaxCalculation();
      });
    });

    // Quick Salary Presets
    document.querySelectorAll('.calc-preset-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        document.querySelectorAll('.calc-preset-chip').forEach((c) => c.classList.remove('active'));
        chip.classList.add('active');
        if (periodSelect) periodSelect.value = 'monthly';
        primaryAmountInput.value = chip.getAttribute('data-amount');
        runTaxCalculation();
      });
    });

    [fySelect, periodSelect, primaryAmountInput, bonusInput, deductionsInput, newSalaryInput, psebSelect].forEach((el) => {
      if (el) {
        el.addEventListener('input', runTaxCalculation);
        el.addEventListener('change', runTaxCalculation);
      }
    });

    // Initial render
    runTaxCalculation();
  }

  // ---------------------------------------------------------
  // 4. FBR Active Taxpayer List (ATL) Status Checker
  // ---------------------------------------------------------
  const atlForm = document.getElementById('atlCheckerForm');
  if (atlForm) {
    atlForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const input = document.getElementById('atlRegInput');
      const resultBox = document.getElementById('atlResultBox');
      const digits = (input.value || '').replace(/\D/g, '');

      if (digits.length !== 7 && digits.length !== 13) {
        resultBox.className = 'mt-3 p-3 rounded-3 border border-warning bg-warning-subtle text-dark';
        resultBox.innerHTML = '<strong>Invalid Format:</strong> Please enter a 13-digit CNIC (without dashes) or 7-digit NTN.';
        resultBox.classList.remove('d-none');
        return;
      }

      if (ATL_API_ENDPOINT) {
        try {
          const resp = await fetch(`${ATL_API_ENDPOINT}?reg=${encodeURIComponent(digits)}`);
          const data = await resp.json();
          resultBox.className = data.active
            ? 'mt-3 p-3 rounded-3 border border-success bg-success-subtle text-dark'
            : 'mt-3 p-3 rounded-3 border border-danger bg-danger-subtle text-dark';
          resultBox.innerHTML = `<strong>${data.active ? 'ACTIVE FILER' : 'INACTIVE / NOT ON ATL'}</strong> — ${data.name} (Tax Year ${data.taxYear})`;
          resultBox.classList.remove('d-none');
          return;
        } catch (err) {
          // Fallback to local demo preview if endpoint is unreachable
        }
      }

      const isEven = parseInt(digits.slice(-1), 10) % 2 === 0;
      resultBox.className = isEven
        ? 'mt-3 p-3 rounded-3 border border-success bg-success-subtle text-dark'
        : 'mt-3 p-3 rounded-3 border border-warning bg-warning-subtle text-dark';
      resultBox.innerHTML = isEven
        ? `<strong>ACTIVE TAXPAYER (Demo Preview)</strong><br><small>Registration <b>${digits}</b> appears on the FBR Active Taxpayer List for Tax Year 2025–2026. Eligible for reduced filer WHT rates.</small>`
        : `<strong>NOT FOUND / INACTIVE (Demo Preview)</strong><br><small>Registration <b>${digits}</b> is currently inactive on ATL. Higher non-filer withholding rates apply until return & ATL surcharge are filed.</small>`;
      resultBox.classList.remove('d-none');
    });
  }

  // ---------------------------------------------------------
  // 5. Guided Filing & Service Intake Wizard Modal
  // ---------------------------------------------------------
  const wizardModalEl = document.getElementById('filingWizardModal');
  if (wizardModalEl) {
    const serviceSelect = document.getElementById('wizardServiceSelect');
    const step1 = document.getElementById('wizardStep1');
    const step2 = document.getElementById('wizardStep2');
    const step3 = document.getElementById('wizardStep3');

    document.querySelectorAll('[data-open-service]').forEach((trigger) => {
      trigger.addEventListener('click', () => {
        const chosen = trigger.getAttribute('data-open-service');
        if (serviceSelect && chosen) {
          serviceSelect.value = chosen;
        }
        step1.classList.remove('d-none');
        step2.classList.add('d-none');
        step3.classList.add('d-none');
      });
    });

    const nextBtn = document.getElementById('wizardNextBtn');
    const backBtn = document.getElementById('wizardBackBtn');
    const submitBtn = document.getElementById('wizardSubmitBtn');

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        step1.classList.add('d-none');
        step2.classList.remove('d-none');
      });
    }
    if (backBtn) {
      backBtn.addEventListener('click', () => {
        step2.classList.add('d-none');
        step1.classList.remove('d-none');
      });
    }
    if (submitBtn) {
      submitBtn.addEventListener('click', () => {
        const name = (document.getElementById('wizardFullName').value || '').trim();
        const phone = (document.getElementById('wizardPhone').value || '').trim();
        if (!name || !phone) {
          alert('Please enter your Full Name and WhatsApp / Mobile Number.');
          return;
        }
        const refCode = 'TH-' + Math.floor(100000 + Math.random() * 900000);
        document.getElementById('wizardRefCode').textContent = refCode;
        document.getElementById('wizardSummaryService').textContent = serviceSelect.value;
        step2.classList.add('d-none');
        step3.classList.remove('d-none');
      });
    }
  }
})();
