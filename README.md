# ГЭТ — Табло отправлений

Веб-приложение для отображения табло отправлений наземного электрического транспорта.
Приложение загружает данные по адресу `/api/departures` каждые 30 секунд.

### Пример JSON-ответа

```json
{
  "data": [
    {
      "vehicleNumber": "7820",
      "routeNumber": 10,
      "tripType": "ROUTE",
      "litera": "А",
      "literaDescription": "пр. Декабристов — ст. метро «Нарвская»",
      "dispatcherDepartureTime": "14:35:00"
    },
    {
      "vehicleNumber": "7749",
      "routeNumber": 25,
      "tripType": "DEPARTED",
      "litera": null,
      "literaDescription": "пр. Испытателей — ПТО «Шаврова»",
      "dispatcherDepartureTime": "14:42:00"
    }
  ]
}
```

### Поля

| Поле | Тип | Описание |
|------|-----|----------|
| `vehicleNumber` | string | Номер транспортного средства |
| `routeNumber` | number | Номер маршрута |
| `tripType` | string | `ROUTE` — маршрут, `DEPARTED` — в парк |
| `litera` | string/null | `null` — основная трасса, иначе — измененная |
| `literaDescription` | string | Описание трассы (откуда — куда) |
| `dispatcherDepartureTime` | string | Время отправления `ЧЧ:ММ:СС` |

## Тестирование без backend

Откройте index.html в браузере, затем в консоли (F12) вставьте:

```js
routesData = [
    { vehicleNumber: "7820", routeNumber: 10, tripType: "ROUTE", litera: "А", literaDescription: "пр. Декабристов — ст. метро «Нарвская»", dispatcherDepartureTime: getFutureTime(4) },
    { vehicleNumber: "7749", routeNumber: 25, tripType: "DEPARTED", litera: null, literaDescription: "пр. Испытателей — ПТО «Шаврова»", dispatcherDepartureTime: getFutureTime(9) },
    { vehicleNumber: "7814", routeNumber: 43, tripType: "ROUTE", litera: null, literaDescription: "", dispatcherDepartureTime: getFutureTime(15) },
    { vehicleNumber: "7778", routeNumber: 45, tripType: "DEPARTED", litera: "Б", literaDescription: "пр. Испытателей — ПТО «Шаврова»", dispatcherDepartureTime: getFutureTime(22) }
];
function getFutureTime(m) { const d = new Date(Date.now() + m * 60000); return d.toTimeString().slice(0, 8); }
```

## Цветовая кодировка

| Цвет | Обратный отсчёт |
|------|-----------------|
| Красный | < 5 мин |
| Жёлтый | 5–9 мин |
| Синий | 10–14 мин |
| Серый | > 14 мин |

## Теги

| Тег | Цвет | Условие |
|-----|------|---------|
| В парк | Зелёный | `tripType === "DEPARTED"` |
| Маршрут | Серый | `tripType === "ROUTE"` |
| Основная трасса | Серый | `litera === null` |
| Измененная трасса | Синий | `litera !== null` |
