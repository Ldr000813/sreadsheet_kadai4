/**
 * Google Apps Script for Expense Management App
 *
 * セットアップ手順:
 * 1. Google Spreadsheetを作成
 * 2. 拡張機能 > Apps Script を開く
 * 3. このコードを貼り付け
 * 4. SPREADSHEET_ID を自分のスプレッドシートIDに変更
 * 5. デプロイ > 新しいデプロイ > Webアプリ として公開
 * 6. アクセス権限を「全員」に設定
 * 7. デプロイURLをapp.jsのGAS_WEB_APP_URLに設定
 */

// スプレッドシートIDを設定（自分のスプレッドシートのIDに変更してください）
const SPREADSHEET_ID = 'YOUR_SPREADSHEET_ID_HERE';
const SHEET_NAME = '支出管理';

/**
 * GETリクエストを処理（データ取得）
 */
function doGet(e) {
  try {
    const action = e.parameter.action;

    if (action === 'get') {
      return getExpenses();
    }

    return ContentService.createTextOutput(JSON.stringify({
      status: 'error',
      message: 'Invalid action'
    })).setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({
      status: 'error',
      message: error.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * POSTリクエストを処理（データ追加・削除）
 */
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const action = data.action;

    if (action === 'add') {
      return addExpense(data.data);
    } else if (action === 'delete') {
      return deleteExpense(data.id);
    }

    return ContentService.createTextOutput(JSON.stringify({
      status: 'error',
      message: 'Invalid action'
    })).setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({
      status: 'error',
      message: error.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * スプレッドシートを取得または作成
 */
function getOrCreateSheet() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sheet = ss.getSheetByName(SHEET_NAME);

  // シートが存在しない場合は作成
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_NAME);

    // ヘッダー行を追加
    const headers = ['ID', '日付', 'カテゴリ', '金額', 'メモ'];
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);

    // ヘッダーのスタイリング
    sheet.getRange(1, 1, 1, headers.length)
      .setBackground('#667eea')
      .setFontColor('#ffffff')
      .setFontWeight('bold')
      .setHorizontalAlignment('center');

    // 列幅を調整
    sheet.setColumnWidth(1, 150); // ID
    sheet.setColumnWidth(2, 120); // 日付
    sheet.setColumnWidth(3, 100); // カテゴリ
    sheet.setColumnWidth(4, 100); // 金額
    sheet.setColumnWidth(5, 300); // メモ
  }

  return sheet;
}

/**
 * 支出を追加
 */
function addExpense(expense) {
  try {
    const sheet = getOrCreateSheet();

    // 新しい行を追加
    const newRow = [
      expense.id,
      expense.date,
      expense.category,
      expense.amount,
      expense.memo
    ];

    sheet.appendRow(newRow);

    return ContentService.createTextOutput(JSON.stringify({
      status: 'success',
      message: 'Expense added successfully'
    })).setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({
      status: 'error',
      message: error.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * 支出を削除
 */
function deleteExpense(id) {
  try {
    const sheet = getOrCreateSheet();
    const data = sheet.getDataRange().getValues();

    // IDが一致する行を探す
    for (let i = 1; i < data.length; i++) {
      if (data[i][0] == id) {
        sheet.deleteRow(i + 1);

        return ContentService.createTextOutput(JSON.stringify({
          status: 'success',
          message: 'Expense deleted successfully'
        })).setMimeType(ContentService.MimeType.JSON);
      }
    }

    return ContentService.createTextOutput(JSON.stringify({
      status: 'error',
      message: 'Expense not found'
    })).setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({
      status: 'error',
      message: error.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * すべての支出を取得
 */
function getExpenses() {
  try {
    const sheet = getOrCreateSheet();
    const data = sheet.getDataRange().getValues();

    // ヘッダー行を除いたデータを取得
    const expenses = [];
    for (let i = 1; i < data.length; i++) {
      expenses.push({
        id: data[i][0],
        date: data[i][1],
        category: data[i][2],
        amount: data[i][3],
        memo: data[i][4]
      });
    }

    return ContentService.createTextOutput(JSON.stringify({
      status: 'success',
      expenses: expenses
    })).setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({
      status: 'error',
      message: error.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * スプレッドシートをクリア（テスト用）
 */
function clearSheet() {
  const sheet = getOrCreateSheet();
  const lastRow = sheet.getLastRow();

  if (lastRow > 1) {
    sheet.deleteRows(2, lastRow - 1);
  }

  Logger.log('Sheet cleared');
}

/**
 * テストデータを追加（テスト用）
 */
function addTestData() {
  const testExpenses = [
    {
      id: 1696501234567,
      date: '2025-10-05',
      category: '食費',
      amount: 800,
      memo: 'ランチ'
    },
    {
      id: 1696587634567,
      date: '2025-10-06',
      category: '交通費',
      amount: 500,
      memo: '電車代'
    },
    {
      id: 1696674034567,
      date: '2025-10-07',
      category: '娯楽費',
      amount: 2000,
      memo: '映画鑑賞'
    }
  ];

  testExpenses.forEach(expense => {
    addExpense(expense);
  });

  Logger.log('Test data added');
}
