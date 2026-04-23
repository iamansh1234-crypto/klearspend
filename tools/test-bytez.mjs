import Bytez from 'bytez.js';

async function run() {
  try {
    const key = '38223f3c031df44a186f5a7dbb2d9ce6'; // provided key for testing
    const sdk = new Bytez(key);
    const modelId = 'google/gemma-4-E2B-it';
    const model = sdk.model(modelId);
    const { error, output } = await model.run([
      { role: 'user', content: 'Hello from test script' },
    ]);

    console.log('BYTEZ TEST RESULT');
    console.log('error:', error);
    console.log('output:', output);
  } catch (err) {
    console.error('Bytez test threw:', err);
  }
}

run();
