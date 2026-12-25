// Il tutor dichiara di essere un'IA, non nega di esserlo e non racconta la storia dell'autore come propria (node --test tests/tutor-ia.test.js).
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path')
const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8')
const AVVISO = 'Marco è un tutor basato su intelligenza artificiale. Può commettere errori.'

function controlli(t) {
  const e = []
  if (/Non menzionare mai di essere|NON USCIRE MAI DAL PERSONAGGIO/.test(t)) e.push('è tornato il divieto di dire che è un\'IA')
  if (!/rispondi chiaramente che sei un\\'intelligenza artificiale/.test(t)) e.push('manca la regola: se chiedono, è un\'IA')
  if (!/Non raccontare mai esperienze come vissute da te/.test(t)) e.push('manca la regola sulle esperienze')
  if (/Sei Marco Ferretti, imprenditore|Ho chiuso la mia azienda|Succedeva nella mia|che ho visto|mi ha raccontato|che incontro\./.test(t)) e.push('il tutor racconta esperienze in prima persona')
  for (const id of ['avviso-ia-chat', 'avviso-ia-voce']) if (!t.includes(`id="${id}">${AVVISO}</`)) e.push('avviso mancante: ' + id)
  if (t.indexOf('id="avviso-ia-chat"') > t.indexOf('id="chat-messages"')) e.push('l\'avviso deve stare prima dei messaggi')
  if (!t.includes('<h3>Marco · Tutor IA</h3>')) e.push('l\'intestazione della chat deve dire «Marco · Tutor IA»')
  if (!t.includes('Dal metodo di Marco Ferretti (pseudonimo).') || /Con Marco Ferretti/.test(t)) e.push('la pagina iniziale deve dire «Dal metodo di Marco Ferretti (pseudonimo)»')
  return e
}

test('tutor: dichiara di essere un\'IA', () => assert.deepEqual(controlli(html), []))
test('DIFETTI VOLUTI: ogni copia rotta viene scoperta', () => {
  const rotte = {
    'intestazione di prima': html.replace('<h3>Marco · Tutor IA</h3>', '<h3>Marco Ferretti</h3>'),
    'pagina iniziale di prima': html.replace('Dal metodo di Marco Ferretti (pseudonimo).', 'Con Marco Ferretti, imprenditore che ha imparato a sue spese.'),
    'divieto rimesso': html.replace('## REGOLA 11', 'Non menzionare mai di essere un\\\'IA ## REGOLA 11'),
    'regola «se chiedono» tolta': html.replace('rispondi chiaramente che sei', 'rispondi che sei'),
    'storia in prima persona': html.replace('L\'autore di questo corso ha chiuso la sua azienda', 'Ho chiuso la mia azienda'),
    'avviso in chat tolto': html.replace('id="avviso-ia-chat"', 'id="x"'),
    'avviso vicino alla voce cambiato': html.replace(`id="avviso-ia-voce">${AVVISO}`, 'id="avviso-ia-voce">Ciao'),
  }
  for (const [nome, copia] of Object.entries(rotte)) { assert.notEqual(copia, html, nome); assert.notDeepEqual(controlli(copia), [], nome) }
})
