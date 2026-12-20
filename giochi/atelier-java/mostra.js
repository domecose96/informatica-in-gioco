const exhibitionTitle = 'La mostra interattiva';
const exhibitionArtTitles = ['La casa di sera', bridgeTitle, cityTitle, ticketTitle];

const exhibitionSteps = [
  {
    title: 'Metti l’opera al centro',
    instruction: 'Imposta un BorderLayout sul pannello principale. Aggiungi opera nella zona CENTER. Il pannello e l’etichetta dell’opera sono già pronti.',
    hint: 'Passa new BorderLayout() a pannello.setLayout(). Quando aggiungi un componente con BorderLayout, il secondo argomento di add() indica la zona.',
    readyCode: `import java.awt.BorderLayout;
import java.awt.FlowLayout;
import javax.swing.*;

// Campi della classe. Scrivi le istruzioni dei passaggi nel costruttore.
private final JPanel pannello = new JPanel();
private final JLabel opera = new JLabel("La casa di sera", SwingConstants.CENTER);
private final JPanel comandi = new JPanel();`,
    retry: 'Imposta BorderLayout sul pannello e aggiungi opera con BorderLayout.CENTER.'
  },
  {
    title: 'Riserva lo spazio per i comandi',
    instruction: 'Il pannello comandi è già dichiarato nel «Codice già pronto» del passaggio 1. Aggiungilo al pannello principale nella zona SOUTH. Sulla Tela comparirà una fascia sotto l’opera.',
    hint: 'Usa add() sullo stesso pannello del passaggio precedente. Passagli comandi e la costante della zona in basso.',
    retry: 'Usa pannello.add() con comandi e BorderLayout.SOUTH.'
  },
  {
    title: 'Affianca i pulsanti',
    instruction: 'Imposta un FlowLayout con allineamento al centro sul pannello comandi. Aggiungi prima precedente e poi successivo. Entrambi i pulsanti sono già creati.',
    hint: 'Questa volta setLayout() e add() vanno chiamati su comandi. FlowLayout.CENTER centra la fila e l’ordine delle due chiamate add() decide quale pulsante appare a sinistra.',
    readyCode: `JButton precedente = new JButton("Precedente");
JButton successivo = new JButton("Successivo");`,
    retry: 'Controlla il FlowLayout centrato e l’ordine dei pulsanti nel pannello comandi.'
  },
  {
    title: 'Fai scorrere le opere',
    instruction: 'I metodi mostraPrecedente() e mostraSuccessivo() sono in «Codice già pronto». Collega ogni pulsante al suo metodo. Premi Verifica, poi usa Successivo per andare al Ponte e Precedente per tornare alla Casa.',
    readyCode: `// Campi e metodi della classe. La Tela del gioco mostra anche le immagini.
private final String[] titoli = {
    ${exhibitionArtTitles.map(title => '"' + title + '"').join(',\n    ')}
};
private int indice = 0;

private void mostraPrecedente() {
    indice = (indice - 1 + titoli.length) % titoli.length;
    opera.setText(titoli[indice]);
}

private void mostraSuccessivo() {
    indice = (indice + 1) % titoli.length;
    opera.setText(titoli[indice]);
}`,
    legacyStarter: `precedente.addActionListener(evento -> {
    // Torna all’opera precedente.
});

successivo.addActionListener(evento -> {
    // Mostra l’opera successiva.
});`,
    retry: 'Controlla che ogni pulsante richiami il metodo della direzione giusta nel proprio addActionListener().'
  }
];

// Componenti già pronti all’inizio di ogni passaggio della mostra.
function exhibitionContext(index) {
  const pannello = createSwingComponent('JPanel', []);
  const opera = createSwingComponent('JLabel', [exhibitionArtTitles[0]]);
  const comandi = createSwingComponent('JPanel', []);
  const variables = { pannello, opera, comandi };
  const state = { indice: 0, calls: [] };
  if (index > 0) {
    pannello.layout = createSwingComponent('BorderLayout', []);
    pannello.children.push({ component: opera, zone: 'Center', layout: 'BorderLayout' });
  }
  if (index > 1) pannello.children.push({ component: comandi, zone: 'South', layout: 'BorderLayout' });
  if (index > 1) {
    variables.precedente = createSwingComponent('JButton', ['Precedente']);
    variables.successivo = createSwingComponent('JButton', ['Successivo']);
  }
  if (index > 2) {
    comandi.layout = createSwingComponent('FlowLayout', ['flow-center']);
    comandi.children.push({ component: variables.precedente }, { component: variables.successivo });
  }
  const move = (name, step) => () => {
    state.calls.push(name);
    state.indice = (state.indice + step + exhibitionArtTitles.length) % exhibitionArtTitles.length;
    opera.text = exhibitionArtTitles[state.indice];
  };
  return { variables, state, methods: { mostraPrecedente: move('mostraPrecedente', -1), mostraSuccessivo: move('mostraSuccessivo', 1) } };
}

// Esegue il codice del passaggio e controlla il risultato: restituisce true o lancia un errore con il motivo.
function exhibitionCodeMatches(index, source) {
  const context = exhibitionContext(index);
  const { pannello, opera, comandi, precedente, successivo } = context.variables;
  const before = { pannello: pannello.children.length, comandi: comandi.children.length };
  const run = runSwing(source, context);
  const zoneOf = component => pannello.children.find(child => child.component === component);
  if (index === 0) {
    if (pannello.layout?.type !== 'BorderLayout') throw new Error('Imposta un BorderLayout sul pannello con pannello.setLayout(new BorderLayout()).');
    const placed = zoneOf(opera);
    if (!placed) throw new Error('Aggiungi opera al pannello con pannello.add(opera, BorderLayout.CENTER).');
    if ((placed.zone ?? 'Center') !== 'Center') throw new Error('opera va nella zona centrale: usa BorderLayout.CENTER.');
    if (placed.layout !== 'BorderLayout') throw new Error('Imposta il BorderLayout prima di aggiungere opera: la zona viene letta dal layout al momento di add().');
    return true;
  }
  if (index === 1) {
    const placed = zoneOf(comandi);
    if (!placed) throw new Error('Aggiungi comandi al pannello principale con pannello.add(comandi, BorderLayout.SOUTH).');
    if (placed.zone !== 'South') throw new Error('comandi va nella zona in basso: usa BorderLayout.SOUTH.');
    if (pannello.children.length - before.pannello !== 1) throw new Error('In questo passaggio aggiungi al pannello solo comandi.');
    return true;
  }
  if (index === 2) {
    if (comandi.layout?.type !== 'FlowLayout' || comandi.layout.align !== 'flow-center') {
      throw new Error('Imposta su comandi un FlowLayout centrato: comandi.setLayout(new FlowLayout(FlowLayout.CENTER)).');
    }
    const added = swingAdded(comandi, before.comandi).map(child => child.component);
    if (added.length !== 2 || !added.includes(precedente) || !added.includes(successivo)) {
      throw new Error('Aggiungi a comandi i due pulsanti, precedente e successivo.');
    }
    if (added[0] !== precedente) throw new Error('L’ordine di add() decide la posizione: aggiungi prima precedente, poi successivo.');
    return true;
  }
  const checks = [[successivo, 'mostraSuccessivo', 1], [precedente, 'mostraPrecedente', 0], [precedente, 'mostraPrecedente', 3]];
  for (const [button, method, expected] of checks) {
    context.state.calls.length = 0;
    swingClick(button);
    const calls = context.state.calls;
    if (calls.length !== 1 || calls[0] !== method) {
      const done = calls.length ? calls.map(call => call + '()').join(' e ') : 'nessun metodo';
      throw new Error('Il pulsante ' + button.text + ' richiama ' + done + ': deve richiamare solo ' + method + '().');
    }
    if (context.state.indice !== expected) throw new Error('Controlla i collegamenti dei due pulsanti.');
  }
  return true;
}

function renderExhibitionPreview(scene, built, interactive, onDemo, _finished, inGallery = false, galleryNavigation) {
  const part = (className, tag = 'span') => {
    const element = document.createElement(tag);
    element.className = className;
    return element;
  };
  const gallery = part('exhibition-wall');
  const frame = part('exhibition-frame');
  const plaque = part('exhibition-plaque');
  if (!inGallery) plaque.setAttribute('role', 'status');
  let index = 0;

  const showArtwork = () => {
    frame.replaceChildren(finishedArtwork(frames[index], true));
    plaque.textContent = exhibitionArtTitles[index];
    galleryNavigation?.announce(plaque.textContent);
  };

  if (built) {
    showArtwork();
  } else {
    frame.classList.add('exhibition-empty');
    frame.textContent = 'Qui andrà il quadro.';
    plaque.hidden = true;
  }
  gallery.append(frame, plaque);
  scene.replaceChildren(gallery);
  if (built < 2) return;

  const controls = part('exhibition-controls');
  scene.append(controls);
  if (built < 3) {
    controls.classList.add('exhibition-empty');
    controls.textContent = 'Qui andranno i comandi.';
    return;
  }

  let reachedBridge = false;
  for (const [label, direction] of [['Precedente', -1], ['Successivo', 1]]) {
    if (inGallery) {
      const placeholder = part('exhibition-control');
      placeholder.textContent = label;
      controls.append(placeholder);
      if (!galleryNavigation) continue;
    }

    const control = part('exhibition-control', 'button');
    control.textContent = label;
    (galleryNavigation?.controls ?? controls).append(control);

    control.type = 'button';
    control.disabled = !interactive;
    control.addEventListener('click', () => {
      const previousIndex = index;
      index = (index + direction + exhibitionArtTitles.length) % exhibitionArtTitles.length;
      showArtwork();
      if (previousIndex === 0 && direction === 1) {
        reachedBridge = true;
        if (onDemo) feedback.textContent = 'Hai raggiunto il Ponte. Premi Precedente per tornare alla Casa.';
      } else if (reachedBridge && previousIndex === 1 && direction === -1) {
        onDemo?.();
      } else {
        reachedBridge = false;
        if (onDemo) {
          feedback.textContent = index === 0 ? 'Dalla Casa, premi Successivo per passare al Ponte.'
            : 'Torna alla Casa, poi prova Successivo e Precedente.';
        }
      }
    });
  }
}

function finishedExhibition(inGallery = false, galleryNavigation) {
  const scene = document.createElement(inGallery ? 'span' : 'div');
  scene.className = 'exhibition-scene';
  renderExhibitionPreview(scene, exhibitionSteps.length, true, undefined, true, inGallery, galleryNavigation);
  return scene;
}
