const express = require('express');
const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// قاعدة البيانات المؤقتة لحفظ وتجميع رصيد الزبائن
const users = {};

app.post('/sms', (req, res) => {
    try {
        // قراءة البيانات القادمة من الهاتف بشكل آمن تماماً
        const incomingText = req.body.message || req.body.text || "";
        
        if (!incomingText) {
            return res.status(200).json({ ok: false, error: "Empty message" });
        }

        console.log("الرسالة المستلمة من المدار:", incomingText);

        // 1. التقاط الرقم الدولي المكون من 12 خانة (2189xxxxxxxx)
        const phoneMatch = incomingText.match(/(2189\d{8})/);
        
        // 2. التقاط القيمة المالية التي تسبق كلمة "د.ل" مباشرة
        const amountMatch = incomingText.match(/(\d+(\.\d+)?)\s*د\.ل/);

        if (phoneMatch && amountMatch) {
            let senderPhone = phoneMatch[1]; // الرقم الدولي (مثلاً: 218915090577)
            const amount = parseFloat(amountMatch[1]); // قيمة الرصيد (مثلاً: 2)

            // تحويل الرقم تلقائياً من الصيغة الدولية إلى الصيغة المحلية (091xxxxxxx)
            if (senderPhone.startsWith('218')) {
                senderPhone = '0' + senderPhone.slice(3);
            }

            // إضافة الرصيد لحساب المشترك وتجميعه
            if (!users[senderPhone]) users[senderPhone] = 0;
            users[senderPhone] += amount;

            console.log(`✅ [دفع تلقائي ناجح]: تم شحن ${amount} دينار للرقم ${senderPhone}. الرصيد الحالي: ${users[senderPhone]}`);
            
            return res.status(200).json({ ok: true, status: "Payment Processed" });
        } else {
            console.log("⚠️ الرسالة لا تطابق صيغة تحويل المدار الرسمية (تم تجاهلها بأمان).");
            return res.status(200).json({ ok: true, status: "Ignored" });
        }

    } catch (error) {
        // درع الحماية: مستحيل ينهار السيرفر باللون الأحمر في Railway بعد اليوم
        console.error("❌ خطأ غير متوقع وتم التعامل معه بأمان:", error.message);
        return res.status(200).json({ ok: false, error: "Handled safely" });
    }
});

// رابط فحص الرصيد الخاص بموقعك
app.get('/balance/:phone', (req, res) => {
    const phone = req.params.phone;
    res.json({ balance: users[phone] || 0 });
});

// تشغيل السيرفر
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`✅ السيرفر شغال لوز اللوز وعلى بورت ${PORT}`));

