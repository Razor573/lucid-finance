document.addEventListener('DOMContentLoaded', function() {
    let spendingChartInstance = null;
    let trendChartInstance = null;
    let currentTrendMode = 'line'; // 'line' or 'bar'
    let cachedTrendData = null;

    const neonColors = {
        'Groceries': 'rgba(6, 182, 212, 0.85)',
        'Transport': 'rgba(245, 158, 11, 0.85)',
        'Entertainment': 'rgba(139, 92, 246, 0.85)',
        'Bills': 'rgba(244, 63, 94, 0.85)',
        'Dining': 'rgba(249, 115, 22, 0.85)',
        'Shopping': 'rgba(236, 72, 153, 0.85)',
        'Healthcare': 'rgba(16, 185, 129, 0.85)',
        'Salary': 'rgba(16, 185, 129, 0.85)',
        'Other': 'rgba(156, 163, 175, 0.75)'
    };

    const neonBorders = {
        'Groceries': '#06b6d4',
        'Transport': '#f59e0b',
        'Entertainment': '#8b5cf6',
        'Bills': '#f43f5e',
        'Dining': '#f97316',
        'Shopping': '#ec4899',
        'Healthcare': '#10b981',
        'Salary': '#10b981',
        'Other': '#9ca3af'
    };

    function getCurrencySymbol(curr) {
        return curr === 'GBP' ? '£' : (curr === 'USD' ? '$' : '€');
    }

    // Render spending by category chart & breakdown
    function renderSpendingChart(month = '') {
        const url = `/api/spending-by-category${month ? '?month=' + month : ''}`;
        
        fetch(url)
            .then(response => {
                if (!response.ok) throw new Error('Network error');
                return response.json();
            })
            .then(res => {
                const canvas = document.getElementById('spendingChart');
                if (!canvas) return;
                const ctx = canvas.getContext('2d');
                const symbol = getCurrencySymbol(res.currency);

                const labels = res.labels || [];
                const data = res.data || [];
                const totalSpent = data.reduce((sum, v) => sum + v, 0);

                // Update center callout
                const centerTotal = document.getElementById('centerTotalSpend');
                const centerTop = document.getElementById('centerTopCat');
                if (centerTotal) {
                    centerTotal.textContent = symbol + totalSpent.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
                }
                if (centerTop) {
                    if (data.length > 0) {
                        const maxVal = Math.max(...data);
                        const maxIdx = data.indexOf(maxVal);
                        centerTop.textContent = `Top: ${labels[maxIdx]} (${Math.round((maxVal / (totalSpent || 1)) * 100)}%)`;
                    } else {
                        centerTop.textContent = 'No Expenses';
                    }
                }

                // Update Category Breakdown list
                const breakdownEl = document.getElementById('categoryBreakdownList');
                if (breakdownEl) {
                    if (labels.length === 0) {
                        breakdownEl.innerHTML = `
                            <div class="text-xs text-gray-500 py-6 text-center">
                                <i class="bx bx-receipt text-2xl mb-1 block"></i>
                                No expenses logged for this month.
                            </div>
                        `;
                    } else {
                        // Sort by spend descending
                        const items = labels.map((l, i) => ({ label: l, amount: data[i] }));
                        items.sort((a, b) => b.amount - a.amount);

                        breakdownEl.innerHTML = items.map(item => {
                            const pct = totalSpent > 0 ? ((item.amount / totalSpent) * 100).toFixed(1) : 0;
                            const color = neonBorders[item.label] || '#8b5cf6';
                            return `
                                <div class="p-2.5 rounded-xl bg-gray-900/40 border border-gray-700/40 hover:border-gray-600 transition-all flex items-center justify-between">
                                    <div class="flex items-center gap-2.5 min-w-0">
                                        <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background-color: ${color}"></span>
                                        <span class="text-xs font-semibold text-gray-200 truncate">${item.label}</span>
                                    </div>
                                    <div class="text-right shrink-0">
                                        <div class="text-xs font-bold text-white">${symbol}${item.amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                                        <div class="text-[10px] text-gray-400">${pct}%</div>
                                    </div>
                                </div>
                            `;
                        }).join('');
                    }
                }

                // Empty state for chart if no data
                const chartLabels = labels.length > 0 ? labels : ['No Expenses'];
                const chartData = labels.length > 0 ? data : [1];
                const bgColors = labels.length > 0
                    ? labels.map(label => neonColors[label] || 'rgba(156, 163, 175, 0.6)')
                    : ['rgba(55, 65, 81, 0.5)'];
                const borderColors = labels.length > 0
                    ? labels.map(label => neonBorders[label] || '#9ca3af')
                    : ['#4b5563'];

                if (spendingChartInstance) {
                    spendingChartInstance.destroy();
                }

                spendingChartInstance = new Chart(ctx, {
                    type: 'doughnut',
                    data: {
                        labels: chartLabels,
                        datasets: [{
                            data: chartData,
                            backgroundColor: bgColors,
                            borderColor: borderColors,
                            borderWidth: 1.5,
                            hoverOffset: labels.length > 0 ? 10 : 0
                        }]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        animation: { duration: 350 },
                        plugins: {
                            legend: { display: false },
                            tooltip: {
                                enabled: labels.length > 0,
                                backgroundColor: 'rgba(9, 11, 17, 0.95)',
                                titleFont: { family: "'Inter', sans-serif", weight: '700' },
                                bodyFont: { family: "'Inter', sans-serif" },
                                borderColor: 'rgba(255,255,255,0.08)',
                                borderWidth: 1,
                                callbacks: {
                                    label: function(context) {
                                        const val = context.parsed !== null ? context.parsed : 0;
                                        const pct = totalSpent > 0 ? ((val / totalSpent) * 100).toFixed(1) : 0;
                                        return `${context.label}: ${symbol}${val.toFixed(2)} (${pct}%)`;
                                    }
                                }
                            }
                        },
                        cutout: '74%',
                        layout: { padding: 8 }
                    }
                });
            })
            .catch(err => console.error('Error fetching spending data:', err));
    }

    // Render cashflow trend chart
    function renderTrendChart(forceRefresh = false) {
        if (cachedTrendData && !forceRefresh) {
            drawTrend(cachedTrendData);
            return;
        }

        fetch('/api/monthly-trend?months=6')
            .then(response => {
                if (!response.ok) throw new Error('Network error');
                return response.json();
            })
            .then(res => {
                cachedTrendData = res;
                drawTrend(res);
            })
            .catch(err => console.error('Error fetching trend data:', err));
    }

    function drawTrend(res) {
        const canvas = document.getElementById('trendChart');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const symbol = getCurrencySymbol(res.currency);

        if (trendChartInstance) {
            trendChartInstance.destroy();
        }

        if (currentTrendMode === 'line') {
            const incomeGradient = ctx.createLinearGradient(0, 0, 0, 220);
            incomeGradient.addColorStop(0, 'rgba(16, 185, 129, 0.35)');
            incomeGradient.addColorStop(1, 'rgba(16, 185, 129, 0.0)');

            const expenseGradient = ctx.createLinearGradient(0, 0, 0, 220);
            expenseGradient.addColorStop(0, 'rgba(244, 63, 94, 0.35)');
            expenseGradient.addColorStop(1, 'rgba(244, 63, 94, 0.0)');

            trendChartInstance = new Chart(ctx, {
                type: 'line',
                data: {
                    labels: res.labels,
                    datasets: [
                        {
                            label: 'Income',
                            data: res.income,
                            borderColor: '#10b981',
                            borderWidth: 2.5,
                            backgroundColor: incomeGradient,
                            fill: true,
                            tension: 0.35,
                            pointBackgroundColor: '#10b981',
                            pointHoverRadius: 6,
                            pointRadius: 3
                        },
                        {
                            label: 'Expenses',
                            data: res.expenses,
                            borderColor: '#f43f5e',
                            borderWidth: 2.5,
                            backgroundColor: expenseGradient,
                            fill: true,
                            tension: 0.35,
                            pointBackgroundColor: '#f43f5e',
                            pointHoverRadius: 6,
                            pointRadius: 3
                        }
                    ]
                },
                options: getTrendChartOptions(symbol)
            });
        } else {
            // Grouped Bar Chart
            trendChartInstance = new Chart(ctx, {
                type: 'bar',
                data: {
                    labels: res.labels,
                    datasets: [
                        {
                            label: 'Income',
                            data: res.income,
                            backgroundColor: 'rgba(16, 185, 129, 0.75)',
                            borderColor: '#10b981',
                            borderWidth: 1.5,
                            borderRadius: 6
                        },
                        {
                            label: 'Expenses',
                            data: res.expenses,
                            backgroundColor: 'rgba(244, 63, 94, 0.75)',
                            borderColor: '#f43f5e',
                            borderWidth: 1.5,
                            borderRadius: 6
                        }
                    ]
                },
                options: getTrendChartOptions(symbol)
            });
        }
    }

    function getTrendChartOptions(symbol) {
        return {
            responsive: true,
            maintainAspectRatio: false,
            animation: { duration: 350 },
            plugins: {
                legend: {
                    position: 'top',
                    labels: {
                        color: '#9ca3af',
                        font: { family: "'Inter', sans-serif", weight: '600', size: 11 },
                        usePointStyle: true,
                        pointStyle: 'circle'
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(9, 11, 17, 0.95)',
                    titleFont: { family: "'Inter', sans-serif", weight: '700' },
                    bodyFont: { family: "'Inter', sans-serif" },
                    borderColor: 'rgba(255,255,255,0.08)',
                    borderWidth: 1,
                    callbacks: {
                        label: function(context) {
                            return `${context.dataset.label}: ${symbol}${context.parsed.y.toFixed(2)}`;
                        }
                    }
                }
            },
            scales: {
                y: {
                    grid: { color: 'rgba(255, 255, 255, 0.05)' },
                    ticks: {
                        color: '#6b7280',
                        font: { family: "'Inter', sans-serif" },
                        callback: val => symbol + val
                    }
                },
                x: {
                    grid: { display: false },
                    ticks: { color: '#6b7280', font: { family: "'Inter', sans-serif" } }
                }
            }
        };
    }

    window.toggleTrendChartStyle = function() {
        currentTrendMode = currentTrendMode === 'line' ? 'bar' : 'line';
        const label = document.getElementById('trendTypeLabel');
        if (label) label.textContent = currentTrendMode === 'line' ? 'Bar Mode' : 'Curve Mode';
        renderTrendChart();
    };

    // Month selector and prev/next buttons
    const filterInput = document.getElementById('categoryMonthFilter');
    const btnPrev = document.getElementById('btnPrevMonth');
    const btnNext = document.getElementById('btnNextMonth');

    function shiftMonth(offset) {
        if (!filterInput) return;
        const currentVal = filterInput.value;
        const [year, month] = currentVal.split('-').map(Number);
        const d = new Date(year, month - 1 + offset, 1);
        const nextY = d.getFullYear();
        const nextM = String(d.getMonth() + 1).padStart(2, '0');
        filterInput.value = `${nextY}-${nextM}`;
        renderSpendingChart(filterInput.value);
    }

    if (filterInput) {
        filterInput.addEventListener('change', function(e) {
            renderSpendingChart(e.target.value);
        });
    }

    if (btnPrev) btnPrev.addEventListener('click', () => shiftMonth(-1));
    if (btnNext) btnNext.addEventListener('click', () => shiftMonth(1));

    renderSpendingChart(filterInput ? filterInput.value : '');
    renderTrendChart();
});
