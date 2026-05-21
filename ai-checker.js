const AI_CONFIG = {
    API_KEY: 'ВАШ_КЛЮЧ_ЗДЕСЬ',
    MODEL_NAME: 'gpt-3.5-turbo',
    API_URL: 'https://api.openai.com/v1/chat/completions',
    TEMPERATURE: 0.3,
    MAX_TOKENS: 1000,
    TOP_P: 1,
    TIMEOUT: 30000
};

const SYSTEM_PROMPT = `Ты - экспертный проверяющий код Python. Твоя задача:
1. Проанализировать код пользователя
2. Проверить его на соответствие задаче
3. Найти ошибки и объяснить их
4. Дать рекомендации по улучшению

Формат ответа:
- Если код верный: "ВЕРНО" + краткое объяснение
- Если есть ошибки: список ошибок с пояснениями
- Давай конструктивную обратную связь

Ты должен отвечать на русском языке.`;

async function checkCodeWithAI(userCode, task) {
    if (AI_CONFIG.API_KEY === 'ВАШ_КЛЮЧ_ЗДЕСЬ' || !AI_CONFIG.API_KEY) {
        console.warn('API ключ не настроен. Используется fallback проверка.');
        return checkCodeFallback(userCode, task);
    }

    const userPrompt = `Задача: ${task.description}
Код пользователя:
${userCode}

Проанализируй этот код и определи, правильно ли он решает задачу.`;

    try {
        const response = await makeAIRequest(userPrompt);
        return parseAIResponse(response, task);
    } catch (error) {
        console.error('Ошибка при запросе к нейросети:', error);
        return {
            success: false,
            errors: [{
                type: 'system',
                message: 'Произошла ошибка при проверке кода. Используется резервная проверка.',
                details: error.message
            }],
            fallback: true
        };
    }
}

async function makeAIRequest(userPrompt) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), AI_CONFIG.TIMEOUT);

    try {
        const response = await fetch(AI_CONFIG.API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${AI_CONFIG.API_KEY}`
            },
            body: JSON.stringify({
                model: AI_CONFIG.MODEL_NAME,
                messages: [
                    { role: 'system', content: SYSTEM_PROMPT },
                    { role: 'user', content: userPrompt }
                ],
                temperature: AI_CONFIG.TEMPERATURE,
                max_tokens: AI_CONFIG.MAX_TOKENS,
                top_p: AI_CONFIG.TOP_P
            }),
            signal: controller.signal
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
            throw new Error(`HTTP ошибка: ${response.status}`);
        }

        const data = await response.json();
        return data.choices[0].message.content;
    } catch (error) {
        clearTimeout(timeoutId);
        throw error;
    }
}

function parseAIResponse(aiResponse, task) {
    const isCorrect = aiResponse.toLowerCase().includes('верно') ||
                     aiResponse.toLowerCase().includes('правильно') ||
                     aiResponse.toLowerCase().includes('корректно');

    if (isCorrect && !aiResponse.toLowerCase().includes('ошибк')) {
        return {
            success: true,
            message: aiResponse,
            isCorrect: true
        };
    }

    const errors = extractErrorsFromResponse(aiResponse);

    return {
        success: false,
        message: aiResponse,
        errors: errors,
        isCorrect: false
    };
}

function extractErrorsFromResponse(response) {
    const errors = [];
    const lines = response.split('\n');
    let currentError = null;

    for (const line of lines) {
        if (line.includes('ошибк') || line.includes('проблем') || line.includes('неверно')) {
            if (!currentError) {
                currentError = { type: 'analysis', message: '', description: '' };
            }
            currentError.message += line + ' ';
        }
    }

    if (currentError) {
        errors.push(currentError);
    }

    return errors.length > 0 ? errors : [{ type: 'general', message: response }];
}

function checkCodeFallback(userCode, task) {
    const normalizedCode = normalizeCode(userCode);
    const errors = [];

    if (!normalizedCode.trim()) {
        return {
            success: false,
            errors: [{
                type: 'empty',
                message: 'Код пустой',
                description: 'Пожалуйста, введите код для проверки'
            }],
            isCorrect: false,
            fallback: true
        };
    }

    const requiredElements = getRequiredElements(task);

    for (const element of requiredElements) {
        if (!normalizedCode.includes(element)) {
            errors.push({
                type: 'missing',
                message: `Отсутствует: ${element.description}`,
                description: `Для решения этой задачи нужно использовать ${element.description}`
            });
        }
    }

    const commonErrors = checkCommonErrors(normalizedCode);
    errors.push(...commonErrors);

    if (errors.length === 0) {
        return {
            success: true,
            message: 'Код выглядит корректно! Однако для полной уверенности рекомендуется настроить подключение к нейросети.',
            isCorrect: true,
            fallback: true
        };
    }

    return {
        success: false,
        errors: errors,
        isCorrect: false,
        fallback: true,
        message: 'Найдены проблемы в коде:'
    };
}

function getRequiredElements(task) {
    const elements = [];

    switch (task.id) {
        case 1:
            if (!normalizeCode(task.expectedCode[0]).includes('print')) {
                elements.push({ description: 'print()' });
            }
            if (!normalizeCode(task.expectedCode[0]).includes('hello')) {
                elements.push({ description: 'текст "Hello, World!"' });
            }
            break;
        case 2:
            if (!normalizedCodeIncludes(normalizedCode, 'a') &&
                !normalizedCodeIncludes(normalizedCode, 'b')) {
                elements.push({ description: 'переменные a и b' });
            }
            if (!normalizedCodeIncludes(normalizedCode, '+')) {
                elements.push({ description: 'оператор сложения +' });
            }
            break;
        case 3:
            if (!normalizedCodeIncludes(normalizedCode, 'if')) {
                elements.push({ description: 'условие if' });
            }
            if (!normalizedCodeIncludes(normalizedCode, 'else')) {
                elements.push({ description: 'блок else' });
            }
            break;
        case 4:
            if (!normalizedCodeIncludes(normalizedCode, 'for')) {
                elements.push({ description: 'цикл for' });
            }
            if (!normalizedCodeIncludes(normalizedCode, 'range')) {
                elements.push({ description: 'функция range()' });
            }
            break;
        case 5:
            if (!normalizedCodeIncludes(normalizedCode, 'def') ||
                !normalizedCodeIncludes(normalizedCode, 'greet')) {
                elements.push({ description: 'функция greet()' });
            }
            break;
    }

    return elements;
}

function normalizedCodeIncludes(code, str) {
    return code.includes(str.toLowerCase());
}

function checkCommonErrors(code) {
    const errors = [];

    const colonCount = (code.match(/:/g) || []).length;
    const defCount = (code.match(/def /g) || []).length;
    const ifCount = (code.match(/if /g) || []).length;
    const elseCount = (code.match(/else/g) || []).length;
    const forCount = (code.match(/for /g) || []).length;

    const expectedColons = defCount + ifCount + forCount;

    if (expectedColons > 0 && colonCount < expectedColons) {
        errors.push({
            type: 'syntax',
            message: 'Пропущено двоеточие',
            description: 'В Python после заголовков def, if, for нужно ставить двоеточие (:)'
        });
    }

    const openParens = (code.match(/\(/g) || []).length;
    const closeParens = (code.match(/\)/g) || []).length;
    if (openParens !== closeParens) {
        errors.push({
            type: 'syntax',
            message: 'Несовпадение круглых скобок',
            description: 'Количество открывающих и закрывающих скобок не совпадает'
        });
    }

    return errors;
}

function normalizeCode(code) {
    return code
        .toLowerCase()
        .replace(/\s+/g, ' ')
        .replace(/\s*([{}();,:])\s*/g, '$1')
        .trim();
}

window.checkCodeWithAI = checkCodeWithAI;
window.checkCodeFallback = checkCodeFallback;
window.AI_CONFIG = AI_CONFIG;