import { app } from "../../scripts/app.js";

// Настройки зума (можно поменять под себя)
const ZOOM_SPEED = 0.004; // экспоненциальная скорость зума на пиксель движения мыши
const POLL_MS    = 250;   // как часто искать canvas, если он ещё не создан
const MAX_WAIT   = 60000; // максимум ждать появления canvas (мс)

app.registerExtension({
    name: "BlenderZoom.Canvas",

    async setup() {
        // В новом фронтенде canvas создаётся асинхронно — ждём его появления
        const t0 = performance.now();
        const timer = setInterval(() => {
            const canvas = app.canvas;
            const el = canvas?.canvas;
            if (canvas && el && typeof canvas._mousedown_callback === "function") {
                clearInterval(timer);
                patchCanvas(canvas, el);
            } else if (performance.now() - t0 > MAX_WAIT) {
                clearInterval(timer);
                console.warn("[BlenderZoom] canvas не найден, зум не активирован");
            }
        }, POLL_MS);
    }
});

function patchCanvas(canvas, el) {
    let zooming = false;
    let lastY = 0;

    // --- Зум через штатный ds.changeDeltaScale (зум относительно точки под курсором) ---
    function onPointerMove(e) {
        if (!zooming) return;
        const dy = e.clientY - lastY;
        lastY = e.clientY;
        if (dy === 0) return;
        const factor = Math.exp(-dy * ZOOM_SPEED); // вверх -> приближение
        try {
            canvas.ds.changeDeltaScale(factor, [e.clientX, e.clientY]);
            canvas.graph?.change?.();
        } catch (err) {
            console.warn("[BlenderZoom] zoom error", err);
        }
        e.preventDefault();
    }

    function onPointerUp(e) {
        if (zooming && e.button === 1) {
            zooming = false;
            el.style.cursor = "";
        }
    }

    // --- Подменяем pointerdown-колбэк самого litegraph ---
    // Слушатели litegraph навешаны раньше нашего расширения, поэтому просто
    // добавить свой listener недостаточно: перехватываем через его же колбэк.
    const origDown = canvas._mousedown_callback;

    canvas._mousedown_callback = (e) => {
        if (e.ctrlKey && e.button === 1) {
            // Blender-style: Ctrl + средняя кнопка = зум, а не панорамирование
            zooming = true;
            lastY = e.clientY;
            el.style.cursor = "zoom-in";
            e.preventDefault();
            e.stopPropagation();
            return; // processMouseDown litegraph не вызываем -> драг-пан не стартует
        }
        origDown(e);
    };

    // Перевешиваем слушатель на новый колбэк (тот же элемент и та же capture-фаза)
    el.removeEventListener("pointerdown", origDown, true);
    el.addEventListener("pointerdown", canvas._mousedown_callback, true);

    // Движение/отпускание ловим на window: курсор мог уйти за пределы canvas
    window.addEventListener("pointermove", onPointerMove, true);
    window.addEventListener("pointerup", onPointerUp, true);

    console.log("[BlenderZoom] активирован: Ctrl + средняя кнопка мыши + движение = зум");
}
