# nelé

Витрина женских сумок nele.bags: Next.js 15, TypeScript, Tailwind v4. Бэкенда нет, заказ уходит в WhatsApp.

```
npm install
npm run dev        # http://localhost:3000
npm run build      # сборка
npm test           # тесты масштаба, обрезки, фильтров, заказа
npm run lint
npm run art        # перерисовать демо-иллюстрации и файлы логотипа
```

| Что поменять                    | Где                          |
| ------------------------------- | ---------------------------- |
| WhatsApp, соцсети, адрес, домен | `src/config/brand.ts`        |
| Тексты                          | `src/content/ru.ts`          |
| Товары                          | `src/data/products.ts`       |
| Отзывы                          | `src/data/reviews.ts`        |
| Фото сумок                      | `public/data/bags/README.md` |

`/studio` готовит `main.png` для каталога. Страницы нет в меню и в sitemap.
