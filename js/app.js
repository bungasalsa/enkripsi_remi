(() => {
  'use strict';

  /**
   * ============================================================
   * KRIPTOGRAFI KARTU REMI — CORE LOGIC & INTERACTIVE UI
   * ============================================================
   */

  const VALID_SYMBOLS = ['S', 'H', 'K', 'W', 'J', 'Q'];
  const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

  const SYMBOL_META = {
    S: { name: 'Sekop', icon: '♠', colorClass: 'text-slate-900' },
    H: { name: 'Hati', icon: '♥', colorClass: 'text-crimson-600' },
    K: { name: 'Keriting', icon: '♣', colorClass: 'text-slate-900' },
    W: { name: 'Wajik', icon: '♦', colorClass: 'text-crimson-600' },
    J: { name: 'Jack', icon: 'J', colorClass: 'text-amber-600' },
    Q: { name: 'Queen', icon: 'Q', colorClass: 'text-amber-600' },
  };

  // Application State (starts at Step 1 so user follows 1 -> 2 -> 3)
  const state = {
    mode: 'encrypt', // 'encrypt' | 'decrypt'
    mainKey: '',
    shiftKey: '',
    finalKey: '',
    isMainKeyValid: false,
    isKeyValid: false,
    validShiftSymbols: [], // e.g. ['K', 'W', 'J', 'Q']
    shiftNotice: '',
    table: [],       // Array of 30 objects: { index, symbol, number, code, char, shiftValue }
    shiftMap: {},    // { K: 1, W: 2, J: 3, Q: 4 }
    shifts: [],      // [1, 2, 3, 1, 2]
    lastOutput: '',
  };

  // DOM Elements — Sequential Key Builder
  const elMainKey = document.getElementById('input-main-key');
  const elShiftKey = document.getElementById('input-shift-key');
  const elOutputFinalKey = document.getElementById('output-final-key');
  const elBtnCopyKey = document.getElementById('btn-copy-key');
  const elBtnResetKey = document.getElementById('btn-reset-key');
  const elBtnClearMain = document.getElementById('btn-clear-main');
  const elBtnBackspaceMain = document.getElementById('btn-backspace-main');
  const elBtnClearShift = document.getElementById('btn-clear-shift');
  const elBtnBackspaceShift = document.getElementById('btn-backspace-shift');

  const elStepper1 = document.getElementById('stepper-1');
  const elStepper2 = document.getElementById('stepper-2');
  const elStepper3 = document.getElementById('stepper-3');
  const elStepperDot1 = document.getElementById('stepper-dot-1');
  const elStepperDot2 = document.getElementById('stepper-dot-2');
  const elStepperDot3 = document.getElementById('stepper-dot-3');

  const elCardStep1 = document.getElementById('card-step-1');
  const elCardStep2 = document.getElementById('card-step-2');
  const elCardStep3 = document.getElementById('card-step-3');
  const elBadgeStep1 = document.getElementById('badge-step-1');
  const elBadgeStep2 = document.getElementById('badge-step-2');
  const elBadgeStep3 = document.getElementById('badge-step-3');
  const elStatusStep1 = document.getElementById('status-step-1');
  const elStatusStep2 = document.getElementById('status-step-2');
  const elStatusStep3 = document.getElementById('status-step-3');

  const elMainSymbolPicker = document.getElementById('main-symbol-picker');
  const elShiftLockedNotice = document.getElementById('shift-locked-notice');
  const elShiftUnlockedBody = document.getElementById('shift-unlocked-body');
  const elShiftSymbolPicker = document.getElementById('shift-symbol-picker');
  const elFinalKeyBreakdown = document.getElementById('final-key-breakdown');

  const elMainKeyFeedback = document.getElementById('main-key-feedback');
  const elShiftKeyFeedback = document.getElementById('shift-key-feedback');
  const elFinalKeyFeedback = document.getElementById('final-key-feedback');

  const elShiftInfoBar = document.getElementById('shift-info-bar');
  const elShiftMapBadges = document.getElementById('shift-map-badges');
  const elShiftSeqBadge = document.getElementById('shift-seq-badge');

  const elTabEncrypt = document.getElementById('tab-encrypt');
  const elTabDecrypt = document.getElementById('tab-decrypt');
  const elBtnSwap = document.getElementById('btn-swap-mode');
  const elSwapLabel = document.getElementById('swap-btn-label');

  const elInputLabel = document.getElementById('input-label');
  const elOutputLabel = document.getElementById('output-label');
  const elTextInput = document.getElementById('text-input');
  const elTextOutput = document.getElementById('text-output');
  const elInputNotice = document.getElementById('input-notice');
  const elProcessError = document.getElementById('process-error');
  const elOutputMeta = document.getElementById('output-meta');

  const elMatrixContainer = document.getElementById('matrix-container');
  const elStepsTbody = document.getElementById('steps-tbody');
  const elThInput = document.getElementById('th-input');
  const elThShift = document.getElementById('th-shift');
  const elThOutput = document.getElementById('th-output');

  const elToast = document.getElementById('toast');
  const elToastMessage = document.getElementById('toast-message');
  let toastTimer = null;
  let toastHideTimer = null;

  /**
   * Show temporary toast notification
   */
  function showToast(message) {
    clearTimeout(toastTimer);
    clearTimeout(toastHideTimer);
    elToastMessage.textContent = message;
    elToast.classList.remove('hidden');
    requestAnimationFrame(() => {
      elToast.classList.remove('translate-y-2', 'opacity-0');
      elToast.classList.add('translate-y-0', 'opacity-100');
    });
    toastTimer = setTimeout(() => {
      elToast.classList.add('translate-y-2', 'opacity-0');
      elToast.classList.remove('translate-y-0', 'opacity-100');
      toastHideTimer = setTimeout(() => elToast.classList.add('hidden'), 300);
    }, 2200);
  }

  /**
   * Combine 6-char mainKey and 5-char shiftKey into 11-char finalKey (interleaved).
   */
  function combineKeys(mainKey, shiftKey) {
    let result = '';
    for (let i = 0; i < 6; i++) {
      if (i < mainKey.length) {
        result += mainKey[i];
      } else {
        break;
      }
      if (i < 5 && i < shiftKey.length) {
        result += shiftKey[i];
      } else {
        break;
      }
    }
    return result;
  }

  /**
   * Styling helper for stepper pills, step cards, badges, status pills, and inline feedback
   */
  function applyStepStyle(stepNum, status, statusText, feedbackText, feedbackTone) {
    const stepper = [elStepper1, elStepper2, elStepper3][stepNum - 1];
    const dot = [elStepperDot1, elStepperDot2, elStepperDot3][stepNum - 1];
    const card = [elCardStep1, elCardStep2, elCardStep3][stepNum - 1];
    const badge = [elBadgeStep1, elBadgeStep2, elBadgeStep3][stepNum - 1];
    const pill = [elStatusStep1, elStatusStep2, elStatusStep3][stepNum - 1];
    const feedback = [elMainKeyFeedback, elShiftKeyFeedback, elFinalKeyFeedback][stepNum - 1];

    if (status === 'done') {
      stepper.className = 'inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 transition';
      dot.className = 'w-4 h-4 rounded-full bg-emerald-600 text-white text-[10px] font-bold flex items-center justify-center';
      dot.textContent = '✓';
      card.className = 'rounded-2xl bg-emerald-50/30 border border-emerald-200 p-4 flex flex-col justify-between gap-3 transition';
      badge.className = 'w-6 h-6 rounded-lg bg-emerald-600 text-white text-xs font-bold flex items-center justify-center shrink-0';
      badge.textContent = '✓';
      pill.className = 'text-[11px] font-semibold px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 border border-emerald-200';
    } else if (status === 'active') {
      const isAmber = stepNum === 2;
      stepper.className = isAmber
        ? 'inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-50 border border-amber-300 text-amber-800 transition'
        : 'inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-crimson-50 border border-crimson-200 text-crimson-700 transition';
      dot.className = isAmber
        ? 'w-4 h-4 rounded-full bg-amber-500 text-white text-[10px] font-bold flex items-center justify-center'
        : 'w-4 h-4 rounded-full bg-crimson-600 text-white text-[10px] font-bold flex items-center justify-center';
      dot.textContent = String(stepNum);
      card.className = isAmber
        ? 'rounded-2xl bg-white border border-amber-300 ring-2 ring-amber-500/15 shadow-sm p-4 flex flex-col justify-between gap-3 transition'
        : 'rounded-2xl bg-white border border-crimson-300 ring-2 ring-crimson-500/15 shadow-sm p-4 flex flex-col justify-between gap-3 transition';
      badge.className = isAmber
        ? 'w-6 h-6 rounded-lg bg-amber-500 text-white text-xs font-bold flex items-center justify-center shrink-0'
        : 'w-6 h-6 rounded-lg bg-crimson-600 text-white text-xs font-bold flex items-center justify-center shrink-0';
      badge.textContent = String(stepNum);
      pill.className = isAmber
        ? 'text-[11px] font-semibold px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200'
        : 'text-[11px] font-semibold px-2 py-0.5 rounded-md bg-crimson-50 text-crimson-700 border border-crimson-200';
    } else {
      // locked or waiting
      stepper.className = 'inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-100 border border-slate-200 text-slate-500 transition';
      dot.className = 'w-4 h-4 rounded-full bg-slate-200 text-slate-500 text-[10px] font-bold flex items-center justify-center';
      dot.textContent = String(stepNum);
      card.className = 'rounded-2xl bg-slate-50/80 border border-slate-200 p-4 flex flex-col justify-between gap-3 opacity-85 transition';
      badge.className = 'w-6 h-6 rounded-lg bg-slate-200 text-slate-500 text-xs font-bold flex items-center justify-center shrink-0';
      badge.textContent = String(stepNum);
      pill.className = 'text-[11px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-500 border border-slate-200';
    }

    pill.textContent = statusText;
    feedback.textContent = feedbackText;

    if (feedbackTone === 'error') {
      feedback.className = 'text-[11px] leading-relaxed rounded-lg px-2.5 py-2 bg-crimson-50 border border-crimson-200 text-crimson-700';
    } else if (feedbackTone === 'warning') {
      feedback.className = 'text-[11px] leading-relaxed rounded-lg px-2.5 py-2 bg-amber-50 border border-amber-200 text-amber-800';
    } else if (feedbackTone === 'success') {
      feedback.className = 'text-[11px] leading-relaxed rounded-lg px-2.5 py-2 bg-emerald-50 border border-emerald-200 text-emerald-800';
    } else {
      feedback.className = 'text-[11px] leading-relaxed rounded-lg px-2.5 py-2 bg-slate-50 border border-slate-200 text-slate-600';
    }
  }

  /**
   * Render interactive 6-symbol buttons for Step 1 (Kunci Utama)
   */
  function renderMainSymbolPicker() {
    const current = state.mainKey.toUpperCase();
    elMainSymbolPicker.innerHTML = VALID_SYMBOLS.map((sym) => {
      const meta = SYMBOL_META[sym];
      const isUsed = current.includes(sym);
      const btnClass = isUsed
        ? 'py-1.5 rounded-lg bg-slate-100 border border-slate-200 text-slate-400 cursor-not-allowed line-through opacity-60'
        : 'py-1.5 rounded-lg bg-white hover:bg-slate-50 border border-slate-300 hover:border-crimson-400 shadow-sm cursor-pointer active:scale-95';

      return `
        <button
          type="button"
          data-main-sym="${sym}"
          ${isUsed ? 'disabled' : ''}
          class="${btnClass} font-mono text-xs font-bold flex items-center justify-center gap-0.5 transition"
          title="${meta.name} (${sym})"
        >
          <span class="${isUsed ? 'text-slate-400' : meta.colorClass}">${sym}${meta.icon !== sym ? meta.icon : ''}</span>
        </button>
      `;
    }).join('');
  }

  /**
   * Render interactive 4-symbol buttons for Step 2 (derived strictly from Kunci Utama slots 26..29)
   */
  function renderShiftSymbolPicker() {
    if (!state.isMainKeyValid) {
      elShiftSymbolPicker.innerHTML = '';
      return;
    }
    const isFull = state.shiftKey.length >= 5;
    elShiftSymbolPicker.innerHTML = state.validShiftSymbols.map((sym) => {
      const meta = SYMBOL_META[sym];
      const val = state.shiftMap[sym];
      const btnClass = isFull
        ? 'py-1.5 px-1 rounded-lg bg-slate-100 border border-slate-200 opacity-50 cursor-not-allowed'
        : 'py-1.5 px-1 rounded-lg bg-white hover:bg-amber-50 border border-slate-300 hover:border-amber-400 shadow-sm cursor-pointer active:scale-95';

      return `
        <button
          type="button"
          data-shift-sym="${sym}"
          ${isFull ? 'disabled' : ''}
          class="${btnClass} font-mono text-xs font-bold flex flex-col items-center justify-center transition"
          title="Tambah ${meta.name} (geser +${val})"
        >
          <span class="${meta.colorClass}">${sym}${meta.icon !== sym ? meta.icon : ''}</span>
          <span class="text-[10px] text-amber-700 font-semibold">+${val}</span>
        </button>
      `;
    }).join('');
  }

  /**
   * Render live 11-slot interleaved preview for Step 3 (Kunci Akhir)
   */
  function renderFinalKeyBreakdown() {
    const main = state.mainKey.toUpperCase();
    const shift = state.isMainKeyValid ? state.shiftKey.toUpperCase() : '';
    let html = '';

    for (let i = 0; i < 11; i++) {
      const isMainSlot = i % 2 === 0;
      const ch = isMainSlot ? (main[i / 2] || '') : (shift[(i - 1) / 2] || '');

      let slotClass = 'bg-slate-100 border-slate-200 text-slate-400';
      if (ch) {
        slotClass = isMainSlot
          ? 'bg-slate-200/80 border-slate-300 text-slate-900'
          : 'bg-amber-100 border-amber-300 text-amber-800';
      }

      html += `
        <div class="rounded-md border ${slotClass} py-1 text-center font-mono text-xs font-bold transition" title="Posisi ${i + 1} (${isMainSlot ? 'Kunci Utama' : 'Kunci Shifting'})">
          ${ch || '·'}
        </div>
      `;
    }
    elFinalKeyBreakdown.innerHTML = html;
  }

  /**
   * Reset cipher output when key steps are incomplete
   */
  function setCipherWaiting(metaMsg, tableMsg) {
    state.isKeyValid = false;
    state.lastOutput = '';
    state.shifts = [];
    state.finalKey = '';
    elOutputFinalKey.textContent = '—';
    elOutputFinalKey.className = 'w-full px-3.5 py-2.5 rounded-xl bg-slate-100 border border-slate-200 font-mono text-base font-bold tracking-widest uppercase text-slate-400 min-h-[46px] flex items-center';
    elBtnCopyKey.disabled = true;
    elShiftInfoBar.classList.add('hidden');
    elInputNotice.classList.add('hidden');
    elProcessError.classList.add('hidden');
    elTextOutput.textContent = '—';
    elOutputMeta.textContent = metaMsg;
    renderEmptySteps(tableMsg);
  }

  /**
   * Validate keys sequentially:
   * Step 1 (Kunci Utama) -> unlocks Step 2 (Kunci Shifting) -> auto-generates Step 3 (Kunci Akhir)
   */
  function validateAndBuildKey({ autoFocusStep2 = false } = {}) {
    const wasMainValid = state.isMainKeyValid;
    const main = state.mainKey.toUpperCase().replace(/[^A-Z]/g, '');
    state.mainKey = main;

    renderMainSymbolPicker();

    // ---- STEP 1: Validate Kunci Utama (6 unique symbols from {S, H, K, W, J, Q}) ----
    const mainChars = main.split('');
    const invalidMainChars = mainChars.filter((ch) => !VALID_SYMBOLS.includes(ch));
    const duplicateMainChars = mainChars.filter((ch, idx) => mainChars.indexOf(ch) !== idx);

    if (invalidMainChars.length > 0 || duplicateMainChars.length > 0 || main.length !== 6) {
      state.isMainKeyValid = false;
      state.validShiftSymbols = [];
      state.table = [];
      state.shiftMap = {};

      // Lock Step 2
      elShiftKey.disabled = true;
      elShiftLockedNotice.classList.remove('hidden');
      elShiftUnlockedBody.classList.add('hidden');
      renderShiftSymbolPicker();

      let mainFeedback = `Pilih ${6 - main.length} simbol lagi dari S, H, K, W, J, Q.`;
      let mainTone = 'neutral';
      if (invalidMainChars.length > 0) {
        mainFeedback = `Simbol "${[...new Set(invalidMainChars)].join(', ')}" tidak valid. Gunakan hanya S, H, K, W, J, Q.`;
        mainTone = 'error';
      } else if (duplicateMainChars.length > 0) {
        mainFeedback = `Simbol "${[...new Set(duplicateMainChars)].join(', ')}" tidak boleh duplikat. Setiap simbol harus unik.`;
        mainTone = 'error';
      }

      applyStepStyle(1, 'active', `${main.length}/6 Simbol`, mainFeedback, mainTone);
      applyStepStyle(2, 'locked', 'Terkunci', 'Menunggu Langkah 1 selesai agar 4 simbol geser dapat ditentukan.', 'neutral');
      applyStepStyle(3, 'locked', 'Menunggu', 'Kunci Akhir akan terbentuk otomatis setelah Langkah 1 & 2 selesai.', 'neutral');

      renderFinalKeyBreakdown();
      renderEmptyMatrix('Selesaikan Langkah 1 (Kunci Utama 6 simbol unik) untuk membentuk matriks 3 × 10.');
      setCipherWaiting(
        'Selesaikan Langkah 1 (Kunci Utama) untuk melanjutkan',
        'Menunggu Kunci Utama selesai ditentukan.'
      );
      return;
    }

    // ---- Step 1 VALID! Build 30-slot table & derive 4 valid shift symbols ----
    const table = [];
    for (let i = 0; i < 30; i++) {
      const symbol = main[i % 6];
      const number = (i % 10) + 1;
      table.push({
        index: i,
        symbol,
        number,
        code: `${symbol}${number}`,
        char: i < 26 ? ALPHABET[i] : null,
        shiftValue: i >= 26 ? (i - 25) : null, // 1, 2, 3, 4
      });
    }

    const shiftMap = {};
    const validShiftSymbols = [];
    for (let i = 26; i < 30; i++) {
      const sym = table[i].symbol;
      shiftMap[sym] = i - 25; // 1..4
      validShiftSymbols.push(sym);
    }

    state.isMainKeyValid = true;
    state.table = table;
    state.shiftMap = shiftMap;
    state.validShiftSymbols = validShiftSymbols;

    // Render matrix immediately so user can see slots #27-#30
    renderMatrix();

    // Unlock Step 2
    elShiftKey.disabled = false;
    elShiftLockedNotice.classList.add('hidden');
    elShiftUnlockedBody.classList.remove('hidden');

    // Ensure existing shiftKey is compatible with the derived 4 symbols
    const currentShift = state.shiftKey.toUpperCase().replace(/[^A-Z]/g, '');
    const hasIncompatibleShift = currentShift.split('').some((ch) => !validShiftSymbols.includes(ch));
    if (hasIncompatibleShift) {
      state.shiftKey = '';
      elShiftKey.value = '';
      state.shiftNotice = `Kunci Shifting direset karena 4 simbol geser dari Kunci Utama berubah menjadi: ${validShiftSymbols.join(', ')}.`;
    } else {
      state.shiftKey = currentShift;
    }

    renderShiftSymbolPicker();

    const shiftMappingText = validShiftSymbols.map((s) => `${s}=${shiftMap[s]}`).join(', ');
    applyStepStyle(1, 'done', '6/6 Selesai', `✓ Matriks siap! Simbol geser tersedia: ${shiftMappingText}.`, 'success');

    if (!wasMainValid && autoFocusStep2 && state.shiftKey.length < 5) {
      elShiftKey.focus();
    }

    // ---- STEP 2: Validate Kunci Shifting (5 symbols from validShiftSymbols) ----
    const shift = state.shiftKey;
    if (shift.length !== 5) {
      let shiftFeedback;
      let shiftTone = 'neutral';
      if (state.shiftNotice) {
        shiftFeedback = state.shiftNotice;
        shiftTone = 'warning';
      } else if (shift.length > 0) {
        const partialNums = shift.split('').map((ch) => shiftMap[ch]).join(' - ');
        shiftFeedback = `Pola sementara: ${partialNums} (pilih ${5 - shift.length} simbol lagi).`;
      } else {
        shiftFeedback = `Pilih 5 simbol dari hasil Kunci Utama: ${validShiftSymbols.join(', ')}.`;
      }

      applyStepStyle(2, 'active', `${shift.length}/5 Simbol`, shiftFeedback, shiftTone);
      applyStepStyle(3, 'locked', 'Menunggu', 'Selesaikan 5 simbol Kunci Shifting untuk membentuk Kunci Akhir otomatis.', 'neutral');

      renderFinalKeyBreakdown();
      setCipherWaiting(
        'Selesaikan Langkah 2 (Kunci Shifting) untuk memproses',
        'Menunggu 5 simbol Kunci Shifting selesai dipilih.'
      );
      return;
    }

    // ---- STEP 3: Auto-generate Kunci Akhir (11 chars) & Run Cipher ----
    const finalKey = combineKeys(main, shift);
    state.finalKey = finalKey;
    state.isKeyValid = true;
    state.shifts = shift.split('').map((ch) => shiftMap[ch]);

    const shiftFeedback = state.shiftNotice
      ? state.shiftNotice
      : `✓ Pola angka geser: ${state.shifts.join(' - ')}.`;
    const shiftTone = state.shiftNotice ? 'warning' : 'success';

    applyStepStyle(2, 'done', '5/5 Selesai', shiftFeedback, shiftTone);
    applyStepStyle(3, 'done', 'Otomatis ✓', `✓ Kombinasi 11 huruf terbentuk otomatis dari ${main} + ${shift}.`, 'success');

    elOutputFinalKey.textContent = finalKey;
    elOutputFinalKey.className = 'w-full px-3.5 py-2.5 rounded-xl bg-emerald-50/70 border border-emerald-300 font-mono text-base font-bold tracking-widest uppercase text-emerald-700 select-all min-h-[46px] flex items-center';
    elBtnCopyKey.disabled = false;

    renderFinalKeyBreakdown();

    elShiftInfoBar.classList.remove('hidden');
    renderShiftInfo();
    processCipher();
  }

  function renderEmptyMatrix(message) {
    elMatrixContainer.innerHTML = '';
    const box = document.createElement('div');
    box.className = 'py-8 px-4 text-center text-slate-500 text-xs rounded-xl border border-dashed border-slate-300 bg-slate-50';
    box.textContent = message;
    elMatrixContainer.appendChild(box);
  }

  /**
   * Render shift mapping badges and active shift sequence
   */
  function renderShiftInfo() {
    const entries = Object.entries(state.shiftMap); // e.g. [['K',1], ['W',2], ['J',3], ['Q',4]]
    elShiftMapBadges.innerHTML = entries
      .map(([sym, val]) => {
        const meta = SYMBOL_META[sym];
        return `
          <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 font-mono text-xs font-bold">
            <span class="${meta.colorClass}">${sym}${meta.icon !== sym ? meta.icon : ''}</span>
            <span class="text-slate-400">=</span>
            <span class="text-amber-700">${val}</span>
          </span>
        `;
      })
      .join('');

    elShiftSeqBadge.textContent = state.shifts.join(' - ');
  }

  /**
   * Render 3x10 Substitution Matrix
   */
  function renderMatrix() {
    if (!state.table.length) return;
    let html = '';
    for (let row = 0; row < 3; row++) {
      html += `<div class="grid grid-cols-10 gap-1.5 sm:gap-2">`;
      for (let col = 0; col < 10; col++) {
        const idx = row * 10 + col;
        const slot = state.table[idx];
        const meta = SYMBOL_META[slot.symbol];
        const isShiftSlot = idx >= 26;

        const cardClass = isShiftSlot
          ? 'bg-amber-50 border-amber-300 hover:border-amber-400'
          : 'bg-slate-50/70 border-slate-200 hover:border-slate-400';

        const bottomBadge = isShiftSlot
          ? `<span class="text-[11px] font-bold text-amber-800 bg-amber-100 border border-amber-200 px-1.5 py-0.5 rounded">Geser ${slot.shiftValue}</span>`
          : `<span class="text-sm font-extrabold text-slate-900">${slot.char}</span>`;

        html += `
          <div class="rounded-xl border ${cardClass} p-2 flex flex-col items-center justify-between text-center transition">
            <span class="text-[10px] font-mono text-slate-400">#${idx + 1}</span>
            <div class="my-1 font-mono text-xs sm:text-sm font-bold flex items-center gap-0.5">
              <span class="${meta.colorClass}">${slot.symbol}</span><span class="text-slate-700">${slot.number}</span>
            </div>
            ${bottomBadge}
          </div>
        `;
      }
      html += `</div>`;
    }
    elMatrixContainer.innerHTML = html;
  }

  /**
   * Run Encryption or Decryption based on current mode
   */
  function processCipher() {
    if (!state.isKeyValid) return;

    elInputNotice.classList.add('hidden');
    elProcessError.classList.add('hidden');

    const rawInput = elTextInput.value;

    if (state.mode === 'encrypt') {
      runEncryption(rawInput);
    } else {
      runDecryption(rawInput);
    }
  }

  /**
   * Encrypt plaintext (A-Z)
   */
  function runEncryption(rawInput) {
    const upper = rawInput.toUpperCase();
    const cleaned = upper.replace(/[^A-Z]/g, '');
    const ignoredCount = upper.replace(/\s/g, '').length - cleaned.length;
    const hasSpaces = /\s/.test(upper);

    if (ignoredCount > 0 || hasSpaces) {
      elInputNotice.textContent = 'Info: Spasi, angka, atau tanda baca diabaikan karena tabel hanya memetakan huruf A–Z.';
      elInputNotice.classList.remove('hidden');
    }

    if (!cleaned.length) {
      state.lastOutput = '';
      elTextOutput.textContent = '—';
      elOutputMeta.textContent = 'Masukkan huruf A–Z untuk mengenkripsi';
      renderEmptySteps('Belum ada huruf A–Z yang dimasukkan.');
      return;
    }

    const steps = [];
    let ciphertext = '';

    for (let n = 0; n < cleaned.length; n++) {
      const ch = cleaned[n];
      const p = ALPHABET.indexOf(ch); // 0..25
      const s = state.shifts[n % 5];
      const c = (p + s) % 26;
      const initSlot = state.table[p];
      const targetSlot = state.table[c];

      ciphertext += targetSlot.code;
      steps.push({
        no: n + 1,
        input: ch,
        initCode: initSlot.code,
        initPos: p + 1,
        shiftText: `+${s} (${state.shiftKey[n % 5]})`,
        finalPos: c + 1,
        output: targetSlot.code,
      });
    }

    state.lastOutput = ciphertext;
    elTextOutput.textContent = ciphertext;
    elOutputMeta.textContent = `${cleaned.length} huruf diproses → ${steps.length} blok sandi`;
    renderSteps(steps);
  }

  /**
   * Decrypt ciphertext blocks
   */
  function runDecryption(rawInput) {
    const compact = rawInput.toUpperCase().replace(/\s+/g, '');

    if (!compact.length) {
      state.lastOutput = '';
      elTextOutput.textContent = '—';
      elOutputMeta.textContent = 'Masukkan teks sandi (contoh: K9K3K5S3J7)';
      renderEmptySteps('Belum ada teks sandi yang dimasukkan.');
      return;
    }

    // Parse blocks: [SHKWJQ] followed by 10 or 1-9
    const blockRegex = /[SHKWJQ](?:10|[1-9])/g;
    const blocks = compact.match(blockRegex) || [];
    const reconstructed = blocks.join('');

    if (reconstructed !== compact) {
      state.lastOutput = '';
      elTextOutput.textContent = '—';
      elOutputMeta.textContent = 'Format teks sandi tidak valid';
      elProcessError.textContent = 'Format teks sandi tidak valid. Pastikan hanya berisi blok simbol (S, H, K, W, J, Q) diikuti angka 1–10 tanpa karakter lain.';
      elProcessError.classList.remove('hidden');
      renderEmptySteps('Dekripsi gagal karena format blok tidak valid.');
      return;
    }

    // Build lookup map for codes
    const codeToSlot = {};
    state.table.forEach((slot) => {
      codeToSlot[slot.code] = slot;
    });

    const steps = [];
    let plaintext = '';

    for (let n = 0; n < blocks.length; n++) {
      const block = blocks[n];
      const slot = codeToSlot[block];

      if (!slot) {
        return showDecryptError(`Blok "${block}" tidak ditemukan pada tabel kunci ${state.mainKey}.`);
      }
      if (slot.index >= 26) {
        return showDecryptError(`Blok "${block}" berada di slot #${slot.index + 1} (slot geser 1–4), bukan wilayah huruf A–Z.`);
      }

      const c = slot.index; // 0..25
      const s = state.shifts[n % 5];
      const p = (c - s + 26) % 26;
      const origChar = ALPHABET[p];

      plaintext += origChar;
      steps.push({
        no: n + 1,
        input: block,
        initCode: block,
        initPos: c + 1,
        shiftText: `-${s} (${state.shiftKey[n % 5]})`,
        finalPos: p + 1,
        output: origChar,
      });
    }

    state.lastOutput = plaintext;
    elTextOutput.textContent = plaintext;
    elOutputMeta.textContent = `${blocks.length} blok sandi diproses → ${plaintext.length} huruf asli`;
    renderSteps(steps);
  }

  function showDecryptError(msg) {
    state.lastOutput = '';
    elTextOutput.textContent = '—';
    elOutputMeta.textContent = 'Dekripsi gagal';
    elProcessError.textContent = msg;
    elProcessError.classList.remove('hidden');
    renderEmptySteps('Dekripsi dihentikan karena ditemukan blok tidak valid.');
  }

  function updateStepTableHeaders() {
    if (state.mode === 'encrypt') {
      elThInput.textContent = 'Huruf Asli';
      elThShift.textContent = 'Geser Maju';
      elThOutput.textContent = 'Kode Sandi';
    } else {
      elThInput.textContent = 'Blok Sandi';
      elThShift.textContent = 'Geser Mundur';
      elThOutput.textContent = 'Huruf Asli';
    }
  }

  function renderEmptySteps(message) {
    updateStepTableHeaders();
    elStepsTbody.innerHTML = '';
    const tr = document.createElement('tr');
    const td = document.createElement('td');
    td.colSpan = 6;
    td.className = 'py-6 px-4 text-center text-slate-500 font-sans text-xs';
    td.textContent = message;
    tr.appendChild(td);
    elStepsTbody.appendChild(tr);
  }

  /**
   * Render Step-by-Step Breakdown Table
   */
  function renderSteps(steps) {
    updateStepTableHeaders();

    elStepsTbody.innerHTML = steps
      .map(
        (st) => `
        <tr class="hover:bg-slate-50 transition">
          <td class="py-2.5 px-4 text-slate-400">${st.no}</td>
          <td class="py-2.5 px-4 font-bold text-slate-900">${st.input}</td>
          <td class="py-2.5 px-4 text-slate-700">${st.initCode} <span class="text-slate-400 text-xs">(ke-${st.initPos})</span></td>
          <td class="py-2.5 px-4 text-amber-700 font-semibold">${st.shiftText}</td>
          <td class="py-2.5 px-4 text-slate-700">ke-${st.finalPos}</td>
          <td class="py-2.5 px-4 font-bold text-emerald-700">${st.output}</td>
        </tr>
      `
      )
      .join('');
  }

  /**
   * Switch between Encrypt and Decrypt mode
   */
  function setMode(mode, shouldProcess = true) {
    state.mode = mode;
    if (mode === 'encrypt') {
      elTabEncrypt.className = 'flex-1 sm:flex-none px-5 py-2 text-sm font-bold rounded-lg bg-crimson-600 text-white shadow-sm transition cursor-pointer';
      elTabDecrypt.className = 'flex-1 sm:flex-none px-5 py-2 text-sm font-bold rounded-lg text-slate-600 hover:text-slate-900 transition cursor-pointer';
      elInputLabel.textContent = 'Teks Asli (Plaintext)';
      elOutputLabel.textContent = 'Hasil Teks Sandi (Ciphertext)';
      elTextInput.placeholder = 'Masukkan teks asli (A-Z), contoh: HALLO';
      elSwapLabel.textContent = 'Tukar & Uji Dekripsi';
    } else {
      elTabDecrypt.className = 'flex-1 sm:flex-none px-5 py-2 text-sm font-bold rounded-lg bg-crimson-600 text-white shadow-sm transition cursor-pointer';
      elTabEncrypt.className = 'flex-1 sm:flex-none px-5 py-2 text-sm font-bold rounded-lg text-slate-600 hover:text-slate-900 transition cursor-pointer';
      elInputLabel.textContent = 'Teks Sandi (Ciphertext)';
      elOutputLabel.textContent = 'Hasil Pemulihan (Plaintext)';
      elTextInput.placeholder = 'Masukkan teks sandi, contoh: K9K3K5S3J7';
      elSwapLabel.textContent = 'Tukar & Uji Enkripsi';
    }
    updateStepTableHeaders();
    if (shouldProcess) {
      processCipher();
    }
  }

  /**
   * Copy text safely (Clipboard API with iframe/file:// fallback)
   */
  function fallbackCopyText(text, successMsg) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    try {
      const ok = document.execCommand('copy');
      showToast(ok ? successMsg : 'Gagal menyalin ke clipboard.');
    } catch (err) {
      showToast('Gagal menyalin ke clipboard.');
    }
    document.body.removeChild(textarea);
  }

  function copyText(text, successMsg, emptyMsg) {
    if (!text) {
      showToast(emptyMsg);
      return;
    }
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(text).then(
        () => showToast(successMsg),
        () => fallbackCopyText(text, successMsg)
      );
    } else {
      fallbackCopyText(text, successMsg);
    }
  }

  function copyOutput() {
    copyText(state.lastOutput, 'Hasil berhasil disalin ke clipboard!', 'Tidak ada hasil untuk disalin.');
  }

  function copyFinalKey() {
    copyText(state.finalKey, `Kunci Akhir (${state.finalKey}) berhasil disalin!`, 'Kunci Akhir belum terbentuk.');
  }

  /**
   * Reset all key steps to start cleanly from Step 1
   */
  function resetKeys() {
    state.mainKey = '';
    state.shiftKey = '';
    state.finalKey = '';
    state.shiftNotice = '';

    elMainKey.value = '';
    elShiftKey.value = '';

    validateAndBuildKey();
    elMainKey.focus();
    showToast('Kunci direset. Mulai dari Langkah 1 (Kunci Utama).');
  }

  /**
   * Cryptographically secure random integer in [0, max) with Math.random fallback
   */
  function randomInt(max) {
    if (window.crypto && typeof window.crypto.getRandomValues === 'function') {
      const arr = new Uint32Array(1);
      const limit = Math.floor(0x100000000 / max) * max;
      let val;
      do {
        window.crypto.getRandomValues(arr);
        val = arr[0];
      } while (val >= limit);
      return val % max;
    }
    return Math.floor(Math.random() * max);
  }

  /**
   * Generate random valid Main Key -> Shift Key (based on Main Key) -> Final Key (auto)
   */
  function randomizeKeys() {
    const shuffled = [...VALID_SYMBOLS];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = randomInt(i + 1);
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    const mainKey = shuffled.join('');
    const validShiftPool = shuffled.slice(2, 6); // indices 2..5 correspond to slots 26..29
    let shiftKey = '';
    for (let i = 0; i < 5; i++) {
      shiftKey += validShiftPool[randomInt(validShiftPool.length)];
    }
    const finalKey = combineKeys(mainKey, shiftKey);

    state.mainKey = mainKey;
    state.shiftKey = shiftKey;
    state.finalKey = finalKey;
    state.shiftNotice = '';

    elMainKey.value = mainKey;
    elShiftKey.value = shiftKey;

    validateAndBuildKey();
    showToast(`Kunci acak baru: ${finalKey}`);
  }

  /**
   * Load presentation example (HALLO & SKHWKJWKJWQ)
   */
  function loadExample() {
    state.mainKey = 'SHKWJQ';
    state.shiftKey = 'KWJKW';
    state.finalKey = 'SKHWKJWKJWQ';
    state.shiftNotice = '';

    elMainKey.value = state.mainKey;
    elShiftKey.value = state.shiftKey;

    elTextInput.value = 'HALLO';
    setMode('encrypt', false);
    validateAndBuildKey();
    showToast('Contoh presentasi (HALLO) dimuat!');
  }

  // ============================================================
  // EVENT LISTENERS
  // ============================================================

  // Step 1: Kunci Utama (typing)
  elMainKey.addEventListener('input', (e) => {
    const val = e.target.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 6);
    e.target.value = val;
    state.mainKey = val;
    state.shiftNotice = '';
    validateAndBuildKey({ autoFocusStep2: true });
  });

  // Step 1: Kunci Utama (click symbol picker)
  elMainSymbolPicker.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-main-sym]');
    if (!btn || btn.disabled) return;
    const sym = btn.dataset.mainSym;
    if (state.mainKey.length >= 6 || state.mainKey.includes(sym)) return;
    state.mainKey += sym;
    elMainKey.value = state.mainKey;
    state.shiftNotice = '';
    validateAndBuildKey({ autoFocusStep2: true });
  });

  elBtnBackspaceMain.addEventListener('click', () => {
    if (!state.mainKey.length) return;
    state.mainKey = state.mainKey.slice(0, -1);
    elMainKey.value = state.mainKey;
    state.shiftNotice = '';
    validateAndBuildKey();
    elMainKey.focus();
  });

  elBtnClearMain.addEventListener('click', () => {
    state.mainKey = '';
    elMainKey.value = '';
    state.shiftNotice = '';
    validateAndBuildKey();
    elMainKey.focus();
  });

  // Step 2: Kunci Shifting (typing — strictly restricted to 4 symbols derived from Kunci Utama)
  elShiftKey.addEventListener('input', (e) => {
    if (!state.isMainKeyValid) {
      e.target.value = '';
      state.shiftKey = '';
      return;
    }
    const raw = e.target.value.toUpperCase().replace(/[^A-Z]/g, '');
    const allowed = [];
    const rejected = [];
    for (const ch of raw) {
      if (state.validShiftSymbols.includes(ch)) {
        allowed.push(ch);
      } else {
        rejected.push(ch);
      }
    }
    const filtered = allowed.join('').slice(0, 5);
    e.target.value = filtered;
    state.shiftKey = filtered;

    if (rejected.length > 0) {
      state.shiftNotice = `Simbol "${[...new Set(rejected)].join(', ')}" ditolak. Pilih hanya dari simbol geser Kunci Utama: ${state.validShiftSymbols.join(', ')}.`;
    } else {
      state.shiftNotice = '';
    }

    validateAndBuildKey();
  });

  // Step 2: Kunci Shifting (click symbol picker)
  elShiftSymbolPicker.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-shift-sym]');
    if (!btn || btn.disabled || !state.isMainKeyValid) return;
    const sym = btn.dataset.shiftSym;
    if (state.shiftKey.length >= 5) return;
    state.shiftKey += sym;
    elShiftKey.value = state.shiftKey;
    state.shiftNotice = '';
    validateAndBuildKey();
  });

  elBtnBackspaceShift.addEventListener('click', () => {
    if (!state.isMainKeyValid || !state.shiftKey.length) return;
    state.shiftKey = state.shiftKey.slice(0, -1);
    elShiftKey.value = state.shiftKey;
    state.shiftNotice = '';
    validateAndBuildKey();
    elShiftKey.focus();
  });

  elBtnClearShift.addEventListener('click', () => {
    if (!state.isMainKeyValid) return;
    state.shiftKey = '';
    elShiftKey.value = '';
    state.shiftNotice = '';
    validateAndBuildKey();
    elShiftKey.focus();
  });

  // Step 3: Copy generated Final Key & Reset Keys
  elBtnCopyKey.addEventListener('click', copyFinalKey);
  elBtnResetKey.addEventListener('click', resetKeys);

  // Mode Tabs
  elTabEncrypt.addEventListener('click', () => setMode('encrypt'));
  elTabDecrypt.addEventListener('click', () => setMode('decrypt'));

  // Swap Mode & Transfer Output
  elBtnSwap.addEventListener('click', () => {
    const nextMode = state.mode === 'encrypt' ? 'decrypt' : 'encrypt';
    if (state.lastOutput) {
      elTextInput.value = state.lastOutput;
    }
    setMode(nextMode);
  });

  // Text Input
  elTextInput.addEventListener('input', () => processCipher());

  // Buttons
  document.getElementById('btn-clear-input').addEventListener('click', () => {
    elTextInput.value = '';
    processCipher();
    elTextInput.focus();
  });
  document.getElementById('btn-copy-output').addEventListener('click', copyOutput);
  document.getElementById('btn-random-key').addEventListener('click', randomizeKeys);
  document.getElementById('btn-load-example').addEventListener('click', loadExample);

  // Initialize on load
  if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', () => validateAndBuildKey());
  } else {
    validateAndBuildKey();
  }
})();
