const API_URL = "/api/departures";

let routesData = [];

document.addEventListener("DOMContentLoaded", () => {
    updateClock();
    setInterval(updateClock, 1000);

    loadData();

    setInterval(loadData, 30000);

    setInterval(updateRoutesTable, 1000);
});

async function loadData() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error("Ошибка получения данных");

        const result = await response.json();
        routesData = result.data;
    } catch (error) {
        console.error(error);
    }
}

function parseTimeToDate(timeString) {
    const [hours, minutes, seconds] = timeString.split(":").map(Number);
    const date = new Date();
    date.setHours(hours, minutes, seconds, 0);
    if (date < new Date()) {
        date.setDate(date.getDate() + 1);
    }
    return date;
}

function getColorClassByMinutes(totalMinutes) {
    if (totalMinutes < 5) return "bg-red";
    if (totalMinutes <= 9) return "bg-yellow";
    if (totalMinutes <= 14) return "bg-blue";
    return "bg-grey";
}

function shouldShowRoute(item) {
    const now = new Date();
    const departureDate = parseTimeToDate(item.dispatcherDepartureTime);
    const gracePeriod = 60 * 1000;
    return departureDate - now > -gracePeriod;
}

function formatRemainingTime(totalMinutes) {
    if (totalMinutes <= 0) return "Сейчас";
    return `${totalMinutes} мин`;
}

function generateTags(item) {
    const tags = [];
    if (item.tripType === "DEPARTED") tags.push('<span class="tag tag-park">В парк</span>');
    if (item.tripType === "ROUTE") tags.push('<span class="tag tag-route">Маршрут</span>');
    // if (item.shortenedRouteReason) {
    if (item.litera === null) {
        tags.push(`<span class="tag tag-main">Основная трасса</span>`);
    } else {
        tags.push(`<span class="tag tag-changed">Измененная трасса</span>`);
        // tags.push(`<span class="tag tag-reason">Причина: ${escapeHtml(item.shortenedRouteReason)}</span>`);
    }
    return tags.join("");
}

function escapeHtml(text) {
    if (!text) return "";
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
}

function updateRoutesTable() {
    const tbody = document.getElementById("routes-table-body");
    tbody.innerHTML = "";

    const now = new Date();

    const activeRoutes = routesData.filter(shouldShowRoute);

    activeRoutes.forEach(item => {
        const departureDate = parseTimeToDate(item.dispatcherDepartureTime);
        const diffMs = departureDate - now;
        item.remainingMinutes = Math.ceil(diffMs / 60000);
    });

    activeRoutes.sort((a, b) => {
        const colorA = getColorClassPriority(a.remainingMinutes);
        const colorB = getColorClassPriority(b.remainingMinutes);
        if (colorA !== colorB) return colorA - colorB;
        return parseTimeToDate(a.dispatcherDepartureTime) - parseTimeToDate(b.dispatcherDepartureTime);
    });

    activeRoutes.forEach(item => {
        const colorClass = getColorClassByMinutes(item.remainingMinutes);
        const row = document.createElement("tr");
        row.innerHTML = `
            <td class="indicator-cell ${colorClass}"></td>
            <td class="route-number">${escapeHtml(item.vehicleNumber)}</td>
            <td>
                <div class="route-name">Маршрут ${escapeHtml(item.routeNumber)}</div>
                <div class="tags">${generateTags(item)}</div>
            </td>
            <td class="route-description">${escapeHtml(item.literaDescription)}</td>
            <td>
                <div class="departure-info">
                    <div class="minutes ${colorClass}">${formatRemainingTime(item.remainingMinutes)}</div>
                    <div class="departure-time">отпр. ${escapeHtml(item.dispatcherDepartureTime.slice(0, 5))}</div>
                </div>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function getColorClassPriority(totalMinutes) {
    if (totalMinutes < 5) return 0;
    if (totalMinutes <= 9) return 1;
    if (totalMinutes <= 14) return 2;
    return 3;
}

function updateClock() {
    const now = new Date();
    document.getElementById("current-time").textContent =
        now.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });
}