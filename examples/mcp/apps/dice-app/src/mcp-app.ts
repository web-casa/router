import { App } from '@modelcontextprotocol/ext-apps';

const valueEl = document.getElementById('value')!;
const sidesEl = document.getElementById('sides')!;
let sides = 6;

function show(result: { structuredContent?: Record<string, unknown> }) {
  const roll = result.structuredContent as { sides: number; value: number } | undefined;
  if (!roll) return;
  sides = roll.sides;
  sidesEl.textContent = String(roll.sides);
  valueEl.textContent = String(roll.value);
}

const app = new App({ name: 'Dice View', version: '1.0.0' });

// Set handlers before connect(), or the first tool result can arrive before anyone listens.
app.ontoolresult = show;

document.getElementById('again')!.addEventListener('click', async () => {
  // The View calls the server's tool through the host.
  show(await app.callServerTool({ name: 'roll_dice', arguments: { sides } }));
});

app.connect();
