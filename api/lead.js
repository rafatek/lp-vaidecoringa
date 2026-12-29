/* ==========================================================================
   Vai de Coringa — Vercel Serverless Function: POST /api/lead
   Recebe os leads do modal da landing e encaminha com segurança para o
   Google Apps Script (Google Sheets) configurado nas variáveis de ambiente.

   Variáveis de ambiente na Vercel:
   - GOOGLE_SHEETS_WEBHOOK_URL  (obrigatória: URL /exec do Web App do Apps Script)
   - LEAD_WEBHOOK_SECRET        (opcional, recomendado: segredo compartilhado)
   ========================================================================== */

const ALLOWED_TYPES = new Set(['empresa', 'profissional']);
const MAX_STR = 240;

function cleanText(val, maxLen = MAX_STR) {
  const s = String(val ?? '').trim().replace(/\s+/g, ' ').slice(0, maxLen);
  // Neutraliza formula injection em planilhas (=, +, -, @ no início da célula)
  if (/^[=+\-@\t\r]/.test(s)) return `'${s}`;
  return s;
}

function cleanList(val) {
  if (Array.isArray(val)) return cleanText(val.filter(Boolean).join(', '), 400);
  return cleanText(val, 400);
}

function formatBrazilTimestamp(date = new Date()) {
  try {
    return new Intl.DateTimeFormat('pt-BR', {
      timeZone: 'America/Sao_Paulo',
      dateStyle: 'short',
      timeStyle: 'medium',
    }).format(date);
  } catch {
    return date.toISOString();
  }
}

function normalizePhoneE164Digits(raw) {
  let digits = String(raw ?? '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('55') && digits.length >= 12) return digits.slice(0, 13);
  if (digits.length >= 10 && digits.length <= 11) return `55${digits}`;
  return digits.slice(0, 15);
}

function parseBody(req) {
  if (!req.body) return {};
  if (typeof req.body === 'object') return req.body;
  try {
    return JSON.parse(req.body);
  } catch {
    return null;
  }
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Método não permitido.' });
  }

  const webhookUrl = String(process.env.GOOGLE_SHEETS_WEBHOOK_URL || '')
    .trim()
    .replace(/^["']|["']$/g, '');
  if (!webhookUrl) {
    console.error('Variável GOOGLE_SHEETS_WEBHOOK_URL não configurada.');
    return res.status(503).json({
      ok: false,
      code: 'WEBHOOK_NOT_CONFIGURED',
      error: 'Integração da lista de espera ainda não foi configurada no servidor.',
    });
  }

  let parsedWebhookUrl;
  try {
    parsedWebhookUrl = new URL(webhookUrl);
  } catch {
    console.error('GOOGLE_SHEETS_WEBHOOK_URL inválida:', webhookUrl.slice(0, 60));
    return res.status(500).json({
      ok: false,
      code: 'WEBHOOK_INVALID_URL',
      error: 'URL da planilha inválida na configuração da Vercel (remova aspas ou espaços).',
    });
  }

  const body = parseBody(req);
  if (body === null) {
    return res.status(400).json({ ok: false, error: 'Formato de dados inválido.' });
  }

  // Honeypot anti-bot: humanos não preenchem este campo oculto
  if (body.website && String(body.website).trim() !== '') {
    return res.status(200).json({ ok: true });
  }

  const tipo = String(body.tipo ?? '').trim().toLowerCase();
  const nome = cleanText(body.nome, 140);
  const whatsappRaw = String(body.whatsapp ?? '').trim();
  const whatsappDigits = whatsappRaw.replace(/\D/g, '');
  const cidade = cleanText(body.cidade, 140);

  if (!ALLOWED_TYPES.has(tipo) || !nome || whatsappDigits.length < 10 || !cidade) {
    return res.status(400).json({
      ok: false,
      error: 'Confira tipo, nome, WhatsApp com DDD e cidade.',
    });
  }

  const utm = body.utm && typeof body.utm === 'object' ? body.utm : {};

  const record = {
    secret: String(process.env.LEAD_WEBHOOK_SECRET || '').trim().replace(/^["']|["']$/g, ''),
    criado_em: formatBrazilTimestamp(),
    criado_em_iso: new Date().toISOString(),
    tipo,
    nome,
    empresa: cleanText(body.empresa, 160),
    whatsapp: cleanText(whatsappRaw, 30),
    whatsapp_ads: normalizePhoneE164Digits(whatsappDigits),
    cidade,
    segmento: cleanText(body.segmento),
    demanda_semana: cleanText(body.demanda_semana),
    funcoes: cleanList(body.funcoes),
    urgencia: cleanText(body.urgencia),
    categorias: cleanList(body.categorias),
    experiencia: cleanText(body.experiencia),
    disponibilidade: cleanList(body.disponibilidade),
    situacao: cleanText(body.situacao),
    utm_source: cleanText(utm.source, 120),
    utm_medium: cleanText(utm.medium, 120),
    utm_campaign: cleanText(utm.campaign, 160),
    utm_content: cleanText(utm.content, 160),
    utm_term: cleanText(utm.term, 160),
    referrer: cleanText(body.referrer, 240),
  };

  try {
    const response = await fetch(parsedWebhookUrl.toString(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(record),
      redirect: 'follow',
    });

    const text = await response.text();
    let parsed = null;
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = null;
    }

    if (!response.ok || (parsed && parsed.ok === false)) {
      const reason = parsed && parsed.error ? String(parsed.error) : '';
      console.error('Erro do Apps Script:', response.status, reason || text.slice(0, 300));
      if (reason === 'Unauthorized') {
        return res.status(502).json({
          ok: false,
          code: 'WEBHOOK_UNAUTHORIZED',
          error: 'Falha de autenticação com a planilha. Confira LEAD_WEBHOOK_SECRET e LEAD_SECRET.',
        });
      }
      return res.status(502).json({
        ok: false,
        error: 'Não foi possível salvar na planilha agora. Tente novamente em instantes.',
      });
    }

    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('Falha de rede ao enviar lead para Google Sheets:', err);
    return res.status(502).json({
      ok: false,
      error: 'Erro temporário de conexão ao salvar seu cadastro. Tente novamente.',
    });
  }
};
