const deps = ['express', 'dotenv', 'cors', 'helmet', 'mongoose', 'razorpay', 'joi', 'axios'];
console.log('Verifying dependencies...');
deps.forEach(dep => {
  try {
    require(dep);
    console.log(`✅ ${dep} loaded`);
  } catch (e) {
    console.error(`❌ ${dep} failed:`, e.message);
  }
});
