const merchantId = process.env.HYP_MERCHANT_ID || '4501907028';
const passP = process.env.HYP_PASSP || '';

const commonParams = {
  Merchant: merchantId,
  Amount: '250',
  Currency: 'ILS',
  Order: 'TEST-DIRECT-' + Date.now(),
  Coin: '1',
  ClientName: 'יונתן',
  ClientLName: 'כהן',
  email: 'test@example.com',
  phone: '',
  SuccessURL: 'https://example.com/success',
  ErrorURL: 'https://example.com/cancel'
};

const signParams = new URLSearchParams({
  action: 'APISign',
  ...commonParams,
  Passp: passP
});

const url = `https://pay.hyp.co.il/p/?${signParams.toString()}`;
console.log('🌐 Direct APISign URL:');
console.log(url);
console.log('\n📋 Parameters:');
console.log(JSON.stringify(Object.fromEntries(signParams), null, 2));
