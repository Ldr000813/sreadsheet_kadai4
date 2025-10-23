// グローバル変数
let expenses = [];
let pieChart = null;

// Google Apps ScriptのWebアプリURL（ユーザーが設定する必要があります）
const GAS_WEB_APP_URL = 'https://script.google.com/macros/s/AKfycbzQsk0f3AI5h3vVCDmORwlHtrVDn4N7AFuxIumj44upcl0Q9nob4xHTLh7Lb1Sc1O48XQ/exec'; // 例: 'https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec'

// DOMContentLoaded イベント
document.addEventListener('DOMContentLoaded', () => {
    // 今日の日付をデフォルトで設定
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('date').value = today;

    // localStorageからデータを読み込み
    loadExpensesFromLocalStorage();

    // フォーム送信イベント
    document.getElementById('expenseForm').addEventListener('submit', handleFormSubmit);

    // 初期表示
    renderExpenses();
    updateSummary();
    renderPieChart();
});

// localStorageからデータを読み込み
function loadExpensesFromLocalStorage() {
    const storedData = localStorage.getItem('expenses');
    if (storedData) {
        try {
            expenses = JSON.parse(storedData);
        } catch (error) {
            console.error('データの読み込みに失敗しました:', error);
            expenses = [];
        }
    } else {
        expenses = [];
    }
}

// localStorageにデータを保存
function saveExpensesToLocalStorage() {
    try {
        localStorage.setItem('expenses', JSON.stringify(expenses));
    } catch (error) {
        console.error('データの保存に失敗しました:', error);
        alert('データの保存に失敗しました');
    }
}

// フォーム送信処理
function handleFormSubmit(e) {
    e.preventDefault();

    // フォームデータを取得
    const date = document.getElementById('date').value;
    const category = document.getElementById('category').value;
    const amount = parseInt(document.getElementById('amount').value);
    const memo = document.getElementById('memo').value;

    // バリデーション
    if (!date || !category || !amount || amount <= 0) {
        alert('必須項目を正しく入力してください');
        return;
    }

    if (memo.length > 100) {
        alert('メモは100文字以内で入力してください');
        return;
    }

    // 新しい支出オブジェクトを作成
    const newExpense = {
        id: Date.now(),
        date: date,
        category: category,
        amount: amount,
        memo: memo
    };

    // 配列に追加
    expenses.push(newExpense);

    // 日付順にソート（新しい順）
    expenses.sort((a, b) => new Date(b.date) - new Date(a.date));

    // localStorageに保存
    saveExpensesToLocalStorage();

    // Google Spreadsheetに保存
    saveToGoogleSpreadsheet(newExpense);

    // 表示を更新
    renderExpenses();
    updateSummary();
    renderPieChart();

    // フォームをリセット
    document.getElementById('expenseForm').reset();
    document.getElementById('date').value = new Date().toISOString().split('T')[0];

    // 成功メッセージ
    alert('支出を登録しました');
}

// 支出一覧を表示
function renderExpenses() {
    const tbody = document.getElementById('expenseList');
    const emptyMessage = document.getElementById('emptyMessage');

    // テーブルをクリア
    tbody.innerHTML = '';

    if (expenses.length === 0) {
        emptyMessage.classList.add('show');
        return;
    }

    emptyMessage.classList.remove('show');

    // 各支出を行として追加
    expenses.forEach(expense => {
        const row = document.createElement('tr');

        row.innerHTML = `
            <td>${formatDate(expense.date)}</td>
            <td>${expense.category}</td>
            <td>¥${expense.amount.toLocaleString()}</td>
            <td>${sanitizeHTML(expense.memo)}</td>
            <td><button class="btn-delete" onclick="deleteExpense(${expense.id})">削除</button></td>
        `;

        tbody.appendChild(row);
    });
}

// 日付フォーマット
function formatDate(dateString) {
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}/${month}/${day}`;
}

// HTMLサニタイズ（XSS対策）
function sanitizeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

// 支出を削除
function deleteExpense(id) {
    if (!confirm('この支出を削除しますか？')) {
        return;
    }

    // 配列から削除
    expenses = expenses.filter(expense => expense.id !== id);

    // localStorageを更新
    saveExpensesToLocalStorage();

    // Google Spreadsheetから削除
    deleteFromGoogleSpreadsheet(id);

    // 表示を更新
    renderExpenses();
    updateSummary();
    renderPieChart();

    alert('支出を削除しました');
}

// カテゴリ別集計を更新
function updateSummary() {
    // カテゴリ別の合計を計算
    const summary = {
        '食費': 0,
        '交通費': 0,
        '娯楽費': 0,
        'その他': 0
    };

    expenses.forEach(expense => {
        if (summary.hasOwnProperty(expense.category)) {
            summary[expense.category] += expense.amount;
        }
    });

    // 総合計を計算
    const grandTotal = Object.values(summary).reduce((acc, val) => acc + val, 0);

    // DOMを更新
    document.getElementById('food-total').textContent = `¥${summary['食費'].toLocaleString()}`;
    document.getElementById('transport-total').textContent = `¥${summary['交通費'].toLocaleString()}`;
    document.getElementById('entertainment-total').textContent = `¥${summary['娯楽費'].toLocaleString()}`;
    document.getElementById('other-total').textContent = `¥${summary['その他'].toLocaleString()}`;
    document.getElementById('grand-total').textContent = `¥${grandTotal.toLocaleString()}`;
}

// 円グラフを描画
function renderPieChart() {
    // カテゴリ別の合計を計算
    const summary = {
        '食費': 0,
        '交通費': 0,
        '娯楽費': 0,
        'その他': 0
    };

    expenses.forEach(expense => {
        if (summary.hasOwnProperty(expense.category)) {
            summary[expense.category] += expense.amount;
        }
    });

    const data = Object.values(summary);
    const labels = Object.keys(summary);

    // 既存のチャートを破棄
    if (pieChart) {
        pieChart.destroy();
    }

    // データが全て0の場合はチャートを表示しない
    if (data.every(val => val === 0)) {
        return;
    }

    // 新しいチャートを作成
    const ctx = document.getElementById('pieChart').getContext('2d');
    pieChart = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: [
                    '#FF6384',
                    '#36A2EB',
                    '#FFCE56',
                    '#4BC0C0'
                ],
                borderWidth: 2,
                borderColor: '#fff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        padding: 15,
                        font: {
                            size: 14
                        }
                    }
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            const label = context.label || '';
                            const value = context.parsed || 0;
                            const total = context.dataset.data.reduce((acc, val) => acc + val, 0);
                            const percentage = ((value / total) * 100).toFixed(1);
                            return `${label}: ¥${value.toLocaleString()} (${percentage}%)`;
                        }
                    }
                }
            }
        }
    });
}

// Google Spreadsheetにデータを保存
async function saveToGoogleSpreadsheet(expense) {
  const params = new URLSearchParams();
  params.append("action", "add");
  params.append("id", expense.id);
  params.append("date", expense.date);
  params.append("category", expense.category);
  params.append("amount", expense.amount);
  params.append("memo", expense.memo);

  await fetch(GAS_WEB_APP_URL, {
    method: "POST",
    body: params, // ← これが重要
  });

  console.log("Google Spreadsheetに保存しました");
}

async function deleteFromGoogleSpreadsheet(id) {
  const params = new URLSearchParams();
  params.append("action", "delete");
  params.append("id", id);

  await fetch(GAS_WEB_APP_URL, {
    method: "POST",
    body: params,
  });

  console.log("Google Spreadsheetから削除しました");
}


// Google Spreadsheetからデータを取得（初回読み込み時に使用可能）
async function loadFromGoogleSpreadsheet() {
    // GAS_WEB_APP_URLが設定されていない場合はスキップ
    if (!GAS_WEB_APP_URL) {
        console.log('Google Apps ScriptのURLが設定されていません');
        return;
    }

    try {
        const response = await fetch(`${GAS_WEB_APP_URL}?action=get`);
        const data = await response.json();

        if (data && data.expenses) {
            expenses = data.expenses;
            saveExpensesToLocalStorage();
            renderExpenses();
            updateSummary();
            renderPieChart();
        }
    } catch (error) {
        console.error('Google Spreadsheetからの読み込みに失敗しました:', error);
    }
}
