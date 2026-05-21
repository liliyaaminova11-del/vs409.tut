document.addEventListener('DOMContentLoaded', function() {
    console.log('DOM загружен, проверяем функции...');

    if (typeof getAllTasks !== 'function') {
        console.error('ОШИБКА: getAllTasks не найдена!');
        document.getElementById('task-description').innerHTML = '<p style="color:red">Ошибка: не загружен tasks.js</p>';
        return;
    }
    if (typeof getTaskById !== 'function') {
        console.error('ОШИБКА: getTaskById не найдена!');
        return;
    }
    if (typeof checkCodeWithAI !== 'function') {
        console.error('ОШИБКА: checkCodeWithAI не найдена!');
    }

    console.log('Все функции найдены, запускаем приложение...');
    initApp();
});

function initApp() {
    let currentTaskIndex = 0;
    const allTasks = getAllTasks();

    const elements = {
        taskNumber: document.getElementById('task-number'),
        taskDescription: document.getElementById('task-description'),
        userCodeInput: document.getElementById('user-code'),
        checkBtn: document.getElementById('check-btn'),
        clearBtn: document.getElementById('clear-btn'),
        prevTaskBtn: document.getElementById('prev-task'),
        nextTaskBtn: document.getElementById('next-task'),
        resultOutput: document.getElementById('result-output'),
        resultSection: document.getElementById('result-section')
    };

    loadTask(currentTaskIndex);

    elements.checkBtn.addEventListener('click', async function() {
        await handleCheckCode(elements, currentTaskIndex);
    });

    elements.clearBtn.addEventListener('click', function() {
        clearInput(elements);
    });

    elements.prevTaskBtn.addEventListener('click', function() {
        if (currentTaskIndex > 0) {
            currentTaskIndex--;
            loadTask(currentTaskIndex);
            clearResult(elements);
        }
    });

    elements.nextTaskBtn.addEventListener('click', function() {
        if (currentTaskIndex < allTasks.length - 1) {
            currentTaskIndex++;
            loadTask(currentTaskIndex);
            clearResult(elements);
        }
    });

    window.currentTaskIndex = currentTaskIndex;
}

function loadTask(index) {
    const task = getTaskById(index + 1);

    if (!task) {
        console.error('Задача не найдена, index:', index);
        document.getElementById('task-description').innerHTML = '<p style="color:red">Ошибка: задача не найдена. Проверьте консоль (F12).</p>';
        return;
    }

    document.getElementById('task-number').textContent = task.id;

    const descriptionHTML = `
        <p><strong>${task.description}</strong></p>
        ${task.hint ? `<p class="hint"><em>Подсказка: ${task.hint}</em></p>` : ''}
    `;

    document.getElementById('task-description').innerHTML = descriptionHTML;

    updateNavigationButtons(index);

    window.currentTaskIndex = index;
}

function updateNavigationButtons(index) {
    const prevBtn = document.getElementById('prev-task');
    const nextBtn = document.getElementById('next-task');
    const totalTasks = getTaskCount();

    prevBtn.disabled = index === 0;
    nextBtn.disabled = index === totalTasks - 1;

    if (index === 0) {
        prevBtn.style.opacity = '0.5';
    } else {
        prevBtn.style.opacity = '1';
    }

    if (index === totalTasks - 1) {
        nextBtn.style.opacity = '0.5';
    } else {
        nextBtn.style.opacity = '1';
    }
}

async function handleCheckCode(elements, taskIndex) {
    const userCode = elements.userCodeInput.value.trim();
    const task = getTaskById(taskIndex + 1);

    if (!userCode) {
        showResult(elements, {
            success: false,
            message: 'Пожалуйста, введите код для проверки',
            errors: [{
                type: 'empty',
                message: 'Пустой ввод',
                description: 'Текстовое поле с кодом пустое'
            }]
        });
        return;
    }

    showLoading(elements);
    elements.checkBtn.disabled = true;

    try {
        const result = await checkCodeWithAI(userCode, task);
        showResult(elements, result);
    } catch (error) {
        console.error('Ошибка при проверке:', error);
        showResult(elements, {
            success: false,
            message: 'Произошла ошибка при проверке кода',
            errors: [{
                type: 'system',
                message: 'Ошибка',
                description: error.message || 'Неизвестная ошибка'
            }]
        });
    } finally {
        elements.checkBtn.disabled = false;
    }
}

function showResult(elements, result) {
    const output = elements.resultOutput;

    let resultClass = 'result-info';
    let icon = '';

    if (result.success && result.isCorrect) {
        resultClass = 'result-success';
        icon = '✓ ';
    } else if (!result.isCorrect) {
        resultClass = 'result-error';
        icon = '✗ ';
    }

    let html = `<div class="${resultClass}">`;

    if (result.message) {
        html += `<p><strong>${icon}${result.message}</strong></p>`;
    }

    if (result.errors && result.errors.length > 0) {
        html += '<ul class="error-list">';

        for (const error of result.errors) {
            html += `
                <li class="error-item">
                    <div class="error-title">${error.message || 'Ошибка'}</div>
                    ${error.description ? `<div class="error-description">${error.description}</div>` : ''}
                </li>
            `;
        }

        html += '</ul>';
    }

    if (result.fallback) {
        html += `
            <p class="fallback-notice">
                <em>Примечание: Проверка выполнялась в режиме fallback (без подключения к нейросети).
                Для полной проверки настройте API ключ в ai-checker.js</em>
            </p>
        `;
    }

    html += '</div>';
    output.innerHTML = html;
}

function showLoading(elements) {
    elements.resultOutput.innerHTML = `
        <div class="loading">
            <div class="spinner"></div>
            <span>Проверяем ваш код...</span>
        </div>
    `;
}

function clearInput(elements) {
    elements.userCodeInput.value = '';
    elements.userCodeInput.focus();
}

function clearResult(elements) {
    elements.resultOutput.innerHTML = '<p class="placeholder">Нажмите "Проверить код" для анализа</p>';
}

console.log('Python Тьютор инициализирован. Текущая версия: 1.0.0');
console.log('Для настройки нейросети отредактируйте AI_CONFIG в ai-checker.js');