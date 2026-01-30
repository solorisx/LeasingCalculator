function formatCurrency(amount) {
    return 'CHF ' + amount.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

function getUrlParams() {
    const params = new URLSearchParams(window.location.search);
    return {
        initialPayment: params.get('initial') || '3000',
        monthlyPayment: params.get('monthly') || '350',
        leaseTerm: params.get('term') || '36',
        leaseRestwert: params.get('leaseResidual') || '15000',
        cashPrice: params.get('cash') || '35000',
        purchaseRestwert: params.get('purchaseResidual') || '15000',
        interestRate: params.get('rate') || '5',
        calculateLongTerm: params.get('longTerm') === 'true',
        ownershipYears: params.get('ownershipYears') || '5',
        finalResidualValue: params.get('finalResidual') || '10000'
    };
}

function updateUrl() {
    try {
        const params = new URLSearchParams();
        params.set('initial', document.getElementById('initialPayment').value);
        params.set('monthly', document.getElementById('monthlyPayment').value);
        params.set('term', document.getElementById('leaseTerm').value);
        params.set('leaseResidual', document.getElementById('leaseRestwert').value);
        params.set('cash', document.getElementById('cashPrice').value);
        params.set('purchaseResidual', document.getElementById('purchaseRestwert').value);
        params.set('rate', document.getElementById('interestRate').value);
        params.set('longTerm', document.getElementById('calculateLongTerm').checked);
        params.set('ownershipYears', document.getElementById('ownershipYears').value);
        params.set('finalResidual', document.getElementById('finalResidualValue').value);

        const newUrl = window.location.pathname + '?' + params.toString();
        window.history.replaceState({}, '', newUrl);
    } catch (e) {
        // Silently fail in sandboxed environments (like iframe previews)
        // URL sharing will still work when opened directly in a browser
    }
}

function loadFromUrl() {
    const params = getUrlParams();
    document.getElementById('initialPayment').value = params.initialPayment;
    document.getElementById('monthlyPayment').value = params.monthlyPayment;
    document.getElementById('leaseTerm').value = params.leaseTerm;
    document.getElementById('leaseRestwert').value = params.leaseRestwert;
    document.getElementById('cashPrice').value = params.cashPrice;
    document.getElementById('purchaseRestwert').value = params.purchaseRestwert;
    document.getElementById('interestRate').value = params.interestRate;
    document.getElementById('calculateLongTerm').checked = params.calculateLongTerm;
    document.getElementById('ownershipYears').value = params.ownershipYears;
    document.getElementById('finalResidualValue').value = params.finalResidualValue;

    // Show/hide long-term inputs based on checkbox
    document.getElementById('longTermInputs').style.display = params.calculateLongTerm ? 'grid' : 'none';
}

function copyShareLink() {
    const shareUrl = window.location.href;
    navigator.clipboard.writeText(shareUrl).then(() => {
        const btn = document.getElementById('shareBtn');
        const originalText = btn.textContent;
        btn.textContent = '✓ Link Copied!';
        btn.style.background = '#4caf50';
        setTimeout(() => {
            btn.textContent = originalText;
            btn.style.background = '';
        }, 2000);
    }).catch(() => {
        alert('Share URL: ' + shareUrl);
    });
}

function saveCalculation() {
    const name = document.getElementById('calcName').value.trim();
    if (!name) {
        alert('Please enter a name for this calculation');
        return;
    }

    const link = document.getElementById('calcLink').value.trim();

    const calculation = {
        id: Date.now(),
        name: name,
        link: link,
        timestamp: new Date().toISOString(),
        inputs: {
            initialPayment: parseFloat(document.getElementById('initialPayment').value) || 0,
            monthlyPayment: parseFloat(document.getElementById('monthlyPayment').value) || 0,
            leaseTerm: parseInt(document.getElementById('leaseTerm').value) || 0,
            leaseRestwert: parseFloat(document.getElementById('leaseRestwert').value) || 0,
            cashPrice: parseFloat(document.getElementById('cashPrice').value) || 0,
            purchaseRestwert: parseFloat(document.getElementById('purchaseRestwert').value) || 0,
            interestRate: parseFloat(document.getElementById('interestRate').value) || 0,
            calculateLongTerm: document.getElementById('calculateLongTerm').checked,
            ownershipYears: parseFloat(document.getElementById('ownershipYears').value) || 0,
            finalResidualValue: parseFloat(document.getElementById('finalResidualValue').value) || 0
        },
        results: {
            leasingTotal: parseFloat(document.getElementById('leasingTotal').textContent.replace(/[CHF,\s]/g, '')),
            purchaseTotal: parseFloat(document.getElementById('purchaseTotal').textContent.replace(/[CHF,\s]/g, '')),
            leasePerYear: parseFloat(document.getElementById('leasePerYear').textContent.replace(/[CHF,\s]/g, '')),
            purchasePerYear: parseFloat(document.getElementById('purchasePerYear').textContent.replace(/[CHF,\s]/g, '')),
            leasingIsBetter: document.getElementById('leaseCard').classList.contains('winner'),
            savings: parseFloat(document.getElementById('savingsAmount').textContent.replace(/[CHF,\s]/g, ''))
        }
    };

    let saved = JSON.parse(localStorage.getItem('leasingCalculations') || '[]');
    saved.push(calculation);
    localStorage.setItem('leasingCalculations', JSON.stringify(saved));

    document.getElementById('calcName').value = '';
    document.getElementById('calcLink').value = '';
    displaySavedCalculations();

    // Show success feedback
    const btn = event.target;
    const originalText = btn.textContent;
    btn.textContent = '✓ Saved!';
    btn.style.background = '#4caf50';
    setTimeout(() => {
        btn.textContent = originalText;
        btn.style.background = '';
    }, 2000);
}

function loadCalculation(id) {
    const saved = JSON.parse(localStorage.getItem('leasingCalculations') || '[]');
    const calc = saved.find(c => c.id === id);
    if (!calc) return;

    const inputs = calc.inputs;
    document.getElementById('initialPayment').value = inputs.initialPayment;
    document.getElementById('monthlyPayment').value = inputs.monthlyPayment;
    document.getElementById('leaseTerm').value = inputs.leaseTerm;
    document.getElementById('leaseRestwert').value = inputs.leaseRestwert;
    document.getElementById('cashPrice').value = inputs.cashPrice;
    document.getElementById('purchaseRestwert').value = inputs.purchaseRestwert;
    document.getElementById('interestRate').value = inputs.interestRate;
    document.getElementById('calculateLongTerm').checked = inputs.calculateLongTerm || false;
    document.getElementById('ownershipYears').value = inputs.ownershipYears || 5;
    document.getElementById('finalResidualValue').value = inputs.finalResidualValue || 10000;

    // Show/hide long-term inputs
    document.getElementById('longTermInputs').style.display = inputs.calculateLongTerm ? 'grid' : 'none';

    calculate();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function deleteCalculation(id) {
    if (!confirm('Delete this calculation?')) return;

    let saved = JSON.parse(localStorage.getItem('leasingCalculations') || '[]');
    saved = saved.filter(c => c.id !== id);
    localStorage.setItem('leasingCalculations', JSON.stringify(saved));
    displaySavedCalculations();
}

function displaySavedCalculations() {
    const saved = JSON.parse(localStorage.getItem('leasingCalculations') || '[]');
    const container = document.getElementById('savedList');

    if (saved.length === 0) {
        container.innerHTML = '<div class="empty-state">No saved calculations yet. Save your first calculation above!</div>';
        return;
    }

    // Sort by timestamp, newest first
    saved.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    container.innerHTML = saved.map(calc => {
        const date = new Date(calc.timestamp).toLocaleDateString();

        // For backwards compatibility, calculate per-year if not stored
        const leasePerYear = calc.results.leasePerYear || (calc.results.leasingTotal / (calc.inputs.leaseTerm / 12));
        const purchasePerYear = calc.results.purchasePerYear || (calc.results.purchaseTotal / (calc.inputs.leaseTerm / 12));

        const winnerClass = calc.results.leasingIsBetter ? 'lease-wins' : 'purchase-wins';

        // Build link HTML if link exists
        const linkHtml = calc.link ? `<a href="${calc.link}" target="_blank" rel="noopener noreferrer" class="saved-item-link" title="View listing">🔗</a>` : '';

        return `
            <div class="saved-item">
                <div class="saved-item-info">
                    <div class="saved-item-name">
                        ${calc.name}
                        ${linkHtml}
                    </div>
                    <div class="saved-item-summary">
                        CHF ${calc.inputs.initialPayment.toLocaleString()} initial +
                        CHF ${calc.inputs.monthlyPayment.toLocaleString()}/mo ×
                        ${calc.inputs.leaseTerm} months vs
                        CHF ${calc.inputs.cashPrice.toLocaleString()} cash • ${date}
                    </div>
                    <div class="saved-item-result ${winnerClass}">
                        Leasing: ${formatCurrency(leasePerYear)}/year • Purchase: ${formatCurrency(purchasePerYear)}/year
                    </div>
                </div>
                <div class="saved-item-actions">
                    <button class="saved-item-btn load-btn" onclick="loadCalculation(${calc.id})">Load</button>
                    <button class="saved-item-btn delete-btn" onclick="deleteCalculation(${calc.id})">Delete</button>
                </div>
            </div>
        `;
    }).join('');
}

function calculate() {
    // Get input values
    const initialPayment = parseFloat(document.getElementById('initialPayment').value) || 0;
    const monthlyPayment = parseFloat(document.getElementById('monthlyPayment').value) || 0;
    const leaseTerm = parseInt(document.getElementById('leaseTerm').value) || 0;
    const leaseRestwert = parseFloat(document.getElementById('leaseRestwert').value) || 0;
    const cashPrice = parseFloat(document.getElementById('cashPrice').value) || 0;
    const purchaseRestwert = parseFloat(document.getElementById('purchaseRestwert').value) || 0;
    const interestRate = parseFloat(document.getElementById('interestRate').value) || 0;
    const calculateLongTerm = document.getElementById('calculateLongTerm').checked;
    const ownershipYears = parseFloat(document.getElementById('ownershipYears').value) || 0;
    const finalResidualValue = parseFloat(document.getElementById('finalResidualValue').value) || 0;

    // Update URL with current values
    updateUrl();

    const monthlyRate = (interestRate / 100) / 12;
    const yearlyRate = interestRate / 100;

    let leasingTotalCost, purchaseTotalCost, leasePerYear, purchasePerYear;
    let leaseOpportunityCost = 0;
    let purchaseOpportunityCost = 0;
    let leaseOneOffCashflow = 0;
    let leaseRecurringCashflow = 0;
    let purchaseOneOffCashflow = 0;
    let purchaseRecurringCashflow = 0;
    let leaseInterestCost = 0;

    // Store these for display
    let totalMonthlyPayments = 0;
    let residualOpportunityCost = 0;

    if (calculateLongTerm) {
        // Long-term holding cost calculation
        totalMonthlyPayments = monthlyPayment * leaseTerm;
        const leaseTermMonths = leaseTerm;
        const ownershipMonths = ownershipYears * 12;
        leaseOneOffCashflow = initialPayment + leaseRestwert;
        leaseRecurringCashflow = totalMonthlyPayments;
        purchaseOneOffCashflow = cashPrice;
        purchaseRecurringCashflow = 0;
        leaseInterestCost = leaseOneOffCashflow + leaseRecurringCashflow + leaseRestwert - cashPrice;

        // For leasing: total leasing cost including residual value - final value + opportunity cost
        // Opportunity cost on initial payment for lease term - assume that initial payment is depreciated linearly to 0 over lease term
        if (monthlyRate > 0) {
            leaseOpportunityCost = ((initialPayment + 0) / 2) * (Math.pow(1 + monthlyRate, leaseTermMonths) - 1);
        }

        // Opportunity cost on residual value (buying out the lease) for the remaining ownership period
        const remainingMonths = ownershipMonths - leaseTermMonths;
        if (remainingMonths > 0 && monthlyRate > 0) {
            residualOpportunityCost = ((leaseRestwert + finalResidualValue) / 2) * (Math.pow(1 + monthlyRate, remainingMonths) - 1);
        }

        leasingTotalCost = initialPayment + totalMonthlyPayments + leaseRestwert + leaseOpportunityCost + residualOpportunityCost - finalResidualValue;
        leasePerYear = leasingTotalCost / ownershipYears;

        // For purchase: purchase price - final value + opportunity cost / years
        // Opportunity cost on average capital tied up over ownership period
        const averagePurchaseCapital = (cashPrice + finalResidualValue) / 2;
        if (monthlyRate > 0) {
            purchaseOpportunityCost = averagePurchaseCapital * (Math.pow(1 + monthlyRate, ownershipMonths) - 1);
        }

        purchaseTotalCost = cashPrice + purchaseOpportunityCost - finalResidualValue;
        purchasePerYear = purchaseTotalCost / ownershipYears;
    } else {
        // Standard calculation (short-term lease vs purchase)
        totalMonthlyPayments = monthlyPayment * leaseTerm;
        leaseOneOffCashflow = initialPayment;
        leaseRecurringCashflow = totalMonthlyPayments;
        purchaseOneOffCashflow = cashPrice;
        purchaseRecurringCashflow = 0;
        leaseInterestCost = leaseOneOffCashflow + leaseRecurringCashflow + leaseRestwert - cashPrice;

        // Opportunity cost of initial payment over the lease term
        if (monthlyRate > 0) {
            leaseOpportunityCost = ((initialPayment + 0) / 2) * (Math.pow(1 + monthlyRate, leaseTerm) - 1);
        }

        // Leasing cost (not buying out at the end)
        leasingTotalCost = initialPayment + totalMonthlyPayments + leaseOpportunityCost;

        // Calculate purchase costs
        // Calculate opportunity cost on average capital tied up
        // Average investment = (initial purchase price + residual value) / 2
        const averagePurchaseCapital = (cashPrice + purchaseRestwert) / 2;

        if (monthlyRate > 0) {
            purchaseOpportunityCost = averagePurchaseCapital * (Math.pow(1 + monthlyRate, leaseTerm) - 1);
        }

        // Purchase total cost (selling at the end)
        purchaseTotalCost = cashPrice + purchaseOpportunityCost - purchaseRestwert;

        // Calculate per-year costs
        const yearsInTerm = leaseTerm / 12;
        leasePerYear = leasingTotalCost / yearsInTerm;
        purchasePerYear = purchaseTotalCost / yearsInTerm;
    }

    // Determine winner
    const leasingIsBetter = leasingTotalCost < purchaseTotalCost;
    const savings = Math.abs(leasingTotalCost - purchaseTotalCost);

    // Update leasing card
    document.getElementById('leasingTotal').textContent = formatCurrency(leasingTotalCost);
    document.getElementById('leasePerYear').textContent = formatCurrency(leasePerYear);
    document.getElementById('leaseInitial').textContent = formatCurrency(initialPayment);
    document.getElementById('leaseMonthly').textContent = formatCurrency(totalMonthlyPayments);
    document.getElementById('leaseOneOffCashflow').textContent = formatCurrency(leaseOneOffCashflow);
    document.getElementById('leaseRecurringCashflow').textContent = formatCurrency(leaseRecurringCashflow);
    document.getElementById('leaseInterestCost').textContent = formatCurrency(leaseInterestCost);

    if (calculateLongTerm) {
        // In long-term mode, show combined opportunity costs and residual value payment
        const totalOpportunityCost = leaseOpportunityCost + residualOpportunityCost;
        document.getElementById('leaseOpportunityCost').textContent = formatCurrency(totalOpportunityCost);
        document.getElementById('leaseResidualValue').textContent = formatCurrency(leaseRestwert);
        document.getElementById('leaseResidualRow').style.display = 'flex';
    } else {
        // In standard mode, only show initial payment opportunity cost
        document.getElementById('leaseOpportunityCost').textContent = formatCurrency(leaseOpportunityCost);
        document.getElementById('leaseResidualValue').textContent = formatCurrency(leaseRestwert);
        document.getElementById('leaseResidualRow').style.display = 'none';
    }

    // Update purchase card
    document.getElementById('purchaseTotal').textContent = formatCurrency(purchaseTotalCost);
    document.getElementById('purchasePerYear').textContent = formatCurrency(purchasePerYear);
    document.getElementById('purchaseCash').textContent = formatCurrency(cashPrice);
    document.getElementById('purchaseOneOffCashflow').textContent = formatCurrency(purchaseOneOffCashflow);
    document.getElementById('purchaseRecurringCashflow').textContent = formatCurrency(purchaseRecurringCashflow);
    document.getElementById('purchaseOpportunity').textContent = formatCurrency(purchaseOpportunityCost);

    // Always show residual row, but with different values depending on mode
    if (calculateLongTerm) {
        document.getElementById('purchaseResidualValue').textContent = '-' + formatCurrency(finalResidualValue);
    } else {
        document.getElementById('purchaseResidualValue').textContent = '-' + formatCurrency(purchaseRestwert);
    }
    document.getElementById('purchaseResidualRow').style.display = 'flex';

    // Update winner styling
    const leaseCard = document.getElementById('leaseCard');
    const purchaseCard = document.getElementById('purchaseCard');
    const leaseBadge = document.getElementById('leaseBadge');
    const purchaseBadge = document.getElementById('purchaseBadge');

    leaseCard.classList.remove('winner');
    purchaseCard.classList.remove('winner');
    leaseBadge.innerHTML = '';
    purchaseBadge.innerHTML = '';

    if (leasingIsBetter) {
        leaseCard.classList.add('winner');
        leaseBadge.innerHTML = '<span class="winner-badge">BEST OPTION</span>';
    } else {
        purchaseCard.classList.add('winner');
        purchaseBadge.innerHTML = '<span class="winner-badge">BEST OPTION</span>';
    }

    // Update savings
    document.getElementById('savingsAmount').textContent = formatCurrency(savings);
    document.getElementById('savingsText').textContent =
        leasingIsBetter ? 'Savings with Leasing' : 'Savings with Purchase';

    // Show results
    document.getElementById('results').classList.add('show');
}

// Load from URL parameters on page load, then calculate
window.addEventListener('load', () => {
    loadFromUrl();
    calculate();
    displaySavedCalculations();
});

// Toggle long-term inputs visibility
document.getElementById('calculateLongTerm').addEventListener('change', function() {
    const longTermInputs = document.getElementById('longTermInputs');
    longTermInputs.style.display = this.checked ? 'grid' : 'none';
    calculate();
});
