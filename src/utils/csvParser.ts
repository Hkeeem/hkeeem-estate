export interface ParsedCsvCard {
  front: string;
  back: string;
  hint?: string;
}

/**
 * Parses CSV or TSV raw text into flashcard objects.
 * Handles quoted fields, custom delimiters (comma, tab, semicolon), and header detection.
 */
export function parseCsvToCards(csvContent: string): { cards: ParsedCsvCard[]; headerDetected: boolean; error?: string } {
  if (!csvContent || !csvContent.trim()) {
    return { cards: [], headerDetected: false, error: 'الملف فارغ أو لا يحتوي على نصوص' };
  }

  // Detect delimiter: comma, tab, or semicolon
  const lines = csvContent.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n');
  const nonEmptyLines = lines.filter((l) => l.trim().length > 0);

  if (nonEmptyLines.length === 0) {
    return { cards: [], headerDetected: false, error: 'لم يتم العثور على أسطر تحتوي على بيانات' };
  }

  // Check first non-empty line to guess delimiter
  const firstLine = nonEmptyLines[0];
  let delimiter = ',';
  if (firstLine.includes('\t')) {
    delimiter = '\t';
  } else if ((firstLine.match(/;/g) || []).length > (firstLine.match(/,/g) || []).length) {
    delimiter = ';';
  }

  // Function to split a single CSV row handling quotes
  const parseRow = (rowStr: string): string[] => {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < rowStr.length; i++) {
      const char = rowStr[i];
      const nextChar = rowStr[i + 1];

      if (char === '"') {
        if (inQuotes && nextChar === '"') {
          current += '"';
          i++; // skip escaped quote
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === delimiter && !inQuotes) {
        result.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    result.push(current.trim());
    return result;
  };

  const parsedRows: string[][] = [];
  let currentBuffer = '';
  let insideQuotes = false;

  for (const line of lines) {
    if (insideQuotes) {
      currentBuffer += '\n' + line;
    } else {
      if (currentBuffer) {
        parsedRows.push(parseRow(currentBuffer));
      }
      currentBuffer = line;
    }

    // Count quotes to check if balanced
    const quoteCount = (currentBuffer.match(/"/g) || []).length;
    insideQuotes = quoteCount % 2 !== 0;
  }

  if (currentBuffer) {
    parsedRows.push(parseRow(currentBuffer));
  }

  // Filter out empty rows
  const validRows = parsedRows.filter((row) => row.some((col) => col.length > 0));

  if (validRows.length === 0) {
    return { cards: [], headerDetected: false, error: 'لم يقم المحلل باستخراج أسطر صالحة' };
  }

  // Check if first row is a header row
  const firstRow = validRows[0];
  const firstColLower = (firstRow[0] || '').toLowerCase();
  const secondColLower = (firstRow[1] || '').toLowerCase();

  const isHeader =
    firstColLower.includes('front') ||
    firstColLower.includes('question') ||
    firstColLower.includes('سؤال') ||
    firstColLower.includes('عنوان') ||
    firstColLower.includes('وجه') ||
    secondColLower.includes('back') ||
    secondColLower.includes('answer') ||
    secondColLower.includes('إجابة') ||
    secondColLower.includes('شرح');

  const startIndex = isHeader ? 1 : 0;
  const cards: ParsedCsvCard[] = [];

  for (let i = startIndex; i < validRows.length; i++) {
    const cols = validRows[i];
    if (cols.length >= 2) {
      const front = cols[0];
      const back = cols[1];
      const hint = cols[2] || undefined;

      if (front || back) {
        cards.push({
          front: front || 'بدون سؤال',
          back: back || 'بدون إجابة',
          hint: hint && hint.trim() ? hint.trim() : undefined,
        });
      }
    } else if (cols.length === 1 && cols[0].includes('=')) {
      // Key=Value format fallback
      const [f, b] = cols[0].split('=').map((s) => s.trim());
      if (f && b) {
        cards.push({ front: f, back: b });
      }
    }
  }

  if (cards.length === 0) {
    return {
      cards: [],
      headerDetected: isHeader,
      error: 'لم نتمكن من العثور على أعمدة السؤال والإجابة. تأكد من إدراج السؤال والإجابة في كل سطر مفصولين بفاصلة.',
    };
  }

  return { cards, headerDetected: isHeader };
}

/**
 * Downloads a sample CSV file for users to easily test or template their flashcards
 */
export function downloadSampleCsv() {
  const sampleData = `السؤال / الوجه الأمامي,الإجابة / الوجه الخلفي,التلميح (اختياري)
"ما هي المساحة الأدنى للقطعة السكنية في الرياض؟","يعتمد على المخطط التنظيمي وحسب اشتراطات البلدية (عادة 200 - 300 م2)","راجع كود البناء السعودي"
"ما هو التثمين العقاري؟","عملية تقدير القيمة السوقية العادلة للعقار بناء على مقوماته الفنية والموقع والأسعار المماثلة","طريقة المقارنة بالسوق"
"ما هي ضريبة التصرفات العقارية؟","ضريبة تفرض بنسبة 5% على جميع التصرفات العقارية كالبيع أو الهبة","تطبق عند نقل الملكية"
"ما هو نظام المالك والمستأجر؟","العقد الإلكتروني الموثق عبر شبكة إيجار لحفظ حقوق الأطراف","شبكة إيجار"`;

  const blob = new Blob(['\uFEFF' + sampleData], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'نموذج_بطاقات_عقار_تراك.csv';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
