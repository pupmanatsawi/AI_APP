/**
 * POST /api/count
 *
 * รับรูปภาพ (data URL หรือ base64) แล้วให้ OpenAI Vision อ่านว่ามีสินค้าอะไร กี่ชิ้น
 * API key อยู่ฝั่ง server เท่านั้น (env: OPENAI_API_KEY) — ไม่ถูกส่งไปที่ browser
 *
 * ใช้ได้ทั้ง:
 *   - Vercel Serverless Function (ไฟล์นี้อยู่ที่ /api/count.js)
 *   - Next.js Pages Router (ย้ายไปที่ pages/api/count.js ได้เลย)
 *   - รันเครื่องตัวเองผ่าน server.mjs (zero dependency)
 *
 * Request  : { image: "data:image/jpeg;base64,...." }
 * Response : { items: [{ name, quantity, note }], total, summary, model }
 */

const OPENAI_URL = 'https://api.openai.com/v1/chat/completions';

// เปลี่ยนรุ่นโมเดลได้ด้วย env OPENAI_MODEL
const DEFAULT_MODEL = 'gpt-4o';

const SYSTEM_PROMPT = `คุณเป็นผู้ช่วยตรวจนับสินค้าคงคลังจากรูปถ่าย

หน้าที่ของคุณ:
1. ดูรูปแล้วระบุว่ามี "สินค้า" อะไรอยู่ในรูป โดยจัดกลุ่มสินค้าชนิดเดียวกันเข้าด้วยกัน
2. นับจำนวนชิ้นของแต่ละชนิดให้แม่นยำ นับเฉพาะชิ้นที่มองเห็นในรูปจริง ๆ
3. ตั้งชื่อสินค้าเป็นภาษาไทยที่คนทั่วไปเข้าใจ สั้น กระชับ ไม่เกิน 30 ตัวอักษร
   ถ้าเห็นแบรนด์หรือรายละเอียดชัดเจน ให้ระบุด้วย เช่น "น้ำอัดลมกระป๋องสีแดง"

กฎการนับ:
- ถ้าของบางชิ้นถูกซ้อนหรือบังจนนับไม่ชัด ให้ประมาณให้ใกล้เคียงที่สุด แล้วเขียนหมายเหตุใน note ว่าเป็นการประมาณ
- ถ้าไม่แน่ใจว่าเป็นสินค้าชนิดเดียวกันหรือไม่ ให้แยกเป็นสองรายการ
- ถ้าในรูปไม่มีสินค้าเลย (เช่น รูปเบลอ รูปมืด รูปวิวทิวทัศน์) ให้ตอบ items เป็น array ว่าง และเขียน summary บอกสาเหตุ
- ห้ามเดาสินค้าที่ไม่ปรากฏในรูป

summary: สรุปสั้น ๆ 1 ประโยคเป็นภาษาไทย เช่น "พบสินค้า 3 ชนิด รวม 12 ชิ้น"
note: ใส่เฉพาะเมื่อมีข้อควรระวัง (ประมาณการ / มองไม่ชัด) ถ้าไม่มีให้เว้นเป็นค่าว่าง`;

const RESPONSE_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['items', 'summary'],
  properties: {
    items: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['name', 'quantity', 'note'],
        properties: {
          name: { type: 'string', description: 'ชื่อสินค้าภาษาไทย สั้น กระชับ' },
          quantity: { type: 'integer', minimum: 0, description: 'จำนวนชิ้นที่นับได้' },
          note: { type: 'string', description: 'หมายเหตุ เช่น เป็นการประมาณ (เว้นว่างได้)' },
        },
      },
    },
    summary: { type: 'string', description: 'สรุปผลการนับ 1 ประโยคภาษาไทย' },
  },
};

/** ตรวจว่า input เป็นรูปภาพที่ใช้ได้ และคืน data URL ที่สะอาดแล้ว */
function normalizeImage(image) {
  if (typeof image !== 'string' || image.length < 100) {
    return { error: 'ไม่พบรูปภาพในคำขอ' };
  }
  if (image.startsWith('data:image/')) {
    if (!image.includes(';base64,')) return { error: 'รูปภาพต้องเป็น base64' };
    return { dataUrl: image };
  }
  // เผื่อกรณีส่ง base64 เปล่า ๆ มาโดยไม่มี prefix
  if (/^[A-Za-z0-9+/=\s]+$/.test(image.slice(0, 200))) {
    return { dataUrl: `data:image/jpeg;base64,${image.replace(/\s/g, '')}` };
  }
  return { error: 'รูปแบบรูปภาพไม่ถูกต้อง' };
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'ใช้ได้เฉพาะ POST' });
  }

  const apiKey = (process.env.OPENAI_API_KEY || '').trim();
  if (!apiKey) {
    return res.status(500).json({
      error: 'ยังไม่ได้ตั้งค่า OPENAI_API_KEY บนเซิร์ฟเวอร์',
      hint: 'สร้างไฟล์ .env.local แล้วใส่ OPENAI_API_KEY=sk-... จากนั้นรีสตาร์ท server',
    });
  }
  // key ต้องเป็น ASCII และขึ้นต้นด้วย sk- — ถ้ายังเป็นข้อความ placeholder จะได้ข้อความที่อ่านเข้าใจ
  if (!/^sk-[\x21-\x7E]+$/.test(apiKey)) {
    return res.status(500).json({
      error: 'ค่า OPENAI_API_KEY ยังไม่ถูกต้อง',
      hint: 'เปิดไฟล์ .env.local แล้วแทนข้อความ "วาง_KEY_ที่นี่" ด้วย key จริงที่ขึ้นต้นด้วย sk- ' +
            '(ไม่ต้องใส่เครื่องหมายคำพูด ไม่เว้นวรรค) แล้วรีสตาร์ท server',
    });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ error: 'ข้อมูลที่ส่งมาไม่ใช่ JSON ที่ถูกต้อง' });
    }
  }

  const { dataUrl, error } = normalizeImage(body && body.image);
  if (error) return res.status(400).json({ error });

  const model = process.env.OPENAI_MODEL || DEFAULT_MODEL;

  const payload = {
    model,
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      {
        role: 'user',
        content: [
          { type: 'text', text: 'ช่วยตรวจนับสินค้าในรูปนี้ให้ครับ' },
          { type: 'image_url', image_url: { url: dataUrl, detail: 'high' } },
        ],
      },
    ],
    response_format: {
      type: 'json_schema',
      json_schema: { name: 'stock_count', strict: true, schema: RESPONSE_SCHEMA },
    },
  };

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 90_000);

    const openaiRes = await fetch(OPENAI_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    }).finally(() => clearTimeout(timer));

    const raw = await openaiRes.text();

    if (!openaiRes.ok) {
      let detail = raw.slice(0, 500);
      try {
        detail = JSON.parse(raw)?.error?.message || detail;
      } catch { /* ใช้ข้อความดิบ */ }
      console.error('[count] OpenAI error', openaiRes.status, detail);
      return res.status(502).json({
        error: 'เรียก OpenAI ไม่สำเร็จ',
        detail,
        status: openaiRes.status,
      });
    }

    const data = JSON.parse(raw);
    const content = data?.choices?.[0]?.message?.content;
    if (!content) {
      return res.status(502).json({ error: 'OpenAI ไม่ได้ส่งผลลัพธ์กลับมา' });
    }

    let parsed;
    try {
      parsed = JSON.parse(content);
    } catch {
      return res.status(502).json({ error: 'อ่านผลลัพธ์จาก OpenAI ไม่ได้', detail: content.slice(0, 300) });
    }

    const items = Array.isArray(parsed.items)
      ? parsed.items
          .map((it) => ({
            name: String(it.name || 'ไม่ทราบชนิด').trim().slice(0, 60),
            quantity: Math.max(0, Number.parseInt(it.quantity, 10) || 0),
            note: String(it.note || '').trim().slice(0, 200),
          }))
          .filter((it) => it.quantity > 0)
          .sort((a, b) => b.quantity - a.quantity)
      : [];

    const total = items.reduce((sum, it) => sum + it.quantity, 0);

    return res.status(200).json({
      items,
      total,
      summary: String(parsed.summary || '').trim() ||
        (items.length ? `พบสินค้า ${items.length} ชนิด รวม ${total} ชิ้น` : 'ไม่พบสินค้าในรูปนี้'),
      model,
      usage: data.usage || null,
    });
  } catch (err) {
    const aborted = err && err.name === 'AbortError';
    console.error('[count] failed', err);
    return res.status(aborted ? 504 : 500).json({
      error: aborted ? 'ใช้เวลานานเกินไป กรุณาลองถ่ายใหม่' : 'เกิดข้อผิดพลาดที่เซิร์ฟเวอร์',
      detail: String((err && err.message) || err).slice(0, 300),
    });
  }
}
