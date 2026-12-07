// Direct, project-scoped REA MCP connection: does not edit user MCP configuration.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';

const requireTool=createRequire(path.resolve('tools/rea/package.json'));
let Client,StdioClientTransport,launcher;
try {
  ({Client}=await import(pathToFileURL(requireTool.resolve('@modelcontextprotocol/client')).href));
  ({StdioClientTransport}=await import(pathToFileURL(requireTool.resolve('@modelcontextprotocol/client/stdio')).href));
  launcher=path.join(path.dirname(requireTool.resolve('rea-agents/package.json')),'scripts/rea.mjs');
} catch {
  console.error('Optional REA tooling not installed. Run: npm install --prefix tools/rea --ignore-scripts');
  process.exit(1);
}

await mkdir('evidence/rea', { recursive: true });
const client = new Client({ name: 'giahoai-reconstruction', version: '1.0.0' });
const transport = new StdioClientTransport({
  command: process.execPath,
  args: [launcher, 'mcp'],
  stderr: 'inherit',
});
try {
  await client.connect(transport);
  const list = await client.listTools();
  await writeFile('evidence/rea/tool-catalog.json', JSON.stringify(list, null, 2));
  const name = process.argv[2];
  if (!name || name === 'list') {
    const relevant = list.tools.filter(x => /browser|web_page|javascript_application|recover_javascript|binary_session/.test(x.name));
    console.log(JSON.stringify(relevant.map(({name,description,inputSchema})=>({name,description,inputSchema})), null, 2));
  } else {
    if (!list.tools.some(x=>x.name===name)) throw new Error(`Tool not advertised: ${name}`);
    const args = JSON.parse(await readFile(process.argv[3], 'utf8'));
    const result = await client.callTool({name, arguments:args},{timeout:600000});
    const file = process.argv[4] || `evidence/rea/${name}.json`;
    await writeFile(file, JSON.stringify(result, null, 2));
    console.log(`Saved complete REA MCP result: ${file}`);
    for (const content of result.content || []) {
      if (content.type === 'text') console.log(content.text.slice(0, 6500));
    }
    if (name==='analyze_javascript_application') {
      const exported = await client.callTool({name:'export_evidence_bundle',arguments:{
        path:path.resolve('evidence/rea/static-complete-bundle.json'),overwrite:true,
      }},{timeout:600000});
      await writeFile('evidence/rea/static-export-result.json',JSON.stringify(exported,null,2));
    }
  }
} finally {
  await client.close();
}
