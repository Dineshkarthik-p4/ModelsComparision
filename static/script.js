const noiseRange = document.getElementById('noise-level');
const noiseValText = document.getElementById('noise-val');
const runBtn = document.getElementById('run-btn');
const tableHead = document.getElementById('table-headers');
const tableBody = document.querySelector('#results-table tbody');

let chartInstance = null;

// Built-in metric colors for consistency
const metricStyles = {
    'Accuracy': { bg: 'rgba(59, 130, 246, 0.8)', border: 'rgb(59, 130, 246)' },
    'F1 Score': { bg: 'rgba(167, 139, 250, 0.8)', border: 'rgb(167, 139, 250)' },
    'Precision': { bg: 'rgba(52, 211, 153, 0.8)', border: 'rgb(52, 211, 153)' },
    'Recall': { bg: 'rgba(251, 146, 60, 0.8)', border: 'rgb(251, 146, 60)' }
};

// Pie chart colors (1 per algorithm)
const pieColors = [
    'rgba(59, 130, 246, 0.8)',
    'rgba(167, 139, 250, 0.8)',
    'rgba(52, 211, 153, 0.8)',
    'rgba(251, 146, 60, 0.8)',
    'rgba(244, 63, 94, 0.8)',
];

noiseRange.addEventListener('input', (e) => {
    noiseValText.textContent = e.target.value;
});

runBtn.addEventListener('click', async () => {
    const noiseLevel = noiseRange.value;
    
    // Get selected models
    const modelCheckboxes = document.querySelectorAll('input[name="models"]:checked');
    const selectedModels = Array.from(modelCheckboxes).map(cb => cb.value);

    // Get selected metrics
    const metricCheckboxes = document.querySelectorAll('input[name="metrics"]:checked');
    const selectedMetrics = Array.from(metricCheckboxes).map(cb => cb.value);

    const chartType = document.getElementById('chart-type').value;

    if (selectedModels.length === 0) {
        alert("Please select at least one model.");
        return;
    }

    if (selectedMetrics.length === 0) {
        alert("Please select at least one metric.");
        return;
    }

    runBtn.textContent = 'Updating...';
    runBtn.classList.add('loading');
    runBtn.disabled = true;

    try {
        const response = await fetch('/compare', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                noise_level: noiseLevel,
                models: selectedModels
            })
        });

        const data = await response.json();

        if (response.ok) {
            updateTable(data.results, selectedMetrics);
            updateChart(data.results, selectedMetrics, chartType);
        } else {
            alert("Error: " + data.error);
        }
    } catch (err) {
        console.error(err);
        alert("Failed to connect to the backend.");
    } finally {
        runBtn.textContent = 'Update Dashboard';
        runBtn.classList.remove('loading');
        runBtn.disabled = false;
    }
});

function updateTable(results, metrics) {
    // Rebuild headers
    tableHead.innerHTML = `<th>Algorithm</th>`;
    metrics.forEach(m => {
        tableHead.innerHTML += `<th>${m}</th>`;
    });

    // Populate data
    tableBody.innerHTML = '';
    
    // Optional: Sort by the first selected metric
    const primaryMetric = metrics[0];
    results.sort((a, b) => b[primaryMetric] - a[primaryMetric]);

    results.forEach(res => {
        const tr = document.createElement('tr');
        let html = `<td><strong>${res.Algorithm}</strong></td>`;
        metrics.forEach(m => {
            html += `<td>${(res[m] * 100).toFixed(2)}%</td>`;
        });
        tr.innerHTML = html;
        tableBody.appendChild(tr);
    });
}

function updateChart(results, metrics, type) {
    const ctx = document.getElementById('metricsChart').getContext('2d');
    const labels = results.map(r => r.Algorithm);

    // Clean up old chart
    if (chartInstance) {
        chartInstance.destroy();
    }

    // Build datasets based on selected metrics and chart type
    const datasets = metrics.map((metricName, index) => {
        let bgColors = metricStyles[metricName].bg;
        let borderColors = metricStyles[metricName].border;

        // Pie and polarArea charts require array of colors for each individual slice/algorithm
        if (type === 'pie' || type === 'polarArea' || type === 'doughnut') {
            bgColors = pieColors.slice(0, labels.length);
            borderColors = bgColors.map(c => c.replace('0.8', '1'));
        }

        return {
            label: metricName + ' (%)',
            data: results.map(r => r[metricName] * 100), // scale to percentage
            backgroundColor: bgColors,
            borderColor: borderColors,
            borderWidth: 1,
            borderRadius: type === 'bar' ? 6 : 0,
            fill: type === 'line' || type === 'radar' ? false : true,
            tension: type === 'line' || type === 'radar' ? 0.3 : 0
        };
    });

    // Chart Options
    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'top',
                labels: { color: '#f8fafc', font: { family: 'Inter', size: 13, weight: '600' } }
            },
            tooltip: {
                backgroundColor: 'rgba(15, 23, 42, 0.95)',
                titleColor: '#fff',
                bodyColor: '#cbd5e1',
                borderColor: 'rgba(255,255,255,0.1)',
                borderWidth: 1,
                padding: 12
            }
        }
    };

    // Only apply Cartesian axes to non-radial charts
    if (type === 'bar' || type === 'line') {
        options.scales = {
            y: {
                beginAtZero: true,
                max: 105,
                grid: { color: 'rgba(255, 255, 255, 0.05)' },
                ticks: { color: '#94a3b8' }
            },
            x: {
                grid: { display: false },
                ticks: { color: '#e2e8f0', font: { family: 'Inter', weight: '600' } }
            }
        };
    } else if (type === 'radar') {
        options.scales = {
            r: {
                angleLines: { color: 'rgba(255, 255, 255, 0.1)' },
                grid: { color: 'rgba(255, 255, 255, 0.1)' },
                pointLabels: { color: '#e2e8f0', font: { family: 'Inter', weight: '600' } },
                ticks: { display: false, min: 0, max: 100 }
            }
        };
    }

    chartInstance = new Chart(ctx, {
        type: type,
        data: {
            labels: labels,
            datasets: datasets
        },
        options: options
    });
}
