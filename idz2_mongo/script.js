function showResult(elementId, text) {
    const box = document.getElementById(elementId);

    box.style.display = "block";
    box.textContent = text;
}

function saveResult(storageKey, elementId, text) {
    localStorage.setItem(storageKey, text);
    showResult(elementId, text);
}

function showHistory(storageKey, elementId) {
    const data = localStorage.getItem(storageKey);

    if (data) {
        showResult(elementId, data);
    } else {
        showResult(elementId, "Для цього запиту ще немає збережених результатів.");
    }
}

function fillSelect(selectId, data) {
    const select = document.getElementById(selectId);
    select.innerHTML = "";

    data.forEach(item => {
        select.innerHTML += `<option value="${item}">${item}</option>`;
    });
}

async function init() {
    try {
        const response = await fetch("/api/start");

        if (!response.ok) {
            throw new Error("Помилка завантаження початкових даних");
        }

        const data = await response.json();

        fillSelect("nurse_select", data.nurses);
        fillSelect("department_select", data.departments);
        fillSelect("department_for_duty_select", data.departments);
        fillSelect("shift_select", data.shifts);

    } catch (error) {
        console.error("Помилка ініціалізації:", error);
    }
}

function formatWards(data, nurse) {
    let output = `Перелік палат, у яких чергує медсестра: ${nurse}\n\n`;

    if (data.length > 0) {
        data.forEach(ward => {
            output += `- Палата №${ward}\n`;
        });
    } else {
        output += "Палати не знайдено.";
    }

    return output;
}

function formatDepartmentNurses(data, department) {
    let output = `Медсестри, які чергували у відділенні: ${department}\n\n`;

    if (data.length > 0) {
        data.forEach(nurse => {
            output += `- ${nurse}\n`;
        });
    } else {
        output += "Медсестер не знайдено.";
    }

    return output;
}

function formatDuties(data, shift, department) {
    let output = `Усі чергування у зміну "${shift}" у відділенні "${department}":\n\n`;

    if (data.length > 0) {
        data.forEach(duty => {
            output += `Дата: ${duty.date}\n`;
            output += `Зміна: ${duty.shift}\n`;
            output += `Відділення: ${duty.department}\n`;
            output += `Медсестри: ${duty.nurses.join(", ")}\n`;
            output += `Палати: ${duty.wards.join(", ")}\n`;
            output += "-----------------------------\n";
        });
    } else {
        output += "Чергувань не знайдено.";
    }

    return output;
}

async function loadNurseWards() {
    const nurse = document.getElementById("nurse_select").value;

    try {
        const response = await fetch(
            `/api/duties?type=nurse_wards&nurse=${encodeURIComponent(nurse)}`
        );

        const data = await response.json();
        const output = formatWards(data, nurse);

        saveResult(
            "nurseWardsHistory",
            "nurse_wards_result",
            output
        );

    } catch (error) {
        console.error("Помилка завантаження палат:", error);
    }
}

async function loadDepartmentNurses() {
    const department = document.getElementById("department_select").value;

    try {
        const response = await fetch(
            `/api/duties?type=department_nurses&department=${encodeURIComponent(department)}`
        );

        const data = await response.json();
        const output = formatDepartmentNurses(data, department);

        saveResult(
            "departmentNursesHistory",
            "department_nurses_result",
            output
        );

    } catch (error) {
        console.error("Помилка завантаження медсестер:", error);
    }
}

async function loadShiftDepartmentDuties() {
    const shift = document.getElementById("shift_select").value;
    const department = document.getElementById("department_for_duty_select").value;

    try {
        const response = await fetch(
            `/api/duties?type=shift_department_duties&shift=${encodeURIComponent(shift)}&department=${encodeURIComponent(department)}`
        );

        const data = await response.json();
        const output = formatDuties(data, shift, department);

        saveResult(
            "shiftDepartmentDutiesHistory",
            "shift_department_duties_result",
            output
        );

    } catch (error) {
        console.error("Помилка завантаження чергувань:", error);
    }
}

document.getElementById("nurse_wards_btn").addEventListener("click", () => {
    loadNurseWards();
});

document.getElementById("department_nurses_btn").addEventListener("click", () => {
    loadDepartmentNurses();
});

document.getElementById("shift_department_duties_btn").addEventListener("click", () => {
    loadShiftDepartmentDuties();
});

document.getElementById("nurse_wards_history_btn").addEventListener("click", () => {
    showHistory("nurseWardsHistory", "nurse_wards_result");
});

document.getElementById("department_nurses_history_btn").addEventListener("click", () => {
    showHistory("departmentNursesHistory", "department_nurses_result");
});

document.getElementById("shift_department_duties_history_btn").addEventListener("click", () => {
    showHistory("shiftDepartmentDutiesHistory", "shift_department_duties_result");
});

init();