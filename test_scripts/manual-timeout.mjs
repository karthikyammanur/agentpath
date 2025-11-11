const code = `module.exports = async (input, env) => { while(true) {} return { done: true }; };`;

async function run() {
  const payload = {
    language: 'javascript',
    name: `timeouttest${Date.now()}`,
    displayName: 'Timeout Test',
    description: 'Timeout test for infinite loop',
    code,
  };

  const res = await fetch('http://localhost:3000/api/deploy', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  console.log('status', res.status);
  console.log('body', data);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
