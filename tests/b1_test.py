# Parcours du lot B (« Catégories, reclassement ») :
#   python3 tests/b1_test.py <url de index.html> <dossier de captures>
#   1. Un ancien paquet (catégories écrites à l'ancienne) est relu et reclassé sans rien perdre.
#   2. Éditeur de fiche : trois blocs, dix-sept choix, chacun avec son exemple ; le nom « prepositional & phrasal verbs »
#      dans un paquet d'anglais ; la case « Cette image montre le sens littéral », seulement pour une expression ou un
#      proverbe, et qui se garde.
#   3. « Adjectif ou nom + préposition » : jamais de question à choix à l'écran, l'étudiant écrit.
#   4. Expressions : un choix n'oppose que des groupes de même forme.
#   5. Mode essai : toucher un jour ou l'heure du rappel ne change pas les vrais réglages.
import sys, re, os, tempfile
from playwright.sync_api import sync_playwright

url, out = sys.argv[1], sys.argv[2]
teacher = url.replace('index.html', 'enseignant.html') + '#accueil'
S = 'window.__elefiches.state'
def until(page, expr, ms=8000):      # attente par relectures : la politique de sécurité du site interdit l'évaluation de texte dans la page
    for _ in range(ms // 100):
        if page.evaluate(expr): return
        page.wait_for_timeout(100)
    raise AssertionError('attente dépassée : ' + expr)
flat = lambda x: re.sub(r'\s+', ' ', re.sub(r'[  ]', ' ', (x or '').replace('’', "'"))).strip()

CSV = """Word;Definition;Traduction FR;Example 1;Example 2;Catégorie grammaticale
To look after someone;To take care of someone.;S'occuper de quelqu'un;She looks after her little brother.;Who looks after the dog?;prepositional verb
To turn something on;To make a machine start working.;Allumer;Can you turn the light on?;Turn on the radio, please.;phrasal verb
To give up;To stop trying.;Abandonner;Don't give up now.;He gave up after an hour.;verbe à particule
Heavy rain;A lot of rain.;Une forte pluie;There was heavy rain all night.;Heavy rain is expected.;collocation
To make a mistake;To do something wrong.;Faire une erreur;I made a mistake.;Everybody makes a mistake.;collocation
To take a break;To stop working for a short time.;Faire une pause;Let us take a break.;She takes a break at ten.;expression
To cost an arm and a leg;To be very expensive.;Coûter les yeux de la tête;It costs an arm and a leg.;That car cost an arm and a leg.;idiom
A piece of cake;Something very easy to do.;Un jeu d'enfant;The test was a piece of cake.;It is a piece of cake.;expression idiomatique
Afraid of something;Feeling fear because of something.;Avoir peur de quelque chose;She is afraid of spiders.;Are you afraid of the dark?;adjective + preposition
Proud of someone;Feeling pleased about someone.;Fier de quelqu'un;He is proud of his son.;I am proud of you.;adjective + preposition
A reason for something;Why something happens.;Une raison de quelque chose;Is there a reason for the delay?;Give me a reason for this.;noun + preposition
Nice to meet you.;What you say when you meet someone for the first time.;Enchanté.;Hello, nice to meet you.;Nice to meet you, I am Tom.;formule de situation
Better late than never.;It is better to do something late than not at all.;Mieux vaut tard que jamais.;You are here at last: better late than never.;Better late than never, she said.;proverb
A deadline;The latest date by which something must be finished.;Une date limite;The deadline is Friday.;We missed the deadline.;noun
"""
FORCE = """async ([word, force, box]) => {
  const m = await import('./js/session.js'), S = window.__elefiches.state, d = S.session.deck, card = d.cards.find(c => c.word === word);
  const a = m.buildActivity(d, card, box, Math.random, { force });
  const st = window.__elefiches.step; st.card = card; st.activity = a; st.intro = false; S.local = null; S.feedback = null; window.__elefiches.rerender();
  return { type: a.type, options: a.options || null, shapes: (a.options || []).map(o => { const c = d.cards.find(x => x.word.toLowerCase() === String(o).toLowerCase() || m.meaning(x, d.help) === o); return c ? m.unitShape(c, d.lang) : '?'; }) }; }"""

with sync_playwright() as p:
    b = p.chromium.launch(); c = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=2, locale='fr-FR'); page = c.new_page()
    errs = []; page.on('console', lambda m: errs.append(m.text) if m.type == 'error' else None); page.on('pageerror', lambda e: errs.append(str(e)))

    # ---- 1. Un ancien paquet est relu et reclassé.
    path = os.path.join(tempfile.mkdtemp(), 'old.csv'); open(path, 'w', encoding='utf-8').write(CSV)
    page.goto(teacher); page.wait_for_selector('.deck'); page.click('[data-action=teacher]'); page.wait_for_selector('form[data-submit=import]')
    page.evaluate("document.querySelectorAll('form[data-submit=import] details').forEach(d => { d.open = true; })")
    page.fill('form[data-submit=import] input[name=name]', 'Ancien paquet'); page.set_input_files('input[name=files]', path)
    page.select_option('form[data-submit=import] select[name=lang]', 'en'); page.select_option('form[data-submit=import] select[name=level]', 'B1')
    page.click('form[data-submit=import] button.primary'); until(page, f"{S}.decks.some(d => d.name === 'Ancien paquet')")
    kinds = page.evaluate(f"import('./js/kinds.js').then(K => Object.fromEntries({S}.decks.find(d => d.name === 'Ancien paquet').cards.map(c => [c.word, K.kindOf(c)])))")
    assert kinds == {'To look after someone': 'verbe prépositionnel', 'To turn something on': 'verbe prépositionnel', 'To give up': 'verbe prépositionnel', 'Heavy rain': 'expression', 'To make a mistake': 'expression', 'To take a break': 'expression',
                     'To cost an arm and a leg': 'expression', 'A piece of cake': 'expression', 'Afraid of something': 'mot + préposition', 'Proud of someone': 'mot + préposition', 'A reason for something': 'mot + préposition',
                     'Nice to meet you.': 'formule', 'Better late than never.': 'proverbe', 'A deadline': 'nom'}, kinds
    assert page.locator('.banner.warn [data-action=sort]').count() == 0, 'toutes les fiches ont une catégorie : rien à classer'
    assert 'catégorie qui n\'existe pas' not in flat(page.inner_text('#app')), 'aucune alerte de langue pour les anciennes catégories'

    # ---- 2. Éditeur de fiche.
    did = page.evaluate(f"{S}.decks.find(d => d.name === 'Ancien paquet').id")
    page.goto('about:blank'); page.goto(teacher); page.wait_for_selector('.deck'); page.click('[data-action=teacher]'); page.wait_for_selector('.decklist [data-action=edit]')
    page.locator(f'.decklist [data-action=edit][data-id="{did}"]').click(); page.wait_for_selector('.cardlist')
    def open_card(word):
        cid = page.evaluate(f"{S}.decks.find(d => d.id === {did!r}).cards.find(c => c.word === {word!r}).id")
        page.locator(f'.cardrow[data-action=card][data-id="{cid}"]').click(); page.wait_for_selector('form[data-submit=card] select[name=pos]'); return cid
    open_card('To look after someone')
    sel = page.locator('select[name=pos]')
    assert page.input_value('select[name=pos]') == 'verbe prépositionnel'
    assert [flat(x) for x in sel.locator('optgroup').evaluate_all("els => els.map(e => e.label)")] == ['Un mot', 'Verbes et auxiliaires', 'Plusieurs mots']
    labels = [flat(x) for x in sel.locator('optgroup option').all_inner_texts()]
    assert len(labels) == 17 and all(x.endswith(')') and ' (' in x for x in labels), labels
    assert 'Prepositional & phrasal verbs (to look after someone, to turn something on)' in labels and 'Collocations / idioms / expressions (heavy rain, a piece of cake)' in labels and 'Phrase toute faite (Nice to meet you.)' in labels and 'Nom (a deadline, a shout-out)' in labels and 'Auxiliaire modal (can: I can swim)' in labels, labels
    assert not page.locator('[data-literal]').is_visible(), 'un verbe : pas de case « sens littéral »'
    page.evaluate("(() => { const s = document.querySelector('select[name=pos]'); s.size = 21; s.style.height = 'auto'; })()")      # la liste dépliée, pour la capture seulement
    page.locator('select[name=pos]').screenshot(path=f'{out}/b1-2-liste-anglais-telephone.png')
    page.evaluate("(() => { const s = document.querySelector('select[name=pos]'); s.size = 0; s.style.height = ''; })()")
    page.click('form[data-submit=card] .link[data-action=edit]'); page.wait_for_selector('.cardlist')
    cid = open_card('A piece of cake')
    lit = page.locator('[data-literal]'); assert page.input_value('select[name=pos]') == 'expression' and lit.is_visible() and not lit.locator('input').is_checked()
    assert flat(lit.locator('label').inner_text()) == 'Cette image montre le sens littéral'
    sel.select_option('nom'); assert not lit.is_visible(), 'la case suit la catégorie'
    sel.select_option('proverbe'); assert lit.is_visible()
    sel.select_option('expression'); lit.locator('input').check()
    page.locator('form[data-submit=card] fieldset', has=page.locator('[data-literal]')).screenshot(path=f'{out}/b1-2-case-image-litterale.png')
    page.set_viewport_size({'width': 1280, 'height': 900}); page.wait_for_timeout(150)      # les mêmes, sur un écran d'ordinateur
    page.locator('form[data-submit=card] fieldset', has=page.locator('[data-literal]')).screenshot(path=f'{out}/b1-6-case-image-ordinateur.png')
    page.evaluate("(() => { const s = document.querySelector('select[name=pos]'); s.size = 21; s.style.height = 'auto'; })()")
    page.locator('select[name=pos]').screenshot(path=f'{out}/b1-6-liste-anglais-ordinateur.png')
    page.evaluate("(() => { const s = document.querySelector('select[name=pos]'); s.size = 0; s.style.height = ''; })()")
    page.set_viewport_size({'width': 390, 'height': 844}); page.wait_for_timeout(150)
    page.click('form[data-submit=card] button.primary'); page.wait_for_selector('.cardlist')
    assert page.evaluate(f"{S}.decks.find(d => d.id === {did!r}).byId[{cid!r}].literal") is True
    assert page.evaluate(f"{S}.decks.find(d => d.id === {did!r}).byId[{cid!r}].pos") == 'expression', 'la fiche enregistrée porte la nouvelle catégorie'
    open_card('A piece of cake'); assert page.locator('[data-literal] input').is_checked(), 'la case se garde'
    page.locator('select[name=pos]').select_option('nom'); page.click('form[data-submit=card] button.primary'); page.wait_for_selector('.cardlist')
    assert page.evaluate(f"{S}.decks.find(d => d.id === {did!r}).byId[{cid!r}].literal ?? null") is None, 'un nom : la case est retirée avec la catégorie'
    open_card('A piece of cake'); page.locator('select[name=pos]').select_option('expression'); page.click('form[data-submit=card] button.primary'); page.wait_for_selector('.cardlist')
    # « Classer les mots » : l'aide et les groupes déjà rangés portent le nom du paquet d'anglais.
    page.click('.decktabs [data-action=sort]'); page.wait_for_selector('section[data-sort=kind]')
    page.locator('details.kindhelp summary').click()
    page.evaluate("document.querySelector('.sortbar').style.visibility = 'hidden'")      # la barre collante passerait sur la capture
    page.locator('details.kindhelp').screenshot(path=f'{out}/b1-2-aide-categories-telephone.png')
    page.evaluate("document.querySelector('.sortbar').style.visibility = ''")
    page.locator('section[data-sort=kind] details.more:not(.kindhelp) summary').click()
    done = [flat(x) for x in page.locator('section[data-sort=kind] details.more:not(.kindhelp) legend').all_inner_texts()]
    assert any(x.startswith('Prepositional & phrasal verbs · 3') for x in done) and any(x.startswith('Collocations / idioms / expressions · 5') for x in done) and any(x.startswith('Adjectif ou nom + préposition · 3') for x in done), done
    assert page.evaluate("document.documentElement.scrollWidth") <= 390, 'pas de débordement horizontal à 390 pixels'

    # ---- 3 et 4. Côté étudiant : ce que la séance montre.
    page.goto('about:blank'); page.goto(url); page.wait_for_selector('.deck')
    card_ = page.locator('.deck', has_text='Ancien paquet'); card_.locator('button.primary').first.click()
    until(page, f"!!{S}.session && !!window.__elefiches.step")
    for word in ('Afraid of something', 'A reason for something', 'Proud of someone'):
        for force in ('qcm', 'qcm-rev', 'cloze-choice'):
            for box in (1, 2, 3):
                got = page.evaluate(FORCE, [word, force, box])
                assert got['options'] is None, (word, force, box, got)
                assert page.locator('#app .options').count() == 0 and page.locator('#app form.typed, #app .bank').count() >= 1, (word, force, got['type'], 'à l’écran : pas de choix')
    page.evaluate(FORCE, ['Afraid of something', 'qcm', 3]); page.screenshot(path=f'{out}/b1-3-mot-preposition-ecrit.png')
    seen = 0
    for word in ('To make a mistake', 'To take a break', 'To cost an arm and a leg', 'Heavy rain', 'A piece of cake'):
        for force in ('qcm', 'qcm-rev'):
            for _ in range(6):
                got = page.evaluate(FORCE, [word, force, 2])
                if got['options']: seen += 1; assert len(set(got['shapes'])) == 1 and '?' not in got['shapes'], (word, force, got)
    assert seen >= 12, ('les groupes verbaux gardent des questions à choix', seen)
    for _ in range(8): assert page.evaluate(FORCE, ['A piece of cake', 'qcm-rev', 2])['options'] is None, 'seul groupe nominal du paquet : il s’écrit'
    got = page.evaluate(FORCE, ['To make a mistake', 'qcm-rev', 2]); page.screenshot(path=f'{out}/b1-4-expressions-meme-forme.png')

    # ---- 5. Mode essai : les vrais rappels ne changent pas.
    page.goto('about:blank'); page.goto(teacher); page.wait_for_selector('.deck'); page.click('[data-action=teacher]'); page.wait_for_selector('.sbcard')
    before = page.evaluate(f"JSON.stringify({S}.remind || null)")
    page.click('[data-action=sb-on]'); page.wait_for_selector('section.sandbox')
    page.locator('.deck [data-action=place]').first.click(); page.wait_for_selector('.placelist'); page.click('[data-action=place-skip]'); page.wait_for_selector('.paces')      # « Ton plan », en mode essai
    pills = page.locator('.moment .days [data-action=rem-day]')
    assert pills.count() >= 7, 'les pastilles de jours sont à l’écran en mode essai'
    pills.first.click(); page.wait_for_selector('.toast')
    assert flat(page.inner_text('.toast')) == 'Mode essai : tes vrais rappels ne changent pas.', page.inner_text('.toast')
    assert page.evaluate(f"JSON.stringify({S}.remind || null)") == before, 'les jours du rappel n’ont pas bougé'
    if page.locator('#remtime').count():
        page.fill('#remtime', '07:05'); page.dispatch_event('#remtime', 'change'); page.wait_for_timeout(100)
        assert page.evaluate(f"JSON.stringify({S}.remind || null)") == before, 'l’heure du rappel n’a pas bougé'
    page.screenshot(path=f'{out}/b1-5-mode-essai-rappels.png')

    assert not errs, errs
    b.close()
print('b1_test : ok')
