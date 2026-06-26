import { normalizeForStorage, equalPhones, formatForDisplay } from '../src/lib/phone';

console.log('Testing Phone Normalization\n');
console.log('='.repeat(80));

const testCases = [
  { input: ' +91 94966 78788 ', expected: '+919496678788', description: 'Indian with spaces' },
  { input: '94471 49524', expected: '+919447149524', description: 'Indian 10-digit with spaces' },
  { input: '9207269774', expected: '+919207269774', description: 'Indian 10-digit no spaces' },
  { input: '+4917623972719', expected: '+4917623972719', description: 'German with plus' },
  { input: '+965 6593 7492', expected: '+96565937492', description: 'Kuwait with spaces' },
  { input: '919496678788', expected: '+919496678788', description: 'Indian with country code no plus' },
  { input: '+91-9876543210', expected: '+919876543210', description: 'Indian with dash' },
  { input: '  +91 98765 43210  ', expected: '+919876543210', description: 'Indian with extra spaces' },
];

console.log('\n📱 Phone Normalization Tests:\n');

let passed = 0;
let failed = 0;

for (const test of testCases) {
  const result = normalizeForStorage(test.input, 'IN');
  const success = result.phoneE164 === test.expected;
  
  if (success) {
    console.log(`✅ PASS: ${test.description}`);
    console.log(`   Input:    "${test.input}"`);
    console.log(`   Expected: ${test.expected}`);
    console.log(`   Got:      ${result.phoneE164}`);
    passed++;
  } else {
    console.log(`❌ FAIL: ${test.description}`);
    console.log(`   Input:    "${test.input}"`);
    console.log(`   Expected: ${test.expected}`);
    console.log(`   Got:      ${result.phoneE164}`);
    failed++;
  }
  
  console.log(`   Raw:      ${result.phoneRaw}`);
  console.log(`   Country:  ${result.phoneCountry}`);
  console.log(`   National: ${result.phoneNational}`);
  console.log(`   Digits:   ${result.phoneDigits}`);
  console.log('');
}

console.log('='.repeat(80));
console.log(`\n📊 Results: ${passed} passed, ${failed} failed\n`);

// Test equality
console.log('='.repeat(80));
console.log('\n🔍 Phone Equality Tests:\n');

const equalityTests = [
  { a: '+919496678788', b: '9496678788', shouldBeEqual: true },
  { a: '+91 94966 78788', b: '919496678788', shouldBeEqual: true },
  { a: '9496678788', b: '9447149524', shouldBeEqual: false },
];

for (const test of equalityTests) {
  const result = equalPhones(test.a, test.b, 'IN');
  const success = result === test.shouldBeEqual;
  
  if (success) {
    console.log(`✅ PASS: ${test.a} ${result ? '==' : '!='} ${test.b}`);
  } else {
    console.log(`❌ FAIL: ${test.a} expected ${test.shouldBeEqual ? '==' : '!='} ${test.b}, got ${result ? '==' : '!='}`);
  }
}

console.log('\n='.repeat(80));

// Test formatting
console.log('\n📝 Phone Formatting Tests:\n');

const formatTests = ['+919496678788', '+4917623972719', '+96565937492'];

for (const phone of formatTests) {
  const formatted = formatForDisplay(phone, 'IN');
  console.log(`${phone} -> ${formatted}`);
}

console.log('\n='.repeat(80));
console.log('\n✅ All tests completed!\n');

