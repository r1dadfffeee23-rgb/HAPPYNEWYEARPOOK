# HAPPYNEWYEARPOOK

Яскравий 3D-відлік до **1 січня 2027 року, 00:00 за місцевим часом**. Інтерфейс містить об’ємні цифри, анімований зоряний простір, реакцію на курсор і адаптивну мобільну версію.

## Запуск

Потрібен Node.js 18 або новіший. Залежності не потрібні.

```bash
npm start
```

Відкрийте [http://127.0.0.1:8080](http://127.0.0.1:8080). Щоб змінити порт:

```bash
PORT=3000 npm start
```

## Cloudflare Worker

`worker.js` — самодостатній Worker із HTML, CSS і JavaScript усередині. Для Cloudflare Dashboard достатньо скопіювати код цього файлу в редактор Workers і деплойте його. Node-сервер для Cloudflare не потрібен.

## Перевірки

```bash
npm test
```

## Стек

Vanilla HTML, CSS і JavaScript. Анімація враховує системну настройку `prefers-reduced-motion`.
