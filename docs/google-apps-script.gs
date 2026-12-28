/**
 * Vai de Coringa — Google Apps Script (Web App para receber leads da Vercel)
 *
 * Como usar:
 * 1. Crie uma planilha no Google Sheets (ex.: "Vai de Coringa — Lista de Espera").
 * 2. Vá em Extensões → Apps Script.
 * 3. Apague o código padrão, cole TODO este arquivo e salve.
 * 4. (Opcional, recomendado) Em Configurações do projeto → Propriedades do script,
 *    adicione a propriedade:  LEAD_SECRET  =  um-texto-aleatorio-forte
 *    (use exatamente o mesmo valor na variável LEAD_WEBHOOK_SECRET da Vercel).
 * 5. Clique em Implantar → Nova implantação → Tipo: App da Web
 *    - Executar como: Eu
 *    - Quem pode acessar: Qualquer pessoa
 * 6. Copie a URL terminada em /exec e salve na Vercel como GOOGLE_SHEETS_WEBHOOK_URL.
 */

var SHEET_NAME = 'Leads';

var HEADERS = [
  'Data/Hora (BRT)',
  'Tipo',
  'Nome',
  'Empresa',
  'WhatsApp',
  'WhatsApp (Ads 55DDD)',
  'Cidade / UF',
  'Segmento',
  'Demanda / Semana',
  'Funções (Empresa)',
  'Urgência',
  'Categorias (Profissional)',
  'Experiência',
  'Disponibilidade',
  'Situação',
  'UTM Source',
  'UTM Medium',
  'UTM Campaign',
  'UTM Content',
  'UTM Term',
  'Referrer',
  'ISO Timestamp'
];

function jsonOutput(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function getOrCreateSheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = ss.getSheets()[0];
    if (sheet.getLastRow() === 0) {
      sheet.setName(SHEET_NAME);
    } else {
      sheet = ss.insertSheet(SHEET_NAME);
    }
  }

  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    var headerRange = sheet.getRange(1, 1, 1, HEADERS.length);
    headerRange.setBackground('#101010');
    headerRange.setFontColor('#F6F3EE');
    headerRange.setFontWeight('bold');
    sheet.setFrozenRows(1);
    sheet.autoResizeColumns(1, HEADERS.length);
  }
  return sheet;
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    var payload = JSON.parse((e && e.postData && e.postData.contents) || '{}');

    // Verificação opcional de segredo compartilhado
    var expectedSecret = PropertiesService.getScriptProperties().getProperty('LEAD_SECRET');
    if (expectedSecret && payload.secret !== expectedSecret) {
      return jsonOutput({ ok: false, error: 'Unauthorized' });
    }

    var sheet = getOrCreateSheet();

    // Formata coluna de telefone Ads como texto puro para nunca virar notação científica
    var nextRow = sheet.getLastRow() + 1;
    sheet.getRange(nextRow, 5, 1, 2).setNumberFormat('@');

    sheet.appendRow([
      payload.criado_em || '',
      payload.tipo || '',
      payload.nome || '',
      payload.empresa || '',
      payload.whatsapp || '',
      payload.whatsapp_ads || '',
      payload.cidade || '',
      payload.segmento || '',
      payload.demanda_semana || '',
      payload.funcoes || '',
      payload.urgencia || '',
      payload.categorias || '',
      payload.experiencia || '',
      payload.disponibilidade || '',
      payload.situacao || '',
      payload.utm_source || '',
      payload.utm_medium || '',
      payload.utm_campaign || '',
      payload.utm_content || '',
      payload.utm_term || '',
      payload.referrer || '',
      payload.criado_em_iso || ''
    ]);

    return jsonOutput({ ok: true, row: nextRow });
  } catch (err) {
    return jsonOutput({ ok: false, error: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (_) {}
  }
}

// Teste rápido se alguém abrir a URL /exec no navegador
function doGet() {
  return jsonOutput({ ok: true, status: 'Vai de Coringa lead webhook ativo.' });
}
