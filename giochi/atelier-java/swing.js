// Piccolo interprete per il Java Swing della Biglietteria e della Mostra.
// Esegue davvero il codice dello studente su componenti simulati e
// restituisce lo stato finale, così le verifiche controllano il risultato
// e non la forma esatta del testo.

function swingError(line, message) {
  return new Error((line ? 'Riga ' + line + ' · ' : '') + message);
}

function swingTokens(source) {
  if (source.length > 4000) throw swingError(0, 'L’editor accetta al massimo 4000 caratteri.');
  const pattern = /"(?:\\.|[^"\\\n])*"?|\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$)|\s+|\d+|[\p{L}_$][\p{L}\p{N}_$]*|->|::|\+\+|--|\+=|-=|==|!=|<=|>=|&&|\|\||./gu;
  const tokens = [];
  let line = 1;
  for (const [text] of source.matchAll(pattern)) {
    if (text.startsWith('"') && (text.length < 2 || !text.endsWith('"') || text.endsWith('\\"'))) {
      throw swingError(line, 'manca la virgoletta di chiusura del testo.');
    }
    if (text.startsWith('/*') && !text.endsWith('*/')) throw swingError(line, 'commento /* non chiuso.');
    if (!/^(?:\s|\/\/|\/\*)/.test(text)) tokens.push({ text, line });
    line += text.split('\n').length - 1;
  }
  return tokens;
}

const swingTypeNames = new Set([
  'JFrame', 'JPanel', 'JLabel', 'JButton', 'JTextField', 'JComboBox',
  'GridLayout', 'BorderLayout', 'FlowLayout', 'String', 'int', 'Object', 'var', 'ActionListener'
]);
const swingComponentTypes = new Set(['JFrame', 'JPanel', 'JLabel', 'JButton', 'JTextField', 'JComboBox']);
const swingObject = value => value !== null && typeof value === 'object' && !Array.isArray(value);

function swingDescribe(value) {
  if (typeof value === 'number') return 'int';
  if (typeof value === 'string') return 'String';
  if (typeof value === 'function') return 'ActionListener';
  if (Array.isArray(value)) return 'String[]';
  if (value?.boxed) return 'Object';
  return value?.type ?? 'null';
}

function swingConstant(owner, name, line) {
  const constants = {
    BorderLayout: { CENTER: 'Center', NORTH: 'North', SOUTH: 'South', EAST: 'East', WEST: 'West',
      PAGE_START: 'North', PAGE_END: 'South', LINE_START: 'West', LINE_END: 'East' },
    FlowLayout: { CENTER: 'flow-center', LEFT: 'flow-left', RIGHT: 'flow-right', LEADING: 'flow-left', TRAILING: 'flow-right' },
    SwingConstants: { CENTER: 0, LEFT: 2, RIGHT: 4 },
    JFrame: { EXIT_ON_CLOSE: 3, DISPOSE_ON_CLOSE: 2, HIDE_ON_CLOSE: 1 },
    WindowConstants: { EXIT_ON_CLOSE: 3, DISPOSE_ON_CLOSE: 2, HIDE_ON_CLOSE: 1 }
  }[owner];
  if (!constants || !(name in constants)) throw swingError(line, '«' + owner + '.' + name + '» non esiste.');
  return constants[name];
}

function createSwingComponent(type, args, line) {
  const text = index => {
    const value = args[index];
    if (typeof value !== 'string') throw swingError(line, 'new ' + type + '(...) vuole un testo tra virgolette.');
    return value;
  };
  switch (type) {
    case 'JFrame':
      if (args.length > 1) throw swingError(line, 'new JFrame(...) accetta solo il titolo.');
      return { type, title: args.length ? text(0) : '', children: [], visible: false };
    case 'JPanel': {
      if (args.length > 1 || (args.length === 1 && args[0]?.kind !== 'layout')) throw swingError(line, 'new JPanel() accetta al massimo un layout.');
      return { type, layout: args[0] ?? { kind: 'layout', type: 'FlowLayout', align: 'flow-center' }, children: [] };
    }
    case 'JLabel':
      if (args.length > 2) throw swingError(line, 'new JLabel(...) accetta il testo e, se serve, l’allineamento.');
      return { type, text: args.length ? text(0) : '' };
    case 'JButton':
      if (args.length > 1) throw swingError(line, 'new JButton(...) accetta solo l’etichetta.');
      return { type, text: args.length ? text(0) : '', listeners: [] };
    case 'JTextField': {
      let columns = 0;
      let value = '';
      if (args.length === 1 && typeof args[0] === 'number') columns = args[0];
      else if (args.length === 1 && typeof args[0] === 'string') value = args[0];
      else if (args.length === 2 && typeof args[0] === 'string' && typeof args[1] === 'number') [value, columns] = args;
      else if (args.length) throw swingError(line, 'new JTextField(...) vuole il numero di colonne, per esempio new JTextField(5).');
      return { type, text: value, columns };
    }
    case 'JComboBox': {
      if (args.length > 1 || (args.length === 1 && !Array.isArray(args[0]))) {
        throw swingError(line, 'new JComboBox<>(...) vuole un array di testi, per esempio new String[]{"A", "B"}.');
      }
      const items = [...(args[0] ?? [])];
      return { type, items, selected: items.length ? 0 : -1 };
    }
    case 'GridLayout': {
      if (args.length !== 2 && args.length !== 4) throw swingError(line, 'new GridLayout(righe, colonne) vuole due numeri.');
      if (!args.every(arg => typeof arg === 'number')) throw swingError(line, 'GridLayout vuole numeri interi.');
      return { kind: 'layout', type, rows: args[0], columns: args[1] };
    }
    case 'BorderLayout':
      if (args.length && args.length !== 2) throw swingError(line, 'new BorderLayout() non vuole argomenti.');
      return { kind: 'layout', type };
    case 'FlowLayout': {
      if (args.length > 3) throw swingError(line, 'new FlowLayout(...) vuole al massimo l’allineamento e due distanze.');
      const align = args.length ? args[0] : 'flow-center';
      if (typeof align !== 'string' || !align.startsWith('flow-')) throw swingError(line, 'Usa una costante come FlowLayout.CENTER per l’allineamento.');
      return { kind: 'layout', type, align };
    }
    default:
      throw swingError(line, 'in questo esercizio non puoi creare oggetti «' + type + '».');
  }
}

function swingText(value, line, what) {
  if (typeof value === 'string') return value;
  if (value?.boxed) throw swingError(line, what + ' riceve un Object: convertilo prima in String, per esempio con (String).');
  throw swingError(line, what + ' vuole un testo (String), non ' + swingDescribe(value) + '.');
}

function runSwing(source, context = {}) {
  const tokens = swingTokens(source);
  let cursor = 0;
  const end = { text: '', line: (tokens.at(-1)?.line ?? 1) };
  const peek = (offset = 0) => tokens[cursor + offset] ?? end;
  const next = () => tokens[cursor++] ?? end;
  const fail = message => { throw swingError(peek().line, message); };
  const take = text => {
    if (peek().text !== text) fail(peek().text ? 'manca «' + text + '» prima di «' + peek().text + '».' : 'manca «' + text + '» alla fine.');
    return next();
  };
  const optional = text => peek().text === text && Boolean(next());
  const isName = token => /^[\p{L}_$]/u.test(token.text);
  const name = () => {
    if (!isName(peek())) fail('qui serve un nome.');
    return next().text;
  };

  const globals = new Map(Object.entries(context.variables ?? {}));
  const methods = context.methods ?? {};
  let steps = 0;
  const tick = line => {
    if (++steps > 5000) throw swingError(line, 'il codice esegue troppi passaggi.');
  };

  // Legge un tipo: Nome, Nome<...>, Nome[]
  function readType() {
    const start = cursor;
    if (optional('final')) {}
    if (!isName(peek()) || !swingTypeNames.has(peek().text)) {
      cursor = start;
      return null;
    }
    const base = next().text;
    let generic = '';
    if (peek().text === '<') {
      next();
      generic = peek().text === '>' ? '' : name();
      take('>');
    }
    let array = false;
    if (peek().text === '[' && peek(1).text === ']') {
      next(); next();
      array = true;
    }
    if (!isName(peek()) || !['=', ';'].includes(peek(1).text)) {
      cursor = start;
      return null;
    }
    return { base, generic, array };
  }

  function checkAssignable(type, value, line, variable) {
    if (type.base === 'var') return;
    if (type.array) {
      if (!Array.isArray(value)) throw swingError(line, variable + ' è un array: assegnagli {…} oppure new String[]{…}.');
      return;
    }
    const actual = swingDescribe(value);
    if (type.base === 'Object') return;
    if (type.base === 'String' && value?.boxed) {
      throw swingError(line, 'getSelectedItem() restituisce un Object: per salvarlo in una String scrivi (String) prima della chiamata.');
    }
    if (type.base === 'ActionListener' && typeof value === 'function') return;
    if (actual === 'layout') return;
    const expected = type.base;
    const got = swingObject(value) && value.kind === 'layout' ? value.type : actual;
    if (expected !== got) throw swingError(line, variable + ' è di tipo ' + expected + ' ma riceve un valore di tipo ' + got + '.');
  }

  // ---- Espressioni ----
  function primary(scope) {
    const token = peek();
    if (/^\d/.test(token.text)) {
      next();
      return () => Number(token.text);
    }
    if (token.text.startsWith('"')) {
      next();
      const value = JSON.parse(token.text.replace(/\\'/g, '\''));
      return () => value;
    }
    if (token.text === '(') {
      // Cast (String) oppure (int)
      if (['String', 'int', 'Object'].includes(peek(1).text) && peek(2).text === ')') {
        next();
        const target = next().text;
        next();
        const value = unary(scope);
        return run => {
          const result = value(run);
          if (target === 'String') {
            if (result?.boxed) return result.value;
            if (typeof result === 'string') return result;
            throw swingError(token.line, 'non puoi convertire ' + swingDescribe(result) + ' in String con un cast.');
          }
          if (target === 'Object') return typeof result === 'string' ? { boxed: true, value: result } : result;
          if (typeof result !== 'number') throw swingError(token.line, 'non puoi convertire ' + swingDescribe(result) + ' in int con un cast.');
          return result;
        };
      }
      // Lambda con parentesi: (evento) -> ...
      const typedParameter = isName(peek(1)) && isName(peek(2)) && peek(3).text === ')' && peek(4).text === '->';
      if ((peek(1).text === ')' && peek(2).text === '->') || (isName(peek(1)) && peek(2).text === ')' && peek(3).text === '->') || typedParameter) {
        next();
        while (peek().text !== ')') next();
        next();
        next();
        return lambdaBody(token.line);
      }
      next();
      const value = expression(scope);
      take(')');
      return value;
    }
    if (token.text === '{') {
      next();
      const items = [];
      while (peek().text !== '}') {
        items.push(expression(scope));
        if (!optional(',')) break;
      }
      take('}');
      return run => items.map(item => item(run));
    }
    if (token.text === 'new') {
      next();
      const type = name();
      if (type === 'String' && peek().text === '[') {
        take('[');
        take(']');
        take('{');
        const items = [];
        while (peek().text !== '}') {
          items.push(expression(scope));
          if (!optional(',')) break;
        }
        take('}');
        return run => items.map(item => {
          const value = item(run);
          if (typeof value !== 'string') throw swingError(token.line, 'un array String[] contiene solo testi tra virgolette.');
          return value;
        });
      }
      if (optional('<')) {
        if (peek().text !== '>') {
          const generic = name();
          if (generic !== 'String') fail('in questo esercizio il menu contiene testi: usa <String>.');
        }
        take('>');
      }
      take('(');
      const args = argumentList(scope);
      return run => createSwingComponent(type, args.map(arg => arg(run)), token.line);
    }
    if (['true', 'false', 'null'].includes(token.text)) {
      next();
      const value = { true: true, false: false, null: null }[token.text];
      return () => value;
    }
    if (token.text === 'this' && peek(1).text === '::') {
      next(); next();
      const method = name();
      return () => methodReference(method, token.line);
    }
    if (isName(token) && peek(1).text === '->') {
      next(); next();
      return lambdaBody(token.line);
    }
    if (token.text === 'this' && peek(1).text === '.') {
      next(); next();
    }
    const identifier = name();
    if (peek().text === '(') {
      take('(');
      const args = argumentList(scope);
      return run => callFunction(identifier, args.map(arg => arg(run)), token.line, run);
    }
    if (['BorderLayout', 'FlowLayout', 'SwingConstants', 'JFrame', 'WindowConstants', 'Integer', 'String'].includes(identifier)
        && peek().text === '.' && !(scope.has?.(identifier))) {
      return () => ({ staticClass: identifier });
    }
    return run => {
      if (!run.scope.has(identifier)) throw swingError(token.line, 'la variabile «' + identifier + '» non è stata dichiarata.');
      return run.scope.get(identifier);
    };
  }

  function methodReference(method, line) {
    if (!methods[method]) throw swingError(line, 'il metodo ' + method + '() non esiste in questa classe.');
    return () => methods[method]();
  }

  function lambdaBody(line) {
    if (peek().text === '{') {
      const body = block();
      return run => () => {
        const inner = { scope: new Map(run.scope) };
        for (const statement of body) statement(inner);
      };
    }
    const value = expression(new Map());
    return run => () => { value({ scope: new Map(run.scope) }); };
  }

  function argumentList(scope) {
    const args = [];
    if (optional(')')) return args;
    do {
      args.push(expression(scope));
    } while (optional(','));
    take(')');
    return args;
  }

  function callFunction(identifier, args, line, run) {
    tick(line);
    if (methods[identifier]) return methods[identifier](...args);
    if (swingTypeNames.has(identifier) || ['JFrame', 'JPanel'].includes(identifier)) {
      throw swingError(line, 'per creare un oggetto scrivi new ' + identifier + '(...).');
    }
    if (identifier === 'repaint' || identifier === 'revalidate') return undefined;
    throw swingError(line, 'il metodo ' + identifier + '() non esiste in questo esercizio.');
  }

  function postfix(scope) {
    let value = primary(scope);
    while (peek().text === '.') {
      next();
      const token = peek();
      const member = name();
      const target = value;
      if (peek().text === '(') {
        take('(');
        const args = argumentList(scope);
        value = run => callMethod(target(run), member, args.map(arg => arg(run)), token.line, run);
      } else {
        value = run => {
          const owner = target(run);
          if (owner?.staticClass) return swingConstant(owner.staticClass, member, token.line);
          if (Array.isArray(owner) && member === 'length') return owner.length;
          throw swingError(token.line, '«' + member + '» non è un campo disponibile.');
        };
      }
    }
    return value;
  }

  function unary(scope) {
    if (optional('-')) {
      const value = unary(scope);
      return run => -value(run);
    }
    return postfix(scope);
  }

  function product(scope) {
    let left = unary(scope);
    while (['*', '/', '%'].includes(peek().text)) {
      const { text: operator, line } = next();
      const previous = left;
      const right = unary(scope);
      left = run => {
        const a = previous(run);
        const b = right(run);
        if (typeof a !== 'number' || typeof b !== 'number') {
          throw swingError(line, 'puoi usare «' + operator + '» solo con numeri. Se hai un testo, convertilo con Integer.parseInt().');
        }
        if (operator === '*') return a * b;
        if (b === 0) throw swingError(line, 'divisione per zero.');
        return operator === '/' ? Math.trunc(a / b) : a % b;
      };
    }
    return left;
  }

  function expression(scope) {
    let left = product(scope);
    while (['+', '-'].includes(peek().text)) {
      const { text: operator, line } = next();
      const previous = left;
      const right = product(scope);
      left = run => {
        const a = previous(run);
        const b = right(run);
        if (operator === '+' && (typeof a === 'string' || typeof b === 'string')) {
          if (a?.boxed || b?.boxed) return String(a?.boxed ? a.value : a) + String(b?.boxed ? b.value : b);
          return String(a) + String(b);
        }
        if (typeof a !== 'number' || typeof b !== 'number') {
          throw swingError(line, 'puoi usare «' + operator + '» solo con numeri o per unire testi.');
        }
        return operator === '+' ? a + b : a - b;
      };
    }
    return left;
  }

  function comparison(scope) {
    const left = expression(scope);
    const operator = peek().text;
    if (!['==', '!=', '<', '>', '<=', '>='].includes(operator)) return left;
    const { line } = next();
    const right = expression(scope);
    return run => {
      const a = left(run);
      const b = right(run);
      if (operator === '==' || operator === '!=') {
        if (typeof a === 'string' && typeof b === 'string') {
          throw swingError(line, 'per confrontare due testi usa equals(), per esempio biglietto.equals("Intero").');
        }
        return (a === b) === (operator === '==');
      }
      if (typeof a !== 'number' || typeof b !== 'number') throw swingError(line, 'puoi usare «' + operator + '» solo con numeri.');
      return { '<': a < b, '>': a > b, '<=': a <= b, '>=': a >= b }[operator];
    };
  }

  function condition(scope) {
    take('(');
    const value = comparison(scope);
    take(')');
    return run => {
      const result = value(run);
      if (typeof result !== 'boolean') throw swingError(peek().line, 'la condizione deve essere vera o falsa.');
      return result;
    };
  }

  function callMethod(target, method, args, line) {
    tick(line);
    const expect = (count, label = method + '()') => {
      if (args.length !== count) throw swingError(line, label + ' vuole ' + (count === 0 ? 'le parentesi vuote' : count + (count === 1 ? ' argomento' : ' argomenti')) + '.');
    };
    if (target?.staticClass === 'Integer' && method === 'parseInt') {
      expect(1, 'Integer.parseInt()');
      const text = swingText(args[0], line, 'Integer.parseInt()');
      if (!/^[+-]?\d+$/.test(text)) throw swingError(line, 'Integer.parseInt() non riesce a convertire «' + text + '» in un numero.');
      return Number(text);
    }
    if (target?.staticClass === 'String' && method === 'valueOf') {
      expect(1, 'String.valueOf()');
      return String(args[0]?.boxed ? args[0].value : args[0]);
    }
    if (target?.boxed || typeof target === 'string') {
      const text = target?.boxed ? target.value : target;
      if (method === 'toString') { expect(0); return text; }
      if (target?.boxed) throw swingError(line, 'su un Object puoi chiamare solo toString(). Oppure convertilo con (String).');
      if (method === 'trim' || method === 'strip') { expect(0); return text.trim(); }
      if (method === 'equals') { expect(1); return text === (args[0]?.boxed ? args[0].value : args[0]); }
      if (method === 'isEmpty') { expect(0); return text.length === 0; }
      throw swingError(line, 'il metodo ' + method + '() di String non serve in questo esercizio.');
    }
    if (!swingObject(target) || !target.type) {
      throw swingError(line, 'non puoi chiamare ' + method + '() su un valore di tipo ' + swingDescribe(target) + '.');
    }
    const type = target.type;
    const container = type === 'JFrame' || type === 'JPanel' || type === 'contentPane';
    if (container && method === 'add') {
      if (args.length < 1 || args.length > 2) throw swingError(line, 'add() vuole il componente e, con BorderLayout, la zona.');
      let [component, zone] = args;
      if (typeof component === 'string' && swingObject(zone)) [component, zone] = [zone, component];
      if (!swingObject(component) || !swingComponentTypes.has(component.type) || component.type === 'JFrame') {
        throw swingError(line, 'add() vuole un componente Swing, come un JPanel, una JLabel o un JButton.');
      }
      if (component === target) throw swingError(line, 'non puoi aggiungere un componente a se stesso.');
      if (zone !== undefined && typeof zone !== 'string') throw swingError(line, 'il secondo argomento di add() è la zona, per esempio BorderLayout.CENTER.');
      const owner = type === 'JFrame' ? target.content ?? target : target;
      owner.children.push({ component, zone, layout: owner.layout?.type });
      return undefined;
    }
    if (container && method === 'setLayout') {
      expect(1);
      if (args[0]?.kind !== 'layout') throw swingError(line, 'setLayout() vuole un layout, per esempio new GridLayout(3, 2).');
      target.layout = args[0];
      return undefined;
    }
    if (type === 'JFrame') {
      if (method === 'getContentPane') {
        expect(0);
        target.content ??= { type: 'contentPane', children: target.children, layout: { kind: 'layout', type: 'BorderLayout' } };
        return target.content;
      }
      if (method === 'setContentPane') {
        expect(1);
        if (args[0]?.type !== 'JPanel') throw swingError(line, 'setContentPane() vuole un JPanel.');
        target.children.push({ component: args[0], contentPane: true });
        return undefined;
      }
      if (['pack', 'setDefaultCloseOperation', 'setVisible', 'setSize', 'setLocationRelativeTo', 'setTitle', 'setResizable'].includes(method)) {
        if (method === 'setTitle') target.title = swingText(args[0], line, 'setTitle()');
        if (method === 'setVisible') target.visible = args[0] === true;
        return undefined;
      }
    }
    if (method === 'setText' && ['JLabel', 'JButton', 'JTextField'].includes(type)) {
      expect(1);
      target.text = swingText(args[0], line, 'setText()');
      return undefined;
    }
    if (method === 'getText' && ['JLabel', 'JButton', 'JTextField'].includes(type)) {
      expect(0);
      return target.text;
    }
    if (type === 'JButton' && method === 'addActionListener') {
      expect(1);
      if (typeof args[0] !== 'function') throw swingError(line, 'addActionListener() vuole un’azione, per esempio evento -> { ... }.');
      target.listeners.push(args[0]);
      return undefined;
    }
    if (type === 'JComboBox') {
      if (method === 'getSelectedItem') {
        expect(0);
        return { boxed: true, value: target.items[target.selected] ?? null };
      }
      if (method === 'getSelectedIndex') { expect(0); return target.selected; }
      if (method === 'addItem') {
        expect(1);
        target.items.push(swingText(args[0], line, 'addItem()'));
        if (target.selected < 0) target.selected = 0;
        return undefined;
      }
    }
    if (['setBounds', 'setPreferredSize', 'setHorizontalAlignment', 'setFont', 'setForeground', 'setBackground'].includes(method)) return undefined;
    throw swingError(line, 'il metodo ' + method + '() non è disponibile per ' + type + ' in questo esercizio.');
  }

  // ---- Istruzioni ----
  function block() {
    take('{');
    const body = [];
    while (peek().text && peek().text !== '}') body.push(statement());
    take('}');
    return body;
  }

  function statement() {
    const token = peek();
    if (token.text === ';') {
      next();
      return () => {};
    }
    if (token.text === 'if') {
      next();
      const test = condition(new Map());
      const whenTrue = peek().text === '{' ? block() : [statement()];
      const whenFalse = optional('else') ? (peek().text === '{' ? block() : [statement()]) : [];
      return run => {
        tick(token.line);
        for (const entry of test(run) ? whenTrue : whenFalse) entry(run);
      };
    }
    if (['for', 'while', 'do', 'switch', 'return', 'class', 'public', 'private', 'static', 'void'].includes(token.text)) {
      fail('«' + token.text + '» non serve in questo passaggio: scrivi solo le istruzioni richieste.');
    }
    if (token.text === 'import') fail('le istruzioni import sono già nel «Codice già pronto»: qui scrivi solo le istruzioni del passaggio.');
    const type = readType();
    if (type) {
      const variable = name();
      if (globals.has(variable)) fail('la variabile «' + variable + '» esiste già: usala senza dichiararla di nuovo.');
      let value = null;
      if (optional('=')) value = expression(new Map());
      else fail('assegna un valore a «' + variable + '» con =.');
      take(';');
      return run => {
        tick(token.line);
        if (run.scope.has(variable) && run.declared?.has(variable)) {
          throw swingError(token.line, 'la variabile «' + variable + '» è già stata dichiarata.');
        }
        const result = value(run);
        checkAssignable(type, result, token.line, variable);
        run.scope.set(variable, result);
        run.declared?.add(variable);
        run.types?.set(variable, type);
      };
    }
    if (isName(token) && peek(1).text === '=' ) {
      const variable = name();
      take('=');
      const value = expression(new Map());
      take(';');
      return run => {
        tick(token.line);
        if (!run.scope.has(variable)) throw swingError(token.line, 'la variabile «' + variable + '» non è stata dichiarata.');
        run.scope.set(variable, value(run));
      };
    }
    const value = expression(new Map());
    if (peek().text !== ';') fail(peek().text ? 'manca «;» prima di «' + peek().text + '».' : 'manca «;» alla fine.');
    next();
    return run => { value(run); };
  }

  const program = [];
  while (peek().text) program.push(statement());
  const run = { scope: new Map(globals), declared: new Set(), types: new Map() };
  for (const entry of program) entry(run);
  return run;
}

// Restituisce i figli aggiunti a un contenitore durante l’esecuzione.
function swingAdded(container, before = 0) {
  return container.children.slice(before);
}

function swingClick(button) {
  if (!button.listeners.length) throw new Error('Il pulsante «' + button.text + '» non ha ancora un’azione collegata.');
  for (const listener of button.listeners) listener({ type: 'ActionEvent' });
}
