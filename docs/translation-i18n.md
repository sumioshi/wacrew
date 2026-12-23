# Panel translation (i18n)

The panel UI ships in Brazilian Portuguese (`pt-BR`) and English (`en-US`). `en-US.ts` is the canonical dictionary: every key used in code must exist there. `pt-BR` is the default when `WAC_LOCALE` is unset and `Accept-Language` does not start with `en`.

Locale selection:

- `WAC_LOCALE=en-US` or `WAC_LOCALE=en` selects English.
- `WAC_LOCALE=pt-BR` or `WAC_LOCALE=pt` selects Portuguese.
- Without `WAC_LOCALE`, `Accept-Language: en...` selects English; anything else selects `pt-BR`.

Files that hold copy:

- `web/lib/i18n/en-US.ts`: canonical English dictionary, grouped by page or usage.
- `web/lib/i18n/pt-BR.ts`: Brazilian Portuguese dictionary, same groups and keys.
- `web/lib/i18n.ts`: `COPY` map, `Locale` type, `localeFromEnv`, `localeFromAcceptLanguage`, `copyForFormatters`, and the `withFallback` warning.
- `web/lib/i18n-server.ts`: `localeFromHeaders` for server components and route handlers.
- `web/lib/i18n/context.tsx`: `I18nProvider` and `useT` / `useLocale` for client components.
- `src/i18n/index.ts`: `copyForCollector` for collector console messages and the upstream radar notice.

## Rules for AI agents and developers

Every user-facing string belongs in the dictionary. This applies to labels, placeholders, titles, metadata, `aria-label`, toast text, API error messages, formatters, and WhatsApp notices sent by the collector. Do not add raw Portuguese or English text to a page, component, route handler, or formatter.

When you find an untranslated string, or when you build a new menu or page:

1. Add the key to `en-US.ts` first, under the group for that page or usage. Use camelCase. Keep existing keys stable.
2. Add the same key to `pt-BR.ts` with the original Portuguese wording.
3. In a server component, import `COPY` from `@/lib/i18n` and `localeFromHeaders` from `@/lib/i18n-server`, then read `const t = COPY[await localeFromHeaders()]`.
4. In a client component (`"use client"`), call `const t = useT()` from `@/lib/i18n/context`. Read the locale with `useLocale()` when you call a formatter.
5. In a pure formatter under `web/lib`, accept `copy: Copy['formatters'] = copyForFormatters()` as the last parameter and pass `COPY[useLocale()].formatters` from client components. Browser bundles do not have `process.env.WAC_LOCALE`, so a formatter that reads the env directly falls back to `pt-BR` after hydration.
6. Pass `t` down to child components that render copy instead of reading the dictionary again.
7. Keep interpolation tokens such as `{n}` or `{name}` identical across locales. Replace them with `.replace(...)`.

## Checker

`web/lib/i18n-coverage.test.ts` checks dictionary coverage. It scans `.ts` and `.tsx` files under `web/app` and `web/lib` (excluding tests and dictionaries) for `t.<group>.<key>`, `c.<group>.<key>`, and `COPY[...].<group>.<key>`. Run it with `npx vitest run web/lib/i18n-coverage.test.ts`, or as part of `npm test`.

- Key missing from `en-US.ts`: the checker fails and lists the file and key. Since `Copy` is inferred from `en-US.ts`, TypeScript also flags unknown keys.
- Key missing from another locale: `withFallback` in `web/lib/i18n.ts` returns the `en-US` value and logs `[i18n] <locale> missing N key(s), falling back to en-US: ...` during build and server render. `copyForCollector` in `src/i18n/index.ts` does the same for collector copy. The checker prints the same warning.
- Extra key in another locale that is absent from `en-US.ts`: the checker warns and ignores it.

The checker is not wired into `npm run build` by default. To enforce it at build time, you can add `"check:i18n": "vitest run web/lib/i18n-coverage.test.ts"` to `scripts` in `package.json` and change `"build": "tsc"` to `"build": "npm run check:i18n && tsc"`. If you leave `package.json` untouched, run the checker manually or through `npm test`.

## Translated string lists

The full list of mapped strings lives in `docs/translations/`, one file per page or usage group. Columns are `Page | Word | i18n variables`, where `Word` is the original Portuguese copy and `i18n variables` is the dotted key path.

| Page or usage | File | Mapped strings |
| --- | --- | --- |
| Office | [office.md](translations/office.md) | 408 |
| Today | [today.md](translations/today.md) | 87 |
| Notifications | [notifications.md](translations/notifications.md) | 35 |
| General | [general.md](translations/general.md) | 52 |
| Clients | [clients.md](translations/clients.md) | 157 |
| Agenda | [agenda.md](translations/agenda.md) | 86 |
| Dashboard | [dashboard.md](translations/dashboard.md) | 95 |
| Settings | [settings.md](translations/settings.md) | 134 |
| Team | [team.md](translations/team.md) | 67 |
| Links | [links.md](translations/links.md) | 56 |
| New chat | [new-chat.md](translations/new-chat.md) | 53 |
| Inbox / Chat | [inbox-chat.md](translations/inbox-chat.md) | 220 |
| OAuth | [oauth.md](translations/oauth.md) | 15 |
| Privacy | [privacy.md](translations/privacy.md) | 10 |
| Login | [login.md](translations/login.md) | 55 |
| Navigation | [navigation.md](translations/navigation.md) | 42 |
| API | [api.md](translations/api.md) | 185 |
| Backend helpers | [backend-helpers.md](translations/backend-helpers.md) | 53 |
| Collector | [collector.md](translations/collector.md) | 63 |
| Formatters | [formatters.md](translations/formatters.md) | 119 |

When an AI agent finds an untranslated string or adds a new key, it appends a row to the matching file in `docs/translations/` in the same change. Developers do the same when they edit copy or add a page. If the new string belongs to a page that has no file yet, create one and add a row to the table above.

## Adding a new language

Follow these steps to add a locale, for example `es-ES`:

1. Check the BCP 47 tag (ISO 639-1 language + ISO 3166-1 region). Copy `web/lib/i18n/en-US.ts` to `web/lib/i18n/es-ES.ts` and translate the values. Keep every group and key.
2. Extend `Locale` in `web/lib/i18n.ts` with `'es-ES'`, import `esES`, and add it to `COPY` through `withFallback` so missing keys fall back to `en-US` with a build warning.
3. Update `localeFromEnv` to accept `es` and `es-ES`, and update `localeFromAcceptLanguage` for `es...` headers.
4. Update `copyForFormatters` if the new locale is used by server-side formatters.
5. If backend console messages need the new language, extend `COLLECTOR` in `src/i18n/index.ts` and `copyForCollector`.
6. Document the new locale in `.env.example` and in this file.
7. Add a translated string list for the new language under `docs/translations/` and link it in the table above.
8. Run `npm run check:i18n`, `npm test`, `npm run build`, and `npm --prefix web run build`.

## Reference for new pages

Read this file and the matching page list in `docs/translations/` before adding a route, menu item, or component. Follow the server and client patterns above, add keys to both dictionaries, and run `vitest run web/lib/i18n-coverage.test.ts` before committing.
