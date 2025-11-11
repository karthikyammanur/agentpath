// Sample agent code for testing
export const simpleAgent = `
module.exports = async (input, env) => {
  return { 
    message: \`Hello, \${input.name || 'World'}!\`,
    timestamp: new Date().toISOString(),
    input: input
  };
};
`;

export const calculatorAgent = `
module.exports = async (input, env) => {
  const { operation, a, b } = input;
  
  let result;
  switch(operation) {
    case 'add': result = a + b; break;
    case 'subtract': result = a - b; break;
    case 'multiply': result = a * b; break;
    case 'divide': result = b !== 0 ? a / b : 'Error: Division by zero'; break;
    default: result = 'Unknown operation';
  }
  
  return { operation, a, b, result };
};
`;

export const errorAgent = `
module.exports = async (input, env) => {
  throw new Error('Intentional test error');
};
`;

export const envAgent = `
module.exports = async (input, env) => {
  return {
    hasApiKey: !!env.API_KEY,
    apiKeyValue: env.API_KEY,
    input: input
  };
};
`;
