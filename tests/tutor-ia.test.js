// Il tutor dichiara di essere un'IA e non nega di esserlo (node --test tests/tutor-ia.test.js).
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path')
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8')

function controlli(t) {
  const e = []
  if (/Non menzionare mai di essere|NON USCIRE MAI DAL PERSONAGGIO/.test(t)) e.push('è tornato il divieto di dire che è un\'IA')
  if (/Sei Marco Ferretti, imprenditore|Sei qualcuno che ha vissuto il problema|Parli come un imprenditore che ha imparato/.test(t)) e.push('il tutor si presenta come una persona')
  if (!/Sei Marco, un tutor basato su intelligenza artificiale/.test(t)) e.push('manca la presentazione come IA')
  if (!/rispondi chiaramente che sei un\\'intelligenza artificiale/.test(t)) e.push('manca la regola: se chiedono, è un\'IA')
  if (!/Non raccontare mai esperienze come vissute da te/.test(t)) e.push('manca la regola sulle esperienze')
  const AVVISO = 'Marco è un tutor basato su intelligenza artificiale. Può commettere errori.'
  for (const id of ['avviso-ia-chat', 'avviso-ia-voce']) if (!t.includes(`id="${id}">${AVVISO}</`)) e.push('avviso mancante: ' + id)
  if (t.indexOf('id="avviso-ia-chat"') > t.indexOf('id="chat-messages"')) e.push('l\'avviso deve stare prima dei messaggi')
  if (!t.includes('<h3>Marco · Tutor IA</h3>') || /<h3>Marco Ferretti<\/h3>|<p>Formatore —/.test(t)) e.push('l\'intestazione della chat deve dire «Marco · Tutor IA»')
  return e
}

test('tutor: dichiara di essere un\'IA', () => assert.deepEqual(controlli(html), []))
test('DIFETTI VOLUTI: ogni copia rotta viene scoperta', () => {
  const rotte = {
    'divieto rimesso': html.replace('## REGOLA 11', 'Non menzionare mai di essere un\\\'IA ## REGOLA 11'),
    'presentazione come persona': html.replace('Sei Marco, un tutor basato su intelligenza artificiale', 'Sei Marco Ferretti, imprenditore'),
    'regola «se chiedono» tolta': html.replace('rispondi chiaramente che sei', 'rispondi che sei'),
    'regola sulle esperienze tolta': html.replace('Non raccontare mai esperienze', 'Racconta esperienze'),
    'frase «ha vissuto il problema» rimessa': html.replace('Non sei un chatbot entusiasta.', 'Non sei un chatbot entusiasta. Sei qualcuno che ha vissuto il problema.'),
    'avviso in chat tolto': html.replace('id="avviso-ia-chat"', 'id="x"'),
    'avviso vicino alla voce tolto': html.replace('id="avviso-ia-voce"', 'id="y"'),
    'intestazione di prima': html.replace('<h3>Marco · Tutor IA</h3>', '<h3>Marco Ferretti</h3>'),
  }
  for (const [nome, copia] of Object.entries(rotte)) { assert.notEqual(copia, html, nome); assert.notDeepEqual(controlli(copia), [], nome) }
})
