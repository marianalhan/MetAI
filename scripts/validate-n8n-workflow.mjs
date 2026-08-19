import fs from 'node:fs';

const workflowPath = process.argv[2] || 'workflows/n8n-metai.json';
const workflow = JSON.parse(fs.readFileSync(workflowPath, 'utf8'));
const nodes = workflow.nodes || [];
const connections = workflow.connections || {};
const names = new Set(nodes.map((node) => node.name));
const errors = [];
const warnings = [];

if (!workflow.name) errors.push('Workflow must have a name.');
if (!workflow.id) errors.push('Workflow must have an id for n8n CLI import.');
if (typeof workflow.active !== 'boolean') {
  errors.push('Workflow must declare active as true or false for deterministic import state.');
}
if (nodes.length === 0) errors.push('Workflow must contain at least one node.');

for (const node of nodes) {
  if (!node.id) errors.push(`Node "${node.name || '<unnamed>'}" is missing id.`);
  if (!node.name) errors.push(`Node "${node.id || '<no-id>'}" is missing name.`);
  if (!node.type) errors.push(`Node "${node.name || node.id}" is missing type.`);
  if (!Array.isArray(node.position) || node.position.length !== 2) {
    errors.push(`Node "${node.name}" must have a two-value position array.`);
  }
}

for (const [sourceName, outputs] of Object.entries(connections)) {
  if (!names.has(sourceName)) {
    errors.push(`Connection source "${sourceName}" does not match any node.`);
  }

  for (const [outputIndex, group] of (outputs.main || []).entries()) {
    for (const connection of group || []) {
      if (!names.has(connection.node)) {
        errors.push(
          `Connection from "${sourceName}" output ${outputIndex} points to missing node "${connection.node}".`
        );
      }
    }
  }
}

const respondToWebhookNodes = nodes.filter((node) => node.type === 'n8n-nodes-base.respondToWebhook');
for (const webhookNode of nodes.filter((node) => node.type === 'n8n-nodes-base.webhook')) {
  if (webhookNode.parameters?.responseMode === 'responseNode' && respondToWebhookNodes.length === 0) {
    errors.push(
      `Webhook "${webhookNode.name}" uses responseMode=responseNode but no Respond to Webhook node exists.`
    );
  }
}

for (const aiNode of nodes.filter((node) => String(node.type).includes('langchain'))) {
  if (!aiNode.credentials) {
    warnings.push(`AI node "${aiNode.name}" has no credentials bound; configure credentials after import.`);
  }
}

for (const httpNode of nodes.filter((node) => node.type === 'n8n-nodes-base.httpRequest')) {
  const url = httpNode.parameters?.url;
  if (typeof url === 'string' && url.includes('localhost:3000')) {
    warnings.push(
      `HTTP node "${httpNode.name}" points to localhost:3000; replace it if n8n runs outside the app host.`
    );
  }
}

const summary = {
  workflow: workflow.name,
  file: workflowPath,
  nodeCount: nodes.length,
  connectionSourceCount: Object.keys(connections).length,
  warnings,
  errors,
};

console.log(JSON.stringify(summary, null, 2));

if (errors.length > 0) {
  process.exit(1);
}
