import ivm from 'isolated-vm';

const code = `
module.exports = async (input) => {
  return { message: 'hi ' + (input.name || 'world') };
};
`;

async function run() {
  const isolate = new ivm.Isolate({ memoryLimit: 128 });
  const context = await isolate.createContext();
  const jail = context.global;

  await context.eval(`
    const module = { exports: {} };
    const exports = module.exports;
    const input = { name: 'Manual' };
    const env = {};
  `);

  const wrappedCode = `
    (async () => {
      try {
        ${code}
        let handler;
        if (typeof module !== 'undefined' && module.exports) {
          if (typeof module.exports === 'object' && module.exports !== null) {
            handler = module.exports.main || module.exports.handler || module.exports.default;
          } else if (typeof module.exports === 'function') {
            handler = module.exports;
          }
        }
        if (typeof handler !== 'function') {
          throw new Error('no handler');
        }
  const result = await handler(input, env);
  return { handlerType: typeof handler, result };
      } catch (error) {
        throw error;
      }
    })();
  `;

  const result = await context.eval(wrappedCode, { timeout: 1000 });
  console.log('typeof result', typeof result);
  console.log('constructor', result?.constructor?.name);
  console.log('value', result);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
