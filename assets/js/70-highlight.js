// Highlights code in the editor. The rules come from the server, which uses the
// same ones for files and changes. packages/highlight describes them.
(() => {
  const ready = new Map();

  site.highlighter = ({ grammars, names, files }) => {
    const { escaped } = site;

    const rulesOf = (name) => {
      if (!ready.has(name) && grammars[name]) {
        const given = grammars[name];

        ready.set(name, {
          ...given,
          pattern: new RegExp(given.pattern, `${given.flags}g`),
          inside: given.inside && new RegExp(`${given.inside}|([&<>])`, 'g'),
        });
      }

      return ready.get(name);
    };

    const wrap = (kind, shown) => `<i class="${kind}">${shown}</i>`;

    const edge = (text) =>
      !text
        ? ''
        : /^<[^?]/.test(text)
          ? highlight(text, 'tag')
          : wrap('p', escaped(text));

    const string = (inside, found) =>
      wrap(
        's',
        found.replace(inside, (...parts) => {
          // The position and the whole text come after the groups.
          const groups = parts.slice(0, parts.length - 2);

          if (groups[1] !== undefined) {
            return wrap('e', escaped(groups[1]));
          }

          return groups.length > 3 && groups[2] !== undefined
            ? wrap('x', escaped(groups[2]))
            : escaped(groups[0]);
        }),
      );

    const nested = (rule, found, flags) => {
      if (!rule.open) {
        return highlight(found, rule.inner);
      }

      const start = found.match(new RegExp(rule.open, flags));

      if (!start) {
        return escaped(found);
      }

      const end = found.match(new RegExp(rule.close, flags));
      const tail =
        end && found.length >= start[0].length + end[0].length ? end[0] : '';
      const name =
        rule.inner === '$1' ? names[start[1]?.trim().toLowerCase()] : rule.inner;
      const body = found.slice(start[0].length, found.length - tail.length);

      return (
        edge(start[0]) +
        (name ? highlight(body, name) : escaped(body)) +
        edge(tail)
      );
    };

    const highlight = (text, name) => {
      const grammar = rulesOf(name);

      if (!grammar) {
        return escaped(text);
      }

      const { kinds, places, words, inside } = grammar;

      // Nested code can use the same grammar, so each run has its own position.
      const pattern = new RegExp(grammar.pattern);

      return text.replace(pattern, (...parts) => {
        const found = parts[0];
        const kind = kinds[places.findIndex((place) => parts[place] !== undefined)];

        if (!kind) {
          return escaped(found);
        }

        if (typeof kind === 'object') {
          return nested(kind, found, grammar.flags);
        }

        if (kind === 's') {
          return inside ? string(inside, found) : wrap('s', escaped(found));
        }

        if (kind === 'w' || kind.length > 1) {
          const key = grammar.ignore_case ? found.toLowerCase() : found;

          if (Object.hasOwn(words, key)) {
            return wrap(words[key], found);
          }

          return kind === 'w' ? found : wrap(kind[0], found);
        }

        return wrap(kind === 'q' ? 's' : kind, escaped(found));
      });
    };

    return {
      // The HTML of each line. Elements that continue on the next line are
      // closed and opened again.
      lines(text, name) {
        const open = [];

        return highlight(text, name)
          .split('\n')
          .map((line) => {
            const start = open.join('');

            for (const [tag] of line.matchAll(/<i class="\w">|<\/i>/g)) {
              if (tag === '</i>') {
                open.pop();
              } else {
                open.push(tag);
              }
            }

            return start + line + '</i>'.repeat(open.length);
          });
      },

      // The grammar for the name of a file.
      grammarFor(path) {
        const name = path.split('/').pop();

        if (Object.hasOwn(files, name)) {
          return files[name];
        }

        const parts = name.split('.');

        for (let at = 1; at < parts.length; at++) {
          const ending = `.${parts.slice(at).join('.').toLowerCase()}`;

          if (Object.hasOwn(files, ending)) {
            return files[ending];
          }
        }

        return parts.length > 1 && Object.hasOwn(files, parts[0])
          ? files[parts[0]]
          : undefined;
      },
    };
  };
})();
