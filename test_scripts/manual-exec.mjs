const payload = {
  language: 'javascript',
  name: `manualtest${Date.now()}`,
  displayName: 'Manual Test',
  description: 'Manual test agent for integration checks.',
  code: "module.exports = async (input) => ({ message: 'hi ' + (input.name || 'world') });",
};

async function run() {
  let res = await fetch('http://localhost:3000/api/deploy', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  let data = await res.json();
  console.log('deploy status', res.status, data);
  const agentId = data?.data?.agentId;

  res = await fetch(`http://localhost:3000/api/agents/${agentId}/execute`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ input: { name: 'Manual' } }),
  });
  data = await res.json();
  console.log('exec status', res.status, data);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
