const express = require('express');
const app = express();
app.use(express.json());

const users = {};

app.post('/sms', (req, res) => {
  const { from, message } = req.body;
  const match = message.match(/تم تحويل مبلغ (\d+\.?\d*)/);
  if (match) {
    const amount = parseFloat(match[1]);
    if (!users[from]) users[from] = 0;
    users[from] += amount;
    console.log(`✅ ${from} دفع ${amount} دينار`);
  }
  res.json({ ok: true });
});

app.get('/balance/:phone', (req, res) => {
  const phone = req.params.phone;
  res.json({ balance: users[phone] || 0 });
});

app.listen(3000, () => console.log('✅ السيرفر شغال'));
